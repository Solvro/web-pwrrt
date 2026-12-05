"use client";

import { useTranslations } from "next-intl";
import toast from "react-hot-toast";
import { FaEnvelope, FaPhone } from "react-icons/fa";

import { cn, formatPhoneNumber } from "@/lib/utils";

interface ContactActionProps {
  kind: "email" | "phone";
  value: string | null | undefined;
}

const MOBILE_USER_AGENT =
  /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;

const ROW =
  "flex w-full items-center gap-3 border border-[#3a2a2b] px-3 py-2.5 text-left text-[13px] leading-snug";

/**
 * E-mail or phone of a contact person. On phones it opens the mail / phone app,
 * on computers it copies the value to the clipboard.
 */
export function ContactAction({ kind, value }: ContactActionProps) {
  const t = useTranslations("contactUs");
  const Icon = kind === "email" ? FaEnvelope : FaPhone;
  const trimmed = value?.trim() ?? "";

  if (trimmed === "") {
    return (
      <div className={cn(ROW, "text-white/40")}>
        <Icon aria-hidden="true" className="size-3.5 shrink-0" />
        {kind === "email" ? t("noEmail") : t("noPhone")}
      </div>
    );
  }

  const label = kind === "email" ? trimmed : formatPhoneNumber(trimmed);

  const handleClick = () => {
    if (MOBILE_USER_AGENT.test(navigator.userAgent)) {
      window.location.href =
        kind === "email"
          ? `mailto:${trimmed}`
          : `tel:${trimmed.replaceAll(/\s+/g, "")}`;
      return;
    }
    navigator.clipboard
      .writeText(label)
      .then(() => {
        toast.success(t("copied", { value: label }));
      })
      .catch(() => {
        toast.error(t("copyFailed"));
      });
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      title={label}
      className={cn(
        ROW,
        "group hover:border-crimson hover:bg-crimson cursor-pointer text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white",
      )}
    >
      <Icon
        aria-hidden="true"
        className="text-crimson size-3.5 shrink-0 transition-colors group-hover:text-white"
      />
      {/* a long e-mail wraps after "@", not in the middle of a word */}
      <span className="min-w-0 [overflow-wrap:anywhere]">
        {kind === "email" && label.includes("@") ? (
          <>
            {label.slice(0, label.indexOf("@") + 1)}
            <wbr />
            {label.slice(label.indexOf("@") + 1)}
          </>
        ) : (
          label
        )}
      </span>
    </button>
  );
}
