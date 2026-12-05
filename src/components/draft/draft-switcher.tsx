"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";

import { cn } from "@/lib/utils";

import type { Background, HeroLayout } from "./draft-variant";
import {
  BACKGROUNDS,
  HERO_LAYOUTS,
  setDraftVariant,
  useDraftVariant,
} from "./draft-variant";

/** DRAFT: switches the hero layout and the page background. Only on the local site (dev). */
export function DraftSwitcher() {
  const variant = useDraftVariant();
  const [open, setOpen] = useState(true);
  const pathname = usePathname();
  const isHome = /^\/(?:pl|en)?\/?$/.test(pathname);

  return (
    <div className="fixed bottom-4 left-4 z-[60] w-64 border border-[#3a2a2b] bg-black font-sans text-xs text-white">
      <button
        type="button"
        onClick={() => {
          setOpen((value) => !value);
        }}
        className="flex w-full cursor-pointer items-center justify-between px-3 py-2 uppercase"
        aria-expanded={open}
      >
        <span>Szkic strony</span>
        <span aria-hidden="true">{open ? "–" : "+"}</span>
      </button>
      {open ? (
        <div className="flex flex-col gap-3 px-3 pb-3">
          {isHome ? (
            <Group
              label="Układ"
              options={HERO_LAYOUTS}
              value={variant.layout}
              onChange={(layout: HeroLayout) => {
                setDraftVariant({ layout });
              }}
            />
          ) : null}
          <Group
            label="Tło strony"
            options={BACKGROUNDS}
            value={variant.background}
            onChange={(background: Background) => {
              setDraftVariant({ background });
            }}
          />
        </div>
      ) : null}
    </div>
  );
}

function Group<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Record<T, string>;
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="text-grey-muted mb-1">{label}</legend>
      {(Object.entries(options) as [T, string][]).map(([key, name], index) => (
        <button
          key={key}
          type="button"
          onClick={() => {
            onChange(key);
          }}
          className={cn(
            "cursor-pointer px-2 py-1 text-left",
            key === value ? "bg-crimson text-white" : "hover:bg-[#1f1919]",
          )}
          aria-pressed={key === value}
        >
          {index + 1}. {name}
        </button>
      ))}
    </fieldset>
  );
}
