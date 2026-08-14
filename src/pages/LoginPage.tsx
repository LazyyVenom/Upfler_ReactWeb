import InputComponents from "../components/InputComponents";
import AuthPageGen from "../components/AuthSection";
import { useState, useEffect } from "react";
import type { ChangeEvent } from "react";
import { useAuthStore } from "../store/authStore";

function LoginInputFields() {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const login = useAuthStore((state) => state.login);
  const loading = useAuthStore((state) => state.loading);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  useEffect(() => {
    clearError();
  }, [clearError]);

  function performLogin() {
    login(userId, password);
  }

  return (
    <div className="flex flex-col gap-4">
      {error && (
        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm">
          {error}
        </div>
      )}
      <InputComponents
        label="Username or Email"
        input_id="user_id"
        value={userId}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setUserId(e.target.value)}
      />
      <InputComponents
        label="Password"
        input_id="password"
        is_password
        value={password}
        onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
      />
      <button
        className="w-full bg-zinc-950 dark:bg-zinc-50 text-zinc-50 dark:text-zinc-950 font-semibold py-2.5 rounded-xl text-sm hover:bg-zinc-800 dark:hover:bg-zinc-200 transition active:scale-[0.99] disabled:opacity-50 cursor-pointer mt-1"
        onClick={performLogin}
        disabled={loading}
      >
        {loading ? "Logging in..." : "Log In"}
      </button>
    </div>
  );
}

export function LoginPage() {
  return <AuthPageGen isLogin Inputs={<LoginInputFields />} />;
}

export default LoginPage;
