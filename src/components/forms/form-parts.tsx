"use client";

import type { ComponentProps, ReactNode } from "react";
import toast from "react-hot-toast";

import type { FormResult } from "@/actions/forms";
import { cn } from "@/lib/utils";
import { MESSAGE_MAX_LENGTH } from "@/schemas/index";

/** Message box with a character counter. Spread react-hook-form's `field` into it. */
export function MessageTextarea({
  value,
  className,
  counterClassName,
  ...props
}: ComponentProps<"textarea"> & { value: string; counterClassName?: string }) {
  return (
    <div className="relative">
      <textarea
        {...props}
        value={value}
        maxLength={MESSAGE_MAX_LENGTH}
        rows={6}
        className={cn(
          "placeholder-ring border-ring w-full resize-none border-b bg-transparent px-1 py-3 focus:outline-none",
          className,
        )}
      />
      <span
        className={cn(
          "text-ring absolute right-0 bottom-3 text-sm",
          counterClassName,
        )}
      >
        {value.length}/{MESSAGE_MAX_LENGTH}
      </span>
    </div>
  );
}

/** "Send →" button, disabled while the form is being sent. `className` replaces the default look. */
export function FormSubmitButton({
  pending,
  pendingLabel,
  children,
  className,
}: {
  pending: boolean;
  pendingLabel: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      className={cn(
        "group border-ring text-ring flex gap-[5px] rounded-full border px-6 py-2 hover:bg-gray-800",
        "cursor-pointer disabled:cursor-wait disabled:opacity-60",
        className,
      )}
    >
      {pending ? pendingLabel : children}
      {pending ? null : (
        <span
          className={cn(
            "inline-block transition-transform duration-300 ease-out",
            "group-hover:translate-x-1.5",
          )}
        >
          →
        </span>
      )}
    </button>
  );
}

/**
 * Shows a toast with the result of sending a form.
 * @returns true when the form was sent (so it can be cleared)
 */
export function notifyFormResult(
  result: FormResult,
  messages: { success: string; captchaError: string; error: string },
): boolean {
  if (result.success) {
    toast.success(messages.success);
    return true;
  }
  toast.error(
    result.reason === "captcha_failed" ? messages.captchaError : messages.error,
  );
  return false;
}
