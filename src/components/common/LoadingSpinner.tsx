interface SpinnerProps {
  variant?: "default" | "dots" | "pulse" | "bars";
  size?: "sm" | "md" | "lg";
  className?: string;
}

export default function LoadingSpinner({
  variant = "default",
  size = "md",
  className = "",
}: SpinnerProps) {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-8 h-8",
    lg: "w-12 h-12",
  };

  const variants = {
    default: (
      <div
        className={`animate-spin rounded-full border-4 border-primary border-t-transparent ${sizeClasses[size]} ${className}`}
      />
    ),
    dots: (
      <div className={`flex space-x-1 ${className}`}>
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className={`${sizeClasses[size]} rounded-full bg-primary animate-bounce`}
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    ),
    pulse: (
      <div className={`relative ${className}`}>
        <div
          className={`absolute inset-0 rounded-full bg-primary animate-ping opacity-75 ${sizeClasses[size]}`}
        />
        <div
          className={`relative rounded-full bg-primary ${sizeClasses[size]}`}
        />
      </div>
    ),
    bars: (
      <div className={`flex space-x-1 ${className}`}>
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className={`w-2 bg-primary animate-pulse ${sizeClasses[size]}`}
            style={{ animationDelay: `${i * 0.15}s` }}
          />
        ))}
      </div>
    ),
  };

  return variants[variant];
}
