import InputComponents from "../components/InputComponents";
import AuthPageGen from "../components/AuthSection";

import { useState } from "react";
import { useAuthStore } from "../store/authStore";

function LoginInputFields() {
  const [userId, setUserId] = useState("");
  const [password, setPassword] = useState("");
  const login = useAuthStore((state) => state.login);

  function performLogin() {
    login(userId, password);
  }

  return (
    <div className="flex flex-col gap-5">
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
        className="bg-zinc-800 text-white py-3 rounded-lg"
        onClick={performLogin}
      >
        Log In
      </button>
    </div>
  );
}

function LoginPage() {
  return <AuthPageGen isLogin Inputs={<LoginInputFields />} />;
}

export default LoginPage;
