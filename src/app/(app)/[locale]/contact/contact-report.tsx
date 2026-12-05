"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

import { sendContactForm } from "@/actions/forms";
import {
  FormSubmitButton,
  MessageTextarea,
  notifyFormResult,
} from "@/components/forms/form-parts";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { CAPTCHA_ACTIONS, getCaptchaToken } from "@/lib/recaptcha-client";
import { createMessageFormSchema } from "@/schemas/index";
import type { MessageFormValues } from "@/schemas/index";

import {
  COUNTER_CLASS,
  FIELD_CLASS,
  SUBMIT_CLASS,
} from "./_components/field-styles";

export function ContactReportForm() {
  const t = useTranslations("contactUs");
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
      const token = await getCaptchaToken(CAPTCHA_ACTIONS.contact);
      const result = await sendContactForm(values, token);
      const sent = notifyFormResult(result, {
        success: t("formSent"),
        captchaError: t("captchaError"),
        error: t("formError"),
      });
      if (sent) {
        form.reset();
      }
    } catch (error) {
      console.error("Contact form failed:", error);
      toast.error(t("formError"));
    }
  }

  return (
    <div className="flex flex-col">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="w-full space-y-4"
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
                    placeholder={t("formContactDescription")}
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
  );
}
