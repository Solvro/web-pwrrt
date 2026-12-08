import type { SerializedHeadingNode } from "@payloadcms/richtext-lexical";
import type { SerializedLexicalNode } from "@payloadcms/richtext-lexical/lexical";
import type { JSXConverters } from "@payloadcms/richtext-lexical/react";

const HEADING_STYLES: Record<SerializedHeadingNode["tag"], string> = {
  h1: "py-2 text-4xl font-bold",
  h2: "text-2xl",
  h3: "py-2 text-xl font-bold",
  h4: "py-2 text-lg font-bold",
  h5: "py-2 text-base font-bold",
  h6: "py-2 text-sm font-bold",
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
