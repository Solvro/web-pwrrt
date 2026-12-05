import * as z from "zod";

/** Maximum length of a message typed into any form on the site. */
export const MESSAGE_MAX_LENGTH = 200;

type FormErrorKey =
  "invalidEmail" | "emptyMessage" | "messageTooLong" | "fieldTooLong";

/** Maps an error key to a text shown to the user. On the server keys are kept as they are. */
type TranslateError = (key: FormErrorKey) => string;
const keepKey: TranslateError = (key) => key;

/** Contact form and bug report: e-mail + message. */
export function createMessageFormSchema(t: TranslateError = keepKey) {
  return z.object({
    email: z.email(t("invalidEmail")).max(254, t("invalidEmail")),
    content: z
      .string()
      .trim()
      .min(1, t("emptyMessage"))
      .max(MESSAGE_MAX_LENGTH, t("messageTooLong")),
  });
}

/** Partner form: message form + name, surname and company (optional). */
export function createPartnerFormSchema(t: TranslateError = keepKey) {
  const optionalTextSchema = z.string().trim().max(120, t("fieldTooLong"));
  return createMessageFormSchema(t).extend({
    name: optionalTextSchema,
    surname: optionalTextSchema,
    company: optionalTextSchema,
  });
}

export const MessageFormSchema = createMessageFormSchema();
export const PartnerFormSchema = createPartnerFormSchema();

export type MessageFormValues = z.infer<typeof MessageFormSchema>;
export type PartnerFormValues = z.infer<typeof PartnerFormSchema>;
