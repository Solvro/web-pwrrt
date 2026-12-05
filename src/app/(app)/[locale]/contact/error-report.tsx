"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

import { sendBugReportForm } from "@/actions/forms";
import {
  FormSubmitButton,
  MessageTextarea,
  notifyFormResult,
} from "@/components/forms/form-parts";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { CAPTCHA_ACTIONS, getCaptchaToken } from "@/lib/recaptcha-client";
import { cn } from "@/lib/utils";
import { createMessageFormSchema } from "@/schemas/index";
import type { MessageFormValues } from "@/schemas/index";

import {
  COUNTER_CLASS,
  FIELD_CLASS,
  SUBMIT_CLASS,
} from "./_components/field-styles";

export function ErrorReportForm() {
  const t = useTranslations("contactUs");
  const [open, setOpen] = useState(false);
  const schema = useMemo(() => createMessageFormSchema((key) => t(key)), [t]);
  const form = useForm<MessageFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: "",
      content: "",
    },
  });

  async function onSubmit(values: MessageFormValues) {
    try {
      const token = await getCaptchaToken(CAPTCHA_ACTIONS.bugReport);
      const result = await sendBugReportForm(values, token);
      const sent = notifyFormResult(result, {
        success: t("bugReportSent"),
        captchaError: t("captchaError"),
        error: t("formError"),
      });
      if (sent) {
        form.reset();
        setOpen(false);
      }
    } catch (error) {
      console.error("Bug report failed:", error);
      toast.error(t("formError"));
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className={cn(
            "text-grey-light relative inline-flex max-w-max cursor-pointer text-sm transition-colors hover:text-white",
            "after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-full",
            "after:bg-crimson after:origin-left after:scale-x-0",
            "after:transition-transform after:duration-300 after:ease-out",
            "hover:after:scale-x-100",
          )}
        >
          {t("formSubmitBugReport")}
        </button>
      </DialogTrigger>
      <DialogContent className="rounded-none border-[#3a2a2b] bg-black text-white sm:max-w-[480px] sm:rounded-none">
        <DialogTitle className="font-monument-extended text-lg font-normal uppercase">
          {t("bugReportTitle")}
        </DialogTitle>
        <div className="flex w-full flex-col">
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(onSubmit)}
              className="mt-4 w-full space-y-4"
              noValidate
            >
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <input
                        type="email"
                        autoComplete="email"
                        placeholder={t("formEmail")}
                        {...field}
                        className={FIELD_CLASS}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="content"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <MessageTextarea
                        className={FIELD_CLASS}
                        counterClassName={COUNTER_CLASS}
                        placeholder={t("formBugDescription")}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormSubmitButton
                className={SUBMIT_CLASS}
                pending={form.formState.isSubmitting}
                pendingLabel={t("formSending")}
              >
                {t("formSubmitContactButton")}
              </FormSubmitButton>
            </form>
          </Form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
