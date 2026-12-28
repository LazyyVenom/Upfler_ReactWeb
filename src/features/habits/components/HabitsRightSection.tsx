import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { useTemplateDataStore } from "@/features/habits/store/habitTemplateStore";
import React from "react";
import SearchInput from "@/shared/components/Input/SearchInput";
import Dropdown, { type DropdownOption } from "@/shared/components/Dropdown/Dropdown";
import { fetchCategories } from "@/features/profile/services/categoriesApi";
import { Link } from "react-router-dom";
import { FaLeaf, FaPlus, FaCompass } from "react-icons/fa";
import AddHabitButton from "./AddHabitButton";
import { HabitIcon } from "./HabitIcon";
import HabitTemplateOwnerActions from "./HabitTemplateOwnerActions";
import { FailureInline } from "@/shared/components/Failure";

const SEARCH_DEBOUNCE_MS = 250;

interface HabitTemplateSmallProps {
  template_id: string;
  name: string;
  category: string;
  showCategory?: boolean;
  actions?: React.ReactNode;
}

export function HabitTemplateSmall({
  template_id,
  name,
  category,
  showCategory = true,
  actions,
}: HabitTemplateSmallProps) {
  return (
    <div className="flex items-center gap-1 transition-all group lg:px-2.5 lg:border lg:border-ui-border/70 lg:rounded-xl lg:bg-ui-surface/60 lg:hover:border-ui-border-bold lg:hover:bg-ui-hover/60 lg:shadow-2xs">
      <Link
        to={`/habits/${template_id}`}
        className="flex items-center gap-3 py-2.5 min-w-0 flex-1 cursor-pointer lg:gap-2.5 lg:py-1.5"
      >
        <div className="w-9 h-9 lg:w-6.5 lg:h-6.5 rounded-lg bg-ui-surface-raised border border-ui-border flex items-center justify-center shrink-0 overflow-hidden">
          <HabitIcon name={name} category={category} className="text-ui-text-secondary text-sm lg:text-[11px]" />
        </div>
        <div className="flex flex-col min-w-0 flex-1">
          <span className="font-semibold text-sm lg:text-xs text-ui-text group-hover:text-ui-accent transition-colors truncate leading-tight">
            {name}
          </span>
          {showCategory && (
            <span className="text-[11px] text-ui-text-muted truncate leading-tight mt-0.5">
              {category}
            </span>
          )}
        </div>
      </Link>
      {actions && <div className="shrink-0">{actions}</div>}
    </div>
  );
}

function YourHabitTemplates() {
  const yourTemplates = useTemplateDataStore((s) => s.yourTemplates);
  const error = useTemplateDataStore((s) => s.yourError);
  const loading = useTemplateDataStore((s) => s.yourLoading);
  const fetchYourTemplates = useTemplateDataStore((s) => s.fetchYourTemplates);
  const ensureYourTemplates = useTemplateDataStore((s) => s.ensureYourTemplates);

  React.useEffect(() => {
    void ensureYourTemplates();
  }, [ensureYourTemplates]);

  return (
    <div className="flex flex-col gap-2 w-full">
      <Link
        to="/habits/create"
        className="flex items-center justify-center gap-1.5 w-full py-1.5 px-2.5 max-lg:min-h-11 rounded-lg border border-ui-accent/30 bg-ui-accent/10 text-ui-accent hover:bg-ui-accent/20 text-xs font-semibold transition-colors cursor-pointer"
      >
        <FaPlus size={10} />
        <span>New template</span>
      </Link>

      {error ? (
        <FailureInline compact error={error} onRetry={() => void fetchYourTemplates()} />
      ) : yourTemplates.length === 0 && loading ? (
        <SkeletonList count={2} lines={2} />
      ) : yourTemplates.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-3 text-center gap-1 border border-dashed border-ui-border rounded-xl p-2.5">
          <FaLeaf className="text-ui-text-muted text-xs opacity-50" />
          <p className="text-[11px] text-ui-text-muted">
            No templates yet
          </p>
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-ui-border/60 lg:divide-y-0 lg:gap-1.5">
          {yourTemplates.map((tpl) => (
            <HabitTemplateSmall
              key={tpl.id}
              name={tpl.name}
              template_id={tpl.id}
              category={tpl.category_name}
              actions={
                tpl.is_owner && (
                  <div className="-mr-2 lg:-my-1.5">
                    <HabitTemplateOwnerActions template={tpl} />
                  </div>
                )
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

function HabitTemplatesYouTaken() {
  const [search, setSearch] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("");
  const [categoryOptions, setCategoryOptions] = React.useState<DropdownOption[]>([]);
  const templates = useTemplateDataStore((s) => s.templates);
  const error = useTemplateDataStore((s) => s.error);
  const loading = useTemplateDataStore((s) => s.loading);
  const fetchTemplates = useTemplateDataStore((s) => s.fetchTemplates);

  React.useEffect(() => {
    let active = true;
    fetchCategories()
      .then((categories) => {
        if (!active) return;
        setCategoryOptions([
          { value: "", label: "All categories" },
          ...categories.map((c) => ({ value: c.id, label: c.name })),
        ]);
      })
      .catch(() => {
        if (active) setCategoryOptions([]);
      });
    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    const handle = setTimeout(() => {
      void fetchTemplates(categoryId || undefined, search);
    }, search ? SEARCH_DEBOUNCE_MS : 0);
    return () => clearTimeout(handle);
  }, [search, categoryId, fetchTemplates]);

  return (
    <div className="flex flex-col w-full gap-2">
      <div className="w-full shrink-0">
        <SearchInput
          size="sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search habits..."
        />
      </div>

      {categoryOptions.length > 0 && (
        <Dropdown
          options={categoryOptions}
          value={categoryId}
          onChange={setCategoryId}
          size="sm"
          className="w-full"
        />
      )}

      {error ? (
        <FailureInline
          compact
          error={error}
          onRetry={() => void fetchTemplates(categoryId || undefined, search)}
        />
      ) : templates.length === 0 && loading ? (
        <SkeletonList count={2} lines={2} />
      ) : templates.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-3 text-center gap-1 border border-dashed border-ui-border rounded-xl p-2.5">
          <FaCompass className="text-ui-text-muted text-xs opacity-50" />
          <p className="text-[11px] text-ui-text-muted">
            No habit templates found.
          </p>
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-ui-border/60 max-h-72 overflow-y-auto lg:divide-y-0 lg:gap-1.5 lg:max-h-60 lg:pr-1">
          {templates.map((tpl) => (
            <HabitTemplateSmall
              key={tpl.id}
              name={tpl.name}
              template_id={tpl.id}
              category={tpl.category_name}
              actions={
                <AddHabitButton
                  source="habits"
                  habit={{
                    template_id: tpl.id,
                    name: tpl.name,
                    unit_abbreviation: tpl.unit_abbreviation,
                  }}
                />
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}

function HabitTemplateRightSection() {
  return (
    <div className="flex flex-col gap-3 w-full">
      <RightSideWrapper heading="Add a habit" maxHeight="none">
        <HabitTemplatesYouTaken />
      </RightSideWrapper>
      <RightSideWrapper heading="Your Templates" maxHeight="lg:max-h-72">
        <YourHabitTemplates />
      </RightSideWrapper>
    </div>
  );
}

export default HabitTemplateRightSection;
