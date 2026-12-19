"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

import { LINE_DEFAULTS } from "@/components/section/HeroSection/car-settings";
import type { Meta } from "@/components/section/HeroSection/mesh-car";

import type { PropSet } from "./scene-props";
import { lidarProps, stageProps, trackProps } from "./scene-props";
import type { Clip, Station } from "./scene-stations";
import {
  ALL_CLIPS,
  STATIONS,
  StationSequencer,
  clipName,
  clipSeconds,
} from "./scene-stations";

/**
 * LOCAL SITE ONLY: the division scene drawn live with three.js, to tune it and to record the clips the site
 * plays (division-scene-video.tsx). The car is the landing page's drawing (same lines, colour and white band),
 * the surroundings come from scene-props.ts. Needs the car's lines in public/mesh/rt15e (not in the repo).
 */
const MODEL = "/mesh/rt15e";
// the ground's colour on the landing page, shown as it is (the crimson is shown as three.js stores it, like the car)
const DIM = "#3a2a2b";
// white minus each tone as shown (#6d0306 the crimson, #3a2a2b the dim): what the band adds in the band layer
const BAND_BRIGHT = "#92fcf9";
const BAND_DIM = "#c5d5d4";
const GROUPS = 64;
const POINT_SIZE = { bright: 2.4, dim: 1.8 };
// the scene's frame on a 1440 x 900 screen (a MacBook Air), in CSS pixels: lines are made to end inside it
const TRIM_FRAME = { width: 708, height: 740 };
// the front wheels' centres in the model's units (mesh_model/opony-rt15e.json); right side +z
const FRONT_WHEEL = {
  x: 15.25,
  y: 2.032,
  z: 6.0005,
  reach: 2.2,
  inner: 4.3,
  outer: 7.5,
};

// Steering: what belongs to a front wheel (attribute wheel: 1 right, 2 left) turns about a vertical axis through
// the wheel's centre. Positions are 0..1 in the car's box, so they are turned in the model's units (uSize).
const STEER = /* glsl */ `
  attribute float wheel;
  uniform float uSteer;
  uniform vec3 uSize;
  uniform vec3 uWheelR;
  uniform vec3 uWheelL;
  vec3 turn(vec3 v) {
    float s = sin(uSteer);
    float c = cos(uSteer);
    return vec3(c * v.x + s * v.z, v.y, -s * v.x + c * v.z);
  }
  vec3 steerPoint(vec3 p) {
    if (wheel < 0.5) return p;
    vec3 centre = wheel < 1.5 ? uWheelR : uWheelL;
    return (turn(p * uSize - centre) + centre) / uSize;
  }
  vec3 steerNormal(vec3 n) {
    return wheel < 0.5 ? n : turn(n);
  }`;
// The car as on the landing page (HeroSection/mesh-car.tsx), with the steering added.
const CAR_LINE_VS = /* glsl */ `
  attribute float angle;
  attribute float part;
  uniform float uMinAngle;
  uniform float uReveal;
  uniform float uPartOn[${String(GROUPS)}];
  varying float vShow;
  varying float vBand;
  ${STEER}
  void main() {
    float on = uPartOn[int(part)] * step(uMinAngle, angle);
    float front = uReveal * 1.2 - 0.1;
    vShow = on * (1.0 - smoothstep(front - 0.02, front, position.x));
    vBand = smoothstep(0.08, 0.0, abs(position.x - front));
    gl_Position = on > 0.5 ? projectionMatrix * modelViewMatrix * vec4(steerPoint(position), 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
  }`;
const CAR_LINE_FS = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uBandTo;
  uniform float uOpacity;
  varying float vShow;
  varying float vBand;
  void main() {
    if (vShow < 0.01) discard;
    gl_FragColor = vec4(mix(uColor, uBandTo, vBand * 0.85), uOpacity * vShow);
  }`;
const CAR_FILL_VS = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  varying float vX;
  ${STEER}
  void main() {
    vec4 mv = modelViewMatrix * vec4(steerPoint(position), 1.0);
    vN = normalize(normalMatrix * steerNormal(normal));
    vV = normalize(-mv.xyz);
    vX = position.x;
    gl_Position = projectionMatrix * mv;
  }`;
