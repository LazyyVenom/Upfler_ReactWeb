import { useCallback, useEffect, useRef, useState } from "react";
import { FaCog, FaMapMarkerAlt } from "react-icons/fa";
import { Link, useSearchParams } from "react-router-dom";
import { getApiError } from "@/core/api/errors";
import FirstHabitCard from "@/features/habits/components/FirstHabitCard";
import { useBlockStore } from "@/features/moderation/store/blockStore";
import NearPersonRow from "@/features/near/components/NearPersonRow";
import NearSettingsModal from "@/features/near/components/NearSettingsModal";
import NearSetupForm from "@/features/near/components/NearSetupForm";
import {
  fetchNearPeople,
  fetchNearSettings,
  type NearPeople,
  type NearPerson,
  type NearSettings,
} from "@/features/near/services/nearApi";
import { sectionTitle } from "@/features/near/utils/labels";
import { followUser, unfollowUser } from "@/features/social/services/socialApi";
import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import { Button } from "@/shared/components/Button";
import {
  FailureInline,
  failureKindFromError,
  type FailureKind,
} from "@/shared/components/Failure";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import { SkeletonList } from "@/shared/components/PageSkeleton/Skeleton";
import { useToastStore } from "@/shared/store/toastStore";

const SHARE_URL = "https://upfler.com";

async function shareUpfler() {
  try {
    if (navigator.share) {
      await navigator.share({ title: "UpFler", url: SHARE_URL });
      return;
    }
    await navigator.clipboard.writeText(SHARE_URL);
    useToastStore.getState().push({ text: "Link copied" });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") return;
    useToastStore.getState().push({ text: "Could not share" });
  }
}

function HabitChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (active) ref.current?.scrollIntoView?.({ block: "nearest", inline: "nearest" });
  }, [active]);

  return (
    <button
      ref={ref}
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`shrink-0 scroll-mx-4 min-h-10 lg:min-h-8 px-3.5 rounded-full border text-xs font-semibold transition-colors cursor-pointer ${
        active
          ? "border-transparent bg-ui-bold text-ui-text-inverse"
          : "border-ui-border text-ui-text-muted hover:text-ui-text hover:bg-ui-hover"
      }`}
    >
      {label}
    </button>
  );
}

