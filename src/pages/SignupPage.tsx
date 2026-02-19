import InputComponents from "../components/InputComponents";
import AuthPageGen from "../components/AuthSection";
import { useAuthStore } from "../store/authStore";
import { useState, useEffect } from "react";

function SignupInputFields() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  const register = useAuthStore((state) => state.register);
  const loading = useAuthStore((state) => state.loading);
  const error = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  useEffect(() => {
    clearError();
  }, [clearError]);

  function performRegister() {
    if (password !== confirmPassword) {
      setLocalError("Passwords do not match");
      return;
    }
    setLocalError(null);
    register({
      first_name: firstName,
      last_name: lastName,
      username,
      email,
      password,
    });
  }

  const displayError = localError || error;

  return (
    <div className="flex flex-col gap-5">
      {displayError && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg text-base">
          {displayError}
        </div>
      )}
      <div className="flex flex-row gap-5 min-w-full">
        <InputComponents
          label="First Name"
          input_id="first_name"
          value={firstName}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setFirstName(e.target.value)
          }
        />
        <InputComponents
          label="Last Name"
          input_id="last_name"
          value={lastName}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setLastName(e.target.value)
          }
        />
      </div>
      <InputComponents
        label="Username"
        input_id="username"
        value={username}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setUsername(e.target.value)
        }
        custom_placeholder="Choose a cool username"
      />
      <InputComponents
        label="Email ID"
        input_id="email"
        value={email}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setEmail(e.target.value)
        }
      />
      <InputComponents
        label="Password"
        input_id="password"
        is_password
        custom_placeholder="Create a Password"
        value={password}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setPassword(e.target.value)
        }
      />
      <InputComponents
        label="Confirm Password"
        input_id="confirm_password"
        is_password
        custom_placeholder="Confirm Created Password"
        value={confirmPassword}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setConfirmPassword(e.target.value)
        }
      />
      <button
        className="bg-zinc-800 text-white py-3 rounded-lg hover:cursor-pointer disabled:opacity-50 hover:bg-zinc-700 transition"
        onClick={performRegister}
        disabled={loading}
      >
        {loading ? "Creating Account..." : "Sign Up"}
      </button>
    </div>
  );
}

function SignupPage() {
  return <AuthPageGen Inputs={<SignupInputFields />} />;
}

export default SignupPage;
