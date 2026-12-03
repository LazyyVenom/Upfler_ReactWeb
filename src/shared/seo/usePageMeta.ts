import { useEffect } from "react";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_IMAGE,
  DEFAULT_TITLE,
  JSON_LD_ID,
  SITE_NAME,
  absoluteUrl,
} from "./site";

export interface PageMeta {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article" | "profile";
  image?: string;
  jsonLd?: object;
}

function upsert(selector: string, create: () => Element, attr: string, value: string) {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = create();
    document.head.appendChild(element);
  }
  element.setAttribute(attr, value);
}

function setMeta(key: "name" | "property", value: string, content: string) {
  upsert(
    `meta[${key}="${value}"]`,
    () => {
      const meta = document.createElement("meta");
      meta.setAttribute(key, value);
      return meta;
    },
    "content",
    content,
  );
}

function setCanonical(href: string) {
  upsert(
    'link[rel="canonical"]',
    () => {
      const link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      return link;
    },
    "href",
    href,
  );
}

function setJsonLd(json: string | null) {
  const existing = document.getElementById(JSON_LD_ID);
  if (!json) {
    existing?.remove();
    return;
  }
  const script = existing ?? document.createElement("script");
  if (!existing) {
    script.id = JSON_LD_ID;
    script.setAttribute("type", "application/ld+json");
    document.head.appendChild(script);
  }
  script.textContent = json;
}

function applyMeta(
  title: string,
  description: string,
  path: string,
  type: string,
  image: string,
  jsonLd: string | null,
) {
  const url = absoluteUrl(path);
  document.title = title;
  setMeta("name", "description", description);
  setCanonical(url);
  setMeta("property", "og:type", type);
  setMeta("property", "og:site_name", SITE_NAME);
  setMeta("property", "og:url", url);
  setMeta("property", "og:title", title);
  setMeta("property", "og:description", description);
  setMeta("property", "og:image", image);
  setMeta("name", "twitter:title", title);
  setMeta("name", "twitter:description", description);
  setJsonLd(jsonLd);
}

export function usePageMeta(meta: PageMeta | null) {
  const title = meta?.title;
  const description = meta?.description;
  const path = meta?.path;
  const type = meta?.type ?? "website";
  const image = meta?.image ?? DEFAULT_IMAGE;
  const jsonLd = meta?.jsonLd ? JSON.stringify(meta.jsonLd) : null;

  useEffect(() => {
    if (title === undefined || description === undefined || path === undefined) return;
    applyMeta(title, description, path, type, image, jsonLd);
    return () => {
      applyMeta(DEFAULT_TITLE, DEFAULT_DESCRIPTION, "/", "website", DEFAULT_IMAGE, null);
    };
  }, [title, description, path, type, image, jsonLd]);
}
