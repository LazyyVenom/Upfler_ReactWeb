import React from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { IconType } from "react-icons";
import { FaInfoCircle, FaHashtag, FaRegLightbulb, FaExclamationCircle, FaExclamationTriangle } from "react-icons/fa";
import { withoutNode } from "@/shared/utils/markdown";
import { isCalloutType, remarkCallouts, type CalloutType } from "./remarkCallouts";

const CALLOUT_STYLES: Record<CalloutType, { label: string; Icon: IconType; tone: string }> = {
  NOTE: { label: "Note", Icon: FaInfoCircle, tone: "text-ui-text-muted" },
  TIP: { label: "Tip", Icon: FaRegLightbulb, tone: "text-ui-accent" },
  IMPORTANT: { label: "Important", Icon: FaExclamationCircle, tone: "text-ui-accent" },
  WARNING: { label: "Warning", Icon: FaExclamationTriangle, tone: "text-ui-warning" },
  CAUTION: { label: "Caution", Icon: FaExclamationTriangle, tone: "text-ui-danger" },
};

interface BlogMarkdownRendererProps {
  content: string;
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

export const BlogMarkdownRenderer: React.FC<BlogMarkdownRendererProps> = ({ content }) => {
  return (
    <div className="blog-content w-full text-ui-text text-base leading-relaxed max-w-none">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkCallouts]}
        components={{
          h2: ({ children, ...props }) => {
            const textContent = React.Children.toArray(children).join("");
            const id = slugify(textContent);
            return (
              <h2
                id={id}
                className="group flex items-center gap-2 text-xl sm:text-2xl font-bold tracking-tight text-ui-text mt-10 mb-4 pt-4 scroll-mt-24 border-b border-ui-border-subtle pb-2.5"
                {...withoutNode(props)}
              >
                <span>{children}</span>
                <a
                  href={`#${id}`}
                  className="opacity-0 group-hover:opacity-60 hover:!opacity-100 text-ui-text-muted transition-opacity text-sm"
                  aria-label={`Link to ${textContent}`}
                >
                  <FaHashtag size={12} />
                </a>
              </h2>
            );
          },
          h3: ({ children, ...props }) => {
            const textContent = React.Children.toArray(children).join("");
            const id = slugify(textContent);
            return (
              <h3
                id={id}
                className="group flex items-center gap-2 text-lg sm:text-xl font-bold tracking-tight text-ui-text mt-7 mb-3 scroll-mt-24"
                {...withoutNode(props)}
              >
                <span>{children}</span>
                <a
                  href={`#${id}`}
                  className="opacity-0 group-hover:opacity-60 hover:!opacity-100 text-ui-text-muted transition-opacity text-xs"
                  aria-label={`Link to ${textContent}`}
                >
                  <FaHashtag size={10} />
                </a>
              </h3>
            );
          },
          p: ({ children, ...props }) => {
            return (
              <p className="text-ui-text-secondary text-sm sm:text-base leading-relaxed mb-5 font-normal" {...withoutNode(props)}>
                {children}
              </p>
            );
          },
          ul: ({ children, ...props }) => {
            return (
              <ul className="list-disc list-outside pl-5 space-y-1.5 mb-5 text-ui-text-secondary text-sm sm:text-base" {...withoutNode(props)}>
                {children}
              </ul>
            );
          },
          ol: ({ children, ...props }) => {
            return (
              <ol className="list-decimal list-outside pl-5 space-y-1.5 mb-5 text-ui-text-secondary text-sm sm:text-base" {...withoutNode(props)}>
                {children}
              </ol>
            );
          },
          li: ({ children, ...props }) => {
            return (
              <li className="leading-relaxed" {...withoutNode(props)}>
                {children}
              </li>
            );
          },
          blockquote: ({ children, ...props }) => {
            const calloutType = (props as Record<string, unknown>)["data-callout"];

            if (isCalloutType(calloutType)) {
              const { label, Icon, tone } = CALLOUT_STYLES[calloutType];
              return (
                <aside
                  role="note"
                  aria-label={label}
                  data-callout={calloutType}
                  className="my-5 flex gap-3 items-start rounded-xl border border-ui-border bg-ui-surface-inset p-4"
                >
                  <Icon className={`${tone} shrink-0 text-base mt-0.5`} aria-hidden="true" />
                  <div className="flex-1 min-w-0 text-sm sm:text-base text-ui-text-secondary leading-relaxed [&_p]:mb-2 [&_p:last-child]:mb-0 [&_ul]:mb-0 [&_ol]:mb-0">
                    <div className="font-semibold text-xs uppercase tracking-wider text-ui-text mb-1.5">{label}</div>
                    {children}
                  </div>
                </aside>
              );
            }

            return (
              <blockquote className="border-l-2 border-ui-border-bold pl-4 py-1.5 my-5 bg-ui-surface-inset/40 rounded-r-lg italic text-ui-text-secondary text-sm sm:text-base">
                {children}
              </blockquote>
            );
          },
          code: ({ className, children, ...props }) => {
            const isInline = !className && typeof children === "string" && !children.includes("\n");
            if (isInline) {
              return (
                <code
                  className="px-1.5 py-0.5 rounded bg-ui-surface-overlay text-ui-text font-mono text-xs font-semibold border border-ui-border-subtle"
                  {...withoutNode(props)}
                >
                  {children}
                </code>
              );
            }
            return (
              <div className="my-5 rounded-xl overflow-hidden border border-ui-border bg-ui-surface-inset">
                <pre className="p-4 overflow-x-auto text-xs font-mono text-ui-text leading-relaxed">
                  <code {...withoutNode(props)}>{children}</code>
                </pre>
              </div>
            );
          },
          table: ({ children }) => {
            return (
              <div className="overflow-x-auto my-6 rounded-xl border border-ui-border bg-ui-surface">
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  {children}
                </table>
              </div>
            );
          },
          thead: ({ children }) => {
            return (
              <thead className="bg-ui-surface-overlay text-ui-text font-semibold border-b border-ui-border">
                {children}
              </thead>
            );
          },
          th: ({ children }) => {
            return <th className="p-3 font-semibold text-ui-text text-xs uppercase tracking-wider">{children}</th>;
          },
          td: ({ children }) => {
            return (
              <td className="p-3 border-b border-ui-border-subtle text-ui-text-secondary">
                {children}
              </td>
            );
          },
          hr: () => {
            return <hr className="my-8 border-ui-border-subtle" />;
          },
          a: ({ href, children, ...props }) => {
            const isExternal = href?.startsWith("http");
            return (
              <a
                href={href}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                className="text-ui-text underline hover:text-ui-text-muted font-medium transition-colors"
                {...withoutNode(props)}
              >
                {children}
              </a>
            );
          },
          strong: ({ children, ...props }) => {
            return (
              <strong className="font-bold text-ui-text" {...withoutNode(props)}>
                {children}
              </strong>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};
