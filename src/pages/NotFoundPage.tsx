import { Link } from "react-router-dom";

function NotFoundPage() {
  return (
    <div className="flex h-screen w-screen bg-ui-surface transition-colors duration-200">
      <div className="w-[75%] h-full flex items-center justify-center overflow-y-auto">
        <div className="flex flex-col gap-2 items-center justify-center h-full">
          <h1 className="text-6xl font-bold text-ui-text">404</h1>
          <p className="text-xl text-ui-text-secondary mb-6">Page Not Found</p>
          <Link
            to="/"
            className="px-6 py-3 rounded-lg bg-ui-hover text-ui-text font-medium hover:bg-ui-active transition-colors duration-200"
          >
            Go Home
          </Link>
          <Link
            to="/dashboard"
            className="px-6 py-3 rounded-lg bg-ui-hover text-ui-text font-medium hover:bg-ui-active transition-colors duration-200"
          >
            Go To Dashboard
          </Link>
        </div>
      </div>
      <div className="w-[25%] h-full">
        <div className="h-full p-4 flex flex-col border border-ui-border-subtle bg-ui-surface transition-colors duration-200">
          {/* Optionally add illustration or info here */}
        </div>
      </div>
    </div>
  );
}

export default NotFoundPage;
