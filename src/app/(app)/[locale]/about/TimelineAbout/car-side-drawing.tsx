"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

import { CRIMSON, DIM, line } from "../FormulaStudentAbout/drawings";

/*
 * A car from the side in the crimson lines of the Formula Student drawings, for a car that has no picture
 * yet because it is still being built. The outline follows the team's own side-on photo of the RTX.
 */

const GREY = "#8c8283";

function Wheel({ x, y }: { x: number; y: number }) {
  return (
    <>
      <circle cx={x} cy={y} r={68} {...line(0.1)} />
      <circle cx={x} cy={y} r={42} {...line(0.3)} />
      <circle cx={x} cy={y} r={9} {...line(0.5)} />
      {[0, 60, 120, 180, 240, 300].map((angle) => (
        <path
          key={angle}
          d="M0 -9 V-42"
          transform={`translate(${String(x)} ${String(y)}) rotate(${String(angle)})`}
          strokeWidth={1.5}
          {...line(0.6)}
        />
      ))}
    </>
  );
}

/** Draws itself in once it is on screen (.fs-drawing in globals.css). */
export function CarSideDrawing({ className }: { className?: string }) {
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

  return (
    <svg
      ref={reference}
      viewBox="50 110 1010 418"
      preserveAspectRatio="xMidYMax meet"
      fill="none"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("fs-drawing", className)}
    >
      <g stroke={CRIMSON} strokeWidth={2.5}>
        {/* nose, bodywork and the cockpit's edge */}
        <path
          d="M70 402 L104 374 C140 352 165 340 190 331 C230 317 300 303 360 298 L440 293 L464 310 L480 328 L556 331"
          {...line()}
        />
        <path d="M650 331 L775 313 L786 352 H850 L874 392" {...line(0.3)} />
        <path d="M70 402 C72 415 85 423 100 428 L226 447" {...line()} />
        <path d="M450 452 L640 457" {...line(0.3)} />
        {/* sidepod and floor */}
        <path
          d="M640 478 V362 L700 350 H752 L806 392 L803 502 H486 L482 470 L640 478"
          {...line(0.4)}
        />
        {/* front wing */}
        <path d="M76 447 H279 L262 480 L236 510 H74 Z" {...line(0.1)} />
        <path
          d="M222 446 C232 405 262 372 297 369 V440 C297 462 285 478 264 480"
          {...line(0.2)}
        />
        {/* rear wing */}
        <path
          d="M790 292 V163 L763 164 C763 140 775 126 800 122 L880 118 H1034 V268 C1030 290 1015 305 990 313 C950 325 900 328 850 325 C820 322 800 310 790 292 Z"
          {...line(0.4)}
        />
        {/* main hoop and its brace */}
        <path
          d="M664 316 L698 148 C700 140 708 142 708 150 L690 312 M711 190 L790 312"
          {...line(0.5)}
        />
        <Wheel x={382} y={456} />
        <Wheel x={893} y={454} />
        {/* the driver */}
        <g stroke={GREY} strokeWidth={2}>
          <path
            d="M558 290 C552 240 585 219 612 220 C640 222 652 246 649 272 C648 292 640 304 625 312 L592 322 C575 322 562 312 558 290 Z M560 266 L598 260 L604 288 L561 296"
            {...line(0.7)}
          />
          <path d="M600 321 C622 316 640 318 650 331" {...line(0.8)} />
        </g>
      </g>
      <path d="M50 526 H1060" stroke={DIM} strokeWidth={1.5} {...line()} />
    </svg>
  );
}
