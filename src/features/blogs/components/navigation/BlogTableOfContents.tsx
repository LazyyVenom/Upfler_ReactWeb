import React, { useEffect, useState } from "react";
import { FaListUl } from "react-icons/fa";
import type { TableOfContentItem } from "../../types/blog";

interface BlogTableOfContentsProps {
  items?: TableOfContentItem[];
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

export const BlogTableOfContents: React.FC<BlogTableOfContentsProps> = ({ items = [] }) => {
  const [activeId, setActiveId] = useState<string>("");
  const [tocList, setTocList] = useState<{ id: string; title: string; level: number }[]>([]);

  useEffect(() => {
    // Collect headings from DOM or from items after DOM paint
    const frameId = requestAnimationFrame(() => {
      const headingElements = Array.from(
        document.querySelectorAll<HTMLElement>(".blog-content h2, .blog-content h3")
      );

      if (headingElements.length > 0) {
        const generated = headingElements.map((el) => ({
          id: el.id,
          title: el.innerText.replace(/#$/, "").trim(),
          level: el.tagName.toLowerCase() === "h3" ? 3 : 2,
        }));
        setTocList(generated);
        if (generated.length > 0) {
          setActiveId(generated[0].id);
        }
      } else if (items.length > 0) {
        setTocList(
          items.map((it) => ({
            id: slugify(it.title),
            title: it.title,
            level: it.level,
          }))
        );
      }
    });

    const handleScroll = () => {
      const headings = Array.from(
        document.querySelectorAll<HTMLElement>(".blog-content h2, .blog-content h3")
      );
      if (headings.length === 0) return;

      const scrollPosition = window.scrollY + 140;
      let currentActiveId = headings[0].id;

      for (let i = headings.length - 1; i >= 0; i--) {
        const heading = headings[i];
        if (heading.offsetTop <= scrollPosition) {
          currentActiveId = heading.id;
          break;
        }
      }

      setActiveId(currentActiveId);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    // Run once on mount
    handleScroll();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [items]);

  if (tocList.length === 0) return null;

  return (
    <nav
      className="p-4 sm:p-5 rounded-2xl border border-ui-border bg-ui-surface transition-colors shadow-xs"
      aria-label="Table of Contents"
    >
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ui-text-muted mb-3 pb-2 border-b border-ui-border-subtle">
        <FaListUl size={12} className="text-ui-text" />
        <span>Table of Contents</span>
      </div>

      <ul className="space-y-1 text-xs sm:text-sm max-h-[calc(100vh-240px)] overflow-y-auto pr-1">
        {tocList.map((item) => {
          const isActive = activeId === item.id;
          return (
            <li key={item.id} className={item.level === 3 ? "pl-3" : ""}>
              <a
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  const target = document.getElementById(item.id);
                  if (target) {
                    const top = target.getBoundingClientRect().top + window.scrollY - 100;
                    window.scrollTo({ top, behavior: "smooth" });
                    setActiveId(item.id);
                    history.pushState(null, "", `#${item.id}`);
                  }
                }}
                className={`block py-1.5 px-2.5 rounded-lg transition-colors line-clamp-2 text-left cursor-pointer font-normal ${
                  isActive
                    ? "text-ui-text bg-ui-surface-overlay"
                    : "text-ui-text-muted hover:text-ui-text hover:bg-ui-hover"
                }`}
              >
                {item.title}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
