"use client";

import { useTranslations } from "next-intl";
import type { CSSProperties, ReactNode } from "react";
import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

import type { CompetitionKey } from "./parts";

/*
 * Line drawings of the seven competitions, in the landing car's crimson lines: the tracks seen from above
 * (the acceleration straight, the skid pad's figure eight, an autocross course, an endurance circuit with
 * the driver change) and, for the static events, a cost sheet with a nut and a bolt, a front view of the
 * suspension, a presentation screen with a stopwatch. They draw themselves in once scrolled into view
 * (.fs-drawing in globals.css). A track is two strokes of one path: a wide crimson one and a narrower black
 * one on top, which leaves the two edges; so the drawings need a black background.
 */

export const CRIMSON = "#af1d29";
export const DIM = "#5b4a4c";
const CONE = "#8c8283";
const LABEL = "#d9d9d9";
const BLACK = "#000000";

const rad = (degrees: number) => (degrees * Math.PI) / 180;
// one decimal, so the server's and the browser's numbers come out the same
const f = (value: number) => (Math.round(value * 10) / 10).toString();

type Step = { straight: number } | { turn: number; radius: number };

/**
 * A course driven like a car: straights and arcs (`turn` in degrees, positive to the right), from `start`
 * heading `heading` degrees (0 = right, 90 = down). Returns the SVG path and cones along both edges.
 */
function course(
  start: { x: number; y: number },
  heading: number,
  steps: Step[],
  { width, spacing }: { width: number; spacing: number },
) {
  let { x, y } = start;
  let h = heading;
  let d = `M${f(x)} ${f(y)}`;
  // points every unit along the middle of the track, with the heading there
  const middle: { x: number; y: number; h: number }[] = [];
  for (const step of steps) {
    if ("straight" in step) {
      for (let s = 0; s < step.straight; s += 1) {
        middle.push({
          x: x + Math.cos(rad(h)) * s,
          y: y + Math.sin(rad(h)) * s,
          h,
        });
      }
      x += Math.cos(rad(h)) * step.straight;
      y += Math.sin(rad(h)) * step.straight;
      d += ` L${f(x)} ${f(y)}`;
    } else {
      const sign = Math.sign(step.turn);
      const cx = x + Math.cos(rad(h + sign * 90)) * step.radius;
      const cy = y + Math.sin(rad(h + sign * 90)) * step.radius;
      const length = (Math.abs(step.turn) / 180) * Math.PI * step.radius;
      for (let s = 0; s < length; s += 1) {
        const a = h + (step.turn * s) / length;
        middle.push({
          x: cx + Math.cos(rad(a - sign * 90)) * step.radius,
          y: cy + Math.sin(rad(a - sign * 90)) * step.radius,
          h: a,
        });
      }
      h += step.turn;
      x = cx + Math.cos(rad(h - sign * 90)) * step.radius;
      y = cy + Math.sin(rad(h - sign * 90)) * step.radius;
      d += ` A${f(step.radius)} ${f(step.radius)} 0 ${Math.abs(step.turn) > 180 ? "1" : "0"} ${sign > 0 ? "1" : "0"} ${f(x)} ${f(y)}`;
    }
  }
  const cones: { x: string; y: string; at: number }[] = [];
  const offset = width / 2 + 5;
  for (let index = 0; index < middle.length; index += spacing) {
    const point = middle[index];
    for (const side of [-1, 1]) {
      cones.push({
        x: f(point.x + Math.cos(rad(point.h + 90)) * offset * side),
        y: f(point.y + Math.sin(rad(point.h + 90)) * offset * side),
        at: index / middle.length,
      });
    }
  }
  return { d, cones, end: { x, y, h } };
}

const DRAW_SECONDS = 1.8;

/** The props that make a stroke draw itself in (see .fs-line), starting `delay` seconds after the rest. */
export const line = (delay = 0) => ({
  pathLength: 1,
  className: "fs-line",
  style:
    delay > 0
      ? ({ transitionDelay: `${f(delay)}s` } as CSSProperties)
      : undefined,
});
export const fade = (delay: number) => ({
  className: "fs-fade",
  style: { transitionDelay: `${delay.toFixed(2)}s` } as CSSProperties,
});

