import InputComponents from "../components/InputComponents";
import AuthPageGen from "../components/AuthSection";

import { useState, useEffect } from "react";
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
    <div className="flex flex-col gap-5">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg text-base">
          {error}
        </div>
      )}
      <InputComponents
        label="Username or Email"
        input_id="user_id"
        value={userId}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setUserId(e.target.value)
        }
      />
      <InputComponents
        label="Password"
        input_id="password"
        is_password
        value={password}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setPassword(e.target.value)
        }
      />
      <button
        className="bg-ui-bold text-ui-text-inverse py-3 rounded-lg disabled:opacity-50 hover:bg-ui-accent-bold transition"
        onClick={performLogin}
        disabled={loading}
      >
        {loading ? "Logging in..." : "Log In"}
      </button>
    </div>
  );
}

function LoginPage() {
  return <AuthPageGen isLogin Inputs={<LoginInputFields />} />;
}

export default LoginPage;
