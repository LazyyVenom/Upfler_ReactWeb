import { useEffect } from "react";
import { FaBookmark, FaRegBookmark } from "react-icons/fa";
import { useTemplateBookmarksStore } from "../store/templateBookmarksStore";

function TemplateBookmarkButton({ templateId }: { templateId: string }) {
  const saved = useTemplateBookmarksStore((s) => s.ids.has(templateId));
  const loaded = useTemplateBookmarksStore((s) => s.loaded);
  const load = useTemplateBookmarksStore((s) => s.load);
  const toggle = useTemplateBookmarksStore((s) => s.toggle);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <button
      type="button"
      disabled={!loaded}
      onClick={() => void toggle(templateId)}
      title={saved ? "Saved" : "Save template"}
      aria-label={saved ? "Saved" : "Save template"}
      aria-pressed={saved}
      className={`relative p-1.5 rounded-lg pointer-coarse:after:absolute pointer-coarse:after:content-[''] pointer-coarse:after:-inset-2.5 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-default ${
        saved
          ? "text-ui-accent"
          : "text-ui-text-muted hover:text-ui-text hover:bg-ui-hover"
      }`}
    >
      {saved ? <FaBookmark size={12} /> : <FaRegBookmark size={12} />}
    </button>
  );
}

export default TemplateBookmarkButton;
