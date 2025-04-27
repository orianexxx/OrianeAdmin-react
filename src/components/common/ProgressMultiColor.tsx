import { getTailwindColor } from "@/utils";

interface ProgressMultiColorProps {
  values: number[];
  colors: string[];
  label?: string;
  height?: string;
  showPercentage?: boolean;
  className?: string;
  textSize?: string;
}

export function ProgressMultiColor({
  values,
  colors,
  label = "Progress",
  height = "h-2",
  showPercentage = true,
  className = "",
  textSize = "text-sm",
}: ProgressMultiColorProps) {
  const total = values.reduce((sum, value) => sum + value, 0);

  return (
    <div className={`space-y-1 ${className}`}>
      {(label || showPercentage) && (
        <div className={`flex justify-between ${textSize}`}>
          {label && <span>{label}</span>}
          {showPercentage && (
            <span className="">{Math.round(total) >= 100 ? "100" : total.toFixed(2)}%</span>
          )}
        </div>
      )}
      <div className={`w-full ${height} bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden flex`}>
        {values.map((value, index) => {
          // Calculate width as percentage of total width
          const width = (value / 100) * 100;
          return (
            <div
              key={index}
              className="h-full transition-all"
              style={{
                width: `${width}%`,
                backgroundColor: getTailwindColor(colors[index]) || "currentColor",
              }}
            />
          );
        })}
      </div>
    </div>
  );
} 