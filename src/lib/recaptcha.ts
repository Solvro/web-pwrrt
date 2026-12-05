import "server-only";

/** Minimum reCAPTCHA v3 score (0 = bot, 1 = human) accepted by the forms. */
const MIN_SCORE = 0.5;

interface CaptchaSuccess {
  success: true;
  challenge_ts: string;
  hostname: string;
  score: number;
  action: string;
}

interface CaptchaError {
  success: false;
  "error-codes": string[];
}

type CaptchaData = CaptchaSuccess | CaptchaError;

/**
 * Checks a reCAPTCHA v3 token with Google.
 * The token must come from the same form (`expectedAction`) and look human enough.
 */
export async function verifyCaptchaToken(
  token: string,
  expectedAction: string,
): Promise<boolean> {
  const secretKey = process.env.CAPTCHA_SECRET_KEY;
  if (!secretKey) {
    console.error("reCAPTCHA: CAPTCHA_SECRET_KEY is not set");
    return false;
  }

  const response = await fetch(
    "https://www.google.com/recaptcha/api/siteverify",
    {
      method: "POST",
      // The secret goes in the body, not in the URL, so it never ends up in logs.
      body: new URLSearchParams({ secret: secretKey, response: token }),
    },
  );
  if (!response.ok) {
    return false;
  }

  const data = (await response.json()) as CaptchaData;
  return (
    data.success && data.score >= MIN_SCORE && data.action === expectedAction
  );
}
