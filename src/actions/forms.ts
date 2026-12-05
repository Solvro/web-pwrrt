"use server";

import { verifyCaptchaToken } from "@/lib/recaptcha";
import { CAPTCHA_ACTIONS } from "@/lib/recaptcha-client";
import type { CaptchaAction } from "@/lib/recaptcha-client";
import { MessageFormSchema, PartnerFormSchema } from "@/schemas/index";

/**
 * Website forms are not stored in the database. After the reCAPTCHA check
 * they are sent to Google Forms; the answers land in the team's Google Sheet.
 *
 * Every form needs three environment variables (see .env.example):
 * the `formResponse` URL and the `entry.*` field IDs for e-mail and message.
 */

type FormFailureReason = "captcha_failed" | "invalid_data" | "send_failed";

export type FormResult =
  { success: true } | { success: false; reason: FormFailureReason };

interface GoogleForm {
  url: string;
  emailField: string;
  contentField: string;
}

function googleFormFromEnvironment(
  prefix: "FORMS_CONTACT" | "FORMS_BUG" | "FORMS_PARTNER",
): GoogleForm | null {
  const url = process.env[`${prefix}_LINK`];
  const emailField = process.env[`${prefix}_email`];
  const contentField = process.env[`${prefix}_content`];
  if (!url || !emailField || !contentField) {
    return null;
  }
  return { url, emailField, contentField };
}

async function submitToGoogleForm(
  form: GoogleForm | null,
  email: string,
  content: string,
): Promise<FormResult> {
  if (form === null) {
    console.error("Forms: Google Form environment variables are missing");
    return { success: false, reason: "send_failed" };
  }
  try {
    const response = await fetch(form.url, {
      method: "POST",
      body: new URLSearchParams({
        [form.emailField]: email,
        [form.contentField]: content,
      }),
    });
    if (!response.ok) {
      console.error(`Forms: Google Forms answered ${String(response.status)}`);
      return { success: false, reason: "send_failed" };
    }
    return { success: true };
  } catch (error) {
    console.error("Forms: could not reach Google Forms", error);
    return { success: false, reason: "send_failed" };
  }
}

async function passesCaptcha(
  token: string | null,
  action: CaptchaAction,
): Promise<boolean> {
  if (token === null || token === "") {
    return false;
  }
  try {
    return await verifyCaptchaToken(token, action);
  } catch (error) {
    console.error("Forms: reCAPTCHA check failed", error);
    return false;
  }
}

/** Contact form on /contact. */
export async function sendContactForm(
  values: unknown,
  token: string | null,
): Promise<FormResult> {
  const parsed = MessageFormSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, reason: "invalid_data" };
  }
  if (!(await passesCaptcha(token, CAPTCHA_ACTIONS.contact))) {
    return { success: false, reason: "captcha_failed" };
  }
  return submitToGoogleForm(
    googleFormFromEnvironment("FORMS_CONTACT"),
    parsed.data.email,
    parsed.data.content,
  );
}

/** "Report a bug on the website" form on /contact. */
export async function sendBugReportForm(
  values: unknown,
  token: string | null,
): Promise<FormResult> {
  const parsed = MessageFormSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, reason: "invalid_data" };
  }
  if (!(await passesCaptcha(token, CAPTCHA_ACTIONS.bugReport))) {
    return { success: false, reason: "captcha_failed" };
  }
  return submitToGoogleForm(
    googleFormFromEnvironment("FORMS_BUG"),
    parsed.data.email,
    parsed.data.content,
  );
}

/**
 * "Become a partner" form on /partners/join-us.
 * Goes to its own Google Form when FORMS_PARTNER_* are set, otherwise to the
 * contact form with a "[Partner]" header, so no message is lost.
 */
export async function sendPartnerForm(
  values: unknown,
  token: string | null,
): Promise<FormResult> {
  const parsed = PartnerFormSchema.safeParse(values);
  if (!parsed.success) {
    return { success: false, reason: "invalid_data" };
  }
  if (!(await passesCaptcha(token, CAPTCHA_ACTIONS.partner))) {
    return { success: false, reason: "captcha_failed" };
  }
  const { email, content, name, surname, company } = parsed.data;
  const fullName = `${name} ${surname}`.trim();
  const message = [
    "[Partner – formularz /partners/join-us]",
    `Imię i nazwisko: ${fullName || "–"}`,
    `Firma: ${company || "–"}`,
    "",
    content,
  ].join("\n");

  return submitToGoogleForm(
    googleFormFromEnvironment("FORMS_PARTNER") ??
      googleFormFromEnvironment("FORMS_CONTACT"),
    email,
    message,
  );
}
