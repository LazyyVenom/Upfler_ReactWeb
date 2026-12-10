import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type TextareaHTMLAttributes,
} from "react";
import { createPortal } from "react-dom";
import { UserAvatar } from "@/features/avatar/components/UserAvatar";
import {
  searchUsers,
  type UserSearchResult,
} from "@/features/social/services/userSearchApi";

const TRIGGER = /(?:^|[^A-Za-z0-9_@])@([A-Za-z0-9_]{1,25})$/;
const DEBOUNCE_MS = 250;
const MAX_RESULTS = 5;
const MENU_GAP = 6;
const MENU_MAX_WIDTH = 320;
const MENU_ROOM = 240;

interface MentionQuery {
  term: string;
  start: number;
  end: number;
}

type NativeTextareaProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "value" | "onChange" | "onSubmit"
>;

export interface MentionTextareaProps extends NativeTextareaProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: () => void;
  onMentionInserted?: (username: string) => void;
}

function findQuery(text: string, caret: number): MentionQuery | null {
  const match = TRIGGER.exec(text.slice(0, caret));
  if (!match) return null;
  return { term: match[1].toLowerCase(), start: caret - match[1].length - 1, end: caret };
}

function MentionTextarea({
  value,
  onChange,
  onSubmit,
  onMentionInserted,
  onKeyDown,
  onBlur,
  maxLength,
  ...textareaProps
}: MentionTextareaProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const listId = useId();
  const [query, setQuery] = useState<MentionQuery | null>(null);
  const [results, setResults] = useState<{ term: string; items: UserSearchResult[] } | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const menuRef = useRef<HTMLUListElement>(null);

  const items = query && results?.term === query.term ? results.items : [];
  const open = items.length > 0;

  const syncQuery = useCallback(() => {
    const el = textareaRef.current;
    if (!el || el.selectionStart !== el.selectionEnd) {
      setQuery(null);
      return;
    }
    const next = findQuery(el.value, el.selectionStart);
    setQuery((prev) =>
      prev && next && prev.term === next.term && prev.start === next.start && prev.end === next.end
        ? prev
        : next,
    );
    setActiveIndex(0);
  }, []);

  const term = query?.term;

  useEffect(() => {
    if (!term) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      searchUsers(term, { size: MAX_RESULTS, signal: controller.signal })
        .then((found) => setResults({ term, items: found.slice(0, MAX_RESULTS) }))
        .catch(() => {
          if (!controller.signal.aborted) setResults({ term, items: [] });
        });
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term]);

  const place = useCallback(() => {
    const el = textareaRef.current;
    const menu = menuRef.current;
    if (!el || !menu) return;
    const rect = el.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom;
    const above = below < MENU_ROOM && rect.top > below;
    menu.style.left = `${rect.left}px`;
    menu.style.width = `${Math.min(rect.width, MENU_MAX_WIDTH)}px`;
    menu.style.top = above ? "" : `${rect.bottom + MENU_GAP}px`;
    menu.style.bottom = above ? `${window.innerHeight - rect.top + MENU_GAP}px` : "";
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, place]);

  const insert = (user: UserSearchResult) => {
    if (!query) return;
    const handle = `@${user.username} `;
    const next = value.slice(0, query.start) + handle + value.slice(query.end);
    if (maxLength !== undefined && next.length > maxLength) return;
    const caret = query.start + handle.length;
    onChange(next);
    setQuery(null);
    onMentionInserted?.(user.username);
    requestAnimationFrame(() => {
      const el = textareaRef.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(caret, caret);
    });
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const step = e.key === "ArrowDown" ? 1 : -1;
        setActiveIndex((i) => (i + step + items.length) % items.length);
        return;
      }
      if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        e.stopPropagation();
        insert(items[Math.min(activeIndex, items.length - 1)]);
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setQuery(null);
        return;
      }
    }
    if (onSubmit && e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      onSubmit();
      return;
    }
    onKeyDown?.(e);
  };

  return (
    <>
      <textarea
        {...textareaProps}
        ref={textareaRef}
        value={value}
        maxLength={maxLength}
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        onChange={(e) => {
          onChange(e.target.value);
          syncQuery();
        }}
        onSelect={syncQuery}
        onKeyDown={handleKeyDown}
        onBlur={(e) => {
          setQuery(null);
          onBlur?.(e);
        }}
      />
      {open &&
        createPortal(
          <ul
            ref={menuRef}
            id={listId}
            role="listbox"
            className="fixed z-60 p-1 rounded-xl border border-ui-border bg-ui-surface shadow-2xl flex flex-col gap-0.5"
          >
            {items.map((user, index) => (
              <li
                key={user.username}
                role="option"
                aria-selected={index === activeIndex}
                onMouseDown={(e) => {
                  e.preventDefault();
                  insert(user);
                }}
                onMouseEnter={() => setActiveIndex(index)}
                className={`flex items-center gap-2.5 h-11 lg:h-9 px-2.5 rounded-lg cursor-pointer select-none transition-colors ${
                  index === activeIndex ? "bg-ui-hover" : ""
                }`}
              >
                <UserAvatar
                  src={user.avatar_url}
                  name={user.name}
                  username={user.username}
                  size={24}
                />
                <span className="text-sm lg:text-xs font-semibold text-ui-text truncate">
                  {user.name}
                </span>
                <span className="text-xs lg:text-[11px] text-ui-text-muted truncate">
                  @{user.username}
                </span>
              </li>
            ))}
          </ul>,
          document.body,
        )}
    </>
  );
}

export default MentionTextarea;
