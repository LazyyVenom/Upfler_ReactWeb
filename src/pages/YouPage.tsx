import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import * as v from "valibot";
import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import AccentPicker from "@/shared/components/AccentPicker/AccentPicker";
import ThemeToggle from "@/shared/components/ThemeToggle/ThemeToggle";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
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
  changePassword,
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
  FaPalette,
  FaUser,
  FaShieldAlt,
  FaTags,
  FaGlobe,
  FaGithub,
  FaTwitter,
  FaLinkedin,
  FaCheck,
  FaExclamationTriangle,
} from "react-icons/fa";
import { canonicalizeTimeZone } from "@/shared/utils/date";
import { FailureInline } from "@/shared/components/Failure";
import BlockedUsersSection from "@/features/moderation/components/BlockedUsersSection";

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
    ["TWITTER", fields.twitter.trim() && handleToUrl(fields.twitter, "https://x.com/"), "Twitter"],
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

const COUNTRY_CODES = (() => {
  const codes: string[] = [];
  for (let a = 65; a <= 90; a++) {
    for (let b = 65; b <= 90; b++) {
      codes.push(String.fromCharCode(a, b));
    }
  }
  return codes;
})();

const COUNTRY_OPTIONS = (() => {
  let names: Intl.DisplayNames | null = null;
  try {
    names = new Intl.DisplayNames(undefined, { type: "region" });
  } catch {
    return [] as { code: string; name: string }[];
  }
  return COUNTRY_CODES.flatMap((code) => {
    const name = names?.of(code);
    return name && name !== code ? [{ code, name }] : [];
  }).sort((a, b) => a.name.localeCompare(b.name));
})();

function timezoneOptions(current: string): string[] {
  const supported =
    (Intl as unknown as { supportedValuesOf?: (key: string) => string[] })
      .supportedValuesOf?.("timeZone") ?? [];
  const zones = Array.from(
    new Set(supported.map((tz) => canonicalizeTimeZone(tz))),
  ).sort((a, b) => a.localeCompare(b));
  return current && !zones.includes(current) ? [current, ...zones] : zones;
}

