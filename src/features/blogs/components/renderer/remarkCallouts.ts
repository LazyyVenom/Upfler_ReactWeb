import type { Blockquote, Paragraph, Root, RootContent } from "mdast";

export const CALLOUT_TYPES = ["NOTE", "TIP", "IMPORTANT", "WARNING", "CAUTION"] as const;
export type CalloutType = (typeof CALLOUT_TYPES)[number];

const MARKER = /^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\][ \t]*(?:\r?\n)?/i;

export function isCalloutType(value: unknown): value is CalloutType {
  return typeof value === "string" && (CALLOUT_TYPES as readonly string[]).includes(value);
}

function applyCallout(node: Blockquote) {
  const first = node.children[0];
  if (!first || first.type !== "paragraph") return;
  const paragraph = first as Paragraph;
  const lead = paragraph.children[0];
  if (!lead || lead.type !== "text") return;
  const match = MARKER.exec(lead.value);
  if (!match) return;

  lead.value = lead.value.slice(match[0].length);
  if (lead.value === "") paragraph.children.shift();
  if (paragraph.children[0]?.type === "break") paragraph.children.shift();
  if (paragraph.children.length === 0) node.children.shift();

  node.data = {
    ...node.data,
    hProperties: { ...(node.data?.hProperties ?? {}), "data-callout": match[1].toUpperCase() },
  };
}

function walk(nodes: RootContent[]) {
  for (const node of nodes) {
    if (node.type === "blockquote") applyCallout(node);
    if ("children" in node && Array.isArray(node.children)) walk(node.children as RootContent[]);
  }
}

export function remarkCallouts() {
  return (tree: Root) => {
    walk(tree.children);
  };
}
