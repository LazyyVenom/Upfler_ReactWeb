import { NavBrand } from "./components/NavBrand";
import { NavActions } from "./components/NavActions";

export default function LandingNavBar() {
  return (
    <header className="w-full fixed top-0 left-0 right-0 z-50 px-3 sm:px-6 pt-3 sm:pt-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between pl-3 pr-1.5 sm:px-4 py-1 sm:py-1.5 rounded-2xl bg-ui-surface border border-ui-border transition-colors duration-200">
          <NavBrand />
          <NavActions />
        </div>
      </div>
    </header>
  );
}