function NearList({ settings }: { settings: NearSettings }) {
  const [params, setParams] = useSearchParams();
  const habitId = params.get("habit") ?? undefined;
  const blockVersion = useBlockStore((s) => s.version);
  const [data, setData] = useState<NearPeople | null>(null);
  const [loading, setLoading] = useState(true);
  const [failure, setFailure] = useState<FailureKind | null>(null);
  const requestId = useRef(0);
  const cityId = settings.city?.id;

  const load = useCallback(async () => {
    const id = ++requestId.current;
    setLoading(true);
    setFailure(null);
    try {
      let people = await fetchNearPeople(habitId);
      if (habitId && !people.habits.some((habit) => habit.id === habitId)) {
        people = await fetchNearPeople();
      }
      if (id === requestId.current) setData(people);
    } catch (err) {
      if (id === requestId.current) setFailure(failureKindFromError(err));
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [habitId]);

  useEffect(() => {
    void load();
  }, [load, cityId, blockVersion]);

  const setFollowing = (username: string, value: boolean) =>
    setData(
      (current) =>
        current && {
          ...current,
          sections: current.sections.map((section) => ({
            ...section,
            people: section.people.map((person) =>
              person.username === username ? { ...person, you_follow: value } : person,
            ),
          })),
        },
    );

  const toggleFollow = async (person: NearPerson) => {
    const next = !person.you_follow;
    setFollowing(person.username, next);
    try {
      if (next) await followUser(person.username, "near");
      else await unfollowUser(person.username, "near");
    } catch (err) {
      setFollowing(person.username, !next);
      useToastStore.getState().push({ text: getApiError(err, "Could not update follow") });
    }
  };

  const selectHabit = (id?: string) => setParams(id ? { habit: id } : {}, { replace: true });

  if (failure) return <FailureInline bordered kind={failure} onRetry={() => void load()} />;
  if (!data) return <SkeletonList count={4} lines={2} />;

  if (data.habits.length === 0) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-col items-center gap-3 py-8 text-center">
          <p className="text-sm text-ui-text-muted">Add a public habit to find people</p>
          <Link to="/habits" className="text-sm font-semibold text-ui-text underline underline-offset-4">
            Browse habits
          </Link>
        </div>
        <FirstHabitCard />
      </div>
    );
  }

  const selected = data.habits.some((habit) => habit.id === habitId) ? habitId : undefined;

  return (
    <div className="flex flex-col gap-5">
      {data.habits.length > 1 && (
        <div className="flex gap-2 overflow-x-auto -mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 lg:flex-wrap no-scrollbar">
          <HabitChip label="All" active={!selected} onClick={() => selectHabit()} />
          {data.habits.map((habit) => (
            <HabitChip
              key={habit.id}
              label={habit.name}
              active={selected === habit.id}
              onClick={() => selectHabit(habit.id)}
            />
          ))}
        </div>
      )}
      <div aria-busy={loading} className={`flex flex-col gap-6 ${loading ? "opacity-60" : ""}`}>
        {data.sections.map((section) => (
          <section key={section.kind} className="flex flex-col gap-1 lg:gap-2">
            <h2 className="text-sm font-semibold text-ui-text-heading">
              {sectionTitle(section.kind, data.city)}
            </h2>
            <ul className="flex flex-col divide-y divide-ui-border lg:divide-y-0 lg:gap-2">
              {section.people.map((person) => (
                <NearPersonRow
                  key={person.username}
                  person={person}
                  onToggleFollow={() => toggleFollow(person)}
                />
              ))}
            </ul>
          </section>
        ))}
        {data.sections.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-12 text-center">
            <FaMapMarkerAlt className="text-xl text-ui-text-muted" />
            <p className="text-base font-semibold text-ui-text-heading">You're the first here</p>
            <Button size="sm" onClick={() => void shareUpfler()}>
              Share UpFler
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function NearSetup({ settings, onSaved }: { settings: NearSettings; onSaved: (next: NearSettings) => void }) {
  if (settings.eligible_on && new Date(`${settings.eligible_on}T00:00`) > new Date()) {
    return (
      <p className="py-12 text-center text-sm text-ui-text-muted">
        This is only for people 18 and over.
      </p>
    );
  }
  return (
    <div className="w-full max-w-md mx-auto flex flex-col gap-5 py-4 lg:py-8">
      <div className="flex flex-col gap-1">
        <h2 className="text-lg font-bold text-ui-text-heading">Find people with your habits</h2>
        <p className="text-sm text-ui-text-muted">
          People who turn this on can see your name, city, streak and public habits. Turn it off any time.
        </p>
      </div>
      <NearSetupForm settings={settings} submitLabel="Turn on" onSaved={onSaved} />
    </div>
  );
}

function NearMainSection() {
  const [settings, setSettings] = useState<NearSettings | null>(null);
  const [failure, setFailure] = useState<FailureKind | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchNearSettings()
      .then((data) => {
        if (!cancelled) setSettings(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) setFailure(failureKindFromError(err));
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const isOn = settings?.enabled && settings.city;

  return (
    <div className="w-full flex flex-col gap-4">
      <PageHeader
        title={isOn ? `Near you · ${settings.city?.name}` : "Near you"}
        actions={
          isOn ? (
            <Button
              iconOnly
              variant="ghost"
              size="sm"
              icon={<FaCog size={16} />}
              aria-label="Near you settings"
              onClick={() => setEditing(true)}
            />
          ) : undefined
        }
      />
      {failure ? (
        <FailureInline
          bordered
          kind={failure}
          onRetry={() => {
            setFailure(null);
            setAttempt((n) => n + 1);
          }}
        />
      ) : !settings ? (
        <SkeletonList count={4} lines={2} />
      ) : isOn ? (
        <NearList settings={settings} />
      ) : (
        <NearSetup settings={settings} onSaved={setSettings} />
      )}
      {editing && settings && (
        <NearSettingsModal
          settings={settings}
          onClose={() => setEditing(false)}
          onChanged={(next) => {
            setSettings(next);
            setEditing(false);
          }}
        />
      )}
    </div>
  );
}

function NearPage() {
  return (
    <>
      <title>Near you &middot; UpFler</title>
      <DashboardBase main={<NearMainSection />} />
    </>
  );
}

export default NearPage;
