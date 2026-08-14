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
}: InputComponentsType) {
  return (
    <div className="flex flex-col gap-1.5 w-full text-left">
      <label
        className="text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-300"
        htmlFor={input_id}
      >
        {label}
      </label>
      <input
        placeholder={
          custom_placeholder === "" ? `Enter your ${label.toLowerCase()}` : custom_placeholder
        }
        id={input_id}
        className={`px-3.5 py-2.5 text-sm rounded-xl w-full bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 border transition-all focus:outline-none ${
          error
            ? "border-red-500 dark:border-red-400 focus:ring-1 focus:ring-red-500"
            : "border-zinc-200 dark:border-zinc-800 focus:border-zinc-500 dark:focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500"
        }`}
        type={is_password ? "password" : "text"}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
      />
      {error && <p className="text-red-500 dark:text-red-400 text-xs mt-0.5">{error}</p>}
    </div>
  );
}

export default InputComponents;
