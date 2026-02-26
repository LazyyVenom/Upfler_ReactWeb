function NotFoundPage() {
  return (
    <div className="flex h-screen w-screen bg-white dark:bg-zinc-900 transition-colors duration-200">
      <div className="w-[75%] h-full flex items-center justify-center overflow-y-auto">
        <div className="flex flex-col gap-2 items-center justify-center h-full">
          <h1 className="text-6xl font-bold text-zinc-900 dark:text-white">
            404
          </h1>
          <p className="text-xl text-zinc-700 dark:text-zinc-300 mb-6">
            Page Not Found
          </p>
          <a
            href="/"
            className="px-6 py-3 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white font-medium shadow hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors duration-200"
          >
            Go Home
          </a>
          <a
            href="/dashboard"
            className="px-6 py-3 rounded-lg bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white font-medium shadow hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors duration-200"
          >
            Go To Dashboard
          </a>
        </div>
      </div>
      <div className="w-[25%] h-full">
        <div className="h-full p-4 flex flex-col border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 transition-colors duration-200">
          {/* Optionally add illustration or info here */}
        </div>
      </div>
    </div>
  );
}

export default NotFoundPage;
