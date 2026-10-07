import { Link } from "react-router-dom";
import { useAuthStore } from "@/features/auth/store/authStore";

function NotFoundPage() {
  const isLoggedIn = useAuthStore((s) => Boolean(s.accessToken));
  return (
    <div className="min-h-screen w-full flex flex-col items-center justify-center p-6 bg-ui-base text-ui-text text-center">
      <title>404 - Page Not Found · UpFler</title>
      <div className="flex flex-col items-center justify-center gap-3 max-w-sm w-full">
        <h1 className="text-7xl sm:text-8xl font-black tracking-tight text-ui-text">
          404
        </h1>
        <h2 className="text-lg sm:text-xl font-bold text-ui-text">
          Page Not Found
        </h2>
        <p className="text-sm text-ui-text-muted leading-relaxed mb-2">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link
          to={isLoggedIn ? "/home" : "/"}
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-ui-bold text-ui-text-inverse text-sm font-semibold hover:opacity-90 transition-all cursor-pointer"
        >
          Return to Home
        </Link>
      </div>
    </div>
  );
}

export default NotFoundPage;