const PasswordSchema = v.pipe(
  v.string(),
  v.minLength(8, "New password must be at least 8 characters"),
);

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
  const [formCountry, setFormCountry] = useState(countryCode ?? "");
  const [formTimezone, setFormTimezone] = useState(timezone);
  const [formBio, setFormBio] = useState(bio ?? "");
  const [categories, setCategories] = useState<CategoryResponse[]>([]);
  const [initialInterests, setInitialInterests] = useState<string[]>([]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [githubHandle, setGithubHandle] = useState("");
  const [twitterHandle, setTwitterHandle] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [personalSite, setPersonalSite] = useState("");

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
    setFormCountry(countryCode ?? "");
    setFormTimezone(timezone);
    setFormBio(bio ?? "");
  }, [firstName, lastName, username, email, countryCode, timezone, bio]);

  const usernameChanged =
    formUsername.trim().toLowerCase() !== username.toLowerCase();
  const usernameError = usernameChanged ? validateUsername(formUsername) : null;
  const availability = useUsernameAvailability(
    formUsername,
    usernameChanged && usernameError === null,
  );
  const timezones = timezoneOptions(timezone);
  const emailChanged = formEmail.trim().toLowerCase() !== email.toLowerCase();

  useEffect(() => {
    const find = (platform: string) =>
      socialProfiles.find((p) => p.platform === platform)?.url ?? "";
    setGithubHandle(urlToHandle(find("GITHUB"), "https://github.com/"));
    setTwitterHandle(urlToHandle(find("TWITTER"), "https://x.com/"));
    setLinkedinUrl(find("LINKEDIN"));
    setPersonalSite(find("WEBSITE"));
  }, [socialProfiles]);

  useEffect(() => {
    let active = true;
    Promise.all([fetchCategories(), fetchMyInterests()])
      .then(([all, mine]) => {
        if (!active) return;
        const ids = mine.map((c) => c.id);
        setCategories(all);
        setInitialInterests(ids);
        setSelectedInterests(ids);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  const toggleInterest = (id: string) => {
    setSelectedInterests((prev) =>
      prev.includes(id) ? prev.filter((t) => t !== id) : [...prev, id],
    );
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
        ...(formCountry !== (countryCode ?? "") && {
          country_code: formCountry || null,
        }),
        ...(formTimezone && formTimezone !== timezone && {
          timezone: formTimezone,
        }),
      });
      const saved = await putSocialProfiles(items);
      setSocialProfiles(saved);
      const added = selectedInterests.filter((id) => !initialInterests.includes(id));
      const removed = initialInterests.filter((id) => !selectedInterests.includes(id));
      const [addResults, removeResults] = await Promise.all([
        Promise.allSettled(added.map(addInterest)),
        Promise.allSettled(removed.map(removeInterest)),
      ]);
      const addedOk = added.filter((_, i) => addResults[i].status === "fulfilled");
      const removedOk = removed.filter((_, i) => removeResults[i].status === "fulfilled");
      setInitialInterests([
        ...initialInterests.filter((id) => !removedOk.includes(id)),
        ...addedOk,
      ]);
      const failed = [...addResults, ...removeResults].find(
        (r): r is PromiseRejectedResult => r.status === "rejected",
      );
      if (failed) throw failed.reason;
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

  const renderSaveButton = (mobile: boolean) => (
    <Button
      size={mobile ? "md" : "sm"}
      fullWidth={mobile}
      icon={savedSuccess ? <FaCheck className="text-ui-success" /> : undefined}
      isLoading={saving}
      onClick={handleSave}
      className={mobile ? "min-h-12 shadow-xl" : ""}
    >
      {savedSuccess ? "Saved" : "Save Changes"}
    </Button>
  );

  return (
    <div className="w-full flex flex-col gap-6">
      <PageHeader
        title="You"
        actions={<div className="hidden lg:block">{renderSaveButton(false)}</div>}
      />

      {saveError && <div className="text-ui-danger text-sm">{saveError}</div>}
      {saveReauth && <ReauthNotice />}

      <div className={sectionClass}>
        <div className={sectionHeadClass}>
          <FaUser className="text-ui-accent text-base" />
          <h2 className="text-base font-semibold text-ui-text-heading">
            Public Profile Details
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
                placeholder="Current password"
                autoComplete="current-password"
                className={inputClass}
              />
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ui-text-heading">
              Country
            </label>
            <select
              value={formCountry}
              onChange={(e) => setFormCountry(e.target.value)}
              className={inputClass}
            >
              <option value="">Not set</option>
              {COUNTRY_OPTIONS.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ui-text-heading">
              Timezone
            </label>
            <select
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
            Bio & Headline
          </label>
          <textarea
            rows={3}
            value={formBio}
            onChange={(e) => setFormBio(e.target.value)}
            maxLength={500}
            placeholder="Tell the community about your core habits, interests, or what you are currently building..."
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors resize-none leading-relaxed"
          />
        </div>
      </div>

      <div className={sectionClass}>
        <div className={`${sectionHeadClass} justify-between`}>
          <div className="flex items-center gap-2">
            <FaTags className="text-ui-accent text-base" />
            <h2 className="text-base font-semibold text-ui-text-heading">
              Interests & Focus Areas
            </h2>
          </div>
          <span className="text-xs text-ui-text-muted font-medium">
            {selectedInterests.length} selected
          </span>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          {categories.map((category) => {
            const isSelected = selectedInterests.includes(category.id);
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => toggleInterest(category.id)}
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
            Social Profiles & Links
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ui-text-heading flex items-center gap-1.5">
              <FaGithub /> GitHub Username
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
              <FaTwitter /> Twitter / X Handle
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
              <FaLinkedin /> LinkedIn URL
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
              <FaGlobe /> Website / Portfolio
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
          <FaPalette className="text-ui-accent text-base" />
          <h2 className="text-base font-semibold text-ui-text-heading">
            Appearance & Theme
          </h2>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-sm font-semibold text-ui-text block">
              Color Mode
            </span>
            <span className="text-xs text-ui-text-muted">
              Toggle between light and dark UI themes
            </span>
          </div>
          <ThemeToggle />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
          <div>
            <span className="text-sm font-semibold text-ui-text block">
              Accent Color
            </span>
            <span className="text-xs text-ui-text-muted">
              Choose your personal UI accent shade
            </span>
          </div>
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
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold text-ui-text block">
              Delete Account
            </span>
            <span className="text-xs text-ui-text-muted">
              Permanently delete your account and all associated habit tracking, streaks, and progress.
            </span>
          </div>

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

      <div className="lg:hidden sticky bottom-above-tabbar z-20">
        {renderSaveButton(true)}
      </div>

      {showDeleteModal && (
        <Modal
          onClose={() => setShowDeleteModal(false)}
          title="Delete UpFler Account?"
          description="This action is permanent and cannot be undone."
          icon={
            <div className="p-3 rounded-full bg-ui-danger/10 border border-ui-danger/20 text-ui-danger">
              <FaExclamationTriangle size={18} />
            </div>
          }
          className="max-w-md w-full text-left"
        >
          <div className="flex flex-col gap-4 text-left">
            <p className="text-sm text-ui-text leading-relaxed">
              Are you sure you want to delete your account? All your habits, streaks, XP achievements, and posted logs will be permanently wiped.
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
  const hasPassword = useUserDataStore((s) => s.has_password);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [reauth, setReauth] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setReauth(false);
    setDone(false);
    const parsed = v.safeParse(PasswordSchema, next);
    if (!parsed.success) {
      setError(parsed.issues[0].message);
      return;
    }
    if (next !== confirm) {
      setError("Passwords do not match");
      return;
    }
    setBusy(true);
    try {
      const tokens = await changePassword({
        current_password: hasPassword ? current : null,
        new_password: next,
      });
      if (!tokens?.access_token || !tokens.refresh_token) {
        useAuthStore
          .getState()
          .expireSession("Password updated. Please sign in again.");
        return;
      }
      useAuthStore
        .getState()
        .applyTokens(tokens.access_token, tokens.refresh_token);
      useUserDataStore.setState({ has_password: true });
      setCurrent("");
      setNext("");
      setConfirm("");
      setDone(true);
    } catch (err) {
      if (isReauthRequired(err)) {
        setReauth(true);
      } else {
        setError(apiDetail(err, "Could not update password"));
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 w-full">
      <RightSideWrapper heading="Password" maxHeight="none">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 w-full">
          {hasPassword && (
            <input
              type="password"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              placeholder="Current password"
              autoComplete="current-password"
              required
              className={inputClass}
            />
          )}
          <input
            type="password"
            value={next}
            onChange={(e) => setNext(e.target.value)}
            placeholder="New password"
            autoComplete="new-password"
            required
            className={inputClass}
          />
          <input
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Confirm new password"
            autoComplete="new-password"
            required
            className={inputClass}
          />
          {error && <div className="text-ui-danger text-xs">{error}</div>}
          {reauth && <ReauthNotice />}
          <Button
            type="submit"
            size="sm"
            fullWidth
            isLoading={busy}
            icon={done ? <FaShieldAlt className="text-ui-success" /> : undefined}
          >
            {done ? "Updated" : "Update Password"}
          </Button>
        </form>
      </RightSideWrapper>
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
