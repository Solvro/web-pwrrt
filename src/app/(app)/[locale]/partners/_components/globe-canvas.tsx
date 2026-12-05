"use client";

/* eslint-disable react/no-unknown-property -- react-three-fiber props */
import { Line } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { ReactNode, RefObject } from "react";
import { useEffect, useMemo, useRef } from "react";
import {
  MeshBasicMaterial as BasicMaterial,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  GreaterDepth,
  LessEqualDepth,
  LineBasicMaterial,
  Quaternion,
  ShaderMaterial,
  Vector3,
} from "three";
import type { Group, Mesh, MeshBasicMaterial } from "three";

import type { GlobeCluster, GlobePlace } from "@/lib/partner-globe";
import { TEAM_LOCATION } from "@/lib/partner-globe";

import {
  LAND_DETAIL_BOX,
  LAND_DETAIL_HATCH,
  LAND_DETAIL_LINES,
  LAND_HATCH,
  LAND_LINES,
} from "./land-lines";

const RADIUS = 1;
const MARKER_ALTITUDE = 1.004;
/** Design system: `crimson` is the brand colour, `white` carries the words. */
const CRIMSON = new Color("#af1d29");
const WHITE = new Color("#ffffff");
const IDLE_SECONDS = 3;
const CAMERA_FOV = 30;
/** Camera distance per zoom level (the globe has radius 1). */
const ZOOM_DISTANCE = {
  world: 4.2,
  europe: 2.15,
  poland: 1.55,
  region: 1.14,
  close: 1.045,
} as const;
const CAMERA_DISTANCE = ZOOM_DISTANCE.world;
/**
 * Centre of the view per zoom level, when no place is chosen. The whole Earth faces Europe, where most
 * partners are; places in America and Asia come in at the edges as the globe sways, the rest by
 * dragging the globe or picking a place from the list.
 */
const VIEWS = {
  world: { lat: 47, lng: 13 },
  europe: { lat: 50.5, lng: 13 },
  poland: { lat: 51.9, lng: 18.6 },
  region: TEAM_LOCATION,
  close: TEAM_LOCATION,
} as const;
/** How far the idle globe sways left and right (radians) per zoom level.
 * Close up only a few pixels, so points stay easy to hover. */
const SWAY = {
  world: 0.22,
  europe: 0.07,
  poland: 0.03,
  region: 0.0015,
  close: 0.0005,
} as const;

export type GlobeZoom = keyof typeof ZOOM_DISTANCE;

/** Marker scale for the current zoom (1 = whole globe), shared by the scene. */
type ZoomScale = RefObject<number>;

export interface GlobeCanvasProps {
  clusters: GlobeCluster[];
  /** Cluster shown in the tooltip (hovered or selected). */
  activeId: string | null;
  /** Cluster the globe should turn to. */
  focusId: string | null;
  /** Whole globe, Europe, Poland, the Wrocław region, or a close-up of a few
   * dozen km (the selected place or Wrocław). */
  zoom: GlobeZoom;
  paused: boolean;
  reducedMotion: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string | null) => void;
  tooltipRef: RefObject<HTMLDivElement | null>;
  homeLabelRef: RefObject<HTMLDivElement | null>;
}

function latLngToVector3(lat: number, lng: number, radius = RADIUS) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lng + 180) * Math.PI) / 180;
  return new Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
}

/** Zoomed in, the page shows the map only inside the globe's circle (partners-hero.tsx): is a point (CSS px) in it? */
function inLens(x: number, y: number, width: number, height: number) {
  return (
    Math.hypot(x - width / 2, y - height / 2) <= Math.min(width, height) / 2 - 4
  );
}

/** Globe rotation (Euler XYZ) that brings (lat, lng) to the middle of the view. */
function rotationFor(lat: number, lng: number) {
  return { x: (lat * Math.PI) / 180, y: (-(lng + 90) * Math.PI) / 180 };
}

/** Difference of two angles, wrapped to -π..π (the shorter way round). */
function angleDelta(from: number, to: number) {
  const delta = (to - from) % (2 * Math.PI);
  if (delta > Math.PI) {
    return delta - 2 * Math.PI;
  }
  if (delta < -Math.PI) {
    return delta + 2 * Math.PI;
  }
  return delta;
}

