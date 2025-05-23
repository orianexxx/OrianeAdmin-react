import { Progress } from "@/components/ui/progress";

interface ProgressBarProps {
  value: number;
  label?: string;
  height?: string;
  showPercentage?: boolean;
  className?: string;
  textSize?: string;
}

export function ProgressBar({
  value,
  label = "Progress",
  height = "h-2",
  showPercentage = true,
  className = "",
  textSize = "text-sm",
}: ProgressBarProps) {
  return (
    <div className={`space-y-1 ${className}`}>
      {(label || showPercentage) && (
        <div className={`flex justify-between ${textSize}`}>
          {label && <span>{label}</span>}
          {showPercentage && (
            <span className="">{Math.round(value) >= 100 ? "100" : value.toFixed(2)}%</span>
          )}
        </div>
      )}
      <Progress
        value={value}
        className={height}
        color={Math.round(value) >= 100 ? "green" : ""}
      />
    </div>
  );
}
