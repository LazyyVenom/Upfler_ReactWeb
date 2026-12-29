import { useMemo, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  mentionPath,
  mentionSet,
  splitMentions,
  type MentionSegment,
} from "../utils/mentions";

import { splitLinks, type LinkSegment } from "../utils/links";

const MENTION_LINK =
  "font-semibold text-ui-text underline decoration-ui-border-bold underline-offset-[3px] hover:decoration-current transition-colors";

export function MentionLink({
  to,
  children,
}: {
  to: string;
  children: ReactNode;
}) {
  return (
    <Link to={to} className={MENTION_LINK}>
      {children}
    </Link>
  );
}

type TextSegment = MentionSegment | LinkSegment;
interface MentionTextProps {
  text: string;
  mentions: readonly string[];
  className?: string;
}

export function MentionText({
  text,
  mentions,
  className = "",
}: MentionTextProps) {
  const segments = useMemo(() => {
    const known = mentionSet(mentions);

    return splitLinks(text).flatMap<TextSegment>((segment) =>
      typeof segment === "string" ? splitMentions(segment, known) : [segment],
    );
  }, [text, mentions]);

  return (
    <p className={`whitespace-pre-wrap wrap-break-word ${className}`}>
      {segments.map((segment, index) => {
        if (typeof segment === "string") {
          return segment;
        }

        if ("href" in segment) {
          return (
            <a
              key={index}
              href={segment.href}
              target="_blank"
              rel="noopener noreferrer"
              className="text-ui-accent underline underline-offset-2 decoration-ui-border-bold hover:decoration-current transition-colors"
            >
              {segment.text}
            </a>
          );
        }

        return (
          <MentionLink key={index} to={mentionPath(segment.handle)}>
            {segment.text}
          </MentionLink>
        );
      })}
    </p>
  );
}