/** A track: its two edges, drawn together. */
function Track({ d, width }: { d: string; width: number }) {
  return (
    <>
      <path d={d} {...line()} stroke={CRIMSON} strokeWidth={width + 3} />
      <path d={d} {...line()} stroke={BLACK} strokeWidth={width} />
    </>
  );
}

function Cones({ cones }: { cones: { x: string; y: string; at: number }[] }) {
  return cones.map((cone) => (
    <circle
      key={`${cone.x} ${cone.y}`}
      cx={cone.x}
      cy={cone.y}
      r={2.2}
      fill={CONE}
      {...fade(0.2 + cone.at * DRAW_SECONDS)}
    />
  ));
}

function Label({
  x,
  y,
  size = 14,
  anchor = "middle",
  delay = DRAW_SECONDS * 0.8,
  children,
}: {
  x: number;
  y: number;
  size?: number;
  anchor?: "start" | "middle" | "end";
  delay?: number;
  children: ReactNode;
}) {
  return (
    <text
      x={x}
      y={y}
      fill={LABEL}
      fontSize={size}
      textAnchor={anchor}
      className="font-monument-extended fs-fade uppercase"
      style={{ transitionDelay: `${f(delay)}s` }}
    >
      {children}
    </text>
  );
}

/** A start or finish line in squares across a track running left to right or up and down. */
function Chequer({
  x,
  y,
  across,
  size,
  vertical = true,
  delay = DRAW_SECONDS,
}: {
  x: number;
  y: number;
  across: number;
  size: number;
  vertical?: boolean;
  delay?: number;
}) {
  const squares: ReactNode[] = [];
  for (let row = 0; row < across; row += 1) {
    for (let column = 0; column < 2; column += 1) {
      if ((row + column) % 2 === 0) {
        squares.push(
          <rect
            key={`${f(row)} ${f(column)}`}
            x={vertical ? x + column * size : x + row * size}
            y={vertical ? y + row * size : y + column * size}
            width={size}
            height={size}
            fill={CRIMSON}
          />,
        );
      }
    }
  }
  return <g {...fade(delay)}>{squares}</g>;
}

/** Dimension line with 45-degree ticks at both ends, like on a technical drawing. */
function Dimension({
  from,
  to,
  y,
  delay = DRAW_SECONDS * 0.6,
}: {
  from: number;
  to: number;
  y: number;
  delay?: number;
}) {
  return (
    <g stroke={DIM} strokeWidth={1.2}>
      <path d={`M${f(from)} ${f(y)} H${f(to)}`} {...line(delay)} />
      <path
        d={`M${f(from - 6)} ${f(y + 6)} L${f(from + 6)} ${f(y - 6)}`}
        {...line(delay)}
      />
      <path
        d={`M${f(to - 6)} ${f(y + 6)} L${f(to + 6)} ${f(y - 6)}`}
        {...line(delay)}
      />
    </g>
  );
}

// ---------------------------------------------------------------------------------------------------------
// the four dynamic events: tracks from above

