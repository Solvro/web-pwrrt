"use client";

import type { Background } from "./draft-variant";
import { useDraftVariant } from "./draft-variant";

/**
 * DRAFT: very faint geometric lines behind the whole site, in the spirit of the car drawn as lines in the
 * hero. Fixed to the window (content scrolls over it), never clickable. Lines are a solid colour a few
 * steps above the page background, not white with transparency (design system: no transparency).
 */
const LINE = "#2b2323";
const LINE_STRONG = "#3a2a2b";
const W = 1600;
const H = 1000;

/** Topographic contours: wobbly closed rings around two centres, like the ground lines in the inspiration. */
function contours(
  cx: number,
  cy: number,
  rings: number,
  step: number,
  seed: number,
) {
  const paths: string[] = [];
  for (let k = 1; k <= rings; k++) {
    const r0 = k * step;
    let d = "";
    for (let index = 0; index <= 120; index++) {
      const t = (index / 120) * Math.PI * 2;
      const wobble =
        1 +
        0.07 * Math.sin(3 * t + seed + k * 0.55) +
        0.04 * Math.sin(5 * t - seed * 2 + k * 1.1) +
        0.02 * Math.sin(9 * t + k);
      const x = cx + Math.cos(t) * r0 * 1.45 * wobble;
      const y = cy + Math.sin(t) * r0 * wobble;
      d += `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
    }
    paths.push(`${d}Z`);
  }
  return paths;
}

const CONTOURS = [
  ...contours(1180, 380, 16, 46, 0.4),
  ...contours(260, 930, 9, 52, 2.1),
];

/** 45° lines only (the one slant the design system allows), every fourth one a step stronger. */
const DIAGONALS = Array.from(
  { length: Math.ceil((W + H) / 90) },
  (_, index) => {
    const x = index * 90 - H;
    return { d: ["M", x, H, "L", x + H, 0].join(" "), strong: index % 4 === 0 };
  },
);

function Lines({ background }: { background: Background }) {
  switch (background) {
    case "warstwice": {
      return CONTOURS.map((d) => <path key={d} d={d} stroke={LINE} />);
    }
    case "konstrukcja": {
      // construction geometry of a technical drawing: a few long axes, circles around the car's place,
      // one 45° line through their centre, short ticks on the axes
      return (
        <>
          {[170, 610, 880].map((y) => (
            <path
              key={`h${String(y)}`}
              d={["M", 0, y, "H", W].join(" ")}
              stroke={LINE}
            />
          ))}
          {[120, 800, 1480].map((x) => (
            <path
              key={`v${String(x)}`}
              d={["M", x, 0, "V", H].join(" ")}
              stroke={LINE}
            />
          ))}
          {[150, 260, 420].map((r) => (
            <circle
              key={`c${String(r)}`}
              cx={1130}
              cy={610}
              r={r}
              stroke={LINE}
            />
          ))}
          <path d="M520 1000L1530 -10" stroke={LINE_STRONG} />
          {Array.from({ length: 33 }, (_, index) => (
            <path
              key={`t${String(index)}`}
              d={["M", index * 50, 604, "V", 616].join(" ")}
              stroke={LINE_STRONG}
            />
          ))}
        </>
      );
    }
    case "skosy": {
      return DIAGONALS.map(({ d, strong }) => (
        <path key={d} d={d} stroke={strong ? LINE_STRONG : LINE} />
      ));
    }
    case "brak": {
      return null;
    }
  }
}

export function SiteBackground() {
  const { background } = useDraftVariant();
  return (
    <svg
      aria-hidden="true"
      // 1px lines whatever the window size (vector-effect is not inherited, so set it on every shape)
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full [&_*]:[vector-effect:non-scaling-stroke]"
      viewBox={["0 0", W, H].join(" ")}
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      strokeWidth={1}
    >
      <Lines background={background} />
    </svg>
  );
}
