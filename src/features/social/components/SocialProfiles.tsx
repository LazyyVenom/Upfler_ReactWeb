import type { IconType } from "react-icons";
import { FaGithub, FaLinkedinIn, FaStar, FaGlobe } from "react-icons/fa";
import { FaXTwitter } from "react-icons/fa6";
import type { SocialProfile } from "@/features/social/types/socialProfile";

const PLATFORM_MAP: Record<string, { icon: IconType; label: string }> = {
  github: { icon: FaGithub, label: "GitHub" },
  twitter: { icon: FaXTwitter, label: "Twitter / X" },
  linkedin: { icon: FaLinkedinIn, label: "LinkedIn" },
  website: { icon: FaGlobe, label: "Website" },
};

function SocialProfiles({ profiles }: { profiles: SocialProfile[] }) {
  if (profiles.length === 0)
    return (
      <p className="text-sm text-ui-text-muted italic">
        No social profiles linked.
      </p>
    );

  return (
    <div className="flex flex-wrap gap-2.5">
      {profiles.map((profile: SocialProfile) => {
        const key = profile.platform.toLowerCase();
        const entry = PLATFORM_MAP[key];
        const Icon = entry?.icon ?? FaStar;
        const label = entry?.label ?? profile.platform;

        return (
          <a
            key={profile.id}
            href={profile.url}
            target="_blank"
            rel="noopener noreferrer"
            title={label}
            aria-label={label}
            className="h-9 w-9 flex items-center justify-center rounded-full
              border border-ui-border
              text-ui-text-secondary
              hover:bg-ui-hover
              hover:text-ui-text
              transition text-base"
          >
            <Icon />
          </a>
        );
      })}
    </div>
  );
}

export default SocialProfiles;
