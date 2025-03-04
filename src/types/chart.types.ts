export interface ChartData {
  month: string;
  value: number;
  percentageChange?: number;
}

export type MetricType = "detected-value" | "alerts-accuracy" | "creators";

export interface MetricConfig {
  label: string;
  color: string;
  formatValue: (value: number) => string;
  data: ChartData[];
}

export interface AnalysisProgressProps {
  status: "pending" | "complete";
  progress: number;
}

export interface DownloadCSVButtonProps {
  headers: string[];
  rows: (string | number)[][];
  fileName?: string;
}

export interface CustomBarProps {
  fill: string;
  x: number;
  y: number;
  width: number;
  height: number;
  index: number;
}
