import { useCallback, useState } from "react";
import { motion } from "framer-motion";
import {
  Copy,
  Download,
  BarChart2,
  Zap,
  Shield,
  Calendar,
  Clock,
  MoreHorizontal,
  CheckCircle2,
  Eye,
  ArrowUp,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TableCell } from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";
import { AIResult, FrameResult } from "../types";
import {
  getSimilarityColor,
  downloadResultAsCSV,
} from "../utils";
import { S3Image } from "@/components/common/S3Image";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import useApi from "@/hooks/useApi";
import { FrameViewerModal } from "@/components/ai-results/FrameViewerModal";
import { getModelBadge } from "@/components/ai-results/modelsBadges";

interface TableRowProps {
  result: AIResult;
  copiedId: string | null;
  onCopyId: (id: string) => void;
  onMouseEnter: (id: string) => void;
  onMouseLeave: () => void;
  threshold: number;
  showMistakenMatchBtn?: boolean;
  fetchAIMatches?: () => Promise<void>;
}

export function TableRow({
  result,
  copiedId,
  onCopyId,
  onMouseEnter,
  onMouseLeave,
  fetchAIMatches,
  threshold,
  showMistakenMatchBtn = false,
}: TableRowProps) {
  const { get, post } = useApi();
  const [isFrameViewerOpen, setIsFrameViewerOpen] = useState(false);
  const [selectedFrame, setSelectedFrame] = useState<FrameResult | null>(null);

  const getImageUrl = useCallback(async (id_code: string) => {
    return get.getImageUrl(id_code);
  }, []);

  const markAsMistakenMatch = async (id: string) => {
    const res = await post.markAsMistakenMatch(id);
    if (res.success && fetchAIMatches) {
      toast.success("Marked as a mistaken match successfully.");
      await fetchAIMatches();
      return;
    }
    toast.error(`Error: ${res.message}`);
  };

  const renderMatchingFrames = (frames: FrameResult[]) => {
    const filtered = frames?.filter((frame) => {
      if (frame.similarity == null) return false;
      const similarityNumber = Number(frame.similarity);
      return !isNaN(similarityNumber) && similarityNumber >= threshold;
    });

    if (filtered?.length === 0) {
      return (
        <Badge
          variant="outline"
          className="bg-gray-50 text-gray-500 border-gray-200 px-3 py-1"
        >
          No frames above threshold
        </Badge>
      );
    }

    const momentResults = filtered?.map((frame) => ({
      display: `${frame.watched_frame} | ${frame.monitored_frame}`,
      similarity: (Number(frame.similarity) * 100).toFixed(2) + "%",
      frame,
    }));

    const badgeElements = momentResults?.map((result, idx) => (
      <Tooltip key={idx}>
        <TooltipTrigger>
          <Badge
            className="bg-purple-100 text-purple-700 border-none px-2.5 py-1 cursor-pointer hover:bg-purple-200 transition-colors"
            onClick={() => {
              setSelectedFrame(result.frame);
              setIsFrameViewerOpen(true);
            }}
          >
            {result.display}
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="top" className="p-2 bg-purple-900 text-white">
          <p className="text-sm">Similarity: {result.similarity}</p>
        </TooltipContent>
      </Tooltip>
    ));

    let content;
    if (momentResults?.length <= 3) {
      content = (
        <div className="flex flex-wrap gap-1.5 justify-center">
          {badgeElements}
        </div>
      );
    } else {
      content = (
        <div className="flex flex-wrap gap-1.5 justify-center">
          {badgeElements?.slice(0, 3)}
          <Tooltip>
            <TooltipTrigger>
              <Badge className="bg-purple-100 text-purple-700 border-none px-2.5 py-1 cursor-pointer hover:bg-purple-200 transition-colors">
                +
              </Badge>
            </TooltipTrigger>
            <TooltipContent
              side="top"
              className="p-2 bg-purple-900 text-white max-h-64 overflow-y-auto"
            >
              <p className="text-sm mb-1">All frames:</p>
              <ul className="list-disc pl-4">
                {momentResults?.map((r, i) => (
                  <li
                    key={i}
                    className="text-sm cursor-pointer hover:text-purple-300"
                    onClick={() => {
                      setSelectedFrame(r.frame);
                      setIsFrameViewerOpen(true);
                    }}
                  >
                    {r.display} – Similarity: {r.similarity}
                  </li>
                ))}
              </ul>
            </TooltipContent>
          </Tooltip>
        </div>
      );
    }

    return (
      <div className="flex flex-col items-center">
        <div>{content}</div>
      </div>
    );
  };

  return (
    <>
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
          </div>
        </TableCell>
        <TableCell className="text-center align-middle px-4">
          <motion.div
            className="flex flex-col items-center justify-center space-y-4 max-w-[70px] mx-auto"
            whileHover={{ scale: 1.1 }}
            transition={{ type: "spring", stiffness: 400, damping: 10 }}
          >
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
                getImageUrl={getImageUrl}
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
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <div className="absolute bottom-2 right-3 bg-black/50 rounded-full p-1 cursor-pointer hover:bg-black/70 transition-colors">
                      <Eye className="h-4 w-4 text-white" />
                    </div>
                  </TooltipTrigger>
                  <TooltipContent
                    side="right"
                    className="max-w-[250px] bg-gray-800 text-white p-3"
                  >
                    <p className="text-sm">
                      {result.monitored_caption || "No caption available"}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <div className="mt-2 text-xs font-medium">
              <Badge className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-none mx-auto px-3 py-1 shadow-sm hover:shadow-md transition-shadow">
                <a target="_blank" rel="noopener noreferrer">
                  @{result.monitored_username}
                </a>
              </Badge>
            </div>
          </motion.div>
        </TableCell>
        <TableCell className="text-center align-middle px-4">
          <motion.div
            className="flex flex-col items-center justify-center space-y-4 max-w-[70px] mx-auto"
            whileHover={{ scale: 1.1 }}
            transition={{ type: "spring", stiffness: 400, damping: 10 }}
          >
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
                getImageUrl={getImageUrl}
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
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger>
                    <div className="absolute bottom-2 right-2 bg-black/50 rounded-full p-1 cursor-pointer hover:bg-black/70 transition-colors">
                      <Eye className="h-4 w-4 text-white" />
                    </div>
                  </TooltipTrigger>
                  <TooltipContent
                    side="right"
                    className="max-w-[250px] bg-gray-800 text-white p-3"
                  >
                    <p className="text-sm">
                      {result.watched_caption || "No caption available"}
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <div className="mt-2 text-xs font-medium">
              <Badge className="bg-gradient-to-r from-purple-500 to-purple-600 text-white border-none mx-auto px-3 py-1 shadow-sm hover:shadow-md transition-shadow">
                <a target="_blank" rel="noopener noreferrer">
                  @{result.watched_username}
                </a>
              </Badge>
            </div>
          </motion.div>
        </TableCell>
        <TableCell className="text-center align-middle">
          {Array.isArray(result.monitored_monitored_by) &&
            result.monitored_monitored_by.length > 0 && (
              <div className="mt-1 inline-flex flex-col gap-1">
                {result.monitored_monitored_by.map((user, index) => (
                  <Badge
                    key={index}
                    className="bg-gray-200 text-gray-700 border-none px-3 py-1.5 shadow-sm hover:shadow hover:bg-gray-100 transition-colors"
                  >
                    <Shield className="h-3.5 w-3.5 mr-1" />
                    {user}
                  </Badge>
                ))}
              </div>
            )}
        </TableCell>
        <TableCell className="text-center">
          <div className="flex items-center justify-center h-full">
            {getModelBadge(result.model.toUpperCase())}
          </div>
        </TableCell>
        <TableCell className="text-center align-middle">
          <div className="flex items-center gap-2 justify-center">
            <Badge
              variant="outline"
              className={`${getSimilarityColor(
                result.similarity * 100
              )} px-3 py-1.5 shadow-sm`}
            >
              <Zap className="h-3.5 w-3.5 mr-1.5" />
              {(result.similarity * 100).toFixed(2)}%
            </Badge>
          </div>
          {/* <div className="w-full mt-4 bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className={`h-2 rounded-full bg-gradient-to-r ${getSimilarityGradient(
                result.similarity * 100
              )}`}
              style={{ width: `${result.similarity * 100}%` }}
            ></div>
          </div> */}
        </TableCell>
        <TableCell className="text-center align-middle">
          <div className="flex items-center gap-2 justify-center">
            <Badge
              variant="outline"
              className={`${getSimilarityColor(
                result.max_similarity * 100
              )} px-3 py-1.5 shadow-sm`}
            >
              <ArrowUp className="h-3.5 w-3.5 mr-1.5" />
              {(result.max_similarity * 100).toFixed(2)}%
            </Badge>
          </div>
          {/* <div className="w-full mt-4 bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className={`h-2 rounded-full bg-gradient-to-r ${getSimilarityGradient(
                result.similarity * 100
              )}`}
              style={{ width: `${result.similarity * 100}%` }}
            ></div>
          </div> */}
        </TableCell>
        <TableCell className="text-center align-middle">
          <div className="flex items-center gap-2 justify-center">
            <Badge
              variant="outline"
              className={`${getSimilarityColor(
                result.avg_similarity * 100
              )} px-3 py-1.5 shadow-sm`}
            >
              <BarChart2 className="h-3.5 w-3.5 mr-1.5" />
              {(result.avg_similarity * 100).toFixed(2)}%
            </Badge>
          </div>
          {/* <div className="w-full mt-4 bg-gray-200 rounded-full h-2 overflow-hidden">
            <div
              className={`h-2 rounded-full bg-gradient-to-r ${getSimilarityGradient(
                result.similarity * 100
              )}`}
              style={{ width: `${result.similarity * 100}%` }}
            ></div>
          </div> */}
        </TableCell>
        <TableCell className="text-center">
          <div className="flex items-center justify-center h-full">
            {renderMatchingFrames(result.frame_results)}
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
                {showMistakenMatchBtn && (
                  <DropdownMenuItem
                    className="cursor-pointer flex items-center gap-2 py-2"
                    onClick={() => markAsMistakenMatch(result.id)}
                  >
                    <AlertTriangle className="h-4 w-4" />
                    Mark as a mistaken match
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </TableCell>
      </motion.tr>

      {selectedFrame && (
        <FrameViewerModal
          isOpen={isFrameViewerOpen}
          onClose={() => {
            setIsFrameViewerOpen(false);
            setSelectedFrame(null);
          }}
          monitoredCode={result.monitored_video}
          watchedCode={result.watched_video}
          frameResult={selectedFrame}
        />
      )}
    </>
  );
}