function Acceleration({ fact1, fact2 }: Facts) {
  const track = course({ x: 50, y: 180 }, 0, [{ straight: 540 }], {
    width: 64,
    spacing: 45,
  });
  return (
    <>
      <Track d={track.d} width={64} />
      <Cones cones={track.cones} />
      <path d="M50 146 V214" stroke={CRIMSON} strokeWidth={1.5} {...line()} />
      <Chequer x={548} y={148} across={4} size={16} />
      {/* the car on the start line, from above */}
      <g
        transform="translate(60 180) scale(1.7)"
        stroke={CRIMSON}
        strokeWidth={0.8}
      >
        <path d="M0 -14 h6 v28 h-6 z" {...line(0.1)} />
        <path d="M8 -7 H28 L46 -3 V3 L28 7 H8 Z" {...line(0.1)} />
        <path d="M18 -3 h8 v6 h-8 z" {...line(0.2)} />
        <path d="M10 -14 h10 v5 h-10 z M10 9 h10 v5 h-10 z" {...line(0.2)} />
        <path d="M32 -13 h10 v5 h-10 z M32 8 h10 v5 h-10 z" {...line(0.2)} />
        <path d="M46 -13 h4 v26 h-4 z" {...line(0.1)} />
      </g>
      {/* two attempts: two arrows along the straight */}
      <g stroke={DIM} strokeWidth={1.2}>
        <path d="M70 84 H330 M322 76 L330 84 L322 92" {...line(0.3)} />
        <path d="M70 108 H330 M322 100 L330 108 L322 116" {...line(0.5)} />
      </g>
      <Label x={348} y={101} size={13} anchor="start">
        {fact2}
      </Label>
      {/* 75 m */}
      <g stroke={DIM} strokeWidth={1.2}>
        <path d="M50 218 V292 M590 218 V292" {...line(0.6)} />
      </g>
      <Dimension from={50} to={590} y={284} />
      <Label x={320} y={270} size={16}>
        {fact1}
      </Label>
    </>
  );
}

function SkidPad() {
  // to scale, 12 units a metre: circle centres 18.25 m apart, the 3 m lane between 15.25 m and 21.25 m circles
  const left = { x: 210.5, y: 180 };
  const right = { x: 429.5, y: 180 };
  const r = 109.5;
  // the right circle clockwise from the middle, then the left one anticlockwise, like the cars drive them
  const rightLoop = `M320 180 A${f(r)} ${f(r)} 0 1 1 539 180 A${f(r)} ${f(r)} 0 1 1 320 180`;
  const leftLoop = `M320 180 A${f(r)} ${f(r)} 0 1 0 101 180 A${f(r)} ${f(r)} 0 1 0 320 180`;
  const lane = "M320 345 V15";
  const cones: { x: string; y: string; at: number }[] = [];
  for (const centre of [left, right]) {
    const other = centre === left ? right : left;
    for (let a = 0; a < 360; a += 20) {
      cones.push({
        x: f(centre.x + Math.cos(rad(a)) * 88),
        y: f(centre.y + Math.sin(rad(a)) * 88),
        at: a / 360,
      });
    }
    for (let a = 0; a < 360; a += 12) {
      const x = centre.x + Math.cos(rad(a)) * 131;
      const y = centre.y + Math.sin(rad(a)) * 131;
      // not inside the other circle's lane, and not on the way in and out
      if (
        Math.hypot(x - other.x, y - other.y) < 131 ||
        Math.abs(x - 320) < 24
      ) {
        continue;
      }
      cones.push({ x: f(x), y: f(y), at: a / 360 });
    }
  }
  return (
    <>
      {/* all the wide strokes first, then all the narrow ones: the lanes merge where they cross */}
      {[lane, rightLoop, leftLoop].map((d) => (
        <path key={d} d={d} {...line()} stroke={CRIMSON} strokeWidth={39} />
      ))}
      {[lane, rightLoop, leftLoop].map((d) => (
        <path key={d} d={d} {...line()} stroke={BLACK} strokeWidth={36} />
      ))}
      <Cones cones={cones} />
      {/* which way round: right circle clockwise, left one anticlockwise */}
      <g stroke={DIM} strokeWidth={1.5} fill="none">
        <path d="M424 64 L431 70.5 L424 77" {...line(0.8)} />
        <path d="M435 283 L428 289.5 L435 296" {...line(0.8)} />
        <path d="M216 64 L209 70.5 L216 77" {...line(0.8)} />
        <path d="M205 283 L212 289.5 L205 296" {...line(0.8)} />
      </g>
      <Chequer x={302} y={322} across={4} size={9} vertical={false} />
    </>
  );
}

