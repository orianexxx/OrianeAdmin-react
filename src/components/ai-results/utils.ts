import { AIResult, FrameResult } from "./types";
import { toast } from "sonner";

export function getSimilarityColor(similarity: number): string {
  if (similarity >= 90) return "bg-green-100 text-green-700 border-green-200";
  if (similarity >= 70)
    return "bg-yellow-100 text-yellow-700 border-yellow-200";
  if (similarity >= 50) return "bg-blue-100 text-blue-700 border-blue-200";
  return "bg-red-100 text-red-700 border-red-200";
}

export function getSimilarityGradient(similarity: number): string {
  if (similarity >= 90) return "from-green-500 to-green-600";
  if (similarity >= 70) return "from-yellow-500 to-yellow-600";
  if (similarity >= 50) return "from-blue-500 to-blue-600";
  return "from-red-500 to-red-600";
}

export function formatNumber(num: number): string {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + "M";
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + "K";
  }
  return num.toString();
}

export function calculatePagination(
  currentOffset: number,
  limit: number,
  total: number
): {
  totalPages: number;
  nextPage: boolean;
  prevPage: boolean;
} {
  const totalPages = Math.ceil(total / limit);
  const nextPage = currentOffset + limit < total;
  const prevPage = currentOffset > 0;

  return {
    totalPages,
    nextPage,
    prevPage,
  };
}

export function downloadResultAsCSV(result: AIResult) {
  try {
    console.log("Starting download for result:", result.id);

    // Create CSV headers
    const headers = [
      "Job ID",
      "Monitored Video",
      "Watched Video",
      "Monitored Username",
      "Watched Username",
      "Monitored Caption",
      "Watched Caption",
      "Monitored By",
      "Average Similarity",
      "Max Similarity",
      "Matching Moments",
      "Created At",
    ];

    // Format the data
    const row = [
      result.id,
      result.monitored_video,
      result.watched_video,
      result.monitored_username,
      result.watched_username,
      result.monitored_caption || "",
      result.watched_caption || "",
      result.monitored_monitored_by.join(", "),
      `${(result.avg_similarity * 100).toFixed(2)}%`,
      `${(result.max_similarity * 100).toFixed(2)}%`,
      Array.isArray(result.frame_results) &&
      result.frame_results.length > 0 &&
      typeof result.frame_results[0] === "object"
        ? result.frame_results
            .filter(
              (frame): frame is FrameResult =>
                typeof frame === "object" &&
                "similarity" in frame &&
                "frame_number" in frame &&
                frame.similarity > 0.7
            )
            .map((frame: FrameResult) => frame.frame_number)
            .join(", ")
        : "",
      new Date(result.created_at).toLocaleString(),
    ];

    console.log("CSV content prepared:", { headers, row });

    // Create CSV content
    const csvContent = [
      headers.join(","),
      row.map((cell) => `"${cell}"`).join(","),
    ].join("\n");

    // Create blob and download
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);

    link.setAttribute("href", url);
    link.setAttribute("download", `ai-result-${result.id}.csv`);
    link.style.visibility = "hidden";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Clean up the URL object
    URL.revokeObjectURL(url);

    console.log("Download triggered for:", result.id);
  } catch (error) {
    console.error("Error downloading CSV:", error);
    toast.error("Error", {
      description: "Failed to download the report. Please try again.",
    });
  }
}
