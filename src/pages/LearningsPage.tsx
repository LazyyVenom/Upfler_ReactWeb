import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { useState, useEffect } from "react";
import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import UnderlineTabs, { type TabItem } from "@/shared/components/Tabs/UnderlineTabs";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import { useLearningsStore } from "@/features/learnings/store/learningsStore";
import type {
  CreateLearningData,
  LearningItem,
} from "@/features/learnings/services/learningsApi";
import LearningForm from "@/features/learnings/components/LearningForm";
import LearningCard from "@/features/learnings/components/LearningCard";
import LearningActions from "@/features/learnings/components/LearningActions";
import LearningDeleteDialog from "@/features/learnings/components/LearningDeleteDialog";
import { Button } from "@/shared/components/Button";
import { FaLightbulb, FaPlus, FaTimes } from "react-icons/fa";
import { FailureInline } from "@/shared/components/Failure";

function LearningsMainSection() {
  const learnings = useLearningsStore((s) => s.learnings);
  const fetchLearnings = useLearningsStore((s) => s.fetchLearnings);
  const addLearning = useLearningsStore((s) => s.addLearning);
  const updateLearning = useLearningsStore((s) => s.updateLearning);
  const deleteLearning = useLearningsStore((s) => s.deleteLearning);
  const loading = useLearningsStore((s) => s.loading);
  const error = useLearningsStore((s) => s.error);

  const [isCreating, setIsCreating] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [editing, setEditing] = useState<LearningItem | null>(null);
  const [formKey, setFormKey] = useState(0);
  const [pendingDelete, setPendingDelete] = useState<LearningItem | null>(null);

  useEffect(() => {
    fetchLearnings();
  }, [fetchLearnings]);

  const handleSubmit = async (data: CreateLearningData) => {
    if (editing) await updateLearning(editing.id, data);
    else await addLearning(data);
    closeForm();
  };

  const closeForm = () => {
    setEditing(null);
    setIsCreating(false);
  };

  const openCreate = () => {
    setEditing(null);
    setFormKey((k) => k + 1);
    setIsCreating(true);
  };

  const openEdit = (item: LearningItem) => {
    setEditing(item);
    setFormKey((k) => k + 1);
    setIsCreating(true);
  };

  const confirmDelete = () => {
    if (!pendingDelete) return;
    const id = pendingDelete.id;
    setPendingDelete(null);
    if (editing?.id === id) closeForm();
    void deleteLearning(id);
  };

  const categoryKey = (category?: string | null) => category?.trim().toLowerCase() || "";

  const categoryLabels = new Map<string, string>();
  for (const item of learnings) {
    const key = categoryKey(item.category);
    if (key && !categoryLabels.has(key)) categoryLabels.set(key, item.category!.trim());
  }
  const categories = [...categoryLabels.keys()];

  const activeCategory = categories.includes(selectedCategory)
    ? selectedCategory
    : "all";

  const filteredLearnings =
    activeCategory === "all"
      ? learnings
      : learnings.filter((l) => categoryKey(l.category) === activeCategory);

  const categoryTabs: TabItem<string>[] = [
    { key: "all", label: "All Learnings", count: learnings.length },
    ...categories.map((key) => ({
      key,
      label: `#${categoryLabels.get(key)}`,
      count: learnings.filter((l) => categoryKey(l.category) === key).length,
    })),
  ];

  return (
    <div className="w-full flex flex-col gap-4">
      <PageHeader
        title="Learnings"
        actions={
          <Button
            size="sm"
            variant={isCreating ? "outline" : "primary"}
            icon={isCreating ? <FaTimes size={10} /> : <FaPlus size={10} />}
            onClick={isCreating ? closeForm : openCreate}
            className="max-sm:min-h-11"
          >
            {isCreating ? "Cancel" : "Add Learning"}
          </Button>
        }
      />

      {isCreating && (
        <LearningForm
          key={formKey}
          initial={editing}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      )}

      {categories.length > 0 && (
        <UnderlineTabs<string>
          tabs={categoryTabs}
          activeKey={activeCategory}
          onChange={setSelectedCategory}
          size="sm"
          bleed
        />
      )}

      {loading && learnings.length === 0 ? (
        <SkeletonList count={3} lines={3} />
      ) : error && learnings.length === 0 ? (
        <FailureInline bordered error={error} onRetry={() => void fetchLearnings()} />
      ) : filteredLearnings.length > 0 ? (
        <div className="flex flex-col max-lg:-mt-4 lg:grid lg:grid-cols-1 lg:gap-2.5">
          {filteredLearnings.map((item) => (
            <LearningCard
              key={item.id}
              id={item.id}
              title={item.title}
              takeaway={item.takeaway}
              category={item.category}
              createdAt={item.created_at}
              flush
              actions={
                <LearningActions
                  onEdit={() => openEdit(item)}
                  onDelete={() => setPendingDelete(item)}
                />
              }
            />
          ))}
        </div>
      ) : (
        <div className="w-full rounded-2xl border border-ui-border bg-ui-surface-raised p-10 flex flex-col items-center justify-center text-center gap-2.5">
          <div className="w-12 h-12 rounded-2xl bg-ui-surface border border-ui-border flex items-center justify-center text-xl text-ui-text-muted">
            <FaLightbulb />
          </div>
          <div className="flex flex-col gap-0.5">
            <h3 className="font-semibold text-sm text-ui-text-heading">
              No learnings recorded yet
            </h3>
            <p className="text-xs text-ui-text-muted max-w-sm">
              Capture insights and takeaways as you study, work, and build habits. You can also attach them directly to your social posts!
            </p>
          </div>
          <Button
            size="sm"
            icon={<FaPlus size={10} />}
            onClick={openCreate}
          >
            Record First Learning
          </Button>
        </div>
      )}

      {pendingDelete && (
        <LearningDeleteDialog
          title={pendingDelete.title}
          onConfirm={confirmDelete}
          onClose={() => setPendingDelete(null)}
        />
      )}
    </div>
  );
}

function LearningsPage() {
  return (
    <>
      <title>Learnings &middot; UpFler</title>
      <DashboardBase main={<LearningsMainSection />} />
    </>
  );
}

export default LearningsPage;
