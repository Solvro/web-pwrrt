/**
 * The surroundings of each station, built from lines and points (no model files): the race track, the lidar
 * points that make a track of cones, the stage and the fireworks. Used only by the live drawing
 * (division-scene-3d.tsx), which the recordings are made from.
 *
 * Units are the car model's (1 = 10 cm): the car stands at the origin, its front towards +x, its right side
 * towards +z, its wheels on the ground at y = -height / 2. Each vertex has a key from 0 to 1: when it is
 * drawn as the station draws itself in (the white band runs along the keys).
 */

export interface PropSet {
  kind: "lines" | "points";
  /** bright: the lines' crimson; dim: the ground's colour (like the rings on the landing page). */
  tone: "bright" | "dim";
  /** Distance from the car (on the ground) where the set starts to fade, and where it is gone. */
  fade: [number, number];
  positions: number[];
  keys: number[];
}

export interface CarBox {
  length: number;
  width: number;
  height: number;
}

type V3 = [number, number, number];

class Props {
  private readonly sets = new Map<string, PropSet>();

  set(kind: PropSet["kind"], tone: PropSet["tone"], fade: [number, number]) {
    const id = `${kind}-${tone}-${String(fade[0])}-${String(fade[1])}`;
    let found = this.sets.get(id);
    if (found === undefined) {
      found = { kind, tone, fade, positions: [], keys: [] };
      this.sets.set(id, found);
    }
    return found;
  }

  static line(set: PropSet, a: V3, b: V3, ka: number, kb = ka) {
    set.positions.push(...a, ...b);
    set.keys.push(ka, kb);
  }

  static polyline(set: PropSet, points: V3[], keys: number[]) {
    for (let index = 1; index < points.length; index++) {
      Props.line(
        set,
        points[index - 1],
        points[index],
        keys[index - 1],
        keys[index],
      );
    }
  }

  static point(set: PropSet, p: V3, k: number) {
    set.positions.push(...p);
    set.keys.push(k);
  }

  all() {
    return [...this.sets.values()];
  }
}

/** Where a point lands in a station's frame as filmed from there: -1..1 across (left to right) and up. */
export type Frame = (p: V3) => [number, number];

/** A number from 0 to 1 that looks random but is the same every time (n: which one). */
const hash = (n: number) => Math.abs(Math.sin(n * 12.9898) * 43_758.5453) % 1;

/** Below this length (in the model's units) a line is kept whole or left out, never shortened. */
const SHORT = 12;

/**
 * Draws so that lines end inside the frame, each at a place of its own, instead of all running off its
 * edges. A line keeps its longest stretch inside the frame, then each of its ends is pulled in to a margin
 * of its own (0.66 to 0.96 of the way from the middle of the frame to its edge). Short lines and points are
 * kept whole or left out, by the same margins.
 */
class InFrame {
  private count = 0;

  constructor(private readonly frame: Frame) {}

  private margin() {
    this.count++;
    return 0.66 + 0.3 * hash(this.count);
  }

  private within(p: V3, margin: number) {
    const [x, y] = this.frame(p);
    return Math.abs(x) <= margin && Math.abs(y) <= margin;
  }

  polyline(set: PropSet, points: V3[], keys: number[]) {
    // a point every 2 units at most, so an end can land anywhere
    const dense: V3[] = [];
    const denseKeys: number[] = [];
    let length = 0;
    for (let index = 0; index < points.length; index++) {
      if (index > 0) {
        const a = points[index - 1];
        const b = points[index];
        const span = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
        length += span;
        const steps = Math.ceil(span / 2);
        for (let step = 1; step < steps; step++) {
          const t = step / steps;
          dense.push([
            a[0] + (b[0] - a[0]) * t,
            a[1] + (b[1] - a[1]) * t,
            a[2] + (b[2] - a[2]) * t,
          ]);
          denseKeys.push(keys[index - 1] + (keys[index] - keys[index - 1]) * t);
        }
      }
      dense.push(points[index]);
      denseKeys.push(keys[index]);
    }
    if (length < SHORT) {
      const margin = this.margin();
      if (points.every((p) => this.within(p, margin))) {
        Props.polyline(set, points, keys);
      }
      return;
    }
    // the longest stretch inside the frame
    let first = 0;
    let last = -1;
    let from = -1;
    for (let index = 0; index <= dense.length; index++) {
      const inside = index < dense.length && this.within(dense[index], 1);
      if (inside && from < 0) {
        from = index;
      }
      if (!inside && from >= 0) {
        if (index - 1 - from > last - first) {
          first = from;
          last = index - 1;
        }
        from = -1;
      }
    }
    const start = this.margin();
    const end = this.margin();
    while (first <= last && !this.within(dense[first], start)) {
      first++;
    }
    while (last >= first && !this.within(dense[last], end)) {
      last--;
    }
    if (last > first) {
      Props.polyline(
        set,
        dense.slice(first, last + 1),
        denseKeys.slice(first, last + 1),
      );
    }
  }

