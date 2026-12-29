const URL_PATTERN = /\bhttps?:\/\/[^\s<>"']+/gi;

function trimTrailingPunctuation(value: string): string {
  const pairs = [
    ["(", ")"],
    ["[", "]"],
    ["{", "}"],
  ];

  let url = value;

  while (url.length > 0) {
    const last = url.at(-1);

    if (last && /[.,!?;:]/.test(last)) {
      url = url.slice(0, -1);
      continue;
    }

    const pair = pairs.find(([, close]) => close === last);

    if (pair) {
      const [open, close] = pair;

      const openCount = url.split(open).length - 1;
      const closeCount = url.split(close).length - 1;

      if (closeCount > openCount) {
        url = url.slice(0, -1);
        continue;
      }
    }

    break;
  }

  return url;
}

export type LinkSegment = string | { text: string; href: string };

export function splitLinks(text: string): LinkSegment[] {
  const segments: LinkSegment[] = [];
  let cursor = 0;

  for (const match of text.matchAll(URL_PATTERN)) {
    const start = match.index;
    const url = trimTrailingPunctuation(match[0]);

    try {
      const parsed = new URL(url);

      if (!["http:", "https:"].includes(parsed.protocol)) {
        continue;
      }
    } catch {
      continue;
    }

    if (start > cursor) {
      segments.push(text.slice(cursor, start));
    }

    segments.push({
      text: url,
      href: url,
    });

    cursor = start + url.length;
  }

  if (cursor < text.length) {
    segments.push(text.slice(cursor));
  }

  return segments;
}
