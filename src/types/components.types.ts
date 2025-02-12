export type SpinnerVariant = "default" | "dots" | "pulse" | "bars";
export type SpinnerSize = "sm" | "md" | "lg";

export interface SpinnerProps {
  variant?: SpinnerVariant;
  size?: SpinnerSize;
  className?: string;
}
