import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import AccentPicker from "@/shared/components/AccentPicker/AccentPicker";
import ThemeToggle from "@/shared/components/ThemeToggle/ThemeToggle";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import Modal from "@/shared/components/Modal/Modal";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import AvatarProfilePicker from "@/features/avatar/components/AvatarProfilePicker";
import { Button } from "@/shared/components/Button";
import { Badge } from "@/shared/components/Badge";
import PageHeader from "@/shared/components/PageHeader/PageHeader";
import {
  FaPalette,
  FaUser,
  FaBell,
  FaShieldAlt,
  FaTags,
  FaGlobe,
  FaGithub,
  FaTwitter,
  FaLinkedin,
  FaCheck,
  FaPlus,
  FaTimes,
  FaExclamationTriangle,
  FaCrown,
  FaBolt,
} from "react-icons/fa";

const PRESET_INTERESTS = [
  "Productivity",
  "Software Engineering",
  "Health & Fitness",
  "Mindfulness",
  "Deep Work",
  "Reading & Writing",
  "System Architecture",
  "Data Science & AI",
  "Running & Cardio",
  "Philosophy",
  "Morning Routines",
  "Habit Building",
];

function YouMainSection() {
  const firstName = useUserDataStore((s) => s.first_name);
  const lastName = useUserDataStore((s) => s.last_name);
  const username = useUserDataStore((s) => s.username);
  const bio = useUserDataStore((s) => s.bio);
  const avatarUrl = useUserDataStore((s) => s.avatar_url);
  const setAvatarUrl = useUserDataStore((s) => s.setAvatarUrl);

  const [formName, setFormName] = useState(`${firstName} ${lastName}`.trim() || "");
  const [formBio, setFormBio] = useState(
    bio || "Full-stack developer passionate about building scalable apps and consistent daily habits.",
  );
  const [selectedInterests, setSelectedInterests] = useState<string[]>([
    "Productivity",
    "Software Engineering",
    "Deep Work",
    "Reading & Writing",
  ]);
  const [customInterestInput, setCustomInterestInput] = useState("");
  const [githubHandle, setGithubHandle] = useState("anubhavchoubey");
  const [twitterHandle, setTwitterHandle] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [personalSite, setPersonalSite] = useState("");

  const [streakReminders, setStreakReminders] = useState(true);
  const [socialAlerts, setSocialAlerts] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const toggleInterest = (tag: string) => {
    setSelectedInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleAddCustomInterest = (e: React.FormEvent) => {
    e.preventDefault();
    const tag = customInterestInput.trim();
    if (tag && !selectedInterests.includes(tag)) {
      setSelectedInterests((prev) => [...prev, tag]);
      setCustomInterestInput("");
    }
  };

  const handleRemoveInterest = (tag: string) => {
    setSelectedInterests((prev) => prev.filter((t) => t !== tag));
  };

  const handleSave = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Page Header */}
      <PageHeader
        title="You"
        actions={
          <Button
            size="sm"
            icon={savedSuccess ? <FaCheck className="text-ui-success" /> : undefined}
            onClick={handleSave}
          >
            {savedSuccess ? "Saved!" : "Save Changes"}
          </Button>
        }
      />

      {/* Profile & Bio Section */}
      <div className="p-5 rounded-2xl border border-ui-border bg-ui-surface-raised flex flex-col gap-4 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-ui-border pb-3">
          <FaUser className="text-ui-accent text-base" />
          <h2 className="text-base font-semibold text-ui-text-heading">
            Public Profile Details
          </h2>
        </div>

        {/* Pixel Avatar Customizer */}
        <AvatarProfilePicker
          currentAvatarUrl={avatarUrl}
          onAvatarChange={(dataUri) => setAvatarUrl(dataUri)}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-ui-text-heading">
              Display Name
            </label>
            <input
              type="text"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="e.g. Anubhav Choubey"
              className="px-3.5 py-2.5 text-sm rounded-xl border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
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
                value={username || "user"}
                disabled
                className="w-full pl-7 pr-3.5 py-2.5 text-sm rounded-xl border border-ui-border bg-ui-surface-inset text-ui-text-muted cursor-not-allowed select-none"
              />
            </div>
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
            placeholder="Tell the community about your core habits, interests, or what you are currently building..."
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors resize-none leading-relaxed"
          />
        </div>
      </div>

      {/* Interests & Focus Areas */}
      <div className="p-5 rounded-2xl border border-ui-border bg-ui-surface-raised flex flex-col gap-4 shadow-2xs">
        <div className="flex items-center justify-between border-b border-ui-border pb-3">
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

        <p className="text-sm text-ui-text-muted">
          Select tags that reflect your habits, learning paths, and topics you want to explore in the community.
        </p>

        {/* Selected / Preset Interest Chips */}
        <div className="flex flex-wrap gap-2 pt-1">
          {PRESET_INTERESTS.map((tag) => {
            const isSelected = selectedInterests.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleInterest(tag)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-all cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? "bg-ui-accent text-ui-accent-contrast border-ui-accent shadow-2xs font-semibold"
                    : "bg-ui-surface border-ui-border text-ui-text-muted hover:text-ui-text hover:border-ui-border-bold"
                }`}
              >
                {isSelected && <FaCheck size={9} />}
                <span>{tag}</span>
              </button>
            );
          })}

          {/* Any custom selected tags not in presets */}
          {selectedInterests
            .filter((tag) => !PRESET_INTERESTS.includes(tag))
            .map((tag) => (
              <span
                key={tag}
                className="px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-ui-accent text-ui-accent-contrast border border-ui-accent shadow-2xs flex items-center gap-1.5"
              >
                <span>{tag}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveInterest(tag)}
                  className="hover:opacity-75 cursor-pointer ml-0.5"
                >
                  <FaTimes size={10} />
                </button>
              </span>
            ))}
        </div>

        {/* Custom Interest Input */}
        <form onSubmit={handleAddCustomInterest} className="flex items-center gap-2 pt-2">
          <input
            type="text"
            placeholder="Add custom interest tag..."
            value={customInterestInput}
            onChange={(e) => setCustomInterestInput(e.target.value)}
            className="px-3.5 py-2.5 text-sm rounded-xl border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors flex-1"
          />
          <Button
            type="submit"
            variant="secondary"
            size="md"
            leftIcon={<FaPlus size={11} />}
            disabled={!customInterestInput.trim()}
          >
            Add
          </Button>
        </form>
      </div>

      {/* Social Links Section */}
      <div className="p-5 rounded-2xl border border-ui-border bg-ui-surface-raised flex flex-col gap-4 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-ui-border pb-3">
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
              className="px-3.5 py-2.5 text-sm rounded-xl border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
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
              className="px-3.5 py-2.5 text-sm rounded-xl border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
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
              className="px-3.5 py-2.5 text-sm rounded-xl border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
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
              className="px-3.5 py-2.5 text-sm rounded-xl border border-ui-border bg-ui-surface text-ui-text focus:outline-hidden focus:border-ui-accent transition-colors"
            />
          </div>
        </div>
      </div>

      {/* Appearance & Theming */}
      <div className="p-5 rounded-2xl border border-ui-border bg-ui-surface-raised flex flex-col gap-4 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-ui-border pb-3">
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

      {/* Notifications Preferences */}
      <div className="p-5 rounded-2xl border border-ui-border bg-ui-surface-raised flex flex-col gap-4 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-ui-border pb-3">
          <FaBell className="text-ui-accent text-base" />
          <h2 className="text-base font-semibold text-ui-text-heading">
            Notifications & Alerts
          </h2>
        </div>

        <div
          className="flex items-center justify-between cursor-pointer"
          onClick={() => setStreakReminders(!streakReminders)}
        >
          <div>
            <span className="text-sm font-semibold text-ui-text block">
              Streak Reminders
            </span>
            <span className="text-xs text-ui-text-muted">
              Receive reminder before habit streaks expire
            </span>
          </div>
          <button
            type="button"
            className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
              streakReminders ? "bg-ui-accent" : "bg-ui-surface border border-ui-border"
            }`}
          >
            <div
              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                streakReminders ? "translate-x-5" : "translate-x-0 bg-ui-text-muted"
              }`}
            />
          </button>
        </div>

        <div
          className="flex items-center justify-between pt-1 cursor-pointer"
          onClick={() => setSocialAlerts(!socialAlerts)}
        >
          <div>
            <span className="text-sm font-semibold text-ui-text block">
              Social Mentions & Reactions
            </span>
            <span className="text-xs text-ui-text-muted">
              Notifications when followers interact with your logs
            </span>
          </div>
          <button
            type="button"
            className={`w-11 h-6 flex items-center rounded-full p-1 transition-colors ${
              socialAlerts ? "bg-ui-accent" : "bg-ui-surface border border-ui-border"
            }`}
          >
            <div
              className={`bg-white w-4 h-4 rounded-full shadow-md transform transition-transform ${
                socialAlerts ? "translate-x-5" : "translate-x-0 bg-ui-text-muted"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Danger Zone: Delete Account */}
      <div className="p-5 rounded-2xl border border-ui-danger/30 bg-ui-danger/5 flex flex-col gap-4 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-ui-danger/20 pb-3">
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
            onClick={() => setShowDeleteModal(true)}
            className="shrink-0"
          >
            Delete Account
          </Button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <Modal
          onClose={() => setShowDeleteModal(false)}
          label="Delete Account Confirmation"
          className="max-w-md w-full text-left"
        >
          <div className="flex flex-col gap-4 text-left">
            <div className="flex items-center gap-3 text-ui-danger">
              <div className="p-3 rounded-full bg-ui-danger/10 border border-ui-danger/20 shrink-0">
                <FaExclamationTriangle size={22} />
              </div>
              <div>
                <h3 className="text-base font-bold text-ui-text-heading">
                  Delete UpFler Account?
                </h3>
                <p className="text-xs text-ui-text-muted">
                  This action is permanent and cannot be undone.
                </p>
              </div>
            </div>

            <p className="text-sm text-ui-text leading-relaxed">
              Are you sure you want to delete your account? All your habits, streaks, XP achievements, and posted logs will be permanently wiped.
            </p>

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
                onClick={() => {
                  setShowDeleteModal(false);
                }}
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
  const navigate = useNavigate();

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Current Plan & Membership */}
      <RightSideWrapper heading="Plan & Membership" maxHeight="none">
        <div className="flex flex-col gap-3 text-xs w-full">
          <div className="p-3.5 rounded-xl border border-ui-border bg-ui-surface-raised flex items-center justify-between">
            <div className="flex flex-col">
              <span className="text-[10px] text-ui-text-muted font-semibold uppercase tracking-wider">
                Current Plan
              </span>
              <span className="font-bold text-sm text-ui-text">Free Explorer</span>
            </div>
            <Badge variant="default" pill size="sm">
              Active
            </Badge>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-[11px] font-semibold">
              <span className="text-ui-text-muted">Habits Limit</span>
              <span className="text-ui-text">4 / 5 Habits</span>
            </div>
            <div className="w-full bg-ui-surface border border-ui-border rounded-full h-2 overflow-hidden">
              <div
                className="bg-ui-accent h-full rounded-full transition-all"
                style={{ width: "80%" }}
              />
            </div>
            <span className="text-[10px] text-ui-text-faded">
              Upgrade to unlock unlimited habits, streak shields & AI breakdown.
            </span>
          </div>
        </div>
      </RightSideWrapper>

      {/* Upgrade to Pro Showcase Card */}
      <div className="p-4 rounded-2xl border border-ui-accent/30 bg-linear-to-br from-ui-accent/10 via-ui-surface-raised to-ui-accent/5 flex flex-col gap-3.5 shadow-2xs">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-ui-accent/15 text-ui-accent">
              <FaCrown className="text-base" />
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-bold text-ui-text-heading">
                UpFler Pro
              </span>
              <span className="text-[10px] text-ui-text-muted font-medium">
                Unlock full potential
              </span>
            </div>
          </div>
          <Badge variant="warning" size="xs">
            POPULAR
          </Badge>
        </div>

        <ul className="flex flex-col gap-2 pt-1 text-xs text-ui-text">
          <li className="flex items-center gap-2">
            <FaCheck className="text-ui-accent text-[11px] shrink-0" />
            <span>Unlimited habits & task checklist</span>
          </li>
          <li className="flex items-center gap-2">
            <FaCheck className="text-ui-accent text-[11px] shrink-0" />
            <span>AI Habit breakdown & smart milestones</span>
          </li>
          <li className="flex items-center gap-2">
            <FaCheck className="text-ui-accent text-[11px] shrink-0" />
            <span>3 Monthly streak freeze shields</span>
          </li>
          <li className="flex items-center gap-2">
            <FaCheck className="text-ui-accent text-[11px] shrink-0" />
            <span>Exclusive pixel avatar skins & auras</span>
          </li>
        </ul>

        <div className="pt-2 border-t border-ui-border/70 flex flex-col gap-2.5">
          <div className="flex items-baseline justify-between">
            <span className="text-xs text-ui-text-muted">Starting at</span>
            <span className="text-sm font-bold text-ui-text">
              $6<span className="text-[10px] font-normal text-ui-text-muted">/month</span>
            </span>
          </div>

          <Button
            size="sm"
            fullWidth
            leftIcon={<FaBolt />}
            onClick={() => navigate("/upgrade")}
          >
            Upgrade to Pro
          </Button>
        </div>
      </div>

      {/* Account & Security Card */}
      <RightSideWrapper heading="Account & Security" maxHeight="none">
        <div className="flex flex-col gap-3 text-xs w-full">
          <div className="p-3 rounded-xl border border-ui-border bg-ui-surface-raised flex items-center gap-2.5">
            <FaShieldAlt className="text-ui-success shrink-0 text-base" />
            <div className="flex flex-col">
              <span className="font-semibold text-xs text-ui-text">Data Encryption</span>
              <span className="text-[11px] text-ui-text-muted">
                End-to-end encrypted session & credentials.
              </span>
            </div>
          </div>

          <div className="p-3 rounded-xl border border-ui-border bg-ui-surface-raised flex flex-col gap-1">
            <span className="font-semibold text-xs text-ui-text">UpFler Cloud Sync</span>
            <span className="text-[11px] text-ui-text-muted">
              All daily progress, streaks, and preferences are automatically synced.
            </span>
          </div>
        </div>
      </RightSideWrapper>
    </div>
  );
}

const YouPage: React.FC = () => {
  return (
    <>
      <title>You &middot; UpFler</title>
      <DashboardBase
        main={<YouMainSection />}
        right={<YouRightSection />}
      />
    </>
  );
};

export default YouPage;
