import InputComponents from "../components/InputComponents";
import AuthPageGen from "../components/AuthSection";
import { useAuthStore } from "../store/authStore";
import { useState, useEffect } from "react";
import { FiArrowRight, FiArrowLeft } from "react-icons/fi";

type Fields =
  | "firstName"
  | "lastName"
  | "username"
  | "email"
  | "password"
  | "confirmPassword";

function validate(
  field: Fields,
  value: string,
  extra?: { password?: string },
): string | null {
  switch (field) {
    case "firstName":
    case "lastName": {
      const label = field === "firstName" ? "First name" : "Last name";
      if (!value.trim()) return `${label} is required`;
      if (!/^[A-Za-z]+$/.test(value.trim()))
        return `${label} can only contain letters`;
      if (value.trim().length < 2)
        return `${label} must be at least 2 characters`;
      return null;
    }
    case "username":
      if (!value.trim()) return "Username is required";
      if (value.trim().length < 3)
        return "Username must be at least 3 characters";
      if (value.trim().length > 20)
        return "Username must be 20 characters or fewer";
      if (!/^[A-Za-z0-9_]+$/.test(value.trim()))
        return "Username can only contain letters, numbers, and underscores";
      return null;
    case "email":
      if (!value.trim()) return "Email is required";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))
        return "Enter a valid email address";
      return null;
    case "password":
      if (!value) return "Password is required";
      if (value.length < 8) return "Password must be at least 8 characters";
      if (!/[A-Z]/.test(value))
        return "Password must contain at least one uppercase letter";
      if (!/[a-z]/.test(value))
        return "Password must contain at least one lowercase letter";
      if (!/[0-9]/.test(value))
        return "Password must contain at least one number";
      return null;
    case "confirmPassword":
      if (!value) return "Please confirm your password";
      if (value !== extra?.password) return "Passwords do not match";
      return null;
  }
}

