"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

import type { HeroLayout } from "@/components/draft/draft-variant";

import type { LineSettings, Shot } from "./car-settings";
import {
  lineSettings,
  onCarReplay,
  onCarTuning,
  shotSettings,
} from "./car-settings";

/**
 * DRAFT: the car drawn as thin edge lines (prototype in Strona/mesh_model, same shaders as its demo).
 * Data: model.json + model.bin baked by mesh_model/bake-edges.mjs – line segments with the angle of each
 * edge (only edges of at least minAngle from car-settings are drawn) and a simplified body that hides the lines behind it.
 * Today the old RT15e with generated tyres; the new car comes later as a STEP export.
 * Camera, colour, brightness and motion: car-settings.ts (on the local site also the "Bolid" panel, live).
 */
// not in the repo (see .gitignore): copied in by hand to tune or record the car on the local site
const MODEL = "/mesh/rt15e";
const GROUND = "#3a2a2b";
const GROUPS = 64;
const SWAY = 0.22; // radians each way (motion "sway")
const RING_MARGIN = 8; // px of free space under the lowest ring

const LINE_VS = /* glsl */ `
  attribute float angle;
  attribute float part;
  uniform float uMinAngle;
  uniform float uReveal;
  uniform float uPartOn[${String(GROUPS)}];
  varying float vShow;
  varying float vBand;
  void main() {
    float on = uPartOn[int(part)] * step(uMinAngle, angle);
    // drawn from the rear to the front (x is 0..1 along the car): nothing past the front, a white band on it
    float front = uReveal * 1.2 - 0.1;
    vShow = on * (1.0 - smoothstep(front - 0.02, front, position.x));
    vBand = smoothstep(0.08, 0.0, abs(position.x - front));
    gl_Position = on > 0.5 ? projectionMatrix * modelViewMatrix * vec4(position, 1.0) : vec4(2.0, 2.0, 2.0, 1.0);
  }`;
const LINE_FS = /* glsl */ `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying float vShow;
  varying float vBand;
  void main() {
    if (vShow < 0.01) discard;
    gl_FragColor = vec4(mix(uColor, vec3(1.0), vBand * 0.85), uOpacity * vShow);
  }`;
const FILL_VS = /* glsl */ `
  varying vec3 vN;
  varying vec3 vV;
  varying float vX;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    vN = normalize(normalMatrix * normal);
    vV = normalize(-mv.xyz);
    vX = position.x;
    gl_Position = projectionMatrix * mv;
  }`;
const FILL_FS = /* glsl */ `
  uniform vec3 uColor;
  uniform float uRim;
  uniform float uReveal;
  varying vec3 vN;
  varying vec3 vV;
  varying float vX;
  void main() {
    float front = uReveal * 1.2 - 0.1;
    float show = 1.0 - smoothstep(front - 0.02, front, vX);
    // the more a surface turns away from the camera, the brighter: the body's outline
    float rim = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 4.0);
    float a = uRim * rim * show;
    if (a < 0.004) discard;
    gl_FragColor = vec4(uColor, a);
  }`;

export interface Meta {
  bbox: { min: [number, number, number]; max: [number, number, number] };
  layout: Record<
    string,
    { offset: number; length: number; type: "Uint8" | "Uint16" | "Uint32" }
  >;
}