  line(set: PropSet, a: V3, b: V3, ka: number, kb = ka) {
    this.polyline(set, [a, b], [ka, kb]);
  }

  /** Points (people in the stands) keep further in than lines, so none float above the lines that end. */
  point(set: PropSet, p: V3, k: number) {
    if (this.within(p, this.margin() * 0.88)) {
      Props.point(set, p, k);
    }
  }

  /** Whether all of these points are well inside the frame. */
  fits(points: V3[], margin = 0.95) {
    return points.every((p) => this.within(p, margin));
  }
}

/** A point on a path along the ground: where it is, which way it goes (radians, 0 = +x) and how far along. */
interface PathPoint {
  x: number;
  z: number;
  heading: number;
  s: number;
}

type PathPart = { straight: number } | { turn: number; radius: number };

/** A path that starts at x = start (z = 0) heading +x, so it passes under the car at s = 0. Turns in
 * degrees, + to the right (towards +z). Sampled every `step` units. */
function path(start: number, parts: PathPart[], step = 2): PathPoint[] {
  const points: PathPoint[] = [{ x: start, z: 0, heading: 0, s: start }];
  let { x, z, heading, s } = points[0];
  for (const part of parts) {
    if ("straight" in part) {
      const count = Math.ceil(part.straight / step);
      for (let index = 1; index <= count; index++) {
        const d = part.straight / count;
        x += Math.cos(heading) * d;
        z += Math.sin(heading) * d;
        s += d;
        points.push({ x, z, heading, s });
      }
    } else {
      const angle = (part.turn * Math.PI) / 180;
      const length = Math.abs(angle) * part.radius;
      const count = Math.ceil(length / step);
      for (let index = 1; index <= count; index++) {
        const d = length / count;
        const turn = angle / count;
        // move along the chord of this bit of the arc
        const mid = heading + turn / 2;
        const chord = 2 * part.radius * Math.sin(Math.abs(turn) / 2);
        x += Math.cos(mid) * chord;
        z += Math.sin(mid) * chord;
        heading += turn;
        s += d;
        points.push({ x, z, heading, s });
      }
    }
  }
  return points;
}

/** The point at `offset` to the right of the path (negative: to the left). */
const beside = (p: PathPoint, offset: number, y: number): V3 => [
  p.x - Math.sin(p.heading) * offset,
  y,
  p.z + Math.cos(p.heading) * offset,
];

/** Points of a path between two distances along it. */
const between = (points: PathPoint[], from: number, to: number) =>
  points.filter((p) => p.s >= from && p.s <= to);

/** The point nearest to distance s along the path. */
const at = (points: PathPoint[], s: number) =>
  points.reduce((best, p) =>
    Math.abs(p.s - s) < Math.abs(best.s - s) ? p : best,
  );

const TRACK_START = -210;
const TRACK = path(TRACK_START, [
  { straight: 240 },
  { turn: -105, radius: 75 },
  { straight: 170 },
]);
const TRACK_END = TRACK.at(-1)?.s ?? 0;

/**
 * When a point at distance s along the race track is drawn (s = x on the straight under the car): behind the car
 * quickly, under the car as slowly as the car on the landing page (0.12 to 0.8, in step with the car's own
 * drawing), then on into the bend.
 */
function trackKey(car: CarBox, s: number) {
  const front = car.length * 0.6;
  if (s < -front) {
    return (0.12 * (s - TRACK_START)) / (-front - TRACK_START);
  }
  if (s <= front) {
    return 0.12 + (0.68 * (s + front)) / (2 * front);
  }
  return 0.8 + (0.2 * (s - front)) / (TRACK_END - front);
}

/**
 * Mechanical: the car (no driver) on a race track, grandstands across the track. The track is drawn from behind
 * the car to its front and on into the bend ahead, in step with the car itself (trackKey). Its lines end inside
 * the station's frame, each at its own place (InFrame).
 */
