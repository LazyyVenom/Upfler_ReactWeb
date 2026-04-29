type InputComponentsType = {
  label: string;
  input_id: string;
  is_password?: boolean;
  custom_placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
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
    <div className="flex flex-col gap-2 w-full">
      <label className="text-2xl text-ui-text-secondary mb-1" htmlFor={input_id}>
        {label}:{" "}
      </label>
      <input
        placeholder={
          custom_placeholder === "" ? "Enter Your " + label : custom_placeholder
        }
        id={input_id}
        className={`px-3 py-3 border text-xl rounded-lg w-full focus:outline-none focus:ring-2 transition-all ${
          error
            ? "border-red-400 focus:ring-red-300"
            : "border-ui-border-bold focus:ring-ui-border-bold"
        }`}
        type={is_password ? "password" : "text"}
        value={value}
        onChange={onChange}
        onBlur={onBlur}
      />
      {error && (
        <p className="text-red-500 text-sm mt-0.5">{error}</p>
      )}
    </div>
  );
}

export default InputComponents;
