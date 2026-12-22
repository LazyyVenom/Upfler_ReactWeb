import React, { useState } from "react";
import { FaXTwitter, FaLinkedinIn, FaRedditAlien, FaWhatsapp } from "react-icons/fa6";
import { FiLink, FiCheck } from "react-icons/fi";

interface BlogShareBarProps {
  title: string;
  url?: string;
}

export const BlogShareBar: React.FC<BlogShareBarProps> = ({ title, url }) => {
  const [copied, setCopied] = useState(false);

  const shareUrl = url || (typeof window !== "undefined" ? window.location.href : "");
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const shareLinks = [
    {
      name: "X (Twitter)",
      icon: <FaXTwitter size={14} />,
      url: `https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`,
    },
    {
      name: "LinkedIn",
      icon: <FaLinkedinIn size={14} />,
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    },
    {
      name: "Reddit",
      icon: <FaRedditAlien size={14} />,
      url: `https://reddit.com/submit?url=${encodedUrl}&title=${encodedTitle}`,
    },
    {
      name: "WhatsApp",
      icon: <FaWhatsapp size={14} />,
      url: `https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`,
    },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2.5 py-4 border-y border-ui-border-subtle my-8">
      <span className="text-xs font-bold text-ui-text-muted uppercase tracking-wider mr-1">
        Share Article:
      </span>

      <div className="flex items-center gap-2">
        {shareLinks.map((item) => (
          <a
            key={item.name}
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            title={`Share on ${item.name}`}
            aria-label={`Share on ${item.name}`}
            className="w-11 h-11 rounded-xl border border-ui-border bg-ui-surface flex items-center justify-center text-ui-text-secondary hover:text-ui-text hover:bg-ui-hover hover:border-ui-border-bold transition-all active:scale-95"
          >
            {item.icon}
          </a>
        ))}

        <button
          type="button"
          onClick={handleCopy}
          title="Copy Article Link"
          className="h-11 px-3.5 rounded-xl border border-ui-border bg-ui-surface flex items-center gap-1.5 text-xs font-medium text-ui-text-secondary hover:text-ui-text hover:bg-ui-hover hover:border-ui-border-bold transition-all active:scale-95 cursor-pointer"
        >
          {copied ? (
            <>
              <FiCheck className="text-ui-text" size={13} />
              <span className="text-ui-text font-semibold">Copied!</span>
            </>
          ) : (
            <>
              <FiLink size={13} />
              <span>Copy Link</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