function Autocross() {
  const track = course(
    { x: 40, y: 312 },
    0,
    [
      { straight: 30 },
      { turn: -35, radius: 34 },
      { turn: 70, radius: 34 },
      { turn: -70, radius: 34 },
      { turn: 70, radius: 34 },
      { turn: -35, radius: 34 },
      { straight: 30 },
      { turn: -90, radius: 45 },
      { straight: 20 },
      { turn: 90, radius: 35 },
      { straight: 100 },
      { turn: 90, radius: 30 },
      { turn: -180, radius: 26 },
      { straight: 130 },
      { turn: -90, radius: 40 },
      { straight: 60 },
      { turn: -45, radius: 30 },
      { straight: 30 },
      { turn: 45, radius: 30 },
      { straight: 160 },
      { turn: -90, radius: 40 },
      { straight: 40 },
      { turn: 90, radius: 34 },
      // back round to the start: one closed lap
      { straight: 80.4 },
      { turn: -180, radius: 43.6 },
    ],
    { width: 22, spacing: 20 },
  );
  return (
    <g transform="translate(36 -32) scale(1.104)">
      <Track d={`${track.d} Z`} width={22} />
      <Cones cones={track.cones} />
      {/* start and finish on the same line */}
      <Chequer x={50} y={300.9} across={3} size={7.4} />
    </g>
  );
}

function Endurance({ fact1, fact2 }: Facts) {
  const track = course(
    { x: 200, y: 300 },
    0,
    [
      { straight: 260 },
      { turn: -90, radius: 60 },
      { straight: 40 },
      { turn: -45, radius: 40 },
      { straight: 40 },
      { turn: 45, radius: 40 },
      { straight: 20 },
      { turn: -90, radius: 50 },
      { straight: 180 },
      { turn: -90, radius: 40 },
      { straight: 30 },
      { turn: 90, radius: 30 },
      { straight: 40 },
      { turn: -90, radius: 40 },
      { straight: 60 },
      { turn: -90, radius: 55 },
      { straight: 56.7 },
    ],
    { width: 22, spacing: 30 },
  );
  return (
    <g transform="translate(-29.6 -18.4) scale(1.15)">
      <Track d={`${track.d} Z`} width={22} />
      {/* the pit lane inside the main straight, with the box for the driver change */}
      <path
        d="M236 289 L258 267 H394 L416 289"
        stroke={CRIMSON}
        strokeWidth={1.2}
        {...line(0.9)}
      />
      <path
        d="M318 261 h24 v12 h-24 z"
        fill={CRIMSON}
        {...fade(DRAW_SECONDS)}
      />
      <Chequer x={150} y={289} across={3} size={7.4} />
      <Label x={330} y={248} size={9.5}>
        {fact2}
      </Label>
      <Label x={304} y={178} size={26}>
        {fact1}
      </Label>
    </g>
  );
}

// ---------------------------------------------------------------------------------------------------------
// the three static events: technical drawings

