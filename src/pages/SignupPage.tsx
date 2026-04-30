import InputComponents from "../components/InputComponents";
import AuthPageGen from "../components/AuthSection";
import { useAuthStore } from "../store/authStore";
import { useState, useEffect } from "react";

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
  const [fields, setFields] = useState({
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [touched, setTouched] = useState<Partial<Record<Fields, boolean>>>({});
  const [submitAttempted, setSubmitAttempted] = useState(false);

  const register = useAuthStore((state) => state.register);
  const loading = useAuthStore((state) => state.loading);
  const apiError = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  useEffect(() => {
    clearError();
  }, [clearError]);

  function getError(field: Fields): string | null {
    if (!touched[field] && !submitAttempted) return null;
    return validate(field, fields[field], { password: fields.password });
  }

  function handleChange(field: Fields, value: string) {
    setFields((prev) => ({ ...prev, [field]: value }));
  }

  function handleBlur(field: Fields) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  function performRegister() {
    setSubmitAttempted(true);
    const allFields: Fields[] = [
      "firstName",
      "lastName",
      "username",
      "email",
      "password",
      "confirmPassword",
    ];
    const hasError = allFields.some(
      (f) => validate(f, fields[f], { password: fields.password }) !== null,
    );
    if (hasError) return;
    register({
      first_name: fields.firstName,
      last_name: fields.lastName,
      username: fields.username,
      email: fields.email,
      password: fields.password,
    });
  }

  return (
    <div className="flex flex-col gap-5">
      {apiError && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg text-base">
          {apiError}
        </div>
      )}
      <div className="flex flex-row gap-5 min-w-full">
        <InputComponents
          label="First Name"
          input_id="first_name"
          value={fields.firstName}
          onChange={(e) => handleChange("firstName", e.target.value)}
          onBlur={() => handleBlur("firstName")}
          error={getError("firstName")}
        />
        <InputComponents
          label="Last Name"
          input_id="last_name"
          value={fields.lastName}
          onChange={(e) => handleChange("lastName", e.target.value)}
          onBlur={() => handleBlur("lastName")}
          error={getError("lastName")}
        />
      </div>
      <InputComponents
        label="Username"
        input_id="username"
        value={fields.username}
        onChange={(e) => handleChange("username", e.target.value)}
        onBlur={() => handleBlur("username")}
        custom_placeholder="Choose a cool username"
        error={getError("username")}
      />
      <InputComponents
        label="Email ID"
        input_id="email"
        value={fields.email}
        onChange={(e) => handleChange("email", e.target.value)}
        onBlur={() => handleBlur("email")}
        error={getError("email")}
      />
      <InputComponents
        label="Password"
        input_id="password"
        is_password
        custom_placeholder="Create a Password"
        value={fields.password}
        onChange={(e) => handleChange("password", e.target.value)}
        onBlur={() => handleBlur("password")}
        error={getError("password")}
      />
      <InputComponents
        label="Confirm Password"
        input_id="confirm_password"
        is_password
        custom_placeholder="Confirm Created Password"
        value={fields.confirmPassword}
        onChange={(e) => handleChange("confirmPassword", e.target.value)}
        onBlur={() => handleBlur("confirmPassword")}
        error={getError("confirmPassword")}
      />
      <button
        className="bg-ui-bold text-ui-text-inverse py-3 rounded-lg hover:cursor-pointer disabled:opacity-50 hover:bg-ui-accent-bold transition"
        // onClick={performRegister}
        disabled={loading}
      >
        {loading ? "Creating Account..." : "Will Start Later"}
      </button>
    </div>
  );
}

function SignupPage() {
  return <AuthPageGen Inputs={<SignupInputFields />} />;
}

export default SignupPage;