export function trackProps(car: CarBox, frame: Frame): PropSet[] {
  const props = new Props();
  const draw = new InFrame(frame);
  const ground = -car.height / 2 + 0.05;
  const half = 22;
  const start = TRACK_START;
  const points = TRACK;
  const end = TRACK_END;
  const key = (s: number) => trackKey(car, s);
  const fade: [number, number] = [150, 270];
  const bright = props.set("lines", "bright", fade);
  const dim = props.set("lines", "dim", fade);

  const along = (set: PropSet, offset: number, part = points, y = ground) => {
    draw.polyline(
      set,
      part.map((p) => beside(p, offset, y)),
      part.map((p) => key(p.s)),
    );
  };
  // track edges (painted lines: two strokes), grass edges further out
  for (const edge of [-half, -half + 0.8, half - 0.8, half]) {
    along(bright, edge);
  }
  along(dim, -half - 18);
  along(dim, half + 18);
  // dashed lines along the asphalt
  for (const offset of [-half / 2, 0, half / 2]) {
    for (let s = start; s < end; s += 14) {
      along(dim, offset, between(points, s, s + 6));
    }
  }

  // kerbs: blocks along an edge, every other one hatched at 45 degrees
  const kerb = (from: number, to: number, side: -1 | 1) => {
    const inner = side * half;
    const outer = side * (half + 5);
    let index = 0;
    for (let s = from; s < to; s += 5, index++) {
      const a = at(points, s);
      const b = at(points, s + 5);
      draw.line(
        bright,
        beside(a, inner, ground),
        beside(a, outer, ground),
        key(a.s),
      );
      along(bright, outer, between(points, s, s + 5));
      if (index % 2 === 0) {
        draw.line(
          bright,
          beside(a, inner, ground),
          beside(b, outer, ground),
          key(a.s),
          key(b.s),
        );
      }
    }
    const last = at(points, to);
    draw.line(
      bright,
      beside(last, inner, ground),
      beside(last, outer, ground),
      key(last.s),
    );
  };
  const bend = 30;
  const bendEnd = bend + (105 * Math.PI * 75) / 180;
  kerb(bend - 25, bend + 40, 1);
  kerb(bend + 25, bendEnd - 20, -1);
  kerb(bendEnd - 50, bendEnd + 25, 1);

  // the start/finish line, crossing the track under the car: two rows of squares, every other one hatched.
  // Drawn whole or not at all (a piece of it reads as clutter).
  const line = -4;
  const square = (2 * half) / 11;
  const finish: [V3, V3, number, number][] = [];
  const stroke = (a: PathPoint, from: number, b: PathPoint, to: number) => {
    finish.push([
      beside(a, from, ground),
      beside(b, to, ground),
      key(a.s),
      key(b.s),
    ]);
  };
  for (let row = 0; row <= 2; row++) {
    const p = at(points, line + row * square);
    stroke(p, -half, p, half);
  }
  for (let column = 0; column <= 11; column++) {
    const offset = -half + column * square;
    stroke(at(points, line), offset, at(points, line + 2 * square), offset);
  }
  for (let row = 0; row < 2; row++) {
    for (let column = 0; column < 11; column++) {
      if ((row + column) % 2 === 0) {
        const offset = -half + column * square;
        stroke(
          at(points, line + row * square),
          offset,
          at(points, line + (row + 1) * square),
          offset + square,
        );
      }
    }
  }
  if (draw.fits(finish.flatMap(([a, b]) => [a, b]))) {
    for (const [a, b, ka, kb] of finish) {
      Props.line(bright, a, b, ka, kb);
    }
  }

  // grandstands across the track (the background, seen from the camera): tiers of seats with people on
  // them, a roof on columns at the back, a catch fence along the track in front
  const crowd = props.set("points", "dim", fade);
  const stand = (from: number, to: number, side: -1 | 1) => {
    const near = half + 26;
    const tiers = 8;
    const depth = 3.2;
    const rise = 2.4;
    const far = near + tiers * depth;
    const top = tiers * rise;
    const roof = top + 12;
    const eave = near + 7;
    const part = between(points, from, to);
    for (let tier = 0; tier < tiers; tier++) {
      // the front edge of each tier's seats, and where its step starts
      along(
        bright,
        side * (near + tier * depth),
        part,
        ground + (tier + 1) * rise,
      );
      along(dim, side * (near + tier * depth), part, ground + tier * rise);
    }
    along(bright, side * far, part, ground + top);
    along(bright, side * far, part, ground + roof);
    along(bright, side * eave, part, ground + roof - 3);
    along(dim, side * far, part, ground);
    // the stand's profile every 16 units: the steps, the back wall, the roof
    for (let s = from; s <= to; s += 16) {
      const p = at(points, s);
      const profile: V3[] = [beside(p, side * near, ground)];
      for (let tier = 0; tier < tiers; tier++) {
        profile.push(
          beside(p, side * (near + tier * depth), ground + (tier + 1) * rise),
          beside(
            p,
            side * (near + (tier + 1) * depth),
            ground + (tier + 1) * rise,
          ),
        );
      }
      profile.push(
        beside(p, side * far, ground + roof),
        beside(p, side * eave, ground + roof - 3),
      );
      draw.polyline(
        s === from ? bright : dim,
        profile,
        profile.map(() => key(p.s)),
      );
      draw.line(
        dim,
        beside(p, side * far, ground),
        beside(p, side * far, ground + top),
        key(p.s),
      );
    }
    // people: a head over every seat that is taken (the same seats every time)
    for (let tier = 0; tier < tiers; tier++) {
      for (let s = from + 1; s < to; s += 1.4) {
        const taken =
          Math.abs(Math.sin(s * 12.9898 + tier * 78.233) * 43_758.5453) % 1;
        if (taken < 0.35) {
          continue;
        }
        const p = at(points, s);
        draw.point(
          crowd,
          beside(
            p,
            side * (near + tier * depth + depth * 0.6),
            ground + (tier + 1) * rise + 1.3,
          ),
          key(s),
        );
      }
    }
    // the catch fence: posts, two wires
    const fence = side * (half + 12);
    for (let s = from; s <= to; s += 6) {
      const p = at(points, s);
      draw.line(
        dim,
        beside(p, fence, ground),
        beside(p, fence, ground + 7),
        key(p.s),
      );
    }
    along(dim, fence, part, ground + 7);
    along(dim, fence, part, ground + 3.5);
  };
  stand(-170, 6, -1);

  return props.all();
}

