"use client";

import Image from "next/image";
import { useState } from "react";

import type { Media } from "@/payload-types";

import { ContactAction } from "../email-action";

const PLACEHOLDER = "/images/TeamPlaceholder.jpg";

export interface ContactPerson {
  id: string;
  name: string;
  surname: string;
  currentRole: string;
  /** Roles in earlier cars, newest first (the current one excluded). */
  earlierRoles: { role: string; bolidName: string }[];
  email?: string | null;
  phoneNumber?: string | null;
  profile?: Media | null;
}

/**
 * Contact card in the design system's style: portrait over a crimson rule, first name over surname,
 * the role in the logo red, earlier roles, then e-mail and phone (copied on computers, opened on phones).
 */
export function ContactPersonCard({ person }: { person: ContactPerson }) {
  const [imageFailed, setImageFailed] = useState(false);
  const source = imageFailed
    ? PLACEHOLDER
    : (person.profile?.url ?? PLACEHOLDER);

  return (
    <li className="flex w-[calc((100%_-_(var(--cols)_-_1)_*_1.5rem)_/_var(--cols))] flex-col border border-[#3a2a2b] bg-black">
      <div className="border-crimson relative aspect-square border-b-[6px] sm:aspect-[4/5]">
        <Image
          src={source}
          alt={`${person.name} ${person.surname}`}
          fill
          sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
          className="object-cover object-top"
          onError={() => {
            setImageFailed(true);
          }}
        />
      </div>
      <div className="flex flex-1 flex-col gap-5 p-5">
        <div className="flex flex-col gap-2">
          <p className="font-monument-extended text-lg leading-tight text-white uppercase">
            {person.name}
            <br />
            {person.surname}
          </p>
          <p className="text-custom-red text-lg leading-snug font-semibold">
            {person.currentRole}
          </p>
          {person.earlierRoles.length > 0 ? (
            <ul className="flex flex-col gap-1 text-xs text-white/50">
              {person.earlierRoles.map((role) => (
                <li key={`${role.bolidName}-${role.role}`}>
                  {role.bolidName} · {role.role}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <div className="mt-auto flex flex-col gap-2">
          <ContactAction kind="email" value={person.email} />
          <ContactAction kind="phone" value={person.phoneNumber} />
        </div>
      </div>
    </li>
  );
}
