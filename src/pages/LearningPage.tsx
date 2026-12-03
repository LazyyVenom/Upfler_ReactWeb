import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate, useParams } from "react-router-dom";
import { FaLink } from "react-icons/fa";
import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { useAuthStore } from "@/features/auth/store/authStore";
import { UserAvatar } from "@/features/avatar";
import {
  getLearning,
  type CreateLearningData,
  type LearningDetail,
} from "@/features/learnings/services/learningsApi";
import { useLearningsStore } from "@/features/learnings/store/learningsStore";
import LearningForm from "@/features/learnings/components/LearningForm";
import LearningActions from "@/features/learnings/components/LearningActions";
import LearningDeleteDialog from "@/features/learnings/components/LearningDeleteDialog";
import LearningTakeaway from "@/features/learnings/components/LearningTakeaway";
import { formatLearningDate } from "@/features/learnings/utils/formatLearningDate";
import { Badge, PublishingTypeBadge } from "@/shared/components/Badge";
import { Button } from "@/shared/components/Button";
import { copyLink } from "@/shared/utils/copyLink";
import PublicPageLayout from "@/layout/PublicPageLayout/PublicPageLayout";
import { usePublicFallback } from "@/layout/PublicPageLayout/usePublicFallback";
import { usePageMeta } from "@/shared/seo/usePageMeta";
import { absoluteUrl, summarize } from "@/shared/seo/site";

type LoadState =
  | { id: string; status: "ready"; learning: LearningDetail }
  | { id: string; status: "missing" }
  | { id: string; status: "error" };

function LearningView({ learningId }: { learningId: string }) {
  const navigate = useNavigate();
  const isLoggedIn = useAuthStore((s) => Boolean(s.accessToken));
  const updateLearning = useLearningsStore((s) => s.updateLearning);
  const deleteLearning = useLearningsStore((s) => s.deleteLearning);
  const fallback = usePublicFallback();
  const [state, setState] = useState<LoadState | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [editing, setEditing] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getLearning(learningId)
      .then((learning) => {
        if (!cancelled) setState({ id: learningId, status: "ready", learning });
      })
      .catch((err) => {
        if (cancelled) return;
        const status = axios.isAxiosError(err) ? err.response?.status : null;
        setState({
          id: learningId,
          status: status === 404 || status === 422 ? "missing" : "error",
        });
      });
    return () => {
      cancelled = true;
    };
  }, [learningId, isLoggedIn, attempt]);

  const current = state?.id === learningId ? state : null;
  const learning = current?.status === "ready" ? current.learning : null;
  const path = `/l/${learningId}`;

  usePageMeta(
    learning
      ? {
          title: `${learning.title} \u00b7 ${learning.author.name || `@${learning.author.username}`} on UpFler`,
          description: summarize(learning.takeaway),
          path,
          type: "article",
          jsonLd: {
            "@context": "https://schema.org",
            "@type": "Article",
            headline: learning.title,
            description: summarize(learning.takeaway),
            datePublished: learning.created_at,
            dateModified: learning.updated_at,
            url: absoluteUrl(path),
            author: {
              "@type": "Person",
              name: learning.author.name || learning.author.username,
              url: absoluteUrl(`/u/${learning.author.username}`),
            },
          },
        }
      : null,
  );

  const handleSubmit = async (data: CreateLearningData) => {
    const updated = await updateLearning(learningId, data);
    setState((prev) =>
      prev?.status === "ready"
        ? {
            ...prev,
            learning: {
              ...prev.learning,
              title: updated.title,
              takeaway: updated.takeaway,
              category: updated.category,
              publishing_type: updated.publishing_type,
              updated_at: updated.updated_at,
            },
          }
        : prev,
    );
    setEditing(false);
  };

  const handleDelete = async () => {
    setDeleting(true);
    const deleted = await deleteLearning(learningId);
    setDeleting(false);
    setConfirmingDelete(false);
    if (deleted) navigate("/learnings", { replace: true });
  };

  if (!current) {
    return <SkeletonList count={1} lines={4} />;
  }

  if (current.status !== "ready" || !learning) {
    const missing = current.status === "missing";
    return (
      <>
        <title>Learning · UpFler</title>
        <div className="w-full rounded-2xl border border-dashed border-ui-border p-10 flex flex-col items-center gap-3 text-center">
          <span className="text-sm font-semibold text-ui-text-heading">
            {missing
              ? "This learning is not available"
              : "Could not load learning"}
          </span>
          {missing ? (
            <Button
              size="xs"
              variant="outline"
              onClick={() => navigate(fallback)}
            >
              {isLoggedIn ? "Go home" : "Go to UpFler"}
            </Button>
          ) : (
            <Button
              size="xs"
              variant="outline"
              onClick={() => {
                setState(null);
                setAttempt((n) => n + 1);
              }}
            >
              Retry
            </Button>
          )}
        </div>
      </>
    );
  }

  const { author } = learning;
  const authorPath = `/u/${author.username}`;

  return (
    <>
      {editing ? (
        <LearningForm
          initial={learning}
          onSubmit={handleSubmit}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <article className="w-full p-4.5 sm:p-5 rounded-2xl border border-ui-border bg-ui-surface-raised shadow-2xs flex flex-col gap-3.5 group">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <Link to={authorPath} className="shrink-0">
                <UserAvatar
                  src={author.avatar_url}
                  name={author.name}
                  username={author.username}
                  size={36}
                />
              </Link>
              <div className="flex flex-col min-w-0">
                <Link
                  to={authorPath}
                  className="font-semibold text-sm text-ui-text hover:text-ui-accent transition-colors truncate"
                >
                  {author.name || `@${author.username}`}
                </Link>
                <div className="flex items-center gap-1.5 text-xs text-ui-text-muted">
                  <Link
                    to={authorPath}
                    className="hover:text-ui-text transition-colors"
                  >
                    @{author.username}
                  </Link>
                  <span>&middot;</span>
                  <span>{formatLearningDate(learning.created_at)}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {learning.is_owner && (
                <PublishingTypeBadge
                  publishing_type={learning.publishing_type}
                />
              )}
              <button
                type="button"
                onClick={() => void copyLink(path)}
                title="Copy link"
                className="p-1.5 rounded-lg text-ui-text-muted hover:text-ui-text hover:bg-ui-hover transition-colors cursor-pointer"
              >
                <FaLink size={11} />
              </button>
              {learning.is_owner && (
                <LearningActions
                  onEdit={() => setEditing(true)}
                  onDelete={() => setConfirmingDelete(true)}
                />
              )}
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="font-semibold text-base text-ui-text-heading leading-snug">
              {learning.title}
            </h2>
            {learning.category && (
              <Badge variant="default" size="xs">
                #{learning.category}
              </Badge>
            )}
          </div>
          <LearningTakeaway takeaway={learning.takeaway} />
        </article>
      )}
      {confirmingDelete && (
        <LearningDeleteDialog
          title={learning.title}
          onConfirm={() => void handleDelete()}
          onClose={() => setConfirmingDelete(false)}
          busy={deleting}
        />
      )}
    </>
  );
}

function LearningPage() {
  const { learning_id } = useParams<{ learning_id: string }>();

  return (
    <PublicPageLayout heading="Learning">
      {learning_id && <LearningView key={learning_id} learningId={learning_id} />}
    </PublicPageLayout>
  );
}

export default LearningPage;
