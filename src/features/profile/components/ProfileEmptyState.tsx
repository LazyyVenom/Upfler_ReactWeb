import { FaSeedling } from "react-icons/fa";

export function ProfileEmptyState() {
  return (
    <section className="flex flex-col items-center text-center gap-3 py-12 px-6 border-t border-ui-border lg:border lg:rounded-2xl lg:bg-ui-surface-raised lg:shadow-2xs">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ui-accent-muted text-ui-accent">
        <FaSeedling size={22} />
      </span>
      <h2 className="text-base font-bold text-ui-text-heading">Nothing shared yet</h2>
    </section>
  );
}

export default ProfileEmptyState;
