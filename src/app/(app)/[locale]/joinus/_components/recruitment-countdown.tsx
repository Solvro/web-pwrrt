"use client";

import { useLocale, useTranslations } from "next-intl";
import { useSyncExternalStore } from "react";

import { cn } from "@/lib/utils";

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
/** Bar start when the admin panel leaves "Początek paska odliczania" empty. */
const DEFAULT_SPAN = 30 * DAY;

// Ticks once a second on the client. The server (and the hydration pass) gets null, so the page
// renders placeholders first and never mismatches the server HTML.
function subscribeClock(callback: () => void) {
  const id = window.setInterval(callback, SECOND);
  return () => {
    window.clearInterval(id);
  };
}
const readClock = () => Math.floor(Date.now() / SECOND) * SECOND;
const readServerClock = () => null;

const DATE_PARTS = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/Warsaw",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** "15.01.2027 · 23:59" in Polish time, the same on the server and in every browser. */
function formatDate(time: number) {
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    DATE_PARTS.formatToParts(time).find((item) => item.type === type)?.value ??
    "";
  return `${part("day")}.${part("month")}.${part("year")} · ${part("hour")}:${part("minute")}`;
}

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Countdown to the date set in the admin panel (Rekrutacja → "Data i godzina dla licznika"):
 * four number tiles and a bar that fills up from "Początek paska odliczania" to that date.
 */
export function RecruitmentCountdown({
  target,
  from,
  isOpen,
}: {
  target: string;
  from?: string | null;
  isOpen: boolean;
}) {
  const t = useTranslations("joinUs");
  const locale = useLocale();
  const now = useSyncExternalStore(subscribeClock, readClock, readServerClock);

  const end = Date.parse(target);
  const parsedStart = from == null ? Number.NaN : Date.parse(from);
  const start =
    Number.isFinite(parsedStart) && parsedStart < end
      ? parsedStart
      : end - DEFAULT_SPAN;

  const left = now === null ? null : Math.max(0, end - now);
  const progress =
    now === null ? 0 : Math.min(1, Math.max(0, (now - start) / (end - start)));
  const finished = left === 0;
  const percent = Math.floor(progress * 100);

  const tiles = [
    { key: "days", value: left === null ? null : Math.floor(left / DAY) },
    {
      key: "hours",
      value: left === null ? null : Math.floor((left % DAY) / HOUR),
    },
    {
      key: "minutes",
      value: left === null ? null : Math.floor((left % HOUR) / MINUTE),
    },
    {
      key: "seconds",
      value: left === null ? null : Math.floor((left % MINUTE) / SECOND),
    },
  ] as const;

  const status = isOpen ? t("recruitmentOpenEndIn") : t("recruitmentNextIn");

  return (
    <div className="flex flex-col gap-6">
      <p className="font-monument-extended text-sm text-white uppercase md:text-base">
        {finished
          ? isOpen
            ? t("recruitmentEnded")
            : t("recruitmentSoon")
          : status.replace(/:$/, "")}
      </p>

      {finished ? null : (
        <dl className="grid grid-cols-4 gap-2 sm:gap-3">
          {tiles.map((tile) => (
            <div
              key={tile.key}
              className="flex flex-col-reverse gap-2 border border-[#3a2a2b] bg-black px-2 py-4 text-center sm:py-5"
            >
              <dt className="text-[10px] tracking-widest text-white/50 uppercase sm:text-xs">
                {t(tile.key)}
              </dt>
              <dd className="font-monument-extended text-3xl text-white tabular-nums sm:text-5xl">
                {tile.value === null ? "--" : pad(tile.value)}
              </dd>
            </div>
          ))}
        </dl>
      )}

      <div className="flex flex-col gap-3">
        <div
          role="progressbar"
          aria-label={status.replace(/:$/, "")}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="relative h-4 border border-[#3a2a2b] bg-black"
        >
          {/* quarter marks, under the fill */}
          {[25, 50, 75].map((mark) => (
            <span
              key={mark}
              aria-hidden="true"
              className="absolute inset-y-0 w-px bg-[#3a2a2b]"
              style={{ left: `${String(mark)}%` }}
            />
          ))}
          {/* crimson fill with a 45-degree front, like the stripe under the open tab in the navbar (square once full) */}
          <div
            className={cn(
              "bg-crimson absolute inset-y-0 left-0 transition-[width] duration-1000 ease-linear motion-reduce:transition-none",
              progress < 1 &&
                "[clip-path:polygon(0_0,100%_0,calc(100%_-_14px)_100%,0_100%)]",
            )}
            style={{
              width:
                progress === 0 ? 0 : `calc(${String(progress * 100)}% + 14px)`,
              maxWidth: "100%",
            }}
          />
        </div>
        <div className="flex items-baseline justify-between gap-4 text-xs tracking-wider text-white/50">
          <span>{formatDate(start)}</span>
          <span className="font-monument-extended text-sm text-white">
            {now === null
              ? "--"
              : `${String(percent)}${locale === "pl" ? " %" : "%"}`}
          </span>
          <span>{formatDate(end)}</span>
        </div>
      </div>
    </div>
  );
}
