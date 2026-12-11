"use client";

import { useLocale, useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import type { ReactNode } from "react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { FiMinus, FiPlus, FiX } from "react-icons/fi";

import { AccentLine } from "@/components/accent-line";
import type { GlobeCluster, GlobePlace } from "@/lib/partner-globe";
import { countryForLocale, splitPlace, townForLocale } from "@/lib/place-names";
import { cn } from "@/lib/utils";

import type { GlobeZoom } from "./globe-canvas";

// three.js is heavy – load the globe only in the browser, after the page.
const GlobeCanvas = dynamic(
  async () => import("./globe-canvas").then((module) => module.GlobeCanvas),
  { ssr: false, loading: () => <GlobePlaceholder /> },
);

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

function subscribeReducedMotion(callback: () => void) {
  const query = globalThis.matchMedia(REDUCED_MOTION_QUERY);
  query.addEventListener("change", callback);
  return () => {
    query.removeEventListener("change", callback);
  };
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => globalThis.matchMedia(REDUCED_MOTION_QUERY).matches,
    () => false,
  );
}

function GlobePlaceholder() {
  return (
    <div className="absolute inset-[6%] rounded-full border border-white/10" />
  );
}

/** Scrolls to a partner's logo in the list below and makes it flash. */
function showPartnerOnList(partnerId: string) {
  const tile = document.querySelector<HTMLElement>(
    `[data-partner-id="${partnerId}"]`,
  );
  if (tile === null) {
    return;
  }
  const reduceMotion = globalThis.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  tile.scrollIntoView({
    behavior: reduceMotion ? "auto" : "smooth",
    block: "center",
  });
  tile.dataset.highlight = "true";
  globalThis.setTimeout(() => {
    tile.dataset.highlight = "false";
  }, 3500);
}

const TOOLTIP_LIST_LIMIT = 7;

/** Steps of the + and − buttons: the whole Earth, Europe, Poland, the Wrocław region and a close-up. */
const ZOOM_LEVELS: GlobeZoom[] = [
  "world",
  "europe",
  "poland",
  "region",
  "close",
];

interface PartnersHeroProps {
  clusters: GlobeCluster[];
  partnerCount: number;
  placeCount: number;
}

