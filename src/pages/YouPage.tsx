import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as v from "valibot";
import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import AccentPicker from "@/shared/components/AccentPicker/AccentPicker";
import ThemeToggle from "@/shared/components/ThemeToggle/ThemeToggle";
import Modal from "@/shared/components/Modal/Modal";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import { useAuthStore } from "@/features/auth/store/authStore";
import AvatarProfilePicker from "@/features/avatar/components/AvatarProfilePicker";
import { Button } from "@/shared/components/Button";
import { useUsernameAvailability } from "@/features/auth/hooks/useUsernameAvailability";
import {
  validateSignupField,
  validateUsername,
} from "@/features/auth/validation/authSchemas";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import ReauthNotice from "@/features/auth/components/ReauthNotice";
import { isReauthRequired } from "@/core/api/errors";
import {
  apiDetail,
  deleteAccount,
  putSocialProfiles,
  type SocialPlatform,
  type SocialProfileItem,
} from "@/features/profile/services/accountApi";
import {
  addInterest,
  fetchCategories,
  fetchMyInterests,
  removeInterest,
  type CategoryResponse,
} from "@/features/profile/services/categoriesApi";
import {
  FaBell,
  FaPalette,
  FaUser,
  FaTags,
  FaGlobe,
  FaGithub,
  FaLinkedin,
  FaCheck,
  FaExclamationTriangle,
} from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import { canonicalizeTimeZone } from "@/shared/utils/date";
import { useToastStore } from "@/shared/store/toastStore";
import { FailureInline } from "@/shared/components/Failure";
import SocialAlertsSwitch from "@/features/notifications/components/SocialAlertsSwitch";
import BlockedUsersSection from "@/features/moderation/components/BlockedUsersSection";
import { canonicalCountryCode, countryOptions } from "@/shared/utils/countries";
import { useUnsavedChangesGuard } from "@/shared/hooks/useUnsavedChangesGuard";

const sectionClass =
  "flex flex-col gap-4 pb-6 border-b border-ui-border lg:p-5 lg:border lg:rounded-2xl lg:bg-ui-surface-raised lg:shadow-2xs";

const sectionHeadClass = "flex items-center gap-2 lg:border-b lg:border-ui-border lg:pb-3";

const inputClass =
  "px-3.5 py-2.5 text-sm rounded-xl border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors";