/**
 * Electrical: what the car's lidar sees – rings of points on the ground and cones made of points, the cones
 * marking out a track as at the driverless events. Drawn outwards from the lidar.
 */
export function lidarProps(car: CarBox): PropSet[] {
  const props = new Props();
  const ground = -car.height / 2 + 0.05;
  const lidar = { x: 6, z: 0, height: 11 };
  const reach = 245;
  const key = (x: number, z: number) =>
    Math.hypot(x - lidar.x, z - lidar.z) / reach;
  const fade: [number, number] = [150, 250];
  const groundPoints = props.set("points", "dim", fade);
  const conePoints = props.set("points", "bright", fade);

  // rings on the ground, one per laser: steeper lasers hit the ground nearer
  const rings = 16;
  for (let ring = 0; ring < rings; ring++) {
    const angle = ((24 - (ring * (24 - 2.6)) / (rings - 1)) * Math.PI) / 180;
    const radius = lidar.height / Math.tan(angle);
    for (let a = 0; a < 720; a++) {
      const t = (a / 720) * Math.PI * 2;
      const x = lidar.x + Math.cos(t) * radius;
      const z = lidar.z + Math.sin(t) * radius;
      // nothing under the car
      if (Math.abs(x) < car.length * 0.58 && Math.abs(z) < car.width * 0.62) {
        continue;
      }
      Props.point(groundPoints, [x, ground, z], key(x, z));
    }
  }

  // the cones: blue on the left, yellow on the right at the events; here both crimson
  // a right-hand turn just ahead of the car (the car steers into it, see Station.steer)
  const turnFrom = 6;
  const turnTo = turnFrom + (100 * Math.PI * 40) / 180;
  const points = path(-120, [
    { straight: 120 + turnFrom },
    { turn: 100, radius: 40 },
    { straight: 120 },
  ]);
  const end = points.at(-1)?.s ?? 0;
  const base = 1.6;
  const tall = 4.5;
  for (let s = -116; s < end; s += s >= turnFrom && s < turnTo ? 10 : 15) {
    const p = at(points, s);
    for (const side of [-16, 16]) {
      const [cx, , cz] = beside(p, side, ground);
      // the side facing the lidar, scanned in lines up the cone
      const facing = Math.atan2(lidar.z - cz, lidar.x - cx);
      for (let line = 0; line < 9; line++) {
        const h = (line / 8) * tall * 0.92;
        const r = base * (1 - h / tall);
        for (let a = -5; a <= 5; a++) {
          const t = facing + (a / 5) * 1.35;
          const x = cx + Math.cos(t) * r;
          const z = cz + Math.sin(t) * r;
          Props.point(conePoints, [x, ground + h, z], key(x, z));
        }
      }
    }
  }
  return props.all();
}

/** On the stage: drawn outwards from under the car. */
const radialKey = (r: number) => (0.32 * r) / 30;

/**
 * Operations: the car on a round stage (the stage below the car's wheels, so the car stays where it is), rings
 * on the floor around it and fireworks behind. The stage spreads out from under the car, then the fireworks
 * go up and burst one after another.
 */
