import { useState } from "react";
import { Link } from "react-router-dom";
import { FaTrash } from "react-icons/fa";
import { UserAvatar } from "@/features/avatar/components/UserAvatar";
import ActionMenu, { type ActionMenuItem } from "@/shared/components/ActionMenu/ActionMenu";
import ConfirmDialog from "@/shared/components/ConfirmDialog/ConfirmDialog";
import SafetyMenu from "@/features/moderation/components/SafetyMenu";
import { commentAnchor, type PostComment } from "../../types/comment";
import { formatExactTime, formatRelativeTime } from "../../utils/time";
import { MentionText } from "../MentionText";

interface CommentRowProps {
  comment: PostComment;
  isOwn: boolean;
  isLoggedIn: boolean;
  onDelete: (comment: PostComment) => Promise<boolean>;
}

export function CommentRow({ comment, isOwn, isLoggedIn, onDelete }: CommentRowProps) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { author } = comment;
  const profilePath = `/u/${author.username}`;

  const handleDelete = async () => {
    setDeleting(true);
    const deleted = await onDelete(comment);
    if (!deleted) {
      setDeleting(false);
      setConfirming(false);
    }
  };

  const deleteItem: ActionMenuItem = {
    key: "delete",
    label: "Delete comment",
    icon: <FaTrash size={11} />,
    danger: true,
    onSelect: () => setConfirming(true),
  };

  return (
    <li id={commentAnchor(comment.id)} className="flex gap-3 py-3 scroll-mt-20">
      <Link to={profilePath} className="shrink-0 pt-0.5">
        <UserAvatar
          src={author.avatar_url}
          name={author.name}
          username={author.username}
          size={32}
        />
      </Link>
      <div className="flex flex-col gap-0.5 min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-baseline gap-1.5 min-w-0 text-xs">
            <Link
              to={profilePath}
              className="font-semibold text-sm lg:text-xs text-ui-text hover:text-ui-accent transition-colors truncate"
            >
              {author.name}
            </Link>
            <Link
              to={profilePath}
              className="text-ui-text-muted hover:text-ui-text transition-colors truncate"
            >
              @{author.username}
            </Link>
            <span className="text-ui-text-muted shrink-0">&middot;</span>
            <span
              title={formatExactTime(comment.created_at)}
              className="text-ui-text-muted shrink-0 whitespace-nowrap"
            >
              {formatRelativeTime(comment.created_at)}
            </span>
          </div>
          {isLoggedIn && (
            <div className="shrink-0 -my-2.5 -mr-2 lg:my-0 lg:mr-0">
              {isOwn ? (
                <ActionMenu items={[deleteItem]} label="Comment actions" />
              ) : (
                <SafetyMenu
                  username={author.username}
                  commentId={comment.id}
                  leadingItems={comment.can_delete ? [deleteItem] : []}
                />
              )}
            </div>
          )}
        </div>
        <MentionText
          text={comment.content}
          mentions={comment.mentions}
          className="text-[15px] lg:text-sm text-ui-text leading-relaxed"
        />
      </div>
      {confirming && (
        <ConfirmDialog
          title="Delete this comment?"
          confirmLabel="Delete"
          busy={deleting}
          onConfirm={() => void handleDelete()}
          onClose={() => setConfirming(false)}
        />
      )}
    </li>
  );
}
