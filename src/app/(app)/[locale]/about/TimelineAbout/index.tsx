"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import type { CSSProperties, KeyboardEvent, TouchEvent } from "react";
import { useEffect, useRef, useState } from "react";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";

import { PAGE_GUTTER, SectionLabel } from "@/components/section-label";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

import type { AboutNumbers } from "../topic-dialog";
import { TopicDialog } from "../topic-dialog";
import { CarSideDrawing } from "./car-side-drawing";

/** A car as the timeline needs it (from the admin panel, oldest first). */
export interface TimelineCar {
  name: string;
  year: number;
  image: { url: string; width: number; height: number } | null;
  power: string | null;
  mass: string | null;
  acceleration: string | null;
  /** Still a draft in the admin panel. */
  building: boolean;
}

/** Electric cars have an "e" at the end of the name. */
const isElectric = (name: string) => name.endsWith("e");

/** Cars with a sentence of their own in the messages; the others show their numbers only. */
const MILESTONES = [
  "RT01",
  "RT08",
  "RT09",
  "RTX",
  "RT11",
  "RT12e",
  "RT11b",
  "RT13e",
  "RT14e",
  "RT15e",
  "RT16e",
  "RT17e",
] as const;
type Milestone = (typeof MILESTONES)[number];
const milestoneOf = (name: string): Milestone | undefined =>
  MILESTONES.find((milestone) => milestone === name);

/** The cars that won a whole competition. */
const WINNERS = new Set(["RT08", "RT13e", "RT15e", "RT16e"]);

/**
 * Empty margins in the uploaded pictures (left, top, right, bottom, in percent), measured, so every car is
 * as large as it can be and stands on the line. A car that is not listed is shown as uploaded.
 */
const MARGINS: Record<string, readonly [number, number, number, number]> = {
  RT07: [6.9, 0.2, 6.9, 8.9],
  RT08: [0, 7, 0.4, 0.2],
  RT09: [2.6, 16.7, 4.2, 7.6],
  RTX: [6.1, 18.4, 5.9, 15.1],
  RT11: [0.3, 6.8, 1.6, 5.4],
  RT11b: [4.5, 0.2, 0.1, 1.2],
  RT13e: [0, 0.9, 0.4, 2.6],
  RT15e: [2.4, 5.7, 3.6, 2],
  RT16e: [1.9, 2.8, 2.4, 32.1],
};

const LINE = {
  building:
    "bg-[repeating-linear-gradient(90deg,var(--color-crimson)_0_6px,transparent_6px_12px)]",
  electric: "bg-crimson",
  combustion: "bg-white/25",
} as const;
const kindOf = (car: TimelineCar): keyof typeof LINE =>
  car.building ? "building" : isElectric(car.name) ? "electric" : "combustion";

/** The picture without its empty margins, as large as the stage allows, standing on its bottom edge. */
function CarPicture({
  car,
  image,
}: {
  car: TimelineCar;
  image: NonNullable<TimelineCar["image"]>;
}) {
  const [left, top, right, bottom] = MARGINS[car.name] ?? [0, 0, 0, 0];
  const width = 100 - left - right;
  const height = 100 - top - bottom;
  const aspect = (image.width * width) / (image.height * height);
  return (
    <div
      className="absolute bottom-0 left-1/2 -translate-x-1/2"
      style={{
        aspectRatio: aspect,
        width: `min(100cqw, ${String(aspect * 100)}cqh)`,
      }}
    >
      <div
        className="absolute"
        style={{
          width: `${String(10_000 / width)}%`,
          height: `${String(10_000 / height)}%`,
          left: `${String((-100 * left) / width)}%`,
          top: `${String((-100 * top) / height)}%`,
        }}
      >
        <Image
          src={image.url}
          alt={car.name}
          fill
          loading="eager"
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="object-contain"
        />
      </div>
    </div>
  );
}

/**
 * The team's history as one line with every car on it. The chosen car stands above the line with its year
 * behind it, one sentence and three numbers; competitions won are marked on the line. Arrows, the arrow
 * keys, the line itself and, on phones, a swipe move from car to car.
 */