export function stageProps(car: CarBox, cameraAzimuth: number): PropSet[] {
  const props = new Props();
  const ground = -car.height / 2;
  const floor = ground - 8;
  const fade: [number, number] = [130, 220];
  const bright = props.set("lines", "bright", fade);
  const dim = props.set("lines", "dim", fade);

  const circle = (set: PropSet, r: number, y: number, wobble = 0, seed = 0) => {
    const points: V3[] = [];
    const keys: number[] = [];
    for (let a = 0; a <= 160; a++) {
      const t = (a / 160) * Math.PI * 2;
      const w =
        1 +
        wobble *
          (Math.sin(t * 3 + seed) * 0.6 + Math.sin(t * 5 - seed * 2) * 0.4);
      points.push([Math.cos(t) * r * w, y, Math.sin(t) * r * w]);
      keys.push(r < 30 ? radialKey(r) : 0.32 + (0.25 * (r - 36)) / 132);
    }
    Props.polyline(set, points, keys);
  };
  // the stage: a disc under the car on a wider step
  const top = 21;
  const step = 26;
  circle(bright, top, ground + 0.05);
  circle(bright, top, ground - 4);
  circle(bright, step, ground - 4);
  circle(bright, step, floor);
  circle(dim, top - 3, ground + 0.05);
  for (let a = 0; a < 48; a++) {
    const t = (a / 48) * Math.PI * 2;
    const c = Math.cos(t);
    const s = Math.sin(t);
    Props.line(
      dim,
      [c * top, ground, s * top],
      [c * top, ground - 4, s * top],
      radialKey(top),
    );
    Props.line(
      dim,
      [c * step, ground - 4, s * step],
      [c * step, floor, s * step],
      radialKey(step),
    );
  }
  // rings on the floor around the stage, like the ground on the landing page
  for (let ring = 0; ring < 7; ring++) {
    circle(dim, 36 + ring * 22, floor, 0.035, ring + 1);
  }

  // fireworks behind the car, as the camera sees it: a trail up from the ground, then a burst of rays
  const sparks = props.set("lines", "bright", [1e4, 2e4]);
  const trails = props.set("lines", "dim", [1e4, 2e4]);
  const tips = props.set("points", "bright", [1e4, 2e4]);
  const azimuth = (cameraAzimuth * Math.PI) / 180;
  const back: [number, number] = [-Math.sin(azimuth), -Math.cos(azimuth)];
  const across: [number, number] = [Math.cos(azimuth), -Math.sin(azimuth)];
  const bursts = [
    { behind: 130, side: -31, high: 24, radius: 13, start: 0.5 },
    { behind: 170, side: 10, high: 28, radius: 19, start: 0.58 },
    { behind: 120, side: 40, high: 26, radius: 13, start: 0.64 },
    { behind: 200, side: -20, high: 22, radius: 12, start: 0.7 },
    { behind: 180, side: 52, high: 42, radius: 15, start: 0.76 },
  ];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (const burst of bursts) {
    const cx = back[0] * burst.behind + across[0] * burst.side;
    const cz = back[1] * burst.behind + across[1] * burst.side;
    const cy = ground + burst.high;
    // the trail: from the floor, bending a little
    const trail: V3[] = [];
    const trailKeys: number[] = [];
    for (let index = 0; index <= 20; index++) {
      const u = index / 20;
      trail.push([
        cx + across[0] * 6 * (1 - u) ** 2,
        floor + (cy - floor) * u,
        cz + across[1] * 6 * (1 - u) ** 2,
      ]);
      trailKeys.push(burst.start - 0.18 + 0.18 * u);
    }
    Props.polyline(trails, trail, trailKeys);
    // the burst: rays in every direction, a spark at each end
    const rays = 40;
    for (let ray = 0; ray < rays; ray++) {
      const y = 1 - (2 * (ray + 0.5)) / rays;
      const r = Math.sqrt(1 - y * y);
      const t = ray * golden;
      const d: V3 = [Math.cos(t) * r, y, Math.sin(t) * r];
      const from: V3 = [
        cx + d[0] * burst.radius * 0.3,
        cy + d[1] * burst.radius * 0.3,
        cz + d[2] * burst.radius * 0.3,
      ];
      const to: V3 = [
        cx + d[0] * burst.radius,
        cy + d[1] * burst.radius,
        cz + d[2] * burst.radius,
      ];
      Props.line(sparks, from, to, burst.start + 0.05, burst.start + 0.22);
      Props.point(tips, to, burst.start + 0.22);
    }
  }
  return props.all();
}
