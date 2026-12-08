import type { SerializedHeadingNode } from "@payloadcms/richtext-lexical";
import type { SerializedLexicalNode } from "@payloadcms/richtext-lexical/lexical";
import type { JSXConverters } from "@payloadcms/richtext-lexical/react";

// Headings in the redesign's display face; spacing above sets them apart from the paragraph before.
const HEADING_STYLES: Record<SerializedHeadingNode["tag"], string> = {
  h1: "font-monument-extended mt-10 mb-4 text-3xl leading-tight md:text-4xl",
  h2: "font-monument-extended mt-10 mb-4 text-2xl leading-tight md:text-3xl",
  h3: "font-monument-extended mt-8 mb-3 text-xl leading-snug md:text-2xl",
  h4: "font-monument-extended mt-6 mb-2 text-lg leading-snug",
  h5: "font-monument-extended mt-6 mb-2 text-base leading-snug",
  h6: "font-monument-extended mt-6 mb-2 text-sm leading-snug",
};

/** Plain text of a node and its children, also inside bold, italic or links. */
function getPlainText(nodes: SerializedLexicalNode[]): string {
  return nodes
    .map((node) => {
      const { text, children } = node as SerializedLexicalNode & {
        text?: string;
        children?: SerializedLexicalNode[];
      };
      return text ?? (children === undefined ? "" : getPlainText(children));
    })
    .join("");
}

function getHeadingId(textContent: string) {
  return textContent
    .toLowerCase()
    .replaceAll(/\s+/g, "-")
    .replaceAll(/[^a-z0-9-]/g, "");
}

export const headingConverter: JSXConverters<SerializedHeadingNode> = {
  // Renders the converted children, so bold, italic and links inside a heading keep their formatting.
  heading: ({ node, nodesToJSX }) => {
    const Tag = node.tag;
    // h1–h3 get an id, so they can be linked to
    const id = ["h1", "h2", "h3"].includes(Tag)
      ? getHeadingId(getPlainText(node.children))
      : undefined;
    return (
      <Tag id={id} className={HEADING_STYLES[Tag]}>
        {nodesToJSX({ nodes: node.children })}
      </Tag>
    );
  },
};
