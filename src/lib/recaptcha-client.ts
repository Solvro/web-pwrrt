/// <reference types="grecaptcha" />

/** reCAPTCHA actions – the server checks that a token was made for the same form. */
export const CAPTCHA_ACTIONS = {
  contact: "contact_form",
  bugReport: "bug_report",
  partner: "partner_form",
} as const;

export type CaptchaAction =
  (typeof CAPTCHA_ACTIONS)[keyof typeof CAPTCHA_ACTIONS];

/**
 * Gets a reCAPTCHA v3 token in the browser. Returns null when reCAPTCHA is not
 * configured (e.g. locally) or its script has not loaded.
 */
export async function getCaptchaToken(
  action: CaptchaAction,
): Promise<string | null> {
  const siteKey = process.env.NEXT_PUBLIC_CAPTCHA_SITE_KEY;
  if (!siteKey || !("grecaptcha" in globalThis)) {
    return null;
  }
  return new Promise((resolve) => {
    grecaptcha.ready(() => {
      grecaptcha.execute(siteKey, { action }).then(resolve, () => {
        resolve(null);
      });
    });
  });
}
