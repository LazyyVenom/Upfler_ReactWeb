function HabitTemplatePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-start bg-zinc-50 dark:bg-zinc-900 py-8 px-4">
      <div className="w-full max-w-2xl bg-white dark:bg-zinc-800 rounded-xl shadow p-6">
        <h1 className="text-2xl font-bold mb-4 text-zinc-800 dark:text-zinc-100">
          Habit Template
        </h1>
        <p className="text-zinc-600 dark:text-zinc-300 mb-2">
          Here you can view and use habit templates to kickstart your routine.
        </p>
        {/* Add template list or actions here */}
      </div>
    </div>
  );
}

export default HabitTemplatePage;
