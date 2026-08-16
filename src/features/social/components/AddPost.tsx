import { useState } from "react";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { CreatePostModal } from "./CreatePostModal";
import type { PostType } from "../types/feed";

function AddPost() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [initialType, setInitialType] = useState<PostType>("progress");

  const firstName = useUserDataStore((s) => s.first_name);
  const lastName = useUserDataStore((s) => s.last_name);
  const username = useUserDataStore((s) => s.username);
  const avatarUrl = useUserDataStore((s) => s.avatar_url);

  const getInitials = () => {
    const fullName = [firstName, lastName].filter(Boolean).join(" ");
    if (fullName) {
      const parts = fullName.split(" ");
      return (
        parts
          .map((p) => p[0])
          .join("")
          .toUpperCase()
          .slice(0, 2) || "UP"
      );
    }
    return username?.slice(0, 2).toUpperCase() || "UP";
  };

  const handleOpen = (type: PostType = "progress") => {
    setInitialType(type);
    setIsModalOpen(true);
  };

  return (
    <>
      <div className="w-full rounded-2xl border border-ui-border bg-ui-surface-raised p-3 flex items-center gap-3 transition-all hover:border-ui-border-bold shadow-2xs">
        {/* User Avatar */}
        <div className="w-9 h-9 rounded-full bg-ui-surface border border-ui-border flex items-center justify-center font-bold text-xs text-ui-text-heading shrink-0 overflow-hidden">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt="Avatar"
              className="w-full h-full object-cover"
            />
          ) : (
            <span>{getInitials()}</span>
          )}
        </div>

        {/* Clean Input Button */}
        <button
          type="button"
          onClick={() => handleOpen("progress")}
          className="flex-1 text-left px-4 py-2.5 rounded-xl bg-ui-surface border border-ui-border hover:border-ui-border-bold text-ui-text-muted hover:text-ui-text transition-all text-xs cursor-pointer truncate"
        >
          Share your progress, learnings, or milestone...
        </button>
      </div>

      <CreatePostModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialType={initialType}
      />
    </>
  );
}

export default AddPost;
