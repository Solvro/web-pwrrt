import Script from "next/script";

/**
 * Loads Google reCAPTCHA v3. Put it only on pages that have a form,
 * so the other pages do not load Google scripts.
 */
export function RecaptchaScript() {
  const siteKey = process.env.NEXT_PUBLIC_CAPTCHA_SITE_KEY;
  if (!siteKey) {
    return null;
  }
  return (
    <Script
      src={`https://www.google.com/recaptcha/api.js?render=${siteKey}`}
      strategy="afterInteractive"
    />
  );
}
