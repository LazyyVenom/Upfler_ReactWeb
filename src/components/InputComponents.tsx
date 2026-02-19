type InputComponentsType = {
  label: string;
  input_id: string;
  is_password?: boolean;
  custom_placeholder?: string;
  value?: string;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
};

function InputComponents({
  label,
  input_id,
  is_password = false,
  custom_placeholder = "",
  value,
  onChange,
}: InputComponentsType) {
  return (
    <div className="flex flex-col gap-2 w-full">
      <label className="text-2xl text-zinc-600 mb-1" htmlFor={input_id}>
        {label}:{" "}
      </label>
      <input
        placeholder={
          custom_placeholder === "" ? "Enter Your " + label : custom_placeholder
        }
        id={input_id}
        className="px-3 py-3 border-zinc-500 border text-xl rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-zinc-400 transition-all"
        type={is_password ? "password" : "text"}
        value={value}
        onChange={onChange}
      />
    </div>
  );
}

export default InputComponents;