function Cost() {
  const rows = [106, 132, 158, 184, 210, 236, 262];
  const hexagon = Array.from({ length: 6 }, (_, index) => {
    const a = rad(index * 60);
    return `${f(455 + Math.cos(a) * 72)} ${f(132 + Math.sin(a) * 72)}`;
  });
  return (
    <>
      {/* the cost sheet */}
      <g stroke={CRIMSON} strokeWidth={1.5}>
        <path d="M70 36 H300 V324 H70 Z" {...line()} />
        <path d="M70 80 H300" {...line(0.3)} />
        <path d="M90 58 H200" strokeWidth={3} {...line(0.4)} />
        <path d="M70 284 H300 M70 289 H300" {...line(0.9)} />
        <path d="M244 306 H286" strokeWidth={3} {...line(1.1)} />
      </g>
      <g stroke={DIM} strokeWidth={1.2}>
        <path d="M230 80 V284" {...line(0.4)} />
        {rows.map((y, index) => (
          <path
            key={y}
            d={`M90 ${f(y)} H${f(150 + ((index * 37) % 60))} M${f(262 - ((index * 13) % 18))} ${f(y)} H286`}
            {...line(0.4 + index * 0.08)}
          />
        ))}
      </g>
      {/* a nut from above: the thread as a three-quarter circle, as drawn on a technical drawing */}
      <g stroke={CRIMSON} strokeWidth={1.5}>
        <path d={`M${hexagon.join(" L")} Z`} {...line(0.2)} />
        <circle cx={455} cy={132} r={34} {...line(0.5)} />
        <path d="M497 132 A42 42 0 1 1 455 90" {...line(0.6)} />
      </g>
      <circle
        cx={455}
        cy={132}
        r={62.4}
        stroke={DIM}
        strokeWidth={1.2}
        {...line(0.7)}
      />
      <g
        stroke={DIM}
        strokeWidth={1}
        strokeDasharray="14 4 2 4"
        {...fade(DRAW_SECONDS * 0.7)}
      >
        <path d="M368 132 H542 M455 48 V216" />
      </g>
      {/* and a bolt from the side */}
      <g stroke={CRIMSON} strokeWidth={1.5}>
        <path
          d="M380 252 h32 v52 h-32 z M380 265 h32 M380 291 h32"
          {...line(0.8)}
        />
        <path d="M412 264 H560 V292 H412" {...line(1)} />
      </g>
      <g stroke={DIM} strokeWidth={1.2}>
        {[478, 490, 502, 514, 526, 538, 550].map((x, index) => (
          <path
            key={x}
            d={`M${f(x)} 264 L${f(x + 8)} 292`}
            {...line(1.1 + index * 0.05)}
          />
        ))}
      </g>
    </>
  );
}

function Engineering() {
  return (
    <>
      {/* the ground and the car's centre line */}
      <path d="M40 320 H600" stroke={DIM} strokeWidth={1.2} {...line()} />
      <path
        d="M150 60 V334"
        stroke={DIM}
        strokeWidth={1}
        strokeDasharray="14 4 2 4"
        {...fade(DRAW_SECONDS * 0.6)}
      />
      {/* half of the chassis, seen from the front */}
      <path
        d="M150 104 H214 L238 140 V234 L214 270 H150"
        stroke={CRIMSON}
        strokeWidth={1.5}
        {...line()}
      />
      {/* the wheel: tyre, rim and the upright inside it */}
      <g stroke={CRIMSON} strokeWidth={1.5}>
        <path d="M452 104 h78 v216 h-78 z" {...line(0.2)} />
        <path d="M462 150 h58 v124 h-58 z" stroke={DIM} {...line(0.4)} />
        <path d="M468 158 h12 v108 h-12 z" {...line(0.5)} />
      </g>
      {/* wishbones from the upright to the chassis, ball joints at both ends */}
      <g stroke={CRIMSON} strokeWidth={1.5}>
        <path d="M472 164 L240 150" {...line(0.6)} />
        <path d="M472 260 L240 240" {...line(0.7)} />
        {/* pushrod up to the rocker, damper across to the centre */}
        <path d="M454 252 L266 126" {...line(0.9)} />
        <path d="M244 112 L266 126 L258 92 Z" {...line(1.1)} />
        <path
          d="M252 98 H222 M222 92 h-54 v12 h54 z M168 98 H156"
          {...line(1.2)}
        />
      </g>
      <g
        fill={BLACK}
        stroke={CRIMSON}
        strokeWidth={1.5}
        {...fade(DRAW_SECONDS * 0.8)}
      >
        {[
          [472, 164],
          [240, 150],
          [472, 260],
          [240, 240],
          [254, 112],
        ].map(([x, y]) => (
          <circle key={`${f(x)} ${f(y)}`} cx={x} cy={y} r={4} />
        ))}
      </g>
      {/* half the track, from the centre line to the middle of the tyre */}
      <g stroke={DIM} strokeWidth={1.2}>
        <path d="M491 322 V348" {...line(0.8)} />
      </g>
      <Dimension from={150} to={491} y={340} delay={1} />
    </>
  );
}

