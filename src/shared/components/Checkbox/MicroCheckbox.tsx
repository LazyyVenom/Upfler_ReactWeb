import { FaCheck } from "react-icons/fa";

export interface MicroCheckboxProps {
  checked: boolean;
  onChange?: (checked: boolean) => void;
  disabled?: boolean;
  size?: "xs" | "sm";
  ariaLabel?: string;
  className?: string;
}

const SIZE_CLASSES = {
  xs: "w-4 h-4 rounded-md",
  sm: "w-5 h-5 rounded-lg",
};

const ICON_SIZES = {
  xs: 9,
  sm: 10,
};

export const MicroCheckbox: React.FC<MicroCheckboxProps> = ({
  checked,
  onChange,
  disabled = false,
  size = "xs",
  ariaLabel,
  className = "",
}) => {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={onChange && !disabled ? () => onChange(!checked) : undefined}
      className={`${SIZE_CLASSES[size]} border flex items-center justify-center transition-all shrink-0 ${
        onChange && !disabled ? "cursor-pointer" : "cursor-default"
      } ${
        checked
          ? "bg-ui-accent border-ui-accent text-ui-accent-contrast shadow-2xs"
          : "border-ui-border-bold/70 bg-ui-surface hover:border-ui-accent"
      } ${className}`}
    >
      {checked && <FaCheck size={ICON_SIZES[size]} />}
    </button>
  );
};

export default MicroCheckbox;
