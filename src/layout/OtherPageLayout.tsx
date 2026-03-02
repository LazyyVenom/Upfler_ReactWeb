import { Outlet } from "react-router-dom";

function OtherPageLayout() {
  return (
    <main className="bg-zinc-100 dark:bg-zinc-950 text-zinc-800 dark:text-zinc-100 flex min-h-dvh">
      <aside className="w-[20%]" aria-hidden="true" />
      <section
        className="flex w-full bg-white dark:bg-zinc-900 transition-colors duration-200 border border-zinc-200 dark:border-zinc-800 min-h-dvh p-6"
        aria-label="Main Content"
      >
        <Outlet />
      </section>
      <aside className="w-[20%]" aria-hidden="true" />
    </main>
  );
}

export default OtherPageLayout;
