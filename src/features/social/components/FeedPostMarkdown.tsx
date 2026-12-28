import { useMemo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkBreaks from "remark-breaks";
import { withoutNode } from "@/shared/utils/markdown";
import { remarkMentions } from "../utils/mentions";
import { MentionLink } from "./MentionText";

interface FeedPostMarkdownProps {
  content: string;
  mentions: string[];
}

export default function FeedPostMarkdown({
  content,
  mentions,
}: FeedPostMarkdownProps) {
  const remarkPlugins = useMemo(
    () => [remarkGfm, remarkBreaks, remarkMentions(mentions)],
    [mentions],
  );

  return (
    <ReactMarkdown
      remarkPlugins={remarkPlugins}
      components={{
        img: ({ alt }) => (alt ? <span>{alt}</span> : null),
        pre: (props) => (
          <pre
            {...withoutNode(props)}
            className="max-w-full overflow-x-auto text-[13px] lg:text-sm"
          />
        ),
        input: (props) => (
          <input
            {...withoutNode(props)}
            className="accent-ui-accent rounded-xs cursor-default inline-block align-middle mr-1.5"
          />
        ),
        a: ({ children, href, ...props }) =>
          href?.startsWith("/u/") ? (
            <MentionLink to={href}>{children}</MentionLink>
          ) : (
            <a
              href={href}
              {...withoutNode(props)}
              className="text-ui-accent underline underline-offset-2 decoration-ui-border-bold hover:decoration-current font-medium break-words transition-colors"
              target="_blank"
              rel="noreferrer"
            >
              {children}
            </a>
          ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
}
