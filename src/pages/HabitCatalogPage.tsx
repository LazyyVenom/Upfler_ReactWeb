import { useEffect, useMemo, useState } from "react";
import { endpoints } from "@/core/api/client";
import { fetchAllPages } from "@/core/api/pagination";
import type { TemplateData } from "@/features/habits/types/habits";
import { HabitTemplateSmall } from "@/features/habits/components/HabitsRightSection";
import { JoinCta } from "@/features/auth/components/AuthLinks";
import PublicPageLayout from "@/layout/PublicPageLayout/PublicPageLayout";
import SearchInput from "@/shared/components/Input/SearchInput";
import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { Button } from "@/shared/components/Button";
import { usePageMeta } from "@/shared/seo/usePageMeta";
import { HABITS_DESCRIPTION, HABITS_TITLE, absoluteUrl } from "@/shared/seo/site";

type LoadState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; templates: TemplateData[] };

function groupByCategory(templates: TemplateData[]): [string, TemplateData[]][] {
  const groups = new Map<string, TemplateData[]>();
  for (const template of templates) {
    const list = groups.get(template.category_name) ?? [];
    list.push(template);
    groups.set(template.category_name, list);
  }
  return [...groups.entries()].sort(([a], [b]) => a.localeCompare(b));
}

function HabitCatalogPage() {
  const [state, setState] = useState<LoadState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;
    fetchAllPages<TemplateData>(endpoints.habits_templates)
      .then((templates) => {
        if (!cancelled) setState({ status: "ready", templates });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "error" });
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const templates = useMemo(
    () => (state.status === "ready" ? state.templates : []),
    [state],
  );

  usePageMeta({
    title: HABITS_TITLE,
    description: HABITS_DESCRIPTION,
    path: "/habits",
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "UpFler habit templates",
      description: HABITS_DESCRIPTION,
      url: absoluteUrl("/habits"),
      mainEntity: {
        "@type": "ItemList",
        itemListElement: templates.map((template, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: template.name,
          url: absoluteUrl(`/habits/${template.id}`),
        })),
      },
    },
  });

  const groups = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = query
      ? templates.filter(
          (t) =>
            t.name.toLowerCase().includes(query) ||
            t.category_name.toLowerCase().includes(query),
        )
      : templates;
    return groupByCategory(filtered);
  }, [templates, search]);

  return (
    <PublicPageLayout heading="Habit templates">
      <p className="text-sm text-ui-text-muted">{HABITS_DESCRIPTION}</p>
      <JoinCta title="Sign in to start tracking a habit" />
      <SearchInput
        size="sm"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search habits..."
      />
      {state.status === "loading" ? (
        <SkeletonList count={4} lines={2} />
      ) : state.status === "error" ? (
        <div className="py-8 flex flex-col items-center gap-2 text-xs text-ui-text-muted">
          <span>Could not load habits.</span>
          <Button
            size="xs"
            variant="outline"
            onClick={() => {
              setState({ status: "loading" });
              setAttempt((n) => n + 1);
            }}
          >
            Retry
          </Button>
        </div>
      ) : groups.length === 0 ? (
        <div className="py-8 text-center text-xs text-ui-text-muted">
          No habit templates found.
        </div>
      ) : (
        groups.map(([category, items]) => (
          <section key={category} className="flex flex-col gap-2">
            <h2 className="text-sm font-semibold text-ui-text-heading">{category}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {items.map((template) => (
                <HabitTemplateSmall
                  key={template.id}
                  template_id={template.id}
                  name={template.name}
                  category={template.category_name}
                  icon_url={template.icon_url}
                />
              ))}
            </div>
          </section>
        ))
      )}
    </PublicPageLayout>
  );
}

export default HabitCatalogPage;