function SignupInputFields() {
  const [step, setStep] = useState<1 | 2>(1);
  const [fields, setFields] = useState({
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [touched, setTouched] = useState<Partial<Record<Fields, boolean>>>({});
  const [step1Attempted, setStep1Attempted] = useState(false);
  const [step2Attempted, setStep2Attempted] = useState(false);

  const register = useAuthStore((state) => state.register);
  const loading = useAuthStore((state) => state.loading);
  const apiError = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  useEffect(() => {
    clearError();
  }, [clearError]);

  function getError(field: Fields): string | null {
    const isAttempted = step === 1 ? step1Attempted : step2Attempted;
    if (!touched[field] && !isAttempted) return null;
    return validate(field, fields[field], { password: fields.password });
  }

  function handleChange(field: Fields, value: string) {
    setFields((prev) => ({ ...prev, [field]: value }));
  }

  function handleBlur(field: Fields) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  function handleNextStep() {
    setStep1Attempted(true);
    const step1Fields: Fields[] = ["email", "password", "confirmPassword"];
    const hasError = step1Fields.some(
      (f) => validate(f, fields[f], { password: fields.password }) !== null,
    );
    if (hasError) return;
    setStep(2);
  }

  function performRegister() {
    setStep2Attempted(true);
    const step2Fields: Fields[] = ["username", "firstName", "lastName"];
    const hasError = step2Fields.some(
      (f) => validate(f, fields[f], { password: fields.password }) !== null,
    );
    if (hasError) return;

    register({
      first_name: fields.firstName.trim(),
      last_name: fields.lastName.trim(),
      username: fields.username.trim(),
      email: fields.email.trim(),
      password: fields.password,
    });
  }

  return (
    <div className="flex flex-col gap-3.5">
      {/* 2-Step Progress Indicator */}
      <div className="flex flex-col gap-1.5 pb-1">
        <div className="flex items-center justify-between text-xs font-mono text-zinc-500 dark:text-zinc-400">
          <span>{step === 1 ? "Step 1: Account Credentials" : "Step 2: Profile & Identity"}</span>
          <span>{step}/2</span>
        </div>
        <div className="grid grid-cols-2 gap-2 w-full">
          <div
            className={`h-1.5 rounded-full transition-all ${
              step >= 1 ? "bg-zinc-950 dark:bg-zinc-50" : "bg-zinc-200 dark:bg-zinc-800"
            }`}
          />
          <div
            className={`h-1.5 rounded-full transition-all ${
              step === 2 ? "bg-zinc-950 dark:bg-zinc-50" : "bg-zinc-200 dark:bg-zinc-800"
            }`}
          />
        </div>
      </div>

      {apiError && (
        <div className="bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm">
          {apiError}
        </div>
      )}

      {/* Step 1: Email, Password, Confirm Password */}
      {step === 1 && (
        <div className="flex flex-col gap-3">
          <InputComponents
            label="Email Address"
            input_id="email"
            value={fields.email}
            onChange={(e) => handleChange("email", e.target.value)}
            onBlur={() => handleBlur("email")}
            custom_placeholder="you@example.com"
            error={getError("email")}
          />
          <InputComponents
            label="Password"
            input_id="password"
            is_password
            custom_placeholder="At least 8 characters"
            value={fields.password}
            onChange={(e) => handleChange("password", e.target.value)}
            onBlur={() => handleBlur("password")}
            error={getError("password")}
          />
          <InputComponents
            label="Confirm Password"
            input_id="confirm_password"
            is_password
            custom_placeholder="Confirm your password"
            value={fields.confirmPassword}
            onChange={(e) => handleChange("confirmPassword", e.target.value)}
            onBlur={() => handleBlur("confirmPassword")}
            error={getError("confirmPassword")}
          />
          <button
            type="button"
            className="w-full inline-flex items-center justify-center gap-2 bg-zinc-950 dark:bg-zinc-50 text-zinc-50 dark:text-zinc-950 font-semibold py-2.5 rounded-xl text-sm hover:bg-zinc-800 dark:hover:bg-zinc-200 transition active:scale-[0.99] cursor-pointer mt-2"
            onClick={handleNextStep}
          >
            <span>Continue</span>
            <FiArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Step 2: Username, First Name, Last Name */}
      {step === 2 && (
        <div className="flex flex-col gap-3">
          <InputComponents
            label="Username"
            input_id="username"
            value={fields.username}
            onChange={(e) => handleChange("username", e.target.value)}
            onBlur={() => handleBlur("username")}
            custom_placeholder="Choose your handle"
            error={getError("username")}
          />
          <div className="flex flex-col sm:flex-row gap-3 min-w-full">
            <InputComponents
              label="First Name"
              input_id="first_name"
              value={fields.firstName}
              onChange={(e) => handleChange("firstName", e.target.value)}
              onBlur={() => handleBlur("firstName")}
              custom_placeholder="John"
              error={getError("firstName")}
            />
            <InputComponents
              label="Last Name"
              input_id="last_name"
              value={fields.lastName}
              onChange={(e) => handleChange("lastName", e.target.value)}
              onBlur={() => handleBlur("lastName")}
              custom_placeholder="Doe"
              error={getError("lastName")}
            />
          </div>

          <div className="flex items-center gap-3 mt-3">
            <button
              type="button"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 font-semibold text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800 transition active:scale-[0.99] cursor-pointer"
              onClick={() => setStep(1)}
            >
              <FiArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              type="button"
              className="flex-1 inline-flex items-center justify-center gap-2 bg-zinc-950 dark:bg-zinc-50 text-zinc-50 dark:text-zinc-950 font-semibold py-2.5 rounded-xl text-sm hover:bg-zinc-800 dark:hover:bg-zinc-200 transition active:scale-[0.99] disabled:opacity-50 cursor-pointer"
              onClick={performRegister}
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Complete Registration"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function SignupPage() {
  return <AuthPageGen Inputs={<SignupInputFields />} />;
}

export default SignupPage;
