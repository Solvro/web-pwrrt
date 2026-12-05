"use client";

import type { ReactNode } from "react";
import { useState } from "react";

import type {
  Ground,
  LineSettings,
  Motion,
  Shot,
} from "@/components/section/HeroSection/car-settings";
import {
  LINE_DEFAULTS,
  SHOTS,
  lineSettings,
  replayCar,
  resetCarTuning,
  setLineSettings,
  setShotSettings,
  shotSettings,
  useCarTuning,
} from "@/components/section/HeroSection/car-settings";
import { cn } from "@/lib/utils";

import type { HeroLayout } from "./draft-variant";
import { HERO_LAYOUTS } from "./draft-variant";

const MOTIONS: Record<Motion, string> = {
  rotate: "Obrót",
  sway: "Kołysanie",
  still: "Bez ruchu",
};
const GROUNDS: Record<Ground, string> = {
  rings: "Okręgi",
  line: "Linia",
  none: "Brak",
};

/**
 * DRAFT: sliders for the hero car, like the panel in the mesh_model demo. Only on the local site.
 * Changes show at once and stay in this browser; "Kopiuj ustawienia" copies them to paste into the chat.
 */
export function CarPanel({ layout }: { layout: HeroLayout }) {
  const tuning = useCarTuning();
  const shot = shotSettings(layout, tuning);
  const lines = lineSettings(tuning);
  const base = SHOTS[layout];
  const [open, setOpen] = useState(true);
  const [copy, setCopy] = useState<"" | "done" | "failed">("");
  const changed =
    Object.keys(tuning.lines).length > 0 ||
    Object.keys(tuning.shots).length > 0;

  const setShot = (change: Partial<Shot>) => {
    setShotSettings(layout, change);
    setCopy("");
  };
  const setLines = (change: Partial<LineSettings>) => {
    setLineSettings(change);
    setCopy("");
  };
  const summary = JSON.stringify(
    { uklad: layout, kadr: shot, linie: lines },
    null,
    2,
  );

  return (
    <div className="fixed right-4 bottom-4 z-[60] flex max-h-[calc(100svh-5.5rem)] w-72 flex-col border border-[#3a2a2b] bg-black font-sans text-xs text-white">
      <button
        type="button"
        onClick={() => {
          setOpen((value) => !value);
        }}
        className="flex w-full shrink-0 cursor-pointer items-center justify-between px-3 py-2 uppercase"
        aria-expanded={open}
      >
        <span>Bolid – ustawienia</span>
        <span aria-hidden="true">{open ? "–" : "+"}</span>
      </button>
      {open ? (
        <div className="flex flex-col gap-4 overflow-y-auto px-3 pb-3">
          <Section label={`Kadr – układ „${HERO_LAYOUTS[layout]}”`}>
            <Slider
              label="Kąt wokół bolidu (°)"
              hint="0 = z boku, 90 = z przodu; przy obrocie to kąt startowy"
              value={shot.azimuth}
              base={base.azimuth}
              min={-180}
              max={180}
              step={0.5}
              onChange={(azimuth) => {
                setShot({ azimuth });
              }}
            />
            <Slider
              label="Kąt z góry (°)"
              value={shot.elevation}
              base={base.elevation}
              min={-5}
              max={60}
              step={0.5}
              onChange={(elevation) => {
                setShot({ elevation });
              }}
            />
            <Slider
              label="Odległość (×)"
              hint="mniej = bliżej i większy"
              value={shot.fit}
              base={base.fit}
              min={0.3}
              max={2}
              step={0.01}
              onChange={(fit) => {
                setShot({ fit });
              }}
            />
            <Slider
              label="Perspektywa – kąt widzenia (°)"
              hint="mniej = płasko jak rysunek"
              value={shot.fov}
              base={base.fov}
              min={8}
              max={60}
              step={1}
              onChange={(fov) => {
                setShot({ fov });
              }}
            />
            <Slider
              label="W prawo (px, komputer)"
              value={shot.nudge[0]}
              base={base.nudge[0]}
              min={-720}
              max={720}
              step={1}
              onChange={(x) => {
                setShot({ nudge: [x, shot.nudge[1]] });
              }}
            />
            <Slider
              label="W dół (px, komputer)"
              value={shot.nudge[1]}
              base={base.nudge[1]}
              min={-450}
              max={450}
              step={1}
              onChange={(y) => {
                setShot({ nudge: [shot.nudge[0], y] });
              }}
            />
          </Section>

          <Section label="Ruch">
            <Choice
              options={MOTIONS}
              value={shot.motion}
              onChange={(motion) => {
                setShot({ motion });
              }}
            />
            {shot.motion === "rotate" ? (
              <Slider
                label="Prędkość obrotu (°/s)"
                value={shot.spin}
                base={base.spin}
                min={0}
                max={30}
                step={0.1}
                onChange={(spin) => {
                  setShot({ spin });
                }}
              />
            ) : null}
          </Section>

          <Section label="Podłoże">
            <Choice
              options={GROUNDS}
              value={shot.ground}
              onChange={(ground) => {
                setShot({ ground });
              }}
            />
          </Section>

          <Section label="Linie">
            <div className="flex items-center justify-between gap-2">
              <span
                className={
                  lines.color === LINE_DEFAULTS.color
                    ? "text-grey-muted"
                    : "text-white"
                }
              >
                Kolor{lines.color === LINE_DEFAULTS.color ? "" : " •"}
              </span>
              <span className="flex items-center gap-2">
                <span className="tabular-nums">{lines.color}</span>
                <input
                  type="color"
                  aria-label="Kolor linii"
                  value={lines.color}
                  onChange={(event) => {
                    setLines({ color: event.target.value });
                  }}
                  className="h-6 w-8 cursor-pointer border border-[#3a2a2b] bg-black"
                />
              </span>
            </div>
            <Slider
              label="Próg kąta krawędzi (°)"
              hint="więcej = mniej linii; poniżej 40 plik strony nie ma krawędzi"
              value={lines.minAngle}
              base={LINE_DEFAULTS.minAngle}
              min={40}
              max={120}
              step={1}
              onChange={(minAngle) => {
                setLines({ minAngle });
              }}
            />
            <Slider
              label="Jasność linii"
              value={lines.front}
              base={LINE_DEFAULTS.front}
              min={0}
              max={1}
              step={0.05}
              onChange={(front) => {
                setLines({ front });
              }}
            />
            <Slider
              label="Linie z tyłu bolidu"
              value={lines.back}
              base={LINE_DEFAULTS.back}
              min={0}
              max={1}
              step={0.05}
              onChange={(back) => {
                setLines({ back });
              }}
            />
            <Slider
              label="Kontur nadwozia"
              value={lines.rim}
              base={LINE_DEFAULTS.rim}
              min={0}
              max={1}
              step={0.05}
              onChange={(rim) => {
                setLines({ rim });
              }}
            />
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="checkbox"
                checked={lines.additive}
                onChange={(event) => {
                  setLines({ additive: event.target.checked });
                }}
                className="accent-crimson"
              />
              <span
                className={
                  lines.additive === LINE_DEFAULTS.additive
                    ? "text-grey-muted"
                    : "text-white"
                }
              >
                Linie się sumują (gęste miejsca jaśniejsze)
              </span>
            </label>
            <Slider
              label="Rysowanie od lewej (s)"
              value={lines.drawSeconds}
              base={LINE_DEFAULTS.drawSeconds}
              min={0.5}
              max={6}
              step={0.1}
              onChange={(drawSeconds) => {
                setLines({ drawSeconds });
              }}
            />
            <button
              type="button"
              onClick={replayCar}
              className="cursor-pointer border border-[#3a2a2b] px-2 py-1 hover:bg-[#1f1919]"
            >
              Narysuj od nowa
            </button>
          </Section>

          <div className="flex flex-col gap-2 border-t border-[#3a2a2b] pt-3">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(summary).then(
                    () => {
                      setCopy("done");
                    },
                    () => {
                      setCopy("failed");
                    },
                  );
                }}
                className="bg-crimson flex-1 cursor-pointer px-2 py-1"
              >
                {copy === "done" ? "Skopiowane" : "Kopiuj ustawienia"}
              </button>
              <button
                type="button"
                disabled={!changed}
                onClick={() => {
                  resetCarTuning();
                  setCopy("");
                }}
                className="flex-1 cursor-pointer border border-[#3a2a2b] px-2 py-1 enabled:hover:bg-[#1f1919] disabled:cursor-default disabled:opacity-40"
              >
                Przywróć domyślne
              </button>
            </div>
            {copy === "failed" ? (
              <textarea
                readOnly
                aria-label="Ustawienia do skopiowania"
                value={summary}
                onFocus={(event) => {
                  event.target.select();
                }}
                className="h-32 w-full border border-[#3a2a2b] bg-black p-1 font-mono text-[10px]"
              />
            ) : null}
            <p className="text-grey-muted">
              Zmiany (•) zostają w tej przeglądarce, tylko na lokalnej stronie.
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Section({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="text-grey-muted mb-1 uppercase">{label}</legend>
      {children}
    </fieldset>
  );
}

const round = (value: number) => Math.round(value * 100) / 100;

function Slider({
  label,
  hint,
  value,
  base,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  hint?: string;
  value: number;
  /** The default: a changed value is marked with • */
  base: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  const changed = value !== base;
  const commit = (text: string) => {
    const typed = Number(text.replace(",", "."));
    if (text.trim() !== "" && Number.isFinite(typed)) {
      onChange(typed);
    }
  };
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between gap-2">
        <span className={changed ? "text-white" : "text-grey-muted"}>
          {label}
          {changed ? " •" : ""}
        </span>
        {/* typed values may go past the slider's range; Enter or leaving the field applies them */}
        <input
          key={value}
          type="text"
          inputMode="decimal"
          aria-label={label}
          defaultValue={String(round(value))}
          onBlur={(event) => {
            commit(event.target.value);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              commit(event.currentTarget.value);
            }
          }}
          className="w-16 border border-[#3a2a2b] bg-black px-1 text-right tabular-nums"
        />
      </div>
      <input
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => {
          onChange(Number(event.target.value));
        }}
        onDoubleClick={() => {
          onChange(base);
        }}
        className="accent-crimson w-full cursor-pointer"
      />
      {hint === undefined ? null : (
        <span className="text-grey-muted text-[10px]">{hint}</span>
      )}
    </div>
  );
}

function Choice<T extends string>({
  options,
  value,
  onChange,
}: {
  options: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex gap-1">
      {(Object.entries(options) as [T, string][]).map(([key, name]) => (
        <button
          key={key}
          type="button"
          onClick={() => {
            onChange(key);
          }}
          aria-pressed={key === value}
          className={cn(
            "flex-1 cursor-pointer border px-2 py-1",
            key === value
              ? "border-crimson bg-crimson text-white"
              : "border-[#3a2a2b] hover:bg-[#1f1919]",
          )}
        >
          {name}
        </button>
      ))}
    </div>
  );
}
