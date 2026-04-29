import { Outlet } from "react-router-dom";

function OtherPageLayout() {
  return (
    <main className="bg-ui-base text-ui-text flex min-h-dvh">
      <aside className="w-[20%]" aria-hidden="true" />
      <section
        className="flex w-full bg-ui-surface transition-colors duration-200 border border-ui-border-subtle min-h-dvh p-6"
        aria-label="Main Content"
      >
        <Outlet />
      </section>
      <aside className="w-[20%]" aria-hidden="true" />
    </main>
  );
}

export default OtherPageLayout;
