import { useState } from "react";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { UserAvatar } from "@/features/avatar/components/UserAvatar";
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
      <div className="w-full lg:rounded-2xl lg:border lg:border-ui-border lg:bg-ui-surface-raised lg:p-3 flex items-center gap-3 transition-all lg:hover:border-ui-border-bold lg:shadow-2xs">
        <UserAvatar
          src={avatarUrl}
          name={[firstName, lastName].filter(Boolean).join(" ")}
          username={username}
          size={36}
        />

        <button
          type="button"
          onClick={handleOpen}
          className="flex-1 min-w-0 h-11 lg:h-auto text-left px-4 lg:py-2.5 rounded-full lg:rounded-xl bg-ui-surface-raised lg:bg-ui-surface border border-ui-border hover:border-ui-border-bold text-ui-text-muted hover:text-ui-text transition-all text-[15px] lg:text-sm cursor-pointer truncate"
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