export function MeshCar({
  layout,
  className,
}: {
  layout: HeroLayout;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const layoutRef = useRef(layout);
  const applyRef = useRef<(() => void) | null>(null);

  // a new layout: move the camera and draw the car again from the left
  useEffect(() => {
    layoutRef.current = layout;
    applyRef.current?.();
  }, [layout]);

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
    // the canvas may reach below the hero (rings, see place()); it must not catch clicks there
    renderer.domElement.style.pointerEvents = "none";
    host.append(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 2000);
    const car = new THREE.Group();
    scene.add(car);
    const disposables: { dispose: () => void }[] = [renderer];
    let shot: Shot = shotSettings(layoutRef.current);
    let lines: LineSettings = lineSettings();
    const uniforms = {
      uColor: { value: new THREE.Color(lines.color) },
      uMinAngle: { value: lines.minAngle },
      uReveal: { value: reduceMotion ? 1 : 0 },
      uPartOn: { value: Array.from({ length: GROUPS }, () => 1) },
      uFront: { value: lines.front },
      uBack: { value: lines.back },
      uRim: { value: lines.rim },
    };
    let blended: THREE.ShaderMaterial[] = [];
    let radius = 1;
    let size = new THREE.Vector3(1, 1, 1);
    let revealStart = performance.now();
    let angle = 0;
    let rings: THREE.Group | null = null;
    const ringGeometries: THREE.BufferGeometry[] = [];
    let line: THREE.Line | null = null;
    let width = 0;
    let height = 0;

    /** Lowest point of the ground rings on screen, in px from the hero's top, over the whole motion. */
    const lowestRing = () => {
      if (!rings?.visible) {
        return 0;
      }
      let turns = [car.rotation.y];
      if (shot.motion === "rotate") {
        turns = Array.from(
          { length: 24 },
          (_, index) => (index / 24) * Math.PI * 2,
        );
      } else if (shot.motion === "sway") {
        turns = [-SWAY, -SWAY / 2, 0, SWAY / 2, SWAY];
      }
      const current = car.rotation.y;
      const point = new THREE.Vector3();
      let lowest = 0;
      camera.updateMatrixWorld();
      for (const turn of turns) {
        car.rotation.y = turn;
        car.updateMatrixWorld(true);
        for (const geometry of ringGeometries) {
          const position = geometry.getAttribute("position");
          for (let index = 0; index < position.count; index++) {
            point
              .fromBufferAttribute(position, index)
              .applyMatrix4(rings.matrixWorld)
              .project(camera);
            lowest = Math.max(lowest, ((1 - point.y) / 2) * height);
          }
        }
      }
      car.rotation.y = current;
      car.updateMatrixWorld(true);
      return lowest;
    };

    const place = () => {
      if (width === 0 || height === 0) {
        return;
      }
      renderer.setPixelRatio(Math.min(globalThis.devicePixelRatio, 2));
      camera.fov = shot.fov;
      camera.aspect = width / height;
      const vfov = THREE.MathUtils.degToRad(camera.fov);
      const hfov = 2 * Math.atan(Math.tan(vfov / 2) * camera.aspect);
      const azimuth = THREE.MathUtils.degToRad(shot.azimuth);
      const elevation = THREE.MathUtils.degToRad(shot.elevation);
      const direction = new THREE.Vector3(
        Math.sin(azimuth) * Math.cos(elevation),
        Math.sin(elevation),
        Math.cos(azimuth) * Math.cos(elevation),
      );
      // side drawing: fit the car's length to the width; otherwise fit a sphere around the whole car
      const distance = shot.fitLength
        ? ((size.x * 0.64) / Math.tan(Math.min(hfov, vfov * 2.2) / 2) +
            size.z / 2) *
          shot.fit
        : (radius * 1.08 * shot.fit) / Math.sin(Math.min(vfov, hfov) / 2);
      camera.position.copy(direction.multiplyScalar(distance));
      camera.lookAt(0, 0, 0);
      const phone = width < 900;
      const [sx, sy] = phone ? shot.shift.phone : shot.shift.desktop;
      const [nx, ny] = phone ? [0, 0] : shot.nudge;
      const offsetX = -width * sx - nx;
      const offsetY = -height * sy - ny;
      camera.setViewOffset(width, height, offsetX, offsetY, width, height);
      camera.updateProjectionMatrix();
      if (rings !== null && line !== null) {
        rings.visible = shot.ground === "rings";
        line.visible = shot.ground === "line";
      }
      // the rings in front of the car can reach below the hero, where the page goes on: instead of cutting
      // them off there, the canvas grows down past the hero (the frame of the car stays the hero's)
      const below = Math.max(0, Math.ceil(lowestRing() - height + RING_MARGIN));
      camera.setViewOffset(
        width,
        height,
        offsetX,
        offsetY,
        width,
        height + below,
      );
      camera.updateProjectionMatrix();
      renderer.setSize(width, height + below, false);
      renderer.domElement.style.height = `${String(height + below)}px`;
    };
    // settings changed (panel on the local site, or a new layout): colours and camera, without redrawing
    const refresh = () => {
      shot = shotSettings(layoutRef.current);
      lines = lineSettings();
      uniforms.uColor.value.set(lines.color);
      uniforms.uMinAngle.value = lines.minAngle;
      uniforms.uFront.value = lines.front;
      uniforms.uBack.value = lines.back;
      uniforms.uRim.value = lines.rim;
      const blending = lines.additive
        ? THREE.AdditiveBlending
        : THREE.NormalBlending;
      for (const material of blended) {
        if (material.blending !== blending) {
          material.blending = blending;
          material.needsUpdate = true;
        }
      }
      place();
    };
    const replay = () => {
      angle = 0;
      car.rotation.y = 0;
      revealStart = performance.now();
    };
    applyRef.current = () => {
      refresh();
      replay();
    };
    const stopTuning = onCarTuning(refresh);
    const stopReplay = onCarReplay(replay);

    const resizeObserver = new ResizeObserver(([entry]) => {
      width = Math.round(entry.contentRect.width);
      height = Math.round(entry.contentRect.height);
      place();
    });
    resizeObserver.observe(host);

    const start = performance.now();
    let last = start;
    const frame = (now: number) => {
      // at most 0.1 s per frame, so the car doesn't jump after the hero was off screen
      const step = Math.min(0.1, (now - last) / 1000);
      last = now;
      uniforms.uReveal.value = reduceMotion
        ? 1
        : Math.min(1, (now - revealStart) / (lines.drawSeconds * 1000));
      if (!reduceMotion && shot.motion === "rotate") {
        angle += step * THREE.MathUtils.degToRad(shot.spin);
        car.rotation.y = angle;
      } else if (!reduceMotion && shot.motion === "sway") {
        car.rotation.y = SWAY * Math.sin(((now - start) / 1000) * 0.22);
      }
      renderer.render(scene, camera);
    };
    // draw only while the hero is on screen
    let visible = false;
    let loaded = false;
    const sync = () => {
      renderer.setAnimationLoop(visible && loaded ? frame : null);
    };
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    intersection.observe(host);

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
      const linePos = view("linePositions");
      const lineAngle = view("lineAngles");
      const lineGroup = view("lineGroups");

      const min = new THREE.Vector3(...meta.bbox.min);
      size = new THREE.Vector3(...meta.bbox.max).sub(min);
      radius = size.length() / 2;
      const inner = new THREE.Group(); // positions are 0..1 in the model's box
      inner.scale.copy(size);
      inner.position.copy(size).multiplyScalar(-0.5);
      car.add(inner);

      // angle and part are per segment, the shader needs them per vertex
      const count = lineAngle.length;
      const angleV = new Uint8Array(count * 2);
      const partV = new Uint8Array(count * 2);
      for (let index = 0; index < count; index++) {
        angleV[index * 2] = angleV[index * 2 + 1] = lineAngle[index];
        partV[index * 2] = partV[index * 2 + 1] = lineGroup[index];
      }
      const lineGeo = new THREE.BufferGeometry();
      lineGeo.setAttribute(
        "position",
        new THREE.BufferAttribute(linePos, 3, true),
      );
      lineGeo.setAttribute("angle", new THREE.BufferAttribute(angleV, 1));
      lineGeo.setAttribute("part", new THREE.BufferAttribute(partV, 1));
      // the uniform objects are shared, so a change in refresh() reaches every material
      const lineMat = (
        opacity: { value: number },
        depthFunction: THREE.DepthModes,
      ) =>
        new THREE.ShaderMaterial({
          uniforms: {
            uColor: uniforms.uColor,
            uMinAngle: uniforms.uMinAngle,
            uReveal: uniforms.uReveal,
            uPartOn: uniforms.uPartOn,
            uOpacity: opacity,
          },
          vertexShader: LINE_VS,
          fragmentShader: LINE_FS,
          transparent: true,
          depthWrite: false,
          depthFunc: depthFunction,
          blending: THREE.AdditiveBlending,
        });
      // lines in front of the body as they are, lines behind it (depth test reversed) much dimmer
      const frontMat = lineMat(uniforms.uFront, THREE.LessEqualDepth);
      const backMat = lineMat(uniforms.uBack, THREE.GreaterDepth);
      const front = new THREE.LineSegments(lineGeo, frontMat);
      const back = new THREE.LineSegments(lineGeo, backMat);
      front.frustumCulled = back.frustumCulled = false;
      front.renderOrder = 2;
      back.renderOrder = 3;

      // simplified body: writes depth only, so the lines behind it can be dimmed; its outline glows
      const occGeo = new THREE.BufferGeometry();
      occGeo.setAttribute(
        "position",
        new THREE.BufferAttribute(view("occluderPositions"), 3, true),
      );
      occGeo.setIndex(new THREE.BufferAttribute(view("occluderIndices"), 1));
      occGeo.computeVertexNormals();
      const occMat = new THREE.MeshBasicMaterial({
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
          uColor: uniforms.uColor,
          uRim: uniforms.uRim,
          uReveal: uniforms.uReveal,
        },
        vertexShader: FILL_VS,
        fragmentShader: FILL_FS,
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

      // ground: contour rings around the car, or one straight line under the wheels for the side drawing
      const groundMat = new THREE.LineBasicMaterial({ color: GROUND });
      rings = new THREE.Group();
      for (let k = 1; k <= 7; k++) {
        const points: THREE.Vector3[] = [];
        for (let a = 0; a <= 128; a++) {
          const t = (a / 128) * Math.PI * 2;
          const wobble =
            1 + 0.04 * Math.sin(t * 3 + k) + 0.03 * Math.sin(t * 5 - k * 2);
          points.push(
            new THREE.Vector3(
              Math.cos(t) * size.x * 0.112 * k * wobble,
              0,
              Math.sin(t) * size.z * 0.147 * k * wobble,
            ),
          );
        }
        const ringGeo = new THREE.BufferGeometry().setFromPoints(points);
        disposables.push(ringGeo);
        ringGeometries.push(ringGeo);
        rings.add(new THREE.LineLoop(ringGeo, groundMat));
      }
      rings.position.y = -size.y / 2;
      const lineGeoGround = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-size.x * 4, -size.y / 2, 0),
        new THREE.Vector3(size.x * 4, -size.y / 2, 0),
      ]);
      line = new THREE.Line(lineGeoGround, groundMat);
      car.add(rings);
      scene.add(line);
      disposables.push(
        lineGeo,
        occGeo,
        lineGeoGround,
        frontMat,
        backMat,
        occMat,
        fillMat,
        groundMat,
      );

      blended = [frontMat, backMat, fillMat];
      loaded = true;
      applyRef.current?.();
      sync();
      if (process.env.NODE_ENV === "development") {
        // lets the draft be captured frame by frame while the browser window is in the background
        (globalThis as unknown as { __heroMesh?: unknown }).__heroMesh = {
          renderer,
          scene,
          camera,
          uniforms,
          car,
        };
      }
    };
    load().catch((error: unknown) => {
      if (!abort.signal.aborted) {
        console.error("MeshCar:", error);
      }
    });

    return () => {
      abort.abort();
      applyRef.current = null;
      stopTuning();
      stopReplay();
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