function Business({ fact1 }: Facts) {
  const bars = [
    [160, 30],
    [200, 52],
    [240, 66],
    [280, 92],
    [320, 116],
  ];
  return (
    <>
      {/* the screen with a chart, on a stand */}
      <g stroke={CRIMSON} strokeWidth={1.5}>
        <path d="M100 36 H420 V230 H100 Z" {...line()} />
        <path d="M260 230 V298 M230 328 L260 298 L290 328" {...line(0.4)} />
        {bars.map(([x, height], index) => (
          <path
            key={x}
            d={`M${f(x)} 204 V${f(204 - height)} h24 V204`}
            {...line(0.6 + index * 0.1)}
          />
        ))}
        <path d="M150 150 L212 128 L252 112 L292 86 L356 58" {...line(1.1)} />
        <path d="M344 56 L356 58 L352 70" {...line(1.4)} />
      </g>
      <path
        d="M140 70 V204 H390"
        stroke={DIM}
        strokeWidth={1.2}
        {...line(0.3)}
      />
      {/* the stopwatch: ten minutes for the pitch */}
      <circle
        cx={510}
        cy={176}
        r={74}
        stroke={DIM}
        strokeWidth={1.2}
        {...line(0.2)}
      />
      <g stroke={DIM} strokeWidth={1.2}>
        {Array.from({ length: 12 }, (_, index) => {
          const a = rad(index * 30 - 90);
          return (
            <path
              key={index}
              d={`M${f(510 + Math.cos(a) * 60)} ${f(176 + Math.sin(a) * 60)} L${f(510 + Math.cos(a) * 66)} ${f(176 + Math.sin(a) * 66)}`}
              {...fade(0.4 + index * 0.05)}
            />
          );
        })}
      </g>
      <g stroke={CRIMSON} strokeWidth={1.5}>
        <path
          d={`M510 102 A74 74 0 0 1 ${f(510 + Math.cos(rad(-30)) * 74)} ${f(176 + Math.sin(rad(-30)) * 74)}`}
          strokeWidth={4}
          {...line(0.8)}
        />
        <path
          d={`M510 176 L${f(510 + Math.cos(rad(-30)) * 52)} ${f(176 + Math.sin(rad(-30)) * 52)}`}
          {...line(1)}
        />
        <path
          d="M502 88 h16 v14 h-16 z M510 88 V80 M500 80 h20"
          {...line(0.3)}
        />
      </g>
      <Label x={510} y={222} size={14}>
        {fact1}
      </Label>
    </>
  );
}

interface Facts {
  fact1: string;
  fact2: string;
}

const PICTURES: Record<CompetitionKey, (facts: Facts) => ReactNode> = {
  acceleration: Acceleration,
  skidPad: SkidPad,
  autocross: Autocross,
  endurance: Endurance,
  cost: Cost,
  engineering: Engineering,
  business: Business,
};

/**
 * The part of the 640 × 360 frame each drawing fills (top, height), so no empty band sits above or below it
 * and the text follows close underneath on phones.
 */
const CROP: Record<CompetitionKey, [number, number]> = {
  acceleration: [64, 240],
  skidPad: [8, 344],
  autocross: [22, 316],
  endurance: [12, 336],
  cost: [28, 304],
  engineering: [48, 308],
  business: [28, 310],
};

/** One competition's drawing, drawn in when a third of it is on screen. */
export function CompetitionDrawing({
  competition,
  className,
}: {
  competition: CompetitionKey;
  className?: string;
}) {
  const t = useTranslations("fsAbout.competitions");
  const reference = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const element = reference.current;
    if (element === null) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          element.dataset.drawn = "";
          observer.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, []);

  const Picture = PICTURES[competition];
  return (
    <svg
      ref={reference}
      viewBox={`0 ${f(CROP[competition][0])} 640 ${f(CROP[competition][1])}`}
      fill="none"
      strokeLinecap="butt"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("fs-drawing h-auto w-full", className)}
    >
      <Picture
        fact1={t(`${competition}.fact1`)}
        fact2={t(`${competition}.fact2`)}
      />
    </svg>
  );
}