const markerSize = (place: GlobePlace) =>
  0.008 + 0.0025 * Math.sqrt(place.partners.length);

/**
 * 0 on the zoomed-out globe, 1 from the Poland view in: single towns replace
 * town groups and the finer lines of Europe replace the coarse ones.
 */
function detailAmount(zoom: number) {
  const t = Math.min(1, Math.max(0, (zoom - 0.2) / 0.1));
  return 1 - t * t * (3 - 2 * t);
}

/** Which zoom levels show a marker or lines: town groups and coarse lines far, towns and fine lines close. */
type DetailLayer = "always" | "far" | "near";

function layerVisibility(layer: DetailLayer, zoom: number) {
  if (layer === "always") {
    return 1;
  }
  const detail = detailAmount(zoom);
  return layer === "near" ? detail : 1 - detail;
}

interface GlobeMarker {
  place: GlobePlace;
  layer: DetailLayer;
}

/** A single town is always shown; a group of towns splits up when zoomed in. */
function globeMarkers(clusters: GlobeCluster[]): GlobeMarker[] {
  return clusters.flatMap((cluster): GlobeMarker[] =>
    cluster.towns.length === 0
      ? [{ place: cluster, layer: "always" }]
      : [
          { place: cluster, layer: "far" },
          ...cluster.towns.map((town): GlobeMarker => ({
            place: town,
            layer: "near",
          })),
        ],
  );
}

// ------------------------------------------------------------ line earth

