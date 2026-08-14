import InputComponents from "@/features/auth/components/InputComponents";
import AuthPageGen from "@/features/auth/components/AuthSection";
import { useState, useEffect } from "react";
import type { ChangeEvent } from "react";
import { useAuthStore } from "@/features/auth/store/authStore";
import { validateLoginField } from "@/features/auth/validation/authSchemas";

function LoginInputFields() {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const login = useAuthStore((state) => state.login);
  const loading = useAuthStore((state) => state.loading);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  useEffect(() => {
    clearError();
  }, [clearError]);

  function performLogin() {
    const invalid =
      validateLoginField("identifier", userId) ??
      validateLoginField("password", password);
    setFieldError(invalid);
    if (invalid) return;
    login(userId, password);
  }

  return (
    <div className="flex flex-col gap-4">
      {(fieldError || error) && (
        <div className="bg-ui-danger/10 border border-ui-danger/30 text-ui-danger px-3.5 py-2.5 rounded-xl text-xs sm:text-sm">
          {fieldError ?? error}
        </div>
      )}
      <InputComponents
        label="Username or Email"
        input_id="user_id"
        value={userId}
        onChange={(e: ChangeEvent<HTMLInputElement>) =>
          setUserId(e.target.value)
        }
      />
      <InputComponents
        label="Password"
        input_id="password"
        is_password
        value={password}
        onChange={(e: ChangeEvent<HTMLInputElement>) =>
          setPassword(e.target.value)
        }
      />
      <button
        className="w-full bg-ui-bold text-ui-text-inverse font-semibold py-2.5 rounded-xl text-sm hover:opacity-90 transition active:scale-[0.99] disabled:opacity-50 cursor-pointer mt-1"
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
