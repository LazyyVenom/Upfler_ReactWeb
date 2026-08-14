import { Outlet } from "react-router-dom";

function OtherPageLayout() {
  return (
    <main className="bg-ui-base text-ui-text min-h-dvh flex justify-center">
      <section
        className="w-full max-w-5xl flex bg-ui-surface transition-colors duration-200 border border-ui-border-subtle min-h-dvh p-6"
        aria-label="Main Content"
      >
        <Outlet />
      </section>
    </main>
  );
}

export default OtherPageLayout;
