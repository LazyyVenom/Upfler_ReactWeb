import { useState } from "react";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { UserAvatar } from "@/features/avatar";
import { CreatePostModal } from "./CreatePostModal";

function AddPost() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const firstName = useUserDataStore((s) => s.first_name);
  const lastName = useUserDataStore((s) => s.last_name);
  const username = useUserDataStore((s) => s.username);
  const avatarUrl = useUserDataStore((s) => s.avatar_url);

  const handleOpen = () => {
    setIsModalOpen(true);
  };

  return (
    <>
      <div className="w-full rounded-2xl border border-ui-border bg-ui-surface-raised p-3 flex items-center gap-3 transition-all hover:border-ui-border-bold shadow-2xs">
        {/* User Avatar */}
        <UserAvatar
          src={avatarUrl}
          name={[firstName, lastName].filter(Boolean).join(" ")}
          username={username}
          size={36}
        />

        {/* Clean Input Button */}
        <button
          type="button"
          onClick={handleOpen}
          className="flex-1 text-left px-4 py-2.5 rounded-xl bg-ui-surface border border-ui-border hover:border-ui-border-bold text-ui-text-muted hover:text-ui-text transition-all text-sm cursor-pointer truncate"
        >
          Share your progress, learnings, or milestone...
        </button>
      </div>

      <CreatePostModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}

export default AddPost;