const UrlSchema = v.pipe(
  v.string(),
  v.url("Enter a full URL starting with http:// or https://"),
  v.regex(/^https?:\/\//i, "Enter a full URL starting with http:// or https://"),
);

function handleToUrl(raw: string, base: string): string {
  const value = raw.trim();
  if (/^https?:\/\//i.test(value)) return value;
  if (/[./]/.test(value)) return `https://${value}`;
  return `${base}${value.replace(/^@/, "")}`;
}

function urlToHandle(url: string, base: string): string {
  return url.startsWith(base) ? url.slice(base.length) : url;
}

function buildSocialItems(fields: {
  github: string;
  twitter: string;
  linkedin: string;
  website: string;
}): { items: SocialProfileItem[]; error: string | null } {
  const entries: [SocialPlatform, string, string][] = [
    ["GITHUB", fields.github.trim() && handleToUrl(fields.github, "https://github.com/"), "GitHub"],
    ["TWITTER", fields.twitter.trim() && handleToUrl(fields.twitter, "https://x.com/"), "X"],
    ["LINKEDIN", fields.linkedin.trim(), "LinkedIn"],
    ["WEBSITE", fields.website.trim(), "Website"],
  ];
  const items: SocialProfileItem[] = [];
  for (const [platform, url, label] of entries) {
    if (!url) continue;
    const parsed = v.safeParse(UrlSchema, url);
    if (!parsed.success) return { items: [], error: `${label}: ${parsed.issues[0].message}` };
    items.push({ platform, url });
  }
  return { items, error: null };
}

function timezoneOptions(current: string): string[] {
  const supported =
    (Intl as unknown as { supportedValuesOf?: (key: string) => string[] })
      .supportedValuesOf?.("timeZone") ?? [];
  const zones = Array.from(
    new Set(supported.map((tz) => canonicalizeTimeZone(tz))),
  ).sort((a, b) => a.localeCompare(b));
  return current && !zones.includes(current) ? [current, ...zones] : zones;
}

function YouMainSection() {
  const navigate = useNavigate();
  const firstName = useUserDataStore((s) => s.first_name);
  const lastName = useUserDataStore((s) => s.last_name);
  const username = useUserDataStore((s) => s.username);
  const email = useUserDataStore((s) => s.email);
  const countryCode = useUserDataStore((s) => s.country_code);
  const timezone = useUserDataStore((s) => s.timezone);
  const bio = useUserDataStore((s) => s.bio);
  const hasPassword = useUserDataStore((s) => s.has_password);
  const socialProfiles = useUserDataStore((s) => s.social_profiles);
  const avatarUrl = useUserDataStore((s) => s.avatar_url);
  const setAvatarUrl = useUserDataStore((s) => s.setAvatarUrl);
  const updateProfile = useUserDataStore((s) => s.updateProfile);
  const setSocialProfiles = useUserDataStore((s) => s.setSocialProfiles);
  const logout = useAuthStore((s) => s.logout);

  const [formFirstName, setFormFirstName] = useState(firstName);
  const [formLastName, setFormLastName] = useState(lastName ?? "");
  const [formUsername, setFormUsername] = useState(username);
  const [formEmail, setFormEmail] = useState(email);
  const savedCountry = canonicalCountryCode(countryCode) ?? "";
  const [formCountry, setFormCountry] = useState(savedCountry);
  const [formTimezone, setFormTimezone] = useState(timezone);
  const [formBio, setFormBio] = useState(bio ?? "");
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [githubHandle, setGithubHandle] = useState("");
  const [twitterHandle, setTwitterHandle] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [personalSite, setPersonalSite] = useState("");

  const pendingInterests = useRef(new Set<string>());
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveReauth, setSaveReauth] = useState(false);
  const [emailPassword, setEmailPassword] = useState("");
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [deleteReauth, setDeleteReauth] = useState(false);

  useEffect(() => {
    setFormFirstName(firstName);
    setFormLastName(lastName ?? "");
    setFormUsername(username);
    setFormEmail(email);
    setFormCountry(savedCountry);
    setFormTimezone(timezone);
    setFormBio(bio ?? "");
  }, [firstName, lastName, username, email, savedCountry, timezone, bio]);

  const usernameChanged =
    formUsername.trim().toLowerCase() !== username.toLowerCase();
  const usernameError = usernameChanged ? validateUsername(formUsername) : null;
  const availability = useUsernameAvailability(
    formUsername,
    usernameChanged && usernameError === null,
  );
  const timezones = timezoneOptions(timezone);
  const emailChanged = formEmail.trim().toLowerCase() !== email.toLowerCase();

  const savedSocial = useMemo(() => {
    const find = (platform: string) =>
      socialProfiles.find((p) => p.platform === platform)?.url ?? "";
    return {
      github: urlToHandle(find("GITHUB"), "https://github.com/"),
      twitter: urlToHandle(find("TWITTER"), "https://x.com/"),
      linkedin: find("LINKEDIN"),
      website: find("WEBSITE"),
    };
  }, [socialProfiles]);

  useEffect(() => {
    setGithubHandle(savedSocial.github);
    setTwitterHandle(savedSocial.twitter);
    setLinkedinUrl(savedSocial.linkedin);
    setPersonalSite(savedSocial.website);
  }, [savedSocial]);

  const dirty =
    formFirstName !== firstName ||
    formLastName !== (lastName ?? "") ||
    formUsername !== username ||
    formEmail !== email ||
    formCountry !== savedCountry ||
    formTimezone !== timezone ||
    formBio !== (bio ?? "") ||
    githubHandle !== savedSocial.github ||
    twitterHandle !== savedSocial.twitter ||
    linkedinUrl !== savedSocial.linkedin ||
    personalSite !== savedSocial.website;
  const leaveGuard = useUnsavedChangesGuard(dirty && !deleting);

  useEffect(() => {
    let active = true;
    Promise.all([fetchCategories(), fetchMyInterests()])
      .then(([all, mine]) => {
        if (!active) return;
        const ids = mine.map((c) => c.id);
        setCategories(all);
        setSelectedInterests(ids);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const setInterest = (id: string, selected: boolean) =>
    setSelectedInterests((prev) =>
      selected ? [...prev.filter((t) => t !== id), id] : prev.filter((t) => t !== id),
    );

  const toggleInterest = async (id: string) => {
    if (pendingInterests.current.has(id)) return;
    pendingInterests.current.add(id);
    const selected = !selectedInterests.includes(id);
    setInterest(id, selected);
    try {
      await (selected ? addInterest(id) : removeInterest(id));
    } catch (err) {
      setInterest(id, !selected);
      useToastStore.getState().push({ text: apiDetail(err, "Could not update interests") });
    } finally {
      pendingInterests.current.delete(id);
    }
  };

  const handleDiscard = () => {
    setFormFirstName(firstName);
    setFormLastName(lastName ?? "");
    setFormUsername(username);
    setFormEmail(email);
    setFormCountry(savedCountry);
    setFormTimezone(timezone);
    setFormBio(bio ?? "");
    setGithubHandle(savedSocial.github);
    setTwitterHandle(savedSocial.twitter);
    setLinkedinUrl(savedSocial.linkedin);
    setPersonalSite(savedSocial.website);
    setEmailPassword("");
    setSaveError(null);
    setSaveReauth(false);
  };

  const handleSave = async () => {
    if (saving) return;
    setSaveError(null);
    setSaveReauth(false);
    setSavedSuccess(false);
    const { items, error } = buildSocialItems({
      github: githubHandle,
      twitter: twitterHandle,
      linkedin: linkedinUrl,
      website: personalSite,
    });
    if (error) {
      setSaveError(error);
      return;
    }
    const nameError =
      validateSignupField("firstName", formFirstName) ??
      validateSignupField("lastName", formLastName) ??
      validateSignupField("email", formEmail) ??
      usernameError;
    if (nameError) {
      setSaveError(nameError);
      return;
    }
    if (usernameChanged && availability === "taken") {
      setSaveError("Username is taken");
      return;
    }
    if (emailChanged && hasPassword && !emailPassword) {
      setSaveError("Enter your current password to change your email");
      return;
    }
    setSaving(true);
    try {
      await updateProfile({
        first_name: formFirstName.trim(),
        last_name: formLastName.trim() || null,
        bio: formBio.trim() || null,
        ...(usernameChanged && {
          username: formUsername.trim().toLowerCase(),
        }),
        ...(emailChanged && {
          email: formEmail.trim(),
          current_password: hasPassword ? emailPassword : null,
        }),
        ...(formCountry !== savedCountry && {
          country_code: formCountry || null,
        }),
        ...(formTimezone && formTimezone !== timezone && {
          timezone: formTimezone,
        }),
      });
      const saved = await putSocialProfiles(items);
      setSocialProfiles(saved);
      setEmailPassword("");
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err) {
      if (isReauthRequired(err)) {
        setSaveReauth(true);
      } else {
        setSaveError(apiDetail(err, "Could not save changes"));
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleteError(null);
    setDeleteReauth(false);
    setDeleting(true);
    try {
      await deleteAccount({ current_password: hasPassword ? deletePassword : null });
      logout();
      navigate("/");
    } catch (err) {
      if (isReauthRequired(err)) {
        setDeleteReauth(true);
      } else {
        setDeleteError(apiDetail(err, "Could not delete account"));
      }
      setDeleting(false);
    }
  };

  const saveOnEnter = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const target = event.target as HTMLElement;
    if (event.key !== "Enter" || event.nativeEvent.isComposing || !dirty) return;
    if (target.tagName !== "INPUT" || !event.currentTarget.contains(target)) return;
    event.preventDefault();
    void handleSave();
  };

  return (
    <div
      onKeyDown={saveOnEnter}
      className="w-full flex flex-col gap-6 [&_input]:scroll-mb-24 [&_textarea]:scroll-mb-24"
    >
      {leaveGuard}
      <PageHeader title="You" />

      <div className={sectionClass}>
        <div className={sectionHeadClass}>
          <FaUser className="text-ui-accent text-base" />
          <h2 className="text-base font-semibold text-ui-text-heading">
            Profile
          </h2>
        </div>

        <AvatarProfilePicker
          currentAvatarUrl={avatarUrl}
          onAvatarChange={(dataUri) => setAvatarUrl(dataUri)}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ui-text-heading">
              First Name
            </label>
            <input
              aria-label="First Name"
              type="text"
              value={formFirstName}
              onChange={(e) => setFormFirstName(e.target.value)}
              maxLength={50}
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ui-text-heading">
              Last Name
            </label>
            <input
              aria-label="Last Name"
              type="text"
              value={formLastName}
              onChange={(e) => setFormLastName(e.target.value)}
              maxLength={50}
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ui-text-heading">
              Username
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-ui-text-muted select-none text-sm">
                @
              </span>
              <input
                aria-label="Username"
                type="text"
                value={formUsername}
                onChange={(e) => setFormUsername(e.target.value)}
                maxLength={25}
                className={`w-full pl-7 pr-3.5 py-2.5 text-sm rounded-xl border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors`}
              />
            </div>
            {usernameChanged && (usernameError || availability === "taken") && (
              <span className="text-xs text-ui-danger">
                {usernameError ?? "Username is taken"}
              </span>
            )}
            {usernameChanged && !usernameError && availability === "available" && (
              <span className="text-xs text-ui-success">Available</span>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ui-text-heading">
              Email
            </label>
            <input
              aria-label="Email"
              type="email"
              value={formEmail}
              onChange={(e) => setFormEmail(e.target.value)}
              className={inputClass}
            />
            {emailChanged && (
              <span className="text-xs text-ui-text-muted">
                Changing your email resets its verification.
              </span>
            )}
            {emailChanged && hasPassword && (
              <input
                type="password"
                value={emailPassword}
                onChange={(e) => setEmailPassword(e.target.value)}
                aria-label="Current password"
                placeholder="Current password"
                autoComplete="current-password"
                className={inputClass}
              />
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="you-country" className="text-sm font-medium text-ui-text-heading">
              Country
            </label>
            <select
              id="you-country"
              value={formCountry}
              onChange={(e) => setFormCountry(e.target.value)}
              className={inputClass}
            >
              <option value="">Not set</option>
              {countryOptions().map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="you-timezone" className="text-sm font-medium text-ui-text-heading">
              Timezone
            </label>
            <select
              id="you-timezone"
              value={formTimezone}
              onChange={(e) => setFormTimezone(e.target.value)}
              className={inputClass}
            >
              {timezones.map((tz) => (
                <option key={tz} value={tz}>
                  {tz}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-ui-text-heading">
            Bio
          </label>
          <textarea
            aria-label="Bio"
            rows={3}
            value={formBio}
            onChange={(e) => setFormBio(e.target.value)}
            maxLength={500}
            placeholder="What are you working on?"
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors resize-none leading-relaxed"
          />
        </div>
      </div>

      <div className={sectionClass}>
        <div className={sectionHeadClass}>
          <FaTags className="text-ui-accent text-base" />
          <h2 className="text-base font-semibold text-ui-text-heading">Interests</h2>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {categories.map((category) => {
            const isSelected = selectedInterests.includes(category.id);
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => void toggleInterest(category.id)}
                className={`min-h-9 lg:min-h-0 px-3.5 py-1.5 rounded-xl text-sm lg:text-xs font-medium border transition-all cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? "bg-ui-accent text-ui-accent-contrast border-ui-accent shadow-2xs font-semibold"
                    : "bg-ui-surface border-ui-border text-ui-text-muted hover:text-ui-text hover:border-ui-border-bold"
                }`}
              >
                {isSelected && <FaCheck size={9} />}
                <span>{category.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={sectionClass}>
        <div className={sectionHeadClass}>
          <FaGlobe className="text-ui-accent text-base" />
          <h2 className="text-base font-semibold text-ui-text-heading">
            Links
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ui-text-heading flex items-center gap-1.5">
              <FaGithub /> GitHub
            </label>
            <input
              type="text"
              placeholder="e.g. username"
              value={githubHandle}
              onChange={(e) => setGithubHandle(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ui-text-heading flex items-center gap-1.5">
              <FaXTwitter /> X
            </label>
            <input
              type="text"
              placeholder="e.g. @username"
              value={twitterHandle}
              onChange={(e) => setTwitterHandle(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ui-text-heading flex items-center gap-1.5">
              <FaLinkedin /> LinkedIn
            </label>
            <input
              type="text"
              placeholder="https://linkedin.com/in/..."
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
              className={inputClass}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ui-text-heading flex items-center gap-1.5">
              <FaGlobe /> Website
            </label>
            <input
              type="text"
              placeholder="https://yourwebsite.com"
              value={personalSite}
              onChange={(e) => setPersonalSite(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      <div className={sectionClass}>
        <div className={sectionHeadClass}>
          <FaBell className="text-ui-accent text-base" />
          <h2 className="text-base font-semibold text-ui-text-heading">Notifications</h2>
        </div>
        <SocialAlertsSwitch />
      </div>

      <div className={sectionClass}>
        <div className={sectionHeadClass}>
          <FaPalette className="text-ui-accent text-base" />
          <h2 className="text-base font-semibold text-ui-text-heading">
            Appearance
          </h2>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-semibold text-ui-text">Color Mode</span>
          <ThemeToggle />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <span className="text-sm font-semibold text-ui-text">Accent Color</span>
          <AccentPicker />
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:p-5 lg:rounded-2xl lg:border lg:border-ui-danger/30 lg:bg-ui-danger/5 lg:shadow-2xs">
        <div className="flex items-center gap-2 lg:border-b lg:border-ui-danger/20 lg:pb-3">
          <FaExclamationTriangle className="text-ui-danger text-base" />
          <h2 className="text-base font-semibold text-ui-danger">
            Danger Zone
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-ui-text-muted">
            Permanently delete your account and all associated habit tracking, streaks, and progress.
          </p>

          <Button
            type="button"
            variant="danger"
            size="md"
            onClick={() => {
              setDeletePassword("");
              setDeleteError(null);
              setDeleting(false);
              setShowDeleteModal(true);
            }}
            className="shrink-0"
          >
            Delete Account
          </Button>
        </div>
      </div>

      {(dirty || saving || savedSuccess) && (
        <div className="sticky bottom-above-tabbar lg:bottom-0 z-20 flex flex-col gap-2 p-2.5 pl-4 rounded-2xl border border-ui-border bg-ui-surface shadow-xl">
          <div className="flex items-center justify-between gap-3 min-h-9">
            <span
              role="status"
              className="flex items-center gap-2 min-w-0 text-sm font-medium text-ui-text-muted"
            >
              {dirty || saving ? (
                "Unsaved changes"
              ) : (
                <>
                  <FaCheck size={11} className="text-ui-success" />
                  Saved
                </>
              )}
            </span>
            {(dirty || saving) && (
              <div className="flex items-center gap-2 shrink-0">
                <Button type="button" variant="ghost" size="sm" disabled={saving} onClick={handleDiscard}>
                  Discard
                </Button>
                <Button type="button" size="sm" isLoading={saving} onClick={() => void handleSave()}>
                  Save
                </Button>
              </div>
            )}
          </div>
          {saveError && (
            <p role="alert" className="text-ui-danger text-sm">
              {saveError}
            </p>
          )}
          {saveReauth && <ReauthNotice />}
        </div>
      )}

      {showDeleteModal && (
        <Modal
          onClose={() => setShowDeleteModal(false)}
          title="Delete account?"
          icon={
            <div className="p-3 rounded-full bg-ui-danger/10 border border-ui-danger/20 text-ui-danger">
              <FaExclamationTriangle size={18} />
            </div>
          }
          className="max-w-md w-full text-left"
        >
          <div className="flex flex-col gap-4 text-left">
            <p className="text-sm text-ui-text leading-relaxed">
              Your habits, streaks, XP and posts will be deleted. This can't be undone.
            </p>

            {hasPassword && (
              <input
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                placeholder="Password"
                autoComplete="current-password"
                className={`w-full ${inputClass}`}
              />
            )}

            {deleteError && (
              <div className="text-ui-danger text-sm">{deleteError}</div>
            )}
            {deleteReauth && <ReauthNotice />}

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-ui-border">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="danger"
                size="sm"
                isLoading={deleting}
                disabled={hasPassword && !deletePassword}
                onClick={handleDelete}
              >
                Permanently Delete
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function YouRightSection() {
  return (
    <div className="flex flex-col gap-4 w-full">
      <BlockedUsersSection />
    </div>
  );
}

const YouPage: React.FC = () => {
  const loadError = useUserDataStore((s) => s.error);
  const loaded = useUserDataStore((s) => Boolean(s.username));
  const fetchUserData = useUserDataStore((s) => s.fetchUserData);

  return (
    <>
      <title>You &middot; UpFler</title>
      <DashboardBase
        main={
          loadError && !loaded ? (
            <FailureInline bordered error={loadError} onRetry={() => void fetchUserData()} />
          ) : (
            <YouMainSection />
          )
        }
        right={loadError && !loaded ? undefined : <YouRightSection />}
      />
    </>
  );
};

export default YouPage;