export function PartnersHero({
  clusters,
  partnerCount,
  placeCount,
}: PartnersHeroProps) {
  const t = useTranslations("partnersPage");
  const locale = useLocale();
  const reducedMotion = usePrefersReducedMotion();

  const [hoverId, setHoverId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [legendId, setLegendId] = useState<string | null>(null);
  const [inView, setInView] = useState(true);
  const [zoomStep, setZoomStep] = useState(0);
  const zoom = ZOOM_LEVELS[zoomStep];
  const closest = ZOOM_LEVELS.length - 1;

  const globeRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const homeLabelRef = useRef<HTMLDivElement>(null);

  const activeId = hoverId ?? legendId ?? selectedId;

  // Towns of a group ("Wrocław i okolice") are points of their own when zoomed in.
  const placeById = new Map<string, GlobePlace>();
  const groupOf = new Map<string, string>();
  for (const cluster of clusters) {
    placeById.set(cluster.id, cluster);
    for (const town of cluster.towns) {
      placeById.set(town.id, town);
      groupOf.set(town.id, cluster.id);
    }
  }
  const active = activeId === null ? undefined : placeById.get(activeId);
  const activeGroupId =
    activeId === null ? null : (groupOf.get(activeId) ?? activeId);
  const isPinned = active?.id === selectedId;

  // Stop rendering the globe while it is scrolled out of view.
  useEffect(() => {
    const element = globeRef.current;
    if (element === null) {
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
    };
  }, []);

  // A foreign town keeps its country last: "Monachium i okolice (Niemcy)"; on /en in English.
  const placeLabel = (place: GlobePlace) => {
    const [town, country] = splitPlace(place.city);
    const name = townForLocale(town, locale);
    const label = place.withSurroundings
      ? t("globe.surroundings", { city: name })
      : name;
    return country === null
      ? label
      : `${label} (${countryForLocale(country, locale)})`;
  };

  return (
    <section className="px-6 pt-4 pb-16 md:px-12 lg:px-24 2xl:px-48">
      <header className="font-monument-extended text-grey-light flex items-center gap-12 py-12 font-normal uppercase">
        1
        <span className="text-crimson">
          <AccentLine />
        </span>
        {t("partners")}
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-10 lg:grid-cols-12 lg:gap-x-12">
        <div className="flex flex-col gap-6 lg:col-span-5 lg:row-start-1 lg:self-end">
          <h1 className="font-monument-extended text-3xl text-white uppercase sm:text-5xl">
            {t("globe.title")}
          </h1>
          <p className="max-w-xl text-base leading-relaxed text-white/70 md:text-lg">
            {t("globe.lead")}
          </p>
          <dl className="grid max-w-md grid-cols-2 gap-6 border-t border-white/10 pt-6">
            <div className="flex flex-col-reverse gap-1">
              <dt className="text-xs tracking-widest text-white/50 uppercase">
                {t("globe.statPartners", { count: partnerCount })}
              </dt>
              <dd className="font-monument-extended text-3xl text-white sm:text-4xl">
                {partnerCount}
              </dd>
            </div>
            <div className="flex flex-col-reverse gap-1">
              <dt className="text-xs tracking-widest text-white/50 uppercase">
                {t("globe.statPlaces", { count: placeCount })}
              </dt>
              <dd className="font-monument-extended text-3xl text-white sm:text-4xl">
                {placeCount}
              </dd>
            </div>
          </dl>
        </div>

        <div
          ref={globeRef}
          className="relative mx-auto aspect-square w-full max-w-[720px] lg:col-span-7 lg:col-start-6 lg:row-span-2 lg:row-start-1"
        >
          {/* The whole Earth until + is pressed; a chosen place turns to the front, without zooming in.
              Zoomed in, the map stays inside the globe's circle, like under a lens. */}
          <div className="absolute inset-0 overflow-hidden rounded-full">
            <GlobeCanvas
              clusters={clusters}
              activeId={activeId}
              focusId={legendId ?? selectedId}
              zoom={zoom}
              paused={!inView}
              reducedMotion={reducedMotion}
              onHover={setHoverId}
              onSelect={setSelectedId}
              tooltipRef={tooltipRef}
              homeLabelRef={homeLabelRef}
            />
          </div>

          <div
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-0 rounded-full border border-[#3a2a2b] transition-opacity duration-500",
              zoom === "world" ? "opacity-0" : "opacity-100",
            )}
          />

          {/* Zoom: square buttons like the rest of the page, crimson on hover; the dashes show the step. */}
          <div className="absolute right-0 bottom-0 z-10 flex flex-col border border-[#3a2a2b] bg-black max-sm:top-0 max-sm:bottom-auto">
            <ZoomButton
              label={t("globe.zoomIn")}
              disabled={zoomStep === closest}
              onClick={() => {
                setZoomStep((step) => Math.min(closest, step + 1));
              }}
            >
              <FiPlus aria-hidden="true" />
            </ZoomButton>
            <div
              aria-hidden="true"
              className="flex flex-col items-center gap-1 border-y border-[#3a2a2b] py-2"
            >
              {ZOOM_LEVELS.map((level, step) => (
                <span
                  key={level}
                  className={cn(
                    "h-0.5 w-3 transition-colors duration-300",
                    closest - step === zoomStep ? "bg-crimson" : "bg-white/25",
                  )}
                />
              ))}
            </div>
            <ZoomButton
              label={t("globe.zoomOut")}
              disabled={zoomStep === 0}
              onClick={() => {
                setZoomStep((step) => Math.max(0, step - 1));
              }}
            >
              <FiMinus aria-hidden="true" />
            </ZoomButton>
          </div>

          {/* Label of the team workshop, moved by the globe every frame. */}
          <div
            ref={homeLabelRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-0 left-0 opacity-0 transition-opacity duration-300"
          >
            <span className="font-monument-extended bg-crimson absolute bottom-4 left-0 -translate-x-1/2 px-3 py-1 text-[10px] whitespace-nowrap text-white uppercase">
              {t("globe.home")}
            </span>
          </div>

          {/* Tooltip of the active point, moved by the globe every frame.
              On phones it is a card pinned to the bottom of the globe instead. */}
          <div
            ref={tooltipRef}
            className={cn(
              "group/tooltip absolute top-0 left-0 z-10 opacity-0 transition-opacity duration-200",
              "max-sm:inset-x-0 max-sm:top-auto max-sm:-bottom-8 max-sm:z-20 max-sm:transform-none! max-sm:opacity-100!",
              active === undefined && "invisible",
            )}
          >
            {active === undefined ? null : (
              <div
                className={cn(
                  "absolute top-0 w-64 -translate-y-1/2 border border-white/25 bg-black p-4 text-white",
                  "left-5 group-data-[side=left]/tooltip:right-5 group-data-[side=left]/tooltip:left-auto",
                  "max-sm:static max-sm:w-full max-sm:translate-y-0 max-sm:p-3",
                  isPinned
                    ? "pointer-events-auto group-data-[hidden=true]/tooltip:pointer-events-none"
                    : "pointer-events-none",
                )}
              >
                <div className="bg-crimson -mx-4 -mt-4 flex items-start justify-between gap-3 px-4 py-3 max-sm:-mx-3 max-sm:-mt-3 max-sm:px-3">
                  <div>
                    <p className="font-monument-extended text-sm uppercase">
                      {placeLabel(active)}
                    </p>
                    <p className="mt-1 text-xs tracking-wider uppercase">
                      {t("globe.partnerCount", {
                        count: active.partners.length,
                      })}
                    </p>
                  </div>
                  {isPinned ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(null);
                      }}
                      className="-m-1 p-1 text-white transition hover:opacity-70"
                      aria-label={t("globe.close")}
                    >
                      <FiX aria-hidden="true" />
                    </button>
                  ) : null}
                </div>
                <ul className="mt-3 flex flex-col gap-1 text-sm max-sm:flex-row max-sm:flex-wrap max-sm:gap-x-4">
                  {active.partners
                    .slice(0, TOOLTIP_LIST_LIMIT)
                    .map((partner) => (
                      <li key={partner.id} className="max-sm:max-w-full">
                        {isPinned ? (
                          <button
                            type="button"
                            onClick={() => {
                              showPartnerOnList(partner.id);
                            }}
                            className="w-full truncate text-left text-white underline-offset-4 transition hover:underline max-sm:w-auto max-sm:max-w-full"
                          >
                            {partner.name}
                          </button>
                        ) : (
                          <span className="block truncate text-white">
                            {partner.name}
                          </span>
                        )}
                      </li>
                    ))}
                </ul>
                {active.partners.length > TOOLTIP_LIST_LIMIT ? (
                  <p className="text-grey-light mt-2 text-xs">
                    {t("globe.more", {
                      count: active.partners.length - TOOLTIP_LIST_LIMIT,
                    })}
                  </p>
                ) : null}
                <p className="text-grey-muted mt-3 text-[10px] tracking-wider">
                  {isPinned ? t("globe.clickName") : t("globe.clickPoint")}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-3 lg:col-span-5 lg:row-start-2 lg:self-start">
          <p className="text-xs tracking-widest text-white/50 uppercase">
            {t("globe.placesHeading")}
          </p>
          <ul className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-2 lg:mx-0 lg:max-h-72 lg:flex-col lg:gap-0 lg:overflow-x-visible lg:overflow-y-auto lg:px-0 lg:pr-2">
            {clusters.map((cluster) => {
              const isActive = cluster.id === activeGroupId;
              return (
                <li key={cluster.id} className="shrink-0">
                  <button
                    type="button"
                    aria-pressed={cluster.id === selectedId}
                    onMouseEnter={() => {
                      setLegendId(cluster.id);
                    }}
                    onMouseLeave={() => {
                      setLegendId(null);
                    }}
                    onFocus={() => {
                      setLegendId(cluster.id);
                    }}
                    onBlur={() => {
                      setLegendId(null);
                    }}
                    onClick={() => {
                      setSelectedId((current) =>
                        current === cluster.id ? null : cluster.id,
                      );
                    }}
                    className={cn(
                      "flex w-full items-center justify-between gap-4 border px-4 py-2 text-left text-sm whitespace-nowrap transition lg:border-0 lg:border-b lg:px-3 lg:py-2.5",
                      isActive
                        ? "border-crimson bg-crimson text-white"
                        : "border-white/15 text-white/80 hover:text-white",
                    )}
                  >
                    <span className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className={cn(
                          "size-2 rounded-full",
                          cluster.isHome || isActive
                            ? "bg-white"
                            : "bg-crimson",
                        )}
                      />
                      {placeLabel(cluster)}
                    </span>
                    <span
                      className={cn(
                        "font-monument-extended text-xs",
                        isActive ? "text-white" : "text-white/50",
                      )}
                    >
                      {cluster.partners.length}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="text-xs text-white/40">{t("globe.hint")}</p>
        </div>
      </div>
    </section>
  );
}

function ZoomButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="enabled:hover:bg-crimson flex size-10 cursor-pointer items-center justify-center text-white transition-colors duration-300 disabled:cursor-default disabled:text-white/25"
    >
      {children}
    </button>
  );
}
