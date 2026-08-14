import InputComponents from "@/features/auth/components/InputComponents";
import AuthPageGen from "@/features/auth/components/AuthSection";
import { useAuthStore } from "@/features/auth/store/authStore";
import { useState, useEffect } from "react";
import { FiArrowRight, FiArrowLeft } from "react-icons/fi";
import {
  validateSignupField as validate,
  type SignupField as Fields,
} from "@/features/auth/validation/authSchemas";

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
        <div className="flex items-center justify-between text-xs font-mono text-ui-text-muted">
          <span>
            {step === 1
              ? "Step 1: Account Credentials"
              : "Step 2: Profile & Identity"}
          </span>
          <span>{step}/2</span>
        </div>
        <div className="grid grid-cols-2 gap-2 w-full">
          <div
            className={`h-1.5 rounded-full transition-all ${
              step >= 1 ? "bg-ui-bold" : "bg-ui-active"
            }`}
          />
          <div
            className={`h-1.5 rounded-full transition-all ${
              step === 2 ? "bg-ui-bold" : "bg-ui-active"
            }`}
          />
        </div>
      </div>

      {apiError && (
        <div className="bg-ui-danger/10 border border-ui-danger/30 text-ui-danger px-3.5 py-2.5 rounded-xl text-xs sm:text-sm">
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
            className="w-full inline-flex items-center justify-center gap-2 bg-ui-bold text-ui-text-inverse font-semibold py-2.5 rounded-xl text-sm hover:opacity-90 transition active:scale-[0.99] cursor-pointer mt-2"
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
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-ui-border text-ui-text-secondary font-semibold text-sm hover:bg-ui-hover transition active:scale-[0.99] cursor-pointer"
              onClick={() => setStep(1)}
            >
              <FiArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            <button
              type="button"
              className="flex-1 inline-flex items-center justify-center gap-2 bg-ui-bold text-ui-text-inverse font-semibold py-2.5 rounded-xl text-sm hover:opacity-90 transition active:scale-[0.99] disabled:opacity-50 cursor-pointer"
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
