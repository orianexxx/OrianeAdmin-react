import { SpinnerProps } from "@/types/components.types";
import classNames from "classnames";

const SIZE_CLASSES = {
  sm: "w-4 h-4",
  md: "w-8 h-8",
  lg: "w-12 h-12",
};

const VARIANTS = {
  default: (size: string, className: string) => (
    <div
      className={classNames(
        "animate-spin rounded-full border-4 border-primary border-t-transparent",
        size,
        className
      )}
    />
  ),
  dots: (size: string, className: string) => (
    <div className={classNames("flex space-x-1", className)}>
      {[...Array(3)].map((_, i) => (
        <div
          key={i}
          className={classNames("rounded-full bg-primary animate-bounce", size)}
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  ),
  pulse: (size: string, className: string) => (
    <div className={classNames("relative", className)}>
      <div
        className={classNames(
          "absolute inset-0 rounded-full bg-primary animate-ping opacity-75",
          size
        )}
      />
      <div className={classNames("relative rounded-full bg-primary", size)} />
    </div>
  ),
  bars: (size: string, className: string) => (
    <div className={classNames("flex space-x-1", className)}>
      {[...Array(5)].map((_, i) => (
        <div
          key={i}
          className={classNames("w-2 bg-primary animate-pulse", size)}
          style={{ animationDelay: `${i * 0.15}s` }}
        />
      ))}
    </div>
  ),
};

export default function LoadingSpinner({
  variant = "default",
  size = "md",
  className = "",
}: SpinnerProps) {
  return VARIANTS[variant](SIZE_CLASSES[size], className);
}
