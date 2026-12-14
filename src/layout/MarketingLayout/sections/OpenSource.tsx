import { FaGithub } from "react-icons/fa";
import { FiArrowUpRight, FiHeart } from "react-icons/fi";
import { SOURCE_REPOS, SOURCE_URL, SPONSOR_URL } from "@/shared/seo/openSource";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";

export default function OpenSource() {
  return (
    <section
      id="open-source"
      className="relative w-full scroll-mt-8 border-t border-ui-border-subtle py-20 sm:py-32"
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-6">
        <SectionHeading
          eyebrow="Open source"
          title="Built in the open."
          description="Every line of UpFler is public under AGPL-3.0. Read the code, report a bug or send a pull request."
        />
        <div className="mt-14 sm:mt-16 grid gap-4 sm:gap-5 sm:grid-cols-3">
          {SOURCE_REPOS.map((repo, i) => (
            <Reveal key={repo.url} delay={i * 0.06}>
              <a
                href={repo.url}
                target="_blank"
                rel="noopener noreferrer"
                className="lp-card group h-full flex items-center gap-4 rounded-3xl border border-ui-border bg-ui-surface p-5 sm:p-6"
              >
                <FaGithub
                  className="w-6 h-6 shrink-0 text-ui-text"
                  aria-hidden="true"
                />
                <span className="flex-1 min-w-0">
                  <span className="block font-semibold text-ui-text">
                    {repo.name}
                  </span>
                  <span className="block text-sm text-ui-text-muted truncate">
                    {repo.stack}
                  </span>
                </span>
                <FiArrowUpRight
                  className="lp-arrow w-4 h-4 shrink-0 text-ui-text-muted group-hover:text-ui-text"
                  aria-hidden="true"
                />
              </a>
            </Reveal>
          ))}
        </div>
        <Reveal className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <a
            href={SOURCE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="lp-btn inline-flex items-center justify-center gap-2 min-h-12 w-full sm:w-auto rounded-2xl bg-ui-accent px-6 py-3 text-[15px] font-semibold text-ui-accent-contrast"
          >
            <FaGithub className="w-4 h-4" aria-hidden="true" />
            <span>Contribute on GitHub</span>
          </a>
          <a
            href={SPONSOR_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="lp-btn inline-flex items-center justify-center gap-2 min-h-12 w-full sm:w-auto rounded-2xl border border-ui-border bg-ui-surface px-6 py-3 text-[15px] font-semibold text-ui-text"
          >
            <FiHeart className="w-4 h-4" aria-hidden="true" />
            <span>Sponsor</span>
          </a>
        </Reveal>
      </div>
    </section>
  );
}
