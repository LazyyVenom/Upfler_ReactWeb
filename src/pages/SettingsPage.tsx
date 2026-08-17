import React, { useState } from "react";
import DashboardBase from "@/layout/DashboardLayout/DashboardBase";
import AccentPicker from "@/shared/components/AccentPicker/AccentPicker";
import ThemeToggle from "@/shared/components/ThemeToggle/ThemeToggle";
import RightSideWrapper from "@/shared/components/Wrapper/RightSideWrapper";
import Modal from "@/shared/components/Modal/Modal";
import { useUserDataStore } from "@/features/profile/store/userDataStore";
import AvatarProfilePicker from "@/features/avatar/components/AvatarProfilePicker";
import { DarkButton, OutlineButton } from "@/shared/components/Button/Buttons";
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

function SettingsMainSection() {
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
      {/* Top Title & Save Button */}
      <div className="flex items-center justify-between gap-4 pb-1 border-b border-ui-border">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-ui-text-heading">Settings</h1>
          <p className="text-sm text-ui-text-muted mt-0.5">
            Manage your profile details, focus interests, appearance, and account configurations.
          </p>
        </div>
        <DarkButton onClick={handleSave} className="flex items-center gap-1.5 shrink-0 cursor-pointer text-sm font-semibold">
          {savedSuccess ? (
            <>
              <FaCheck className="text-emerald-400" />
              <span>Saved!</span>
            </>
          ) : (
            "Save Changes"
          )}
        </DarkButton>
      </div>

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
          <button
            type="submit"
            disabled={!customInterestInput.trim()}
            className="px-3.5 py-2.5 text-sm rounded-xl bg-ui-surface-raised border border-ui-border hover:border-ui-border-bold text-ui-text font-semibold disabled:opacity-50 transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <FaPlus size={11} />
            <span>Add</span>
          </button>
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

          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-ui-danger/10 text-ui-danger border border-ui-danger/30 hover:bg-ui-danger hover:text-white transition-all cursor-pointer shrink-0"
          >
            Delete Account
          </button>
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
              <OutlineButton
                type="button"
                onClick={() => setShowDeleteModal(false)}
              >
                Cancel
              </OutlineButton>
              <button
                type="button"
                onClick={() => {
                  setShowDeleteModal(false);
                }}
                className="px-4 py-2 text-sm font-semibold rounded-xl bg-ui-danger text-white hover:bg-ui-danger/90 transition-colors cursor-pointer"
              >
                Permanently Delete
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

function SettingsRightSection() {
  return (
    <RightSideWrapper heading="Account & Security" maxHeight="none">
      <div className="flex flex-col gap-3 text-xs w-full">
        <div className="p-3.5 rounded-xl border border-ui-border bg-ui-surface-raised flex items-center gap-2.5">
          <FaShieldAlt className="text-emerald-500 shrink-0 text-base" />
          <div className="flex flex-col">
            <span className="font-semibold text-sm text-ui-text">Data Encryption</span>
            <span className="text-xs text-ui-text-muted">
              End-to-end encrypted session & credentials.
            </span>
          </div>
        </div>

        <div className="p-3.5 rounded-xl border border-ui-border bg-ui-surface-raised flex flex-col gap-1.5">
          <span className="font-semibold text-sm text-ui-text">UpFler Cloud Sync</span>
          <span className="text-xs text-ui-text-muted">
            All your daily progress, streaks, and settings are automatically synced.
          </span>
        </div>
      </div>
    </RightSideWrapper>
  );
}

const SettingsPage: React.FC = () => {
  return (
    <DashboardBase
      main={<SettingsMainSection />}
      right={<SettingsRightSection />}
    />
  );
};

export default SettingsPage;
