"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslations } from "next-intl";
import { useMemo } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

import { sendPartnerForm } from "@/actions/forms";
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
import { createPartnerFormSchema } from "@/schemas/index";
import type { PartnerFormValues } from "@/schemas/index";

const inputClassName =
  "placeholder-ring border-ring w-full border-b bg-transparent px-1 py-3 focus:outline-none";

export function PartnersForm() {
  const t = useTranslations("contactUs");
  const p = useTranslations("partnersPage");
  const schema = useMemo(() => createPartnerFormSchema((key) => t(key)), [t]);
  const form = useForm<PartnerFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      surname: "",
      company: "",
      email: "",
      content: "",
    },
  });

  async function onSubmit(values: PartnerFormValues) {
    try {
      const token = await getCaptchaToken(CAPTCHA_ACTIONS.partner);
      const result = await sendPartnerForm(values, token);
      const sent = notifyFormResult(result, {
        success: t("formSent"),
        captchaError: t("captchaError"),
        error: t("formError"),
      });
      if (sent) {
        form.reset();
      }
    } catch (error) {
      console.error("Partner form failed:", error);
      toast.error(t("formError"));
    }
  }

  return (
    <div className="flex flex-col items-center">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="w-full space-y-7 shadow md:space-y-5 lg:space-y-10"
          noValidate
        >
          <div className="flex gap-4 md:gap-10">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormControl>
                    <input
                      autoComplete="given-name"
                      placeholder={p("formName")}
                      {...field}
                      className={inputClassName}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="surname"
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormControl>
                    <input
                      autoComplete="family-name"
                      placeholder={p("formSurname")}
                      {...field}
                      className={inputClassName}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="company"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <input
                    autoComplete="organization"
                    placeholder={p("formCompany")}
                    {...field}
                    className={inputClassName}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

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
                    className="placeholder-ring border-ring border-b bg-transparent px-1 py-3 focus:outline-none"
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
                    placeholder={t("formContactDescription")}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormSubmitButton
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