const SPHERE_VERTEX = /* glsl */ `
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vView = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

/** Line globe: lines in front of the globe, and the much dimmer ones seen through it from behind. */
const LINE_LOOK = {
  coastFront: 1,
  coastBack: 0.12,
  hatchFront: 0.4,
  hatchBack: 0.06,
  gridFront: 0.55,
  gridBack: 0.2,
  rim: 0.4,
  /** Colour of the meridians and parallels: the same dark red-grey as the lines in the page background. */
  grid: "#3a2a2b",
} as const;
const LINE_ALTITUDE = 1.0015;

type Box = typeof LAND_DETAIL_BOX;

interface LatLng {
  lat: number;
  lng: number;
}

/** The part of the segment a–b inside the box, as fractions of its length (Liang–Barsky), or null. */
function clipToBox(a: LatLng, b: LatLng, box: Box): [number, number] | null {
  const dLat = b.lat - a.lat;
  const dLng = b.lng - a.lng;
  let from = 0;
  let to = 1;
  for (const [direction, room] of [
    [-dLng, a.lng - box.west],
    [dLng, box.east - a.lng],
    [-dLat, a.lat - box.south],
    [dLat, box.north - a.lat],
  ]) {
    if (direction === 0) {
      if (room < 0) {
        return null;
      }
      continue;
    }
    const edge = room / direction;
    if (direction < 0) {
      from = Math.max(from, edge);
    } else {
      to = Math.min(to, edge);
    }
  }
  return to - from > 1e-9 ? [from, to] : null;
}

/** A point a fraction of the way from a to b (straight in degrees: the segments are short). */
function along(a: LatLng, b: LatLng, fraction: number) {
  return latLngToVector3(
    a.lat + (b.lat - a.lat) * fraction,
    a.lng + (b.lng - a.lng) * fraction,
    LINE_ALTITUDE,
  );
}

function pushSegment(values: number[], a: Vector3, b: Vector3) {
  values.push(a.x, a.y, a.z, b.x, b.y, b.z);
}

/**
 * Coastlines from land-lines.ts as line segments (pairs of points). With a box: the parts inside it
 * apart from the rest (cut exactly at its edge), because zoomed in they give way to the finer lines.
 */
function decodeLines(encoded: string, box?: Box) {
  const inside: number[] = [];
  const outside: number[] = [];
  for (const line of encoded.split("|")) {
    let lat = 0;
    let lng = 0;
    let previous: LatLng | null = null;
    for (const point of line.split(",")) {
      const [dLat, dLng] = point
        .split(" ")
        .map((part) => Number.parseInt(part, 36));
      lat += dLat;
      lng += dLng;
      const current = { lat: lat / 100, lng: lng / 100 };
      if (previous !== null) {
        const clip =
          box === undefined ? null : clipToBox(previous, current, box);
        if (clip === null) {
          pushSegment(
            outside,
            along(previous, current, 0),
            along(previous, current, 1),
          );
        } else {
          const [from, to] = clip;
          if (from > 0) {
            pushSegment(
              outside,
              along(previous, current, 0),
              along(previous, current, from),
            );
          }
          pushSegment(
            inside,
            along(previous, current, from),
            along(previous, current, to),
          );
          if (to < 1) {
            pushSegment(
              outside,
              along(previous, current, to),
              along(previous, current, 1),
            );
          }
        }
      }
      previous = current;
    }
  }
  return {
    inside: new Float32Array(inside),
    outside: new Float32Array(outside),
  };
}

/** A stretch of land along a parallel, as segments of about 1° so the line follows the parallel's curve. */
function pushStretch(values: number[], lat: number, from: number, to: number) {
  if (to - from < 0.01) {
    return;
  }
  const steps = Math.max(1, Math.ceil(to - from));
  for (let step = 0; step < steps; step++) {
    pushSegment(
      values,
      latLngToVector3(lat, from + ((to - from) * step) / steps, LINE_ALTITUDE),
      latLngToVector3(
        lat,
        from + ((to - from) * (step + 1)) / steps,
        LINE_ALTITUDE,
      ),
    );
  }
}

/** Land hatching from land-lines.ts: stretches of land along parallels; with a box, split like decodeLines. */
function decodeHatch(encoded: string, box?: Box) {
  const inside: number[] = [];
  const outside: number[] = [];
  for (const row of encoded.split("|")) {
    const [latText, runs] = row.split(":");
    const lat = Number.parseInt(latText, 36) / 100;
    for (const run of runs.split(",")) {
      const [start, length] = run
        .split(" ")
        .map((part) => Number.parseInt(part, 36) / 100);
      const end = start + length;
      if (box === undefined || lat < box.south || lat > box.north) {
        pushStretch(outside, lat, start, end);
        continue;
      }
      pushStretch(outside, lat, start, Math.min(end, box.west));
      pushStretch(
        inside,
        lat,
        Math.max(start, box.west),
        Math.min(end, box.east),
      );
      pushStretch(outside, lat, Math.max(start, box.east), end);
    }
  }
  return {
    inside: new Float32Array(inside),
    outside: new Float32Array(outside),
  };
}

/** Meridians and parallels every 15°, as line segments. */
function graticule() {
  const values: number[] = [];
  const push = (a: Vector3, b: Vector3) => {
    values.push(a.x, a.y, a.z, b.x, b.y, b.z);
  };
  for (let lng = -180; lng < 180; lng += 15) {
    for (let lat = -90; lat < 90; lat += 2) {
      push(
        latLngToVector3(lat, lng, LINE_ALTITUDE),
        latLngToVector3(lat + 2, lng, LINE_ALTITUDE),
      );
    }
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    for (let lng = -180; lng < 180; lng += 2) {
      push(
        latLngToVector3(lat, lng, LINE_ALTITUDE),
        latLngToVector3(lat, lng + 2, LINE_ALTITUDE),
      );
    }
  }
  return new Float32Array(values);
}

const RIM_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uRim;
  varying vec3 vNormal;
  varying vec3 vView;
  void main() {
    // the more the surface turns away from the camera, the brighter: the globe's outline
    float rim = pow(1.0 - abs(dot(normalize(vNormal), normalize(vView))), 4.0);
    float alpha = uRim * rim;
    if (alpha < 0.004) discard;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

/**
 * The Earth drawn like the car on the landing page: crimson coastlines, land hatched along the
 * parallels and a grid of meridians and parallels on a see-through globe. An invisible sphere writes
 * depth, so the lines on the far side are drawn separately and much dimmer, and the markers behind the
 * globe stay hidden. Zoomed in on Europe, its coarse lines give way to finer ones (land-lines.ts).
 */
function LineEarth({ zoom }: { zoom: ZoomScale }) {
  const parts = useMemo(() => {
    const geometry = (positions: Float32Array) =>
      new BufferGeometry().setAttribute(
        "position",
        new Float32BufferAttribute(positions, 3),
      );
    const material = (color: Color | string, front: boolean) =>
      new LineBasicMaterial({
        color,
        transparent: true,
        depthWrite: false,
        depthFunc: front ? LessEqualDepth : GreaterDepth,
      });
    const coast = decodeLines(LAND_LINES, LAND_DETAIL_BOX);
    const hatch = decodeHatch(LAND_HATCH, LAND_DETAIL_BOX);
    const layer = (
      name: string,
      positions: Float32Array,
      show: DetailLayer,
      look: "coast" | "hatch" | "grid",
    ) => {
      const color = look === "grid" ? LINE_LOOK.grid : CRIMSON;
      return {
        name,
        show,
        geometry: geometry(positions),
        front: material(color, true),
        back: material(color, false),
        frontOpacity: LINE_LOOK[`${look}Front`],
        backOpacity: LINE_LOOK[`${look}Back`],
        order: look === "coast" ? 3 : 2,
      };
    };
    return {
      layers: [
        layer("grid", graticule(), "always", "grid"),
        layer("hatch", hatch.outside, "always", "hatch"),
        layer("hatch in the box", hatch.inside, "far", "hatch"),
        layer(
          "fine hatch",
          decodeHatch(LAND_DETAIL_HATCH).outside,
          "near",
          "hatch",
        ),
        layer("coast", coast.outside, "always", "coast"),
        layer("coast in the box", coast.inside, "far", "coast"),
        layer(
          "fine coast",
          decodeLines(LAND_DETAIL_LINES).outside,
          "near",
          "coast",
        ),
      ],
      occluder: new BasicMaterial({
        colorWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: 2,
        polygonOffsetUnits: 2,
      }),
      rim: new ShaderMaterial({
        uniforms: {
          uColor: { value: CRIMSON },
          uRim: { value: LINE_LOOK.rim },
        },
        vertexShader: SPHERE_VERTEX,
        fragmentShader: RIM_FRAGMENT,
        transparent: true,
        depthWrite: false,
      }),
    };
  }, []);

  useFrame(() => {
    for (const layer of parts.layers) {
      const amount = layerVisibility(layer.show, zoom.current);
      layer.front.opacity = layer.frontOpacity * amount;
      layer.back.opacity = layer.backOpacity * amount;
      layer.front.visible = amount > 0.01;
      layer.back.visible = amount > 0.01;
    }
  });

  useEffect(
    () => () => {
      for (const layer of parts.layers) {
        layer.geometry.dispose();
        layer.front.dispose();
        layer.back.dispose();
      }
      parts.occluder.dispose();
      parts.rim.dispose();
    },
    [parts],
  );

  return (
    <>
      <mesh material={parts.occluder} renderOrder={0}>
        <sphereGeometry args={[RADIUS * 0.998, 72, 72]} />
      </mesh>
      <mesh material={parts.rim} renderOrder={1}>
        <sphereGeometry args={[RADIUS, 72, 72]} />
      </mesh>
      {parts.layers.map((layer) => (
        <group key={layer.name}>
          <lineSegments
            geometry={layer.geometry}
            material={layer.front}
            renderOrder={layer.order}
          />
          <lineSegments
            geometry={layer.geometry}
            material={layer.back}
            renderOrder={layer.order}
          />
        </group>
      ))}
    </>
  );
}

// ---------------------------------------------------------------- markers

function Marker({
  place,
  layer,
  active,
  index,
  reducedMotion,
  zoom,
}: {
  place: GlobePlace;
  layer: DetailLayer;
  active: boolean;
  index: number;
  reducedMotion: boolean;
  zoom: ZoomScale;
}) {
  const groupRef = useRef<Group>(null);
  const ringRef = useRef<Mesh>(null);
  const { position, quaternion } = useMemo(() => {
    const point = latLngToVector3(place.lat, place.lng, MARKER_ALTITUDE);
    return {
      position: point,
      quaternion: new Quaternion().setFromUnitVectors(
        new Vector3(0, 0, 1),
        point.clone().normalize(),
      ),
    };
  }, [place.lat, place.lng]);
  const size = markerSize(place);
  // Only the workshop and the chosen place pulse – the rest stays calm.
  const pulses = place.isHome || active;

  useFrame(({ clock }) => {
    const group = groupRef.current;
    if (group === null) {
      return;
    }
    // Same size on screen at every zoom; groups and towns swap smoothly.
    const visibility = layerVisibility(layer, zoom.current);
    group.visible = visibility > 0.01;
    group.scale.setScalar(zoom.current * visibility * (active ? 1.25 : 1));
    const ring = ringRef.current;
    if (ring === null) {
      return;
    }
    const material = ring.material as MeshBasicMaterial;
    if (reducedMotion) {
      ring.scale.setScalar(1.6);
      material.opacity = 0.4;
      return;
    }
    const phase = (clock.elapsedTime * 0.5 + index * 0.37) % 1;
    ring.scale.setScalar(1 + phase * 2.6);
    material.opacity = (1 - phase) * 0.6;
  });

  return (
    <group ref={groupRef} position={position} quaternion={quaternion}>
      <mesh>
        <circleGeometry args={[size, 32]} />
        <meshBasicMaterial
          color={place.isHome ? WHITE : CRIMSON}
          transparent
          depthWrite={false}
        />
      </mesh>
      {place.isHome ? null : (
        <mesh>
          <ringGeometry args={[size, size * 1.22, 48]} />
          <meshBasicMaterial color={WHITE} transparent depthWrite={false} />
        </mesh>
      )}
      {pulses ? (
        <mesh ref={ringRef}>
          <ringGeometry args={[size * 1.3, size * 1.45, 48]} />
          <meshBasicMaterial color={WHITE} transparent depthWrite={false} />
        </mesh>
      ) : null}
      {active ? (
        <mesh>
          <ringGeometry args={[size * 1.75, size * 1.95, 48]} />
          <meshBasicMaterial
            color={WHITE}
            transparent
            opacity={0.95}
            depthWrite={false}
          />
        </mesh>
      ) : null}
    </group>
  );
}

// ------------------------------------------------------------------- arcs

/** Great-circle arc lifted above the surface, from `from` to `to`. */
function arcPoints(from: Vector3, to: Vector3, segments = 48) {
  const start = from.clone().normalize();
  const end = to.clone().normalize();
  const angle = start.angleTo(end);
  const sinAngle = Math.sin(angle);
  // capped, so a long arc (Shenzhen – Wrocław) doesn't rise past the edge of the canvas
  const lift = 0.004 + Math.min(angle * 0.32, 0.08);
  return Array.from({ length: segments + 1 }, (_, step) => {
    const t = step / segments;
    const point =
      sinAngle < 1e-6
        ? start.clone()
        : start
            .clone()
            .multiplyScalar(Math.sin((1 - t) * angle) / sinAngle)
            .add(end.clone().multiplyScalar(Math.sin(t * angle) / sinAngle));
    return point
      .normalize()
      .multiplyScalar(
        RADIUS * (MARKER_ALTITUDE + lift * Math.sin(Math.PI * t)),
      );
  });
}

/** Length of a polyline. */
function pathLength(points: Vector3[]) {
  let length = 0;
  for (let index = 1; index < points.length; index += 1) {
    length += points[index].distanceTo(points[index - 1]);
  }
  return length;
}

/** Length of an arc's pulse on the whole-globe view (globe radius = 1). */
const PULSE_LENGTH = 0.06;

interface DashMaterial {
  dashSize: number;
  gapSize: number;
  dashOffset: number;
}

/** A line from every town to the workshop, with a pulse running along it. */
function Arcs({
  markers,
  reducedMotion,
  zoom,
}: {
  markers: GlobeMarker[];
  reducedMotion: boolean;
  zoom: ZoomScale;
}) {
  const dashedRef = useRef<Group>(null);
  const arcs = useMemo(() => {
    const home = latLngToVector3(TEAM_LOCATION.lat, TEAM_LOCATION.lng);
    return markers
      .filter(({ place, layer }) => layer !== "far" && !place.isHome)
      .map(({ place }) => {
        const points = arcPoints(latLngToVector3(place.lat, place.lng), home);
        return { id: place.id, points, length: pathLength(points) };
      });
  }, [markers]);

  useFrame((_, delta) => {
    if (dashedRef.current === null) {
      return;
    }
    // One short pulse per arc, travelling from the partner to the workshop.
    // The pulse keeps the same length on screen at every zoom level, so long
    // arcs don't turn into red bars when the map is zoomed in.
    for (const [index, line] of dashedRef.current.children.entries()) {
      const { length } = arcs[index];
      const material = (line as unknown as { material: DashMaterial }).material;
      material.dashSize = Math.min(length * 0.3, PULSE_LENGTH * zoom.current);
      material.gapSize = length;
      if (!reducedMotion) {
        material.dashOffset -= delta * length * 0.45;
      }
    }
  });

  return (
    <>
      {arcs.map((arc) => (
        <Line
          key={arc.id}
          points={arc.points}
          color={WHITE}
          lineWidth={1}
          transparent
          opacity={0.16}
          depthWrite={false}
        />
      ))}
      <group ref={dashedRef}>
        {arcs.map((arc) => (
          <Line
            key={arc.id}
            points={arc.points}
            color={CRIMSON}
            lineWidth={2}
            dashed
            dashSize={Math.min(arc.length * 0.3, PULSE_LENGTH)}
            gapSize={arc.length}
            transparent
            opacity={0.95}
            depthWrite={false}
          />
        ))}
      </group>
    </>
  );
}

// --------------------------------------------------- rotation & picking

interface RigProps extends Omit<GlobeCanvasProps, "paused" | "zoom"> {
  zoom: GlobeZoom;
  markers: GlobeMarker[];
  zoomScale: ZoomScale;
  children: ReactNode;
}

function GlobeRig({
  markers: globeMarkerList,
  activeId,
  focusId,
  zoom: zoomLevel,
  reducedMotion,
  onHover,
  onSelect,
  tooltipRef,
  homeLabelRef,
  zoomScale: zoom,
  children,
}: RigProps) {
  const groupRef = useRef<Group>(null);
  const camera = useThree((state) => state.camera);
  const canvas = useThree((state) => state.gl.domElement);
  const size = useThree((state) => state.size);

  const resting = rotationFor(VIEWS.world.lat, VIEWS.world.lng);
  const motion = useRef({
    x: resting.x,
    y: resting.y,
    velocityX: 0,
    velocityY: 0,
    dragging: false,
    travelled: 0,
    lastX: 0,
    lastY: 0,
    lastInteraction: -Infinity,
    focusRequestedAt: -Infinity,
    hoverId: null as string | null,
  });

  const markers = useMemo(
    () =>
      globeMarkerList.map((marker) => ({
        ...marker,
        local: latLngToVector3(
          marker.place.lat,
          marker.place.lng,
          MARKER_ALTITUDE,
        ),
        size: markerSize(marker.place),
      })),
    [globeMarkerList],
  );
  const homePoint = useMemo(
    () =>
      latLngToVector3(TEAM_LOCATION.lat, TEAM_LOCATION.lng, MARKER_ALTITUDE),
    [],
  );

  // Latest callbacks/props for the native event listeners below.
  const latest = useRef({ onHover, onSelect, focusId });
  latest.current = { onHover, onSelect, focusId };

  useEffect(() => {
    motion.current.focusRequestedAt = performance.now() / 1000;
  }, [focusId]);

  useEffect(() => {
    const world = new Vector3();
    const toCamera = new Vector3();

    /** Screen position (CSS px) of a point on the globe and whether it faces the viewer. */
    const project = (local: Vector3) => {
      const group = groupRef.current;
      if (group === null) {
        return null;
      }
      world.copy(local).applyMatrix4(group.matrixWorld);
      toCamera.copy(camera.position).sub(world).normalize();
      const facing = world.clone().normalize().dot(toCamera);
      const ndc = world.clone().project(camera);
      const rect = canvas.getBoundingClientRect();
      const x = ((ndc.x + 1) / 2) * rect.width;
      const y = ((1 - ndc.y) / 2) * rect.height;
      return {
        x,
        y,
        facing,
        inLens: inLens(x, y, rect.width, rect.height),
        // Scale at the front of the globe (distance to camera minus radius).
        pixelsPerUnit:
          rect.height /
          2 /
          Math.tan((CAMERA_FOV * Math.PI) / 360) /
          (camera.position.z - RADIUS),
      };
    };

    const pick = (event: PointerEvent, slack: number) => {
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      let best: { id: string; distance: number } | null = null;
      for (const marker of markers) {
        const point = project(marker.local);
        if (
          point === null ||
          point.facing < 0.2 ||
          !point.inLens ||
          layerVisibility(marker.layer, zoom.current) < 0.5
        ) {
          continue;
        }
        const reach = Math.max(
          14,
          marker.size * zoom.current * point.pixelsPerUnit + slack,
        );
        const distance = Math.hypot(point.x - x, point.y - y);
        if (distance <= reach && (best === null || distance < best.distance)) {
          best = { id: marker.place.id, distance };
        }
      }
      return best?.id ?? null;
    };

    const setHover = (id: string | null) => {
      if (motion.current.hoverId !== id) {
        motion.current.hoverId = id;
        latest.current.onHover(id);
      }
      canvas.style.cursor = id === null ? "grab" : "pointer";
    };

    const onPointerDown = (event: PointerEvent) => {
      const state = motion.current;
      state.dragging = true;
      state.travelled = 0;
      state.lastX = event.clientX;
      state.lastY = event.clientY;
      state.velocityX = 0;
      state.velocityY = 0;
      canvas.setPointerCapture(event.pointerId);
    };

    const onPointerMove = (event: PointerEvent) => {
      const state = motion.current;
      if (!state.dragging) {
        if (event.pointerType === "mouse") {
          setHover(pick(event, 6));
        }
        return;
      }
      const rect = canvas.getBoundingClientRect();
      // Slower when zoomed in, so the map follows the finger.
      const speed = (2.6 * Math.max(zoom.current, 0.02)) / rect.height;
      const dx = event.clientX - state.lastX;
      const dy = event.clientY - state.lastY;
      state.lastX = event.clientX;
      state.lastY = event.clientY;
      state.travelled += Math.abs(dx) + Math.abs(dy);
      state.velocityY = dx * speed;
      state.velocityX = dy * speed;
      state.y += state.velocityY;
      state.x = Math.min(1.3, Math.max(-0.4, state.x + state.velocityX));
      state.lastInteraction = performance.now() / 1000;
      if (state.travelled > 4) {
        canvas.style.cursor = "grabbing";
      }
    };

    const onPointerUp = (event: PointerEvent) => {
      const state = motion.current;
      if (!state.dragging) {
        return;
      }
      state.dragging = false;
      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
      if (state.travelled < 6) {
        // A click / tap, not a drag.
        state.velocityX = 0;
        state.velocityY = 0;
        latest.current.onSelect(pick(event, 12));
      }
      canvas.style.cursor =
        motion.current.hoverId === null ? "grab" : "pointer";
    };

    const onPointerLeave = () => {
      if (!motion.current.dragging) {
        setHover(null);
      }
    };

    // Horizontal drags turn the globe; vertical swipes still scroll the page.
    canvas.style.touchAction = "pan-y";
    canvas.style.cursor = "grab";
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("pointerleave", onPointerLeave);
    return () => {
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [camera, canvas, markers, zoom]);

  const scratch = useMemo(() => new Vector3(), []);
  const scratchNormal = useMemo(() => new Vector3(), []);

  /** Moves an HTML overlay (tooltip, label) onto a point of the globe. */
  const placeOverlay = (
    element: HTMLDivElement | null,
    local: Vector3 | undefined,
  ) => {
    const group = groupRef.current;
    if (element === null || group === null || local === undefined) {
      return;
    }
    scratch.copy(local).applyMatrix4(group.matrixWorld);
    scratchNormal.copy(scratch).normalize();
    const facing = scratchNormal.dot(
      camera.position.clone().sub(scratch).normalize(),
    );
    scratch.project(camera);
    const x = ((scratch.x + 1) / 2) * size.width;
    const y = ((1 - scratch.y) / 2) * size.height;
    const shown = facing > 0.25 && inLens(x, y, size.width, size.height);
    element.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    element.style.opacity = shown ? "1" : "0";
    element.dataset.side = x > size.width * 0.55 ? "left" : "right";
    element.dataset.hidden = shown ? "false" : "true";
  };

  useFrame(({ clock }, delta) => {
    const group = groupRef.current;
    if (group === null) {
      return;
    }
    const state = motion.current;
    const now = performance.now() / 1000;
    const step = Math.min(1, delta * 2.4);

    // Zoom: move the camera, keep markers about the same size on screen.
    const distance = ZOOM_DISTANCE[zoomLevel];
    camera.position.z = reducedMotion
      ? distance
      : camera.position.z +
        (distance - camera.position.z) * Math.min(1, delta * 1.8);
    zoom.current = (camera.position.z - RADIUS) / (CAMERA_DISTANCE - RADIUS);

    if (!state.dragging) {
      state.y += state.velocityY;
      state.x = Math.min(1.3, Math.max(-0.4, state.x + state.velocityX));
      state.velocityX *= 0.9;
      state.velocityY *= 0.9;

      const focus = markers.find(
        (marker) => marker.place.id === latest.current.focusId,
      )?.place;
      const focusIsNewer = state.focusRequestedAt > state.lastInteraction;
      // The globe holds still while the pointer is on a point.
      const idle =
        now - state.lastInteraction > IDLE_SECONDS && state.hoverId === null;
      if ((focus !== undefined && focusIsNewer) || idle) {
        const view = VIEWS[zoomLevel];
        const target =
          focus === undefined
            ? rotationFor(view.lat, view.lng)
            : rotationFor(focus.lat, focus.lng);
        const sway =
          focus === undefined && !reducedMotion
            ? Math.sin(clock.elapsedTime * 0.18) * SWAY[zoomLevel]
            : 0;
        state.y += angleDelta(state.y, target.y + sway) * step;
        state.x += (target.x - state.x) * step;
      }
    }

    group.rotation.set(state.x, state.y, 0);
    group.updateMatrixWorld();

    const active = markers.find((marker) => marker.place.id === activeId);
    placeOverlay(tooltipRef.current, active?.local);
    placeOverlay(homeLabelRef.current, homePoint);
  });

  return <group ref={groupRef}>{children}</group>;
}

export function GlobeCanvas(props: GlobeCanvasProps) {
  const { clusters, activeId, paused, reducedMotion } = props;
  const zoom = useRef(1);
  const markers = useMemo(() => globeMarkers(clusters), [clusters]);
  return (
    <Canvas
      camera={{
        fov: CAMERA_FOV,
        position: [0, 0, CAMERA_DISTANCE],
        near: 0.02,
        far: 20,
      }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true }}
      frameloop={paused ? "never" : "always"}
      aria-hidden="true"
    >
      <GlobeRig {...props} markers={markers} zoomScale={zoom}>
        <LineEarth zoom={zoom} />
        <Arcs markers={markers} reducedMotion={reducedMotion} zoom={zoom} />
        {markers.map(({ place, layer }, index) => (
          <Marker
            key={place.id}
            place={place}
            layer={layer}
            index={index}
            // A group's main town stands in for the group when zoomed in.
            active={
              activeId !== null &&
              (place.id === activeId || place.id === `town:${activeId}`)
            }
            reducedMotion={reducedMotion}
            zoom={zoom}
          />
        ))}
      </GlobeRig>
    </Canvas>
  );
}
