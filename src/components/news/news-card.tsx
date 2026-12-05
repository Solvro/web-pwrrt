import Image from "next/image";

import { cn } from "@/lib/utils";

interface NewsCardProps {
  title: string;
  shortDescription: string;
  mainImage: string;
  /** The news shown above the carousel: marked with a crimson rule under the photo. */
  isActive?: boolean;
}

/** News tile in the design system's style: square black box, photo, crimson rule when chosen, title and lead. */
export function NewsCard({
  title,
  shortDescription,
  mainImage,
  isActive = false,
}: NewsCardProps) {
  return (
    <article className="group hover:border-crimson flex h-full w-full flex-col border border-[#3a2a2b] bg-black transition-colors">
      <div className="relative aspect-[4/3] overflow-hidden">
        <Image
          src={mainImage}
          alt=""
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 768px) 40vw, 80vw"
          className="object-cover transition-transform duration-500 ease-in-out group-hover:scale-105"
        />
      </div>
      <div
        aria-hidden="true"
        className={cn(
          "h-1.5 transition-colors duration-300",
          isActive ? "bg-crimson" : "bg-[#3a2a2b]",
        )}
      />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h3 className="font-monument-extended line-clamp-2 text-sm leading-snug text-white uppercase md:text-base">
          {title}
        </h3>
        <p className="line-clamp-2 text-sm leading-relaxed text-white/70">
          {shortDescription}
        </p>
      </div>
    </article>
  );
}
