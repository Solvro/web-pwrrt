import config from "@payload-config";
import type { SerializedEditorState } from "@payloadcms/richtext-lexical/lexical";
import { getPayload } from "payload";
import { cache } from "react";
import "server-only";

export interface PrivacyPolicyContent {
  content: SerializedEditorState;
  updatedAt: string | null | undefined;
}

/** Whether any text node under these nodes has more than whitespace. */
function hasText(nodes: unknown[]): boolean {
  return nodes.some((node) => {
    const { text, children } = node as { text?: unknown; children?: unknown };
    if (typeof text === "string" && text.trim() !== "") {
      return true;
    }
    return Array.isArray(children) && hasText(children);
  });
}

/**
 * The privacy policy in this language (the Polish one where there is no English text), or null while it
 * has no text: then there is no /privacy page and nothing links to it. Read once per request, as the
 * layout, the footer and the page all ask for it.
 */
export const getPrivacyPolicy = cache(
  async (locale: string): Promise<PrivacyPolicyContent | null> => {
    const payload = await getPayload({ config });
    const policy = await payload.findGlobal({
      slug: "privacy-policy",
      locale: locale === "en" ? "en" : "pl",
    });
    const content = policy.content as SerializedEditorState | null | undefined;
    if (content == null || !hasText(content.root.children)) {
      return null;
    }
    return { content, updatedAt: policy.updatedAt };
  },
);
