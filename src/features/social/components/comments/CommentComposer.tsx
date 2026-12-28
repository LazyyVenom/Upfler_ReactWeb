import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FiArrowUp } from "react-icons/fi";
import { MentionTextarea } from "@/shared/components/MentionTextarea";
import { track } from "@/lib/analytics";
import { COMMENT_INPUT_ID, COMMENT_MAX_LENGTH } from "../../types/comment";

const FIELD =
  "flex-1 min-w-0 min-h-11 lg:min-h-10 max-h-40 px-4 py-2.5 lg:py-2 text-[15px] lg:text-sm leading-relaxed rounded-3xl border border-ui-border bg-ui-surface-inset text-ui-text placeholder:text-ui-text-faded focus:outline-hidden focus:border-ui-accent transition-colors resize-none field-sizing-content";

interface CommentComposerProps {
  isLoggedIn: boolean;
  onSubmit: (content: string) => Promise<boolean>;
}

export function CommentComposer({ isLoggedIn, onSubmit }: CommentComposerProps) {
  const location = useLocation();
  const [content, setContent] = useState("");
  const [sending, setSending] = useState(false);
  const canSend = content.trim().length > 0 && !sending;

  const submit = async () => {
    if (!canSend) return;
    setSending(true);
    const sent = await onSubmit(content.trim());
    setSending(false);
    if (sent) setContent("");
  };

  return (
    <div
      className={`sticky z-20 mt-2 -mx-4 px-4 pt-2.5 border-t border-ui-border bg-ui-base sm:static sm:mx-0 sm:px-0 sm:pt-1 sm:pb-0 sm:border-0 sm:bg-transparent ${
        isLoggedIn
          ? "bottom-[calc(var(--tabbar-h)+env(safe-area-inset-bottom))] pb-2.5"
          : "bottom-0 pb-[calc(0.625rem+env(safe-area-inset-bottom))]"
      }`}
    >
      {isLoggedIn ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
          className="flex items-end gap-2"
        >
          <MentionTextarea
            id={COMMENT_INPUT_ID}
            rows={1}
            value={content}
            onChange={setContent}
            onSubmit={() => void submit()}
            onMentionInserted={() => track("mention_inserted", { surface: "comment" })}
            maxLength={COMMENT_MAX_LENGTH}
            placeholder="Add a comment"
            aria-label="Add a comment"
            className={FIELD}
          />
          <button
            type="submit"
            disabled={!canSend}
            aria-label="Post comment"
            title="Post comment"
            className="size-11 lg:size-10 shrink-0 flex items-center justify-center rounded-full bg-ui-accent text-ui-accent-contrast hover:bg-ui-accent-hover active:scale-95 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-default disabled:active:scale-100"
          >
            <FiArrowUp size={18} strokeWidth={2.75} />
          </button>
        </form>
      ) : (
        <Link
          to="/login"
          state={{ from: location }}
          className="flex items-center justify-center h-11 lg:h-10 rounded-3xl border border-ui-border bg-ui-surface-inset text-sm font-medium text-ui-text-secondary hover:text-ui-text hover:border-ui-border-bold transition-colors"
        >
          Sign in to comment
        </Link>
      )}
    </div>
  );
}