const CAR_FILL_FS = /* glsl */ `
  uniform vec3 uColor;
  uniform float uRim;
  uniform float uReveal;
  varying vec3 vN;
  varying vec3 vV;
  varying float vX;
  void main() {
    float front = uReveal * 1.2 - 0.1;
    float show = 1.0 - smoothstep(front - 0.02, front, vX);
    float rim = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 4.0);
    float a = uRim * rim * show;
    if (a < 0.004) discard;
    gl_FragColor = vec4(uColor, a);
  }`;
// the simplified body: depth only, so lines behind it are dimmed
const OCCLUDER_VS = /* glsl */ `
  ${STEER}
  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(steerPoint(position), 1.0);
  }`;
const OCCLUDER_FS = /* glsl */ `
  void main() {
    gl_FragColor = vec4(0.0);
  }`;

const PROP_VS = /* glsl */ `
  attribute float key;
  uniform float uFrom;
  uniform float uTo;
  uniform vec2 uFade;
  uniform float uPointSize;
  varying float vShow;
  varying float vBand;
  void main() {
    // drawn up to uTo (a white band on that edge), gone again below uFrom, fading with distance from the car
    float drawn = 1.0 - smoothstep(uTo - 0.012, uTo, key);
    float kept = smoothstep(uFrom, uFrom + 0.012, key);
    float fade = 1.0 - smoothstep(uFade.x, uFade.y, length(position.xz));
    vShow = drawn * kept * fade;
    vBand = smoothstep(0.045, 0.0, abs(key - uTo));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = uPointSize;
  }`;
