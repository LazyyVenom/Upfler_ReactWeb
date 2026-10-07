import type { ChangeEvent } from "react";

type InputComponentsType = {
  label: string;
  input_id: string;
  is_password?: boolean;
  custom_placeholder?: string;
  value?: string;
  onChange?: (e: ChangeEvent<HTMLInputElement>) => void;
  onBlur?: () => void;
  error?: string | null;
  hint?: string | null;
};

function InputComponents({
  label,
  input_id,
  is_password = false,
  custom_placeholder = "",
  value,
  onChange,
  onBlur,
  error,
  hint,
}: InputComponentsType) {
  return (
    <div className="flex flex-col gap-1.5 w-full text-left">
      <label
        className="text-xs sm:text-sm font-medium text-ui-text-secondary"
        htmlFor={input_id}
      >
        {label}
      </label>
      <input
        placeholder={
          custom_placeholder === ""
            ? `Enter your ${label.toLowerCase()}`
            : custom_placeholder
        }
        id={input_id}
        className={`px-3.5 py-2.5 text-sm rounded-xl w-full bg-ui-base text-ui-text placeholder:text-ui-text-faded border transition-all focus:outline-none ${
          error
            ? "border-ui-danger focus:ring-1 focus:ring-ui-danger"
            : "border-ui-border focus:border-ui-border-bold focus:ring-1 focus:ring-ui-border-bold"
        }`}
        type={is_password ? "password" : "text"}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
      />
      {error ? (
        <p className="text-ui-danger text-xs mt-0.5">{error}</p>
      ) : (
        hint && <p className="text-ui-success text-xs mt-0.5">{hint}</p>
      )}
    </div>
  );
}

export default InputComponents;
