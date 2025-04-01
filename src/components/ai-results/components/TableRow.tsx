import { motion } from "framer-motion";
import {
  Copy,
  Download,
  Info,
  BarChart2,
  Zap,
  Shield,
  Calendar,
  Clock,
  MoreHorizontal,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TableCell } from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AIResult, FrameResult } from "../types";
import {
  getSimilarityColor,
  getSimilarityGradient,
  downloadResultAsCSV,
} from "../utils";
import { S3Image } from "../../common/S3Image";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TableRowProps {
  result: AIResult;
  copiedId: string | null;
  onCopyId: (id: string) => void;
  onMouseEnter: (id: string) => void;
  onMouseLeave: () => void;
}

const renderMatchingMoments = (moments: number[] | FrameResult[] | string) => {
  if (typeof moments === "string") {
    return (
      <Badge
        variant="outline"
        className="bg-red-50 text-red-500 border-red-200 px-3 py-1"
      >
        {moments}
      </Badge>
    );
  }

  let momentNumbers: number[] = [];
  if (Array.isArray(moments)) {
    if (
      moments.length > 0 &&
      typeof moments[0] === "object" &&
      moments[0] !== null
    ) {
      momentNumbers = (moments as FrameResult[])
        .filter((frame) => frame.similarity * 100 > 50)
        .map((frame) => frame.frame_number);
    } else {
      momentNumbers = moments as number[];
    }
  }

  if (momentNumbers.length === 0) {
    return (
      <Badge
        variant="outline"
        className="bg-red-50 text-red-500 border-red-200 px-3 py-1"
      >
        No frames above threshold
      </Badge>
    );
  }

  if (momentNumbers.length <= 3) {
    return (
      <div className="flex flex-wrap gap-1.5 justify-center">
        {momentNumbers.map((moment, idx) => (
          <Badge
            key={idx}
            className="bg-purple-100 text-purple-700 border-none px-2.5 py-1"
          >
            {moment}
          </Badge>
        ))}
      </div>
    );
  }

  if (momentNumbers.length > 3) {
    return (
      <div className="flex flex-wrap gap-1.5 justify-center">
        {momentNumbers.slice(0, 3).map((moment, idx) => (
          <Badge
            key={idx}
            className="bg-purple-100 text-purple-700 border-none px-2.5 py-1"
          >
            {moment}
          </Badge>
        ))}
        <Tooltip>
          <TooltipTrigger>
            <Badge className="bg-purple-100 text-purple-700 border-none px-2.5 py-1 cursor-pointer hover:bg-purple-200 transition-colors">
              +
            </Badge>
          </TooltipTrigger>
          <TooltipContent side="top" className="p-2 bg-purple-900 text-white">
            <p className="text-sm">All moments: {momentNumbers.join(", ")}</p>
          </TooltipContent>
        </Tooltip>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-1.5 justify-center">
      {momentNumbers.slice(0, 3).map((moment, idx) => (
        <Badge
          key={idx}
          className="bg-purple-100 text-purple-700 border-none px-2.5 py-1"
        >
          {moment}
        </Badge>
      ))}
      <Tooltip>
        <TooltipTrigger>
          <Badge className="bg-purple-100 text-purple-700 border-none px-2.5 py-1 cursor-pointer hover:bg-purple-200 transition-colors">
            +
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="top" className="p-2 bg-purple-900 text-white">
          <p className="text-sm">All moments: {momentNumbers.join(", ")}</p>
        </TooltipContent>
      </Tooltip>
    </div>
  );
};

export function TableRow({
  result,
  copiedId,
  onCopyId,
  onMouseEnter,
  onMouseLeave,
}: TableRowProps) {
  return (
    <motion.tr
      key={result.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      onMouseEnter={() => onMouseEnter(result.id)}
      onMouseLeave={onMouseLeave}
      className="group border-b border-gray-100 hover:bg-gray-50"
    >
      <TableCell className="text-center align-middle">
        <div className="flex items-center justify-center gap-2">
          <span className="text-sm font-mono text-gray-600 max-w-[70px] truncate">
            {result.job_id}
          </span>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => onCopyId(result.id)}
              >
                {copiedId === result.id ? (
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent>Copy ID</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => downloadResultAsCSV(result)}
              >
                <Download className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Download CSV</TooltipContent>
          </Tooltip>
        </div>
      </TableCell>
      <TableCell className="text-center align-middle">
        <div className="flex flex-col items-center justify-center h-full">
          <div
            className="relative w-full max-w-[70px] h-[120px] mx-auto aspect-square rounded-lg overflow-hidden bg-gray-50 border-gray-600 border-2"
            onClick={() =>
              window.open(
                `https://www.instagram.com/reel/${result.monitored_video}`,
                "_blank"
              )
            }
          >
            <S3Image
              id_code={result.monitored_video}
              alt={result.monitored_caption || ""}
            />
            <div className="absolute top-[-5px] left-1/2 transform -translate-x-1/2 bg-gray-700 rounded-full w-2 h-2 z-10"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-white rounded-full p-1">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 text-gray-700"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            </div>
          </div>
          <div className="mt-2 text-xs font-medium">
            <Badge className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-none mx-auto px-3 py-1 shadow-sm hover:shadow-md transition-shadow">
              <a target="_blank" rel="noopener noreferrer">
                @{result.monitored_username}
              </a>
            </Badge>
          </div>
        </div>
      </TableCell>
      <TableCell className="text-center align-middle">
        <div className="flex flex-col items-center justify-center h-full">
          <div
            className="relative w-full max-w-[70px] h-[120px] mx-auto aspect-square rounded-lg overflow-hidden bg-gray-50 border-gray-600 border-2"
            onClick={() =>
              window.open(
                `https://www.instagram.com/reel/${result.watched_video}`,
                "_blank"
              )
            }
          >
            <S3Image
              id_code={result.watched_video}
              alt={result.watched_caption || ""}
            />
            <div className="absolute top-[-5px] left-1/2 transform -translate-x-1/2 bg-gray-700 rounded-full w-2 h-2 z-10"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="bg-white rounded-full p-1">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 text-gray-700"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            </div>
          </div>
          <div className="mt-2 text-xs font-medium">
            <Badge className="bg-gradient-to-r from-purple-500 to-purple-600 text-white border-none mx-auto px-3 py-1 shadow-sm hover:shadow-md transition-shadow">
              <a target="_blank" rel="noopener noreferrer">
                @{result.watched_username}
              </a>
            </Badge>
          </div>
        </div>
      </TableCell>
      <TableCell className="text-center align-middle">
        {Array.isArray(result.monitored_monitored_by) &&
          result.monitored_monitored_by.length > 0 && (
            <div className="mt-1 inline-flex flex-col gap-1">
              {result.monitored_monitored_by.map((user, index) => (
                <Badge
                  key={index}
                  className="bg-green-100 text-green-700 border-none px-3 py-1.5 shadow-sm hover:shadow transition-shadow"
                >
                  <Shield className="h-3.5 w-3.5 mr-1" />
                  {user}
                </Badge>
              ))}
            </div>
          )}
      </TableCell>
      <TableCell className="text-center">
        <div className="flex flex-col items-center justify-center gap-3">
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className={`${getSimilarityColor(
                result.avg_similarity * 100
              )} px-3 py-1.5 shadow-sm`}
            >
              <BarChart2 className="h-3.5 w-3.5 mr-1.5" />
              Avg: {(result.avg_similarity * 100).toFixed(2)}%
            </Badge>
            <Tooltip>
              <TooltipTrigger>
                <Info className="h-4 w-4 text-gray-400 cursor-help" />
              </TooltipTrigger>
              <TooltipContent side="top" className="bg-gray-900 text-white">
                <p className="text-sm">Average similarity across all frames</p>
              </TooltipContent>
            </Tooltip>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className={`${getSimilarityColor(
                result.max_similarity * 100
              )} px-3 py-1.5 shadow-sm`}
            >
              <Zap className="h-3.5 w-3.5 mr-1.5" />
              Max: {(result.max_similarity * 100).toFixed(2)}%
            </Badge>
            <Tooltip>
              <TooltipTrigger>
                <Info className="h-4 w-4 text-gray-400 cursor-help" />
              </TooltipTrigger>
              <TooltipContent side="top" className="bg-gray-900 text-white">
                <p className="text-sm">Maximum similarity detected</p>
              </TooltipContent>
            </Tooltip>
          </div>
          <div className="w-[90%] bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className={`h-2 rounded-full bg-gradient-to-r ${getSimilarityGradient(
                result.max_similarity * 100
              )}`}
              style={{ width: `${result.max_similarity * 100}%` }}
            ></div>
          </div>
        </div>
      </TableCell>
      <TableCell className="text-center">
        <div className="flex items-center justify-center h-full">
          {renderMatchingMoments(result.frame_results)}
        </div>
      </TableCell>
      <TableCell className="text-center">
        <div className="flex items-center gap-2 justify-center">
          <Badge className="bg-blue-100 text-blue-700 border-none px-3 py-1.5 shadow-sm">
            FCM
          </Badge>
          <Tooltip>
            <TooltipTrigger>
              <Info className="h-4 w-4 text-gray-400 cursor-help" />
            </TooltipTrigger>
            <TooltipContent side="top" className="bg-gray-900 text-white">
              <p className="text-sm">Frames Comparison Modal</p>
            </TooltipContent>
          </Tooltip>
        </div>
      </TableCell>
      <TableCell className="text-center justify-center">
        <div className="space-y-1 text-center w-[90%] mx-auto">
          <div className="w-[90%] mx-auto flex items-center text-sm text-gray-700">
            <Calendar className="h-3.5 w-3.5 mr-1.5 text-gray-500" />
            {new Date(result.created_at).toLocaleDateString()}
          </div>
          <div className="w-[90%] mx-auto flex items-center text-sm text-gray-500">
            <Clock className="h-3.5 w-3.5 mr-1.5 text-gray-400" />
            {new Date(result.created_at).toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </div>
        </div>
      </TableCell>
      <TableCell className="text-center">
        <div className="flex justify-center">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-full hover:bg-gray-100"
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 p-1">
              <DropdownMenuItem
                className="cursor-pointer flex items-center gap-2 py-2"
                onClick={() => downloadResultAsCSV(result)}
              >
                <Download className="h-4 w-4" />
                Export report
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </TableCell>
    </motion.tr>
  );
}
