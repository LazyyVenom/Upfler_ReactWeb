const MENTION_PATTERN = /(?<![A-Za-z0-9_@])@([A-Za-z0-9_]{3,25})(?![A-Za-z0-9_])/g;

export type MentionSegment = string | { handle: string; text: string };

export function mentionSet(mentions: readonly string[]): Set<string> {
  return new Set(mentions.map((m) => m.toLowerCase()));
}

export function mentionPath(handle: string): string {
  return `/u/${handle.toLowerCase()}`;
}

export function splitMentions(
  text: string,
  known: ReadonlySet<string>,
): MentionSegment[] {
  if (known.size === 0 || !text.includes("@")) return [text];
  const segments: MentionSegment[] = [];
  let cursor = 0;
  for (const match of text.matchAll(MENTION_PATTERN)) {
    const handle = match[1].toLowerCase();
    if (!known.has(handle)) continue;
    const start = match.index;
    if (start > cursor) segments.push(text.slice(cursor, start));
    segments.push({ handle, text: match[0] });
    cursor = start + match[0].length;
  }
  if (cursor < text.length) segments.push(text.slice(cursor));
  return segments;
}

interface MarkdownNode {
  type: string;
  value?: string;
  url?: string;
  children?: MarkdownNode[];
}

const SKIPPED_PARENTS = new Set(["link", "linkReference"]);

function linkMentions(node: MarkdownNode, known: ReadonlySet<string>): void {
  if (!node.children || SKIPPED_PARENTS.has(node.type)) return;
  node.children = node.children.flatMap((child) => {
    if (child.type !== "text" || !child.value) {
      linkMentions(child, known);
      return [child];
    }
    return splitMentions(child.value, known).map((segment) =>
      typeof segment === "string"
        ? { type: "text", value: segment }
        : {
            type: "link",
            url: mentionPath(segment.handle),
            children: [{ type: "text", value: segment.text }],
          },
    );
  });
}

export function remarkMentions(mentions: readonly string[]) {
  const known = mentionSet(mentions);
  return () => (tree: MarkdownNode) => {
    if (known.size > 0) linkMentions(tree, known);
  };
}
