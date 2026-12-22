import { useEffect } from "react";
import { NOT_FOUND_DESCRIPTION } from "./site";

const HIDDEN_SELECTORS = ['link[rel="canonical"]', 'meta[property="og:url"]'];
const DESCRIPTION_SELECTORS = [
  'meta[name="description"]',
  'meta[property="og:description"]',
  'meta[name="twitter:description"]',
];

export function useNotFoundHead(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const removed = HIDDEN_SELECTORS.flatMap((selector) =>
      Array.from(document.head.querySelectorAll(selector)),
    );
    removed.forEach((element) => element.remove());
    const described = DESCRIPTION_SELECTORS.flatMap((selector) =>
      Array.from(document.head.querySelectorAll(selector)),
    ).map((element) => [element, element.getAttribute("content")] as const);
    described.forEach(([element]) => element.setAttribute("content", NOT_FOUND_DESCRIPTION));
    return () => {
      described.forEach(([element, content]) => {
        if (content === null) element.removeAttribute("content");
        else element.setAttribute("content", content);
      });
      removed.forEach((element) => document.head.appendChild(element));
    };
  }, [active]);
}
