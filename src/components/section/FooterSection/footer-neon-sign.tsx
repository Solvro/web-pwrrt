import type { CSSProperties, Ref } from "react";

import { cn } from "@/lib/utils";

import { NEON_CORE, NEON_LINES, NEON_TUBE, NEON_VIEWBOX } from "./neon-lines";

// room for the glow above and below the lines, in the drawing's units (200 is 5.75% of its width)
const GLOW_ABOVE = 200;
const GLOW_BELOW = 80;
const { width, height } = NEON_VIEWBOX;

const lineId = (index: number) => `footer-neon-${String(index)}`;

/**
 * The footer's neon sign across the full width: each line is a tube of glass, dark until `data-neon="lit"` is
 * set on an ancestor (footer-section-client.tsx); then the tubes light up one by one, each with a flicker
 * (globals.css). Decorative; the glow reaches up into the columns' space, so it lets clicks through.
 */
export function FooterNeonSign({
  ref,
  className,
}: {
  ref?: Ref<HTMLDivElement>;
  className?: string;
}) {
  return (
    // clips sideways only: the glow may reach up, but must not widen the page
    <div
      ref={ref}
      aria-hidden="true"
      className={cn("pointer-events-none relative overflow-x-clip", className)}
    >
      {/* the light the sign throws on the wall behind it */}
      <div className="neon-spill absolute inset-x-0 -bottom-[10%] h-[120%] bg-[radial-gradient(ellipse_48%_50%_at_50%_72%,color-mix(in_srgb,var(--neon-tube)_16%,transparent),transparent_72%)]" />
      <svg
        viewBox={`0 ${String(-GLOW_ABOVE)} ${String(width)} ${String(height + GLOW_ABOVE + GLOW_BELOW)}`}
        className="relative block h-auto w-full overflow-visible"
        focusable="false"
      >
        <defs>
          {/* a tight glow, a wider one and a wide halo under the tubes (its colour: .neon-halo, globals.css) */}
          <filter
            id="footer-neon-glow"
            x="-10%"
            y="-70%"
            width="120%"
            height="240%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur in="SourceAlpha" stdDeviation="40" result="halo" />
            <feFlood className="neon-halo" />
            <feComposite in2="halo" operator="in" result="wide" />
            <feGaussianBlur in="SourceGraphic" stdDeviation="13" result="mid" />
            <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="near" />
            <feMerge>
              <feMergeNode in="wide" />
              <feMergeNode in="mid" />
              <feMergeNode in="near" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          {NEON_LINES.map((line, index) => (
            <path key={line.d} id={lineId(index)} d={line.d} />
          ))}
        </defs>
        <g fill="none" strokeLinecap="round" strokeLinejoin="round">
          {/* the glass, always there */}
          <g className="neon-glass" strokeWidth={NEON_TUBE}>
            {NEON_LINES.map((line, index) => (
              <use key={line.d} href={`#${lineId(index)}`} />
            ))}
          </g>
          {/* the light: the tube and its bright core, both glowing */}
          <g filter="url(#footer-neon-glow)">
            {NEON_LINES.map((line, index) => (
              <g
                key={line.d}
                className="neon-line"
                style={
                  {
                    "--delay": `${String(line.delay)}s`,
                    "--flicker": `${String(line.flicker)}s`,
                  } as CSSProperties
                }
              >
                <use
                  href={`#${lineId(index)}`}
                  className="neon-tube"
                  strokeWidth={NEON_TUBE}
                />
                <use
                  href={`#${lineId(index)}`}
                  className="neon-core"
                  strokeWidth={NEON_CORE}
                />
              </g>
            ))}
          </g>
        </g>
      </svg>
    </div>
  );
}