const PROP_FS = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uBandTo;
  uniform float uRound;
  varying float vShow;
  varying float vBand;
  void main() {
    if (vShow < 0.01) discard;
    if (uRound > 0.5 && length(gl_PointCoord - 0.5) > 0.5) discard;
    gl_FragColor = vec4(mix(uColor, uBandTo, vBand * 0.85), vShow);
  }`;

/**
 * live: as on the page. The layers of a recording (division-scene-video.tsx adds them up again):
 * main – the car and the bright lines in white, the rest black; dim – the dim lines and points in white;
 * band – only the white band on the drawing's edge, already in the colour it adds to each tone (white minus
 * that tone), as the band is soft and needs no sharp grey.
 */
export type Layer = "live" | "main" | "dim" | "band";

export interface DivisionSceneHandle {
  renderer: THREE.WebGLRenderer;
  /** To work out where things land in the frame while tuning. */
  camera: THREE.PerspectiveCamera;
  /** What to record: every clip, its file name and length. */
  clips: { clip: Clip; name: string; seconds: number }[];
  /** Draw a clip at t (0..1), or a station standing still (clip null). */
  frameAt: (clip: Clip | null, t: number, rest: number) => void;
  setLayer: (layer: Layer) => void;
  render: () => void;
  /** Stop the scene playing on its own (the recorder drives it). */
  hold: () => void;
  /** A station's surroundings seen from any camera (to look closer while tuning). */
  look: (shot: Station, station: number) => void;
}

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function blend(a: Station, b: Station, t: number): Station {
  return {
    azimuth: mix(a.azimuth, b.azimuth, t),
    elevation: mix(a.elevation, b.elevation, t),
    fit: mix(a.fit, b.fit, t),
    fov: mix(a.fov, b.fov, t),
    shift: [mix(a.shift[0], b.shift[0], t), mix(a.shift[1], b.shift[1], t)],
    steer: mix(a.steer, b.steer, t),
  };
}

export function DivisionScene3D({
  station,
  className,
}: {
  station: number;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const sequencerRef = useRef<StationSequencer | null>(null);
  const stationRef = useRef(station);

  useEffect(() => {
    stationRef.current = station;
    sequencerRef.current?.setTarget(station);
  }, [station]);

  useEffect(() => {
    const host = hostRef.current;
    if (host === null) {
      return;
    }
    const abort = new AbortController();
    const reduceMotion = globalThis.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setClearColor(0x00_00_00, 0);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    host.append(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(24, 1, 0.5, 4000);
    const disposables: { dispose: () => void }[] = [renderer];
    const lines = LINE_DEFAULTS;

    const carUniforms = {
      uColor: { value: new THREE.Color(lines.color) },
      uMinAngle: { value: lines.minAngle },
      uReveal: { value: 0 },
      uPartOn: { value: Array.from({ length: GROUPS }, () => 1) },
      uFront: { value: lines.front },
      uBack: { value: lines.back },
      uRim: { value: lines.rim },
      uSteer: { value: 0 },
      uSize: { value: new THREE.Vector3(1, 1, 1) },
      uWheelR: { value: new THREE.Vector3() },
      uWheelL: { value: new THREE.Vector3() },
    };
    const steering = {
      uSteer: carUniforms.uSteer,
      uSize: carUniforms.uSize,
      uWheelR: carUniforms.uWheelR,
      uWheelL: carUniforms.uWheelL,
    };
    const tones = {
      bright: { value: new THREE.Color(lines.color) },
      dim: {
        value: new THREE.Color().setStyle(DIM, THREE.LinearSRGBColorSpace),
      },
    };
    // what the white band on the drawing's edge mixes each tone towards
    const bandTo = {
      bright: { value: new THREE.Color(1, 1, 1) },
      dim: { value: new THREE.Color(1, 1, 1) },
    };
    // each station's surroundings: drawn up to uTo, gone below uFrom
    const stationUniforms = STATIONS.map(() => ({
      uFrom: { value: -1 },
      uTo: { value: -1 },
    }));
    let pixelRatio = 1;
    const pointMaterials: { material: THREE.ShaderMaterial; size: number }[] =
      [];

    let size = new THREE.Vector3(1, 1, 1);
    let radius = 1;
    let width = 0;
    let height = 0;
    let loaded = false;

    const aim = (
      target: THREE.PerspectiveCamera,
      shot: Station,
      frameWidth: number,
      frameHeight: number,
    ) => {
      target.fov = shot.fov;
      target.aspect = frameWidth / frameHeight;
      const vfov = THREE.MathUtils.degToRad(target.fov);
      const hfov = 2 * Math.atan(Math.tan(vfov / 2) * target.aspect);
      const azimuth = THREE.MathUtils.degToRad(shot.azimuth);
      const elevation = THREE.MathUtils.degToRad(shot.elevation);
      const direction = new THREE.Vector3(
        Math.sin(azimuth) * Math.cos(elevation),
        Math.sin(elevation),
        Math.cos(azimuth) * Math.cos(elevation),
      );
      const distance =
        (radius * 1.08 * shot.fit) / Math.sin(Math.min(vfov, hfov) / 2);
      target.position.copy(direction.multiplyScalar(distance));
      target.lookAt(0, 0, 0);
      target.setViewOffset(
        frameWidth,
        frameHeight,
        -frameWidth * shot.shift[0],
        -frameHeight * shot.shift[1],
        frameWidth,
        frameHeight,
      );
      target.updateProjectionMatrix();
    };
    const placeCamera = (shot: Station) => {
      if (width === 0 || height === 0) {
        return;
      }
      aim(camera, shot, width, height);
      carUniforms.uSteer.value = THREE.MathUtils.degToRad(shot.steer);
    };

    const show = (index: number, from: number, to: number) => {
      stationUniforms[index].uFrom.value = from;
      stationUniforms[index].uTo.value = to;
    };
    const hideAll = () => {
      for (let index = 0; index < STATIONS.length; index++) {
        show(index, -1, -1);
      }
    };
    const frameAt = (clip: Clip | null, t: number, rest: number) => {
      hideAll();
      if (clip === null) {
        placeCamera(STATIONS[rest]);
        carUniforms.uReveal.value = 1;
        show(rest, -1, 1.1);
        return;
      }
      if (clip.from === null) {
        // the entrance: the car drawn from the rear as on the landing page, the surroundings with it
        placeCamera(STATIONS[clip.to]);
        const progress = -0.02 + 1.1 * t;
        if (clip.to === 0) {
          // the track is keyed in step with the car (0.12..0.8 under the car)
          carUniforms.uReveal.value = clamp((progress - 0.12) / 0.68);
          show(0, -1, progress);
        } else {
          carUniforms.uReveal.value = clamp(t / 0.7);
          show(clip.to, -1, -0.02 + 1.1 * clamp((t - 0.3) / 0.7));
        }
        return;
      }
      // a move: the camera goes over, the old surroundings go, the new ones draw in
      placeCamera(blend(STATIONS[clip.from], STATIONS[clip.to], ease(t)));
      carUniforms.uReveal.value = 1;
      show(clip.from, -0.02 + 1.1 * clamp(t / 0.5), 1.1);
      show(clip.to, -1, -0.02 + 1.1 * clamp((t - 0.35) / 0.65));
    };

    const setLayer = (layer: Layer) => {
      const raw = (hex: string) =>
        new THREE.Color().setStyle(hex, THREE.LinearSRGBColorSpace);
      const white = raw("#ffffff");
      const black = raw("#000000");
      const crimson = new THREE.Color(lines.color);
      const dim = raw(DIM);
      // per layer: [bright tone, dim tone, bright band, dim band]
      const colours: Record<Layer, THREE.Color[]> = {
        live: [crimson, dim, white, white],
        main: [white, black, white, black],
        dim: [black, white, black, white],
        band: [black, black, raw(BAND_BRIGHT), raw(BAND_DIM)],
      };
      const [bright, faint, brightBand, faintBand] = colours[layer];
      carUniforms.uColor.value.copy(bright);
      tones.bright.value.copy(bright);
      tones.dim.value.copy(faint);
      bandTo.bright.value.copy(brightBand);
      bandTo.dim.value.copy(faintBand);
    };

    const render = () => {
      if (loaded) {
        renderer.render(scene, camera);
      }
    };

    // what is playing, and since when
    let playing: { clip: Clip; start: number } | null = null;
    let held = false;
    const sequencer = new StationSequencer((clip, offset) => {
      if (reduceMotion) {
        // no motion: straight to the station
        queueMicrotask(() => {
          sequencer.ended();
          frameAt(null, 1, sequencer.current ?? 0);
          render();
        });
        return;
      }
      // offset: a move that turned into another goes on from the same moment
      playing = { clip, start: performance.now() - offset * 1000 };
      renderer.setAnimationLoop(frame);
    });
    sequencerRef.current = sequencer;
    sequencer.setTarget(stationRef.current);

    function frame(now: number) {
      if (held) {
        return;
      }
      if (playing === null) {
        renderer.setAnimationLoop(null);
        return;
      }
      const t = clamp(
        (now - playing.start) / (clipSeconds(playing.clip) * 1000),
      );
      frameAt(playing.clip, t, playing.clip.to);
      render();
      if (t >= 1) {
        playing = null;
        renderer.setAnimationLoop(null);
        // the next clip may start at once (the page moved on while this one played)
        sequencer.ended();
        if (!sequencer.busy) {
          frameAt(null, 1, sequencer.current ?? 0);
          render();
        }
      }
    }

    const redraw = () => {
      if (playing !== null || held) {
        return;
      }
      if (sequencer.current === null) {
        hideAll();
        carUniforms.uReveal.value = 0;
        placeCamera(STATIONS[stationRef.current]);
      } else {
        frameAt(null, 1, sequencer.current);
      }
      render();
    };

    const resizeObserver = new ResizeObserver(([entry]) => {
      width = Math.round(entry.contentRect.width);
      height = Math.round(entry.contentRect.height);
      pixelRatio = Math.min(globalThis.devicePixelRatio, 2);
      renderer.setPixelRatio(pixelRatio);
      renderer.setSize(width, height, false);
      for (const { material, size: px } of pointMaterials) {
        material.uniforms.uPointSize.value = px * pixelRatio;
      }
      redraw();
    });
    resizeObserver.observe(host);

    // the entrance plays once the scene is on screen
    const intersection = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && loaded) {
        sequencer.start();
      }
    });

    const addProps = (sets: PropSet[], index: number) => {
      for (const set of sets) {
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute(
          "position",
          new THREE.Float32BufferAttribute(set.positions, 3),
        );
        geometry.setAttribute(
          "key",
          new THREE.Float32BufferAttribute(set.keys, 1),
        );
        const material = new THREE.ShaderMaterial({
          uniforms: {
            ...stationUniforms[index],
            uColor: tones[set.tone],
            uBandTo: bandTo[set.tone],
            uFade: { value: new THREE.Vector2(...set.fade) },
            uPointSize: { value: POINT_SIZE[set.tone] * pixelRatio },
            uRound: { value: set.kind === "points" ? 1 : 0 },
          },
          vertexShader: PROP_VS,
          fragmentShader: PROP_FS,
          transparent: true,
          depthWrite: false,
        });
        if (set.kind === "points") {
          pointMaterials.push({ material, size: POINT_SIZE[set.tone] });
        }
        const object =
          set.kind === "points"
            ? new THREE.Points(geometry, material)
            : new THREE.LineSegments(geometry, material);
        object.frustumCulled = false;
        object.renderOrder = set.tone === "dim" ? 4 : 5;
        scene.add(object);
        disposables.push(geometry, material);
      }
    };

    const load = async () => {
      const metaResponse = await fetch(`${MODEL}/model.json`, {
        signal: abort.signal,
      });
      const meta = (await metaResponse.json()) as Meta;
      const binResponse = await fetch(`${MODEL}/model.bin`, {
        signal: abort.signal,
      });
      const bin = await binResponse.arrayBuffer();
      const view = (name: string) => {
        const l = meta.layout[name];
        const Typed = {
          Uint8: Uint8Array,
          Uint16: Uint16Array,
          Uint32: Uint32Array,
        }[l.type];
        return new Typed(bin, l.offset, l.length);
      };
      const min = new THREE.Vector3(...meta.bbox.min);
      size = new THREE.Vector3(...meta.bbox.max).sub(min);
      radius = size.length() / 2;
      const inner = new THREE.Group();
      inner.scale.copy(size);
      inner.position.copy(size).multiplyScalar(-0.5);
      scene.add(inner);

      const lineAngle = view("lineAngles");
      const lineGroup = view("lineGroups");
      const count = lineAngle.length;
      const angleV = new Uint8Array(count * 2);
      const partV = new Uint8Array(count * 2);
      for (let index = 0; index < count; index++) {
        angleV[index * 2] = angleV[index * 2 + 1] = lineAngle[index];
        partV[index * 2] = partV[index * 2 + 1] = lineGroup[index];
      }
      // which vertices belong to a front wheel (1 right, 2 left): those of lines lying wholly in the wheel
      const toModel = (
        array: ArrayLike<number>,
        vertex: number,
        axis: number,
      ) =>
        meta.bbox.min[axis] +
        (array[vertex * 3 + axis] / 65_535) * size.getComponent(axis);
      const wheelOf = (array: ArrayLike<number>, vertex: number) => {
        const x = toModel(array, vertex, 0);
        const y = toModel(array, vertex, 1);
        const z = toModel(array, vertex, 2);
        const side = Math.abs(z);
        if (
          Math.hypot(x - FRONT_WHEEL.x, y - FRONT_WHEEL.y) >
            FRONT_WHEEL.reach ||
          side < FRONT_WHEEL.inner ||
          side > FRONT_WHEEL.outer
        ) {
          return 0;
        }
        return z > 0 ? 1 : 2;
      };
      const linePositions = view("linePositions");
      const wheelV = new Uint8Array(count * 2);
      for (let index = 0; index < count; index++) {
        const a = wheelOf(linePositions, index * 2);
        if (a !== 0 && a === wheelOf(linePositions, index * 2 + 1)) {
          wheelV[index * 2] = wheelV[index * 2 + 1] = a;
        }
      }
      carUniforms.uSize.value.copy(size);
      carUniforms.uWheelR.value.set(
        FRONT_WHEEL.x - min.x,
        FRONT_WHEEL.y - min.y,
        FRONT_WHEEL.z - min.z,
      );
      carUniforms.uWheelL.value.set(
        FRONT_WHEEL.x - min.x,
        FRONT_WHEEL.y - min.y,
        -FRONT_WHEEL.z - min.z,
      );
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute(
        "position",
        new THREE.BufferAttribute(linePositions, 3, true),
      );
      lineGeo.setAttribute("angle", new THREE.BufferAttribute(angleV, 1));
      lineGeo.setAttribute("part", new THREE.BufferAttribute(partV, 1));
      lineGeo.setAttribute("wheel", new THREE.BufferAttribute(wheelV, 1));
      const lineMat = (
        opacity: { value: number },
        depthFunction: THREE.DepthModes,
      ) =>
        new THREE.ShaderMaterial({
          uniforms: {
            uColor: carUniforms.uColor,
            uBandTo: bandTo.bright,
            uMinAngle: carUniforms.uMinAngle,
            uReveal: carUniforms.uReveal,
            uPartOn: carUniforms.uPartOn,
            uOpacity: opacity,
            ...steering,
          },
          vertexShader: CAR_LINE_VS,
          fragmentShader: CAR_LINE_FS,
          transparent: true,
          depthWrite: false,
          depthFunc: depthFunction,
        });
      const frontMat = lineMat(carUniforms.uFront, THREE.LessEqualDepth);
      const backMat = lineMat(carUniforms.uBack, THREE.GreaterDepth);
      const front = new THREE.LineSegments(lineGeo, frontMat);
      const back = new THREE.LineSegments(lineGeo, backMat);
      front.frustumCulled = back.frustumCulled = false;
      front.renderOrder = 2;
      back.renderOrder = 3;

      const occGeo = new THREE.BufferGeometry();
      occGeo.setAttribute(
        "position",
        new THREE.BufferAttribute(view("occluderPositions"), 3, true),
      );
      occGeo.setIndex(new THREE.BufferAttribute(view("occluderIndices"), 1));
      occGeo.computeVertexNormals();
      const occluderPositions = view("occluderPositions");
      const occluderWheel = new Uint8Array(occluderPositions.length / 3);
      for (let index = 0; index < occluderWheel.length; index++) {
        occluderWheel[index] = wheelOf(occluderPositions, index);
      }
      occGeo.setAttribute("wheel", new THREE.BufferAttribute(occluderWheel, 1));
      const occMat = new THREE.ShaderMaterial({
        uniforms: steering,
        vertexShader: OCCLUDER_VS,
        fragmentShader: OCCLUDER_FS,
        colorWrite: false,
        side: THREE.DoubleSide,
        polygonOffset: true,
        polygonOffsetFactor: 2,
        polygonOffsetUnits: 2,
      });
      const occluder = new THREE.Mesh(occGeo, occMat);
      occluder.renderOrder = 0;
      const fillMat = new THREE.ShaderMaterial({
        uniforms: {
          uColor: carUniforms.uColor,
          uRim: carUniforms.uRim,
          uReveal: carUniforms.uReveal,
          ...steering,
        },
        vertexShader: CAR_FILL_VS,
        fragmentShader: CAR_FILL_FS,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        polygonOffset: true,
        polygonOffsetFactor: 2,
        polygonOffsetUnits: 2,
      });
      const fill = new THREE.Mesh(occGeo, fillMat);
      fill.renderOrder = 1;
      inner.add(occluder, fill, front, back);
      disposables.push(lineGeo, occGeo, frontMat, backMat, occMat, fillMat);

      const box = { length: size.x, width: size.z, height: size.y };
      // the race track's lines end inside the frame Mechanical is filmed in
      const filmed = new THREE.PerspectiveCamera();
      aim(filmed, STATIONS[0], TRIM_FRAME.width, TRIM_FRAME.height);
      filmed.updateMatrixWorld();
      const projected = new THREE.Vector3();
      addProps(
        trackProps(box, (p) => {
          projected.set(...p).project(filmed);
          return projected.z > 1
            ? [Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY]
            : [projected.x, projected.y];
        }),
        0,
      );
      addProps(lidarProps(box), 1);
      addProps(stageProps(box, STATIONS[2].azimuth), 2);

      loaded = true;
      redraw();
      intersection.observe(host);
      if (process.env.NODE_ENV === "development") {
        // the recorder drives the scene frame by frame (narzedzia/nagranie-pionow)
        const handle: DivisionSceneHandle = {
          renderer,
          camera,
          clips: ALL_CLIPS.map((clip) => ({
            clip,
            name: clipName(clip),
            seconds: clipSeconds(clip),
          })),
          frameAt,
          setLayer,
          render,
          hold: () => {
            held = true;
            renderer.setAnimationLoop(null);
          },
          look: (shot, index) => {
            hideAll();
            placeCamera(shot);
            carUniforms.uReveal.value = 1;
            show(index, -1, 1.1);
          },
        };
        (
          globalThis as unknown as { __divisionScene?: unknown }
        ).__divisionScene = handle;
      }
    };
    load().catch((error: unknown) => {
      if (!abort.signal.aborted) {
        console.error("DivisionScene3D:", error);
      }
    });

    return () => {
      abort.abort();
      sequencer.stop();
      sequencerRef.current = null;
      renderer.setAnimationLoop(null);
      resizeObserver.disconnect();
      intersection.disconnect();
      for (const item of disposables) {
        item.dispose();
      }
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={hostRef} aria-hidden="true" className={className} />;
}
