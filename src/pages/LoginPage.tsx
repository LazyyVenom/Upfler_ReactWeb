import InputComponents from "@/features/auth/components/InputComponents";
import AuthPageGen from "@/features/auth/components/AuthSection";
import { useState, useEffect } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useAuthStore } from "@/features/auth/store/authStore";
import { validateLoginField } from "@/features/auth/validation/authSchemas";
import { Button } from "@/shared/components/Button";

function LoginInputFields() {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const login = useAuthStore((state) => state.login);
  const loading = useAuthStore((state) => state.loading);
  const error = useAuthStore((state) => state.error);
  const notice = useAuthStore((state) => state.notice);
  const clearError = useAuthStore((state) => state.clearError);

  useEffect(() => {
    clearError();
  }, [clearError]);

  function performLogin(e: FormEvent) {
    e.preventDefault();
    const invalid =
      validateLoginField("identifier", userId) ??
      validateLoginField("password", password);
    setFieldError(invalid);
    if (invalid) return;
    login(userId, password);
  }

  return (
    <form onSubmit={performLogin} className="flex flex-col gap-4">
      {(fieldError || error) && (
        <div className="bg-ui-danger/10 border border-ui-danger/30 text-ui-danger px-3.5 py-2.5 rounded-xl text-xs sm:text-sm">
          {fieldError ?? error}
        </div>
      )}
      {!fieldError && !error && notice && (
        <div className="bg-ui-surface-inset border border-ui-border text-ui-text-secondary px-3.5 py-2.5 rounded-xl text-xs sm:text-sm">
          {notice}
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
      <Button
        fullWidth
        size="md"
        className="mt-1"
        type="submit"
        isLoading={loading}
      >
        Log In
      </Button>
    </form>
  );
}

export function LoginPage() {
  return <AuthPageGen isLogin Inputs={<LoginInputFields />} />;
}

export default LoginPage;
