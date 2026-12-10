import { useMemo, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { mentionPath, mentionSet, splitMentions } from "../utils/mentions";

const MENTION_LINK =
  "text-ui-accent hover:underline font-medium transition-colors";

export function MentionLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className={MENTION_LINK}>
      {children}
    </Link>
  );
}

interface MentionTextProps {
  text: string;
  mentions: readonly string[];
  className?: string;
}

export function MentionText({ text, mentions, className = "" }: MentionTextProps) {
  const segments = useMemo(
    () => splitMentions(text, mentionSet(mentions)),
    [text, mentions],
  );
  return (
    <p className={`whitespace-pre-wrap break-words ${className}`}>
      {segments.map((segment, index) =>
        typeof segment === "string" ? (
          segment
        ) : (
          <MentionLink key={index} to={mentionPath(segment.handle)}>
            {segment.text}
          </MentionLink>
        ),
      )}
    </p>
  );
}