export function TimelineAbout({
  cars,
  numbers,
}: {
  cars: TimelineCar[];
  numbers: AboutNumbers;
}) {
  const t = useTranslations("aboutTop");
  // starts at the newest finished car
  const [{ index, from }, setChosen] = useState(() => ({
    index: Math.max(
      0,
      cars.findLastIndex((car) => !car.building),
    ),
    from: 1,
  }));
  const axis = useRef<HTMLOListElement>(null);
  const placed = useRef(false);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const car = cars.at(index);

  // keep the chosen car in view where the line is wider than the screen (phones, also after turning them);
  // moves the line only
  useEffect(() => {
    const list = axis.current;
    const item = list?.children.item(index);
    if (list === null || !(item instanceof HTMLElement)) {
      return;
    }
    const center = (behavior: ScrollBehavior) => {
      list.scrollTo({
        left: item.offsetLeft - list.clientWidth / 2 + item.clientWidth / 2,
        behavior,
      });
    };
    center(placed.current ? "smooth" : "instant");
    placed.current = true;
    const onResize = () => {
      center("instant");
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
    };
  }, [index]);

  if (car === undefined) {
    return null;
  }

  const last = cars.length - 1;
  const go = (to: number) => {
    const next = Math.min(last, Math.max(0, to));
    if (next !== index) {
      setChosen({ index: next, from: Math.sign(next - index) });
    }
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (step === undefined) {
      return;
    }
    event.preventDefault();
    const next = Math.min(last, Math.max(0, index + step));
    go(next);
    axis.current?.children
      .item(next)
      ?.querySelector("button")
      ?.focus({ preventScroll: true });
  };
  const onTouchStart = (event: TouchEvent) => {
    const { clientX, clientY } = event.touches[0];
    touch.current =
      event.touches.length === 1 ? { x: clientX, y: clientY } : null;
  };
  const onTouchEnd = (event: TouchEvent) => {
    if (touch.current === null) {
      return;
    }
    const { clientX, clientY } = event.changedTouches[0];
    const across = clientX - touch.current.x;
    const down = clientY - touch.current.y;
    touch.current = null;
    if (Math.abs(across) > 40 && Math.abs(across) > Math.abs(down) * 1.5) {
      go(index - Math.sign(across));
    }
  };

  const milestone = milestoneOf(car.name);
  const specs = [
    { label: t("timeline.power"), value: car.power },
    {
      label: t("timeline.mass"),
      value: car.mass === null ? null : `${car.mass} kg`,
    },
    {
      label: t("timeline.acceleration"),
      value: car.acceleration === null ? null : `${car.acceleration} s`,
    },
  ].filter((spec) => spec.value !== null);

  const finished = cars.filter((item) => !item.building);
  const electric = finished.filter((item) => isElectric(item.name)).length;
  const legend = [
    {
      kind: "combustion",
      text: t("timeline.combustionCount", {
        count: finished.length - electric,
      }),
    },
    {
      kind: "electric",
      text: t("timeline.electricCount", { count: electric }),
    },
    ...(finished.length < cars.length
      ? [{ kind: "building", text: t("timeline.building") } as const]
      : []),
  ] as const;

  return (
    <section
      id="history-section"
      className={cn(PAGE_GUTTER, "scroll-mt-10 pb-12 md:pb-20")}
    >
      <SectionLabel number={1}>{t("history")}</SectionLabel>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-y-6 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-10">
        {/* the year, as large as the car, behind it */}
        <div
          className="[container-type:size] relative -mx-6 h-[52vw] max-h-[440px] min-h-[200px] overflow-x-clip px-6 md:-mx-12 md:px-12 lg:col-span-8 lg:mx-0 lg:h-[clamp(20rem,46svh,27.5rem)] lg:overflow-visible lg:px-0"
          style={{ "--from": from } as CSSProperties}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <p
            key={car.year}
            aria-hidden="true"
            className="about-year-in font-monument-extended pointer-events-none absolute inset-x-0 top-0 text-center text-[27vw] leading-none whitespace-nowrap text-black select-none [-webkit-text-stroke:2px_#3a3a3a] [paint-order:stroke_fill] lg:right-auto lg:left-[4%] lg:text-[23vw] 2xl:text-[20vw]"
          >
            {car.year}
          </p>
          {/* the neighbours wait hidden, so the next car is there at once */}
          {cars.map((item, position) => {
            const chosen = position === index;
            if (Math.abs(position - index) > 1) {
              return null;
            }
            return (
              <div
                key={item.name}
                aria-hidden={!chosen}
                className={cn(
                  "[container-type:size] absolute inset-x-6 inset-y-0 md:inset-x-12 lg:inset-x-0",
                  chosen ? "about-car-in" : "invisible",
                )}
              >
                {item.image === null ? (
                  chosen ? (
                    <CarSideDrawing className="absolute inset-0 h-full w-full" />
                  ) : null
                ) : (
                  <CarPicture car={item} image={item.image} />
                )}
              </div>
            );
          })}
        </div>

        {/* the line: every car a tick, the electric years crimson, wins flagged */}
        <div className="flex flex-col gap-4 lg:col-span-12 lg:row-start-2">
          <div className="flex items-center justify-between gap-4">
            <p className="text-sm text-white/60">{t("timeline.hint")}</p>
            <div className="flex gap-2">
              {(
                [
                  ["previous", -1, FiArrowLeft],
                  ["next", 1, FiArrowRight],
                ] as const
              ).map(([key, step, Icon]) => (
                <button
                  key={key}
                  type="button"
                  aria-label={t(`timeline.${key}`)}
                  disabled={index + step < 0 || index + step > last}
                  onClick={() => {
                    go(index + step);
                  }}
                  className="bg-crimson flex size-11 cursor-pointer items-center justify-center text-white transition-colors hover:bg-white hover:text-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-default disabled:bg-white/10 disabled:text-white/40"
                >
                  <Icon aria-hidden="true" className="size-4" />
                </button>
              ))}
            </div>
          </div>
          <ol
            ref={axis}
            className="custom-scrollbar relative -mx-6 flex overflow-x-auto px-6 pb-2 md:-mx-12 md:px-12 lg:mx-0 lg:overflow-visible lg:px-0"
          >
            {cars.map((item, position) => {
              const chosen = position === index;
              return (
                <li key={item.name} className="min-w-16 flex-1 lg:min-w-0">
                  <button
                    type="button"
                    aria-pressed={chosen}
                    onKeyDown={onKeyDown}
                    onClick={() => {
                      go(position);
                    }}
                    className="group flex w-full cursor-pointer flex-col items-center focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <span
                      className={cn(
                        "flex h-6 items-center px-1.5 text-xs whitespace-nowrap transition-colors",
                        WINNERS.has(item.name)
                          ? chosen
                            ? "bg-white text-black"
                            : "bg-crimson text-white"
                          : "invisible",
                      )}
                    >
                      {t("facts.ordinal", { count: 1 })}
                      <span className="sr-only"> {t("timeline.win")}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={cn(
                        "w-0.5 transition-all",
                        chosen
                          ? "h-8 bg-white"
                          : "mt-3 h-5 bg-white/40 group-hover:mt-0 group-hover:h-8",
                      )}
                    />
                    <span
                      aria-hidden="true"
                      className={cn("h-1 w-full", LINE[kindOf(item)])}
                    />
                    <span
                      className={cn(
                        "pt-3 text-sm transition-colors",
                        chosen
                          ? "font-bold text-white"
                          : "text-white/60 group-hover:text-white",
                      )}
                    >
                      {item.name}
                    </span>
                    <span className="text-xs text-white/60">{item.year}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div
          aria-live="polite"
          className="relative flex flex-col gap-4 lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:justify-end"
        >
          <p className="flex flex-wrap items-center gap-3 text-sm text-white">
            <span
              className={cn(
                "px-2.5 py-1",
                isElectric(car.name) ? "bg-crimson" : "bg-white/15",
              )}
            >
              {car.building
                ? t("timeline.building")
                : isElectric(car.name)
                  ? t("timeline.electric")
                  : t("timeline.combustion")}
            </span>
            {car.year}
          </p>
          <h2 className="font-monument-extended text-4xl text-white md:text-5xl">
            {car.name}
          </h2>
          {milestone === undefined ? null : (
            <p className="text-lg leading-relaxed text-white">
              {t(`timeline.milestones.${milestone}`)}
            </p>
          )}
          {specs.length > 0 ? (
            <dl className="grid grid-cols-3 gap-3 border-t border-white/10 pt-4 lg:grid-cols-[repeat(3,auto)] xl:grid-cols-3">
              {specs.map((spec) => (
                <div key={spec.label} className="flex flex-col gap-1">
                  <dt className="text-xs text-white/60">{spec.label}</dt>
                  <dd className="text-base font-semibold text-white">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          ) : null}
          <Link
            href={`/bolid/${car.name}`}
            className="group flex items-center gap-2 self-start text-base text-white underline decoration-white/30 underline-offset-4 transition-colors hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            {t("readMore", { name: car.name })}
            <FiArrowRight
              aria-hidden="true"
              className="size-4 transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
            />
          </Link>
        </div>

        {/* what the line's colours and flags mean, and everything the team has won */}
        <div className="flex flex-col gap-6 border-t border-white/10 pt-6 lg:col-span-12 lg:row-start-3 lg:flex-row lg:items-center lg:justify-between">
          <ul className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-white/60">
            {legend.map(({ kind, text }) => (
              <li key={kind} className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className={cn("h-1 w-[30px]", LINE[kind])}
                />
                {text}
              </li>
            ))}
            <li className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="bg-crimson flex h-6 items-center px-1.5 text-xs text-white"
              >
                {t("facts.ordinal", { count: 1 })}
              </span>
              {t("timeline.wins")}
            </li>
          </ul>
          <TopicDialog
            topic="results"
            numbers={numbers}
            label={t("allResults")}
            className="shrink-0 lg:self-auto"
          />
        </div>
      </div>
    </section>
  );
}
