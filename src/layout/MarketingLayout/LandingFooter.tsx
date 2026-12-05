import { Link } from "react-router-dom";

const FOOTER_LINKS = [
  { to: "/habits", label: "Habits" },
  { to: "/blogs", label: "Blogs" },
  { to: "/support", label: "Support" },
  { to: "/privacy", label: "Privacy" },
  { to: "/terms", label: "Terms" },
  { to: "/login", label: "Log In" },
  { to: "/signup", label: "Get Started" },
];

export default function LandingFooter() {
  return (
    <footer className="w-full py-8 text-sm text-ui-text-muted border-t border-ui-border-subtle relative z-10">
      <div className="max-w-6xl mx-auto px-5 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span>© {new Date().getFullYear()} UpFler.</span>
        <nav className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
          {FOOTER_LINKS.map((link) => (
            <Link key={link.to} to={link.to} className="lp-link inline-flex items-center h-11 px-2">
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
