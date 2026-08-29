import { Button } from "./Button";
import type { ButtonProps } from "./Button";

export type { ButtonProps, ButtonVariant, ButtonSize } from "./Button";
export { Button } from "./Button";

export function DarkButton({
  variant = "dark",
  className = "",
  ...props
}: ButtonProps) {
  return <Button variant={variant} className={className} {...props} />;
}

export function PrimaryButton({
  variant = "primary",
  className = "",
  ...props
}: ButtonProps) {
  return <Button variant={variant} className={className} {...props} />;
}

export function OutlineButton({
  variant = "outline",
  className = "",
  ...props
}: ButtonProps) {
  return <Button variant={variant} className={className} {...props} />;
}

export function AccentButton({
  variant = "accent",
  className = "",
  ...props
}: ButtonProps) {
  return <Button variant={variant} className={className} {...props} />;
}

export function GhostButton({
  variant = "ghost",
  className = "",
  ...props
}: ButtonProps) {
  return <Button variant={variant} className={className} {...props} />;
}

export function DangerButton({
  variant = "danger",
  className = "",
  ...props
}: ButtonProps) {
  return <Button variant={variant} className={className} {...props} />;
}

export default Button;
