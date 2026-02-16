type InputComponentsType = {
  label: string;
  input_id: string;
  is_password?: boolean;
  custom_placeholder?: string;
};

function InputComponents({
  label,
  input_id,
  is_password = false,
  custom_placeholder = "",
}: InputComponentsType) {
  return (
    <div className="flex flex-col gap-3">
      <label className="text-2xl text-zinc-600" htmlFor="password">
        {label}:{" "}
      </label>
      <input
        placeholder={
          custom_placeholder === "" ? "Enter Your " + label : custom_placeholder
        }
        id={input_id}
        className="px-3 py-3 border-zinc-500 border text-xl rounded-lg"
        type={is_password ? "password" : "text"}
      />
    </div>
  );
}

export default InputComponents;
