import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import { useTemplateDataStore } from "@/features/habits/store/habitTemplateStore";
import React from "react";
import SearchInput from "@/shared/components/Input/SearchInput";
import { Link } from "react-router-dom";

interface HabitTemplateSmallProps {
  template_id: string;
  name: string;
  category: string;
  icon_url: string | null;
}

export function HabitTemplateSmall({
  template_id,
  name,
  category,
  icon_url,
}: HabitTemplateSmallProps) {
  return (
    <Link to={`/habits/${template_id}`}>
      <div className="flex items-center gap-3 p-2 border border-ui-border rounded-xl bg-ui-surface-raised">
        {icon_url && (
          <img src={icon_url} alt="icon" className="w-8 h-8 rounded" />
        )}
        <div className="flex flex-col">
          <span className="font-medium text-ui-text text-sm">{name}</span>
          <span className="text-xs text-ui-text-muted">{category}</span>
        </div>
      </div>
    </Link>
  );
}

function YourHabitTemplates() {
  const yourTemplates = useTemplateDataStore((s) => s.yourTemplates);
  const error = useTemplateDataStore((s) => s.error);
  const fetchYourTemplates = useTemplateDataStore((s) => s.fetchYourTemplates);
  const templates = useTemplateDataStore((s) => s.templates);
  React.useEffect(() => {
    fetchYourTemplates();
  }, [fetchYourTemplates, templates]);

  if (error) return <div className="text-ui-danger">{error}</div>;

  return (
    <>
      <Link to="/habits/create">
        <div>Create New Template</div>
      </Link>
      <div className="flex flex-col gap-2">
        {yourTemplates.length === 0 ? (
          <div>No templates found.</div>
        ) : (
          yourTemplates.map((tpl) => (
            <HabitTemplateSmall
              key={tpl.id}
              name={tpl.name}
              template_id={tpl.id}
              category={tpl.category_name}
              icon_url={tpl.icon_url}
            />
          ))
        )}
      </div>
    </>
  );
}

function HabitTemplatesYouTaken() {
  const [search, setSearch] = React.useState("");
  const templates = useTemplateDataStore((s) => s.templates);
  const fetchTemplates = useTemplateDataStore((s) => s.fetchTemplates);

  React.useEffect(() => {
    fetchTemplates(undefined, search);
  }, [search, fetchTemplates]);

  return (
    <>
      <SearchInput
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search habits..."
      />
      <div className="flex flex-col gap-2">
        {templates.length === 0 ? (
          <div>No templates found.</div>
        ) : (
          templates.map((tpl) => (
            <HabitTemplateSmall
              key={tpl.id}
              name={tpl.name}
              template_id={tpl.id}
              category={tpl.category_name}
              icon_url={tpl.icon_url}
            />
          ))
        )}
      </div>
    </>
  );
}

function HabitTemplateRightSection() {
  return (
    <div className="flex flex-col">
      <div>
        <RightSideWrapper
          heading="Start New Habit"
          children={<HabitTemplatesYouTaken />}
        />
      </div>
      <div>
        <RightSideWrapper
          heading="Your Templates"
          children={<YourHabitTemplates />}
        />
      </div>
    </div>
  );
}

export default HabitTemplateRightSection;
