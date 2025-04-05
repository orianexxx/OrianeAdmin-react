import { motion } from "framer-motion";
import { useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Power,
  PowerOff,
  BarChart3,
  MessageSquare,
  Share2,
  Heart,
  Calendar,
  Eye,
  Clock,
  MoreVertical,
  RefreshCw,
} from "lucide-react";
import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { TableCell } from "@/components/ui/table";
import { S3Image } from "@/components/common/S3Image";
import { formatNumber } from "@/utils/content/formatters";
import type { BaseContent } from "@/types/content.types";
import useApi from "@/hooks/useApi";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";

interface ContentTableRowProps {
  item: BaseContent;
  onStatusToggle: (content: BaseContent) => void;
  onUserClick: (username: string) => void;
  type: "monitored" | "watched";
  index?: number;
  onRefresh: (content: BaseContent) => void;
  refreshingContentCode: string | null;
}

export const ContentTableRow = ({
  item,
  onStatusToggle,
  onUserClick,
  onRefresh,
  refreshingContentCode,
  type,
  index = 0,
}: ContentTableRowProps) => {
  const { get } = useApi();

  const getImageUrl = useCallback(
    async (id_code: string) => {
      return get.getImageUrl(id_code);
    },
    [get]
  );

  const formatDate = (dateString: string) => {
    if (!dateString) {
      return { date: "N/A", time: "N/A" };
    }
    try {
      const isoString = dateString.includes("T")
        ? dateString
        : dateString.replace(" ", "T");
      const date = new Date(isoString);

      if (isNaN(date.getTime())) {
        return { date: "N/A", time: "N/A" };
      }

      const formattedDate = date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
      const formattedTime = date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
      return { date: formattedDate, time: formattedTime };
    } catch (error) {
      console.error("Error parsing date:", dateString, error);
      return { date: "N/A", time: "N/A" };
    }
  };

  const renderVideoThumbnail = (item: BaseContent) => {
    return (
      <>
        <motion.div
          className="flex flex-col items-center justify-center space-y-4 max-w-[70px] mx-auto"
          whileHover={{ scale: 1.1 }}
          transition={{ type: "spring", stiffness: 400, damping: 10 }}
        >
          <div
            className="relative w-full max-w-[70px] h-[120px] aspect-square rounded-lg overflow-hidden items-center justify-center bg-gray-50 border-gray-600 border-2"
            onClick={() =>
              window.open(
                `https://www.instagram.com/reel/${item.code}`,
                "_blank"
              )
            }
          >
            <S3Image
              id_code={item.code}
              getImageUrl={getImageUrl}
              alt={item.caption}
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
        </motion.div>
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
                {item.caption || "No caption available"}
              </p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </>
    );
  };

  const renderEngagement = (item: BaseContent) => {
    return (
      <div className="flex flex-col space-y-2 mx-auto w-fit">
        <div className="flex items-center gap-2 text-gray-700">
          <BarChart3 className="h-4 w-4 text-blue-500" />
          <span className="font-medium text-left">
            {formatNumber(item.ig_play_count)} views
          </span>
        </div>
        <div className="flex items-center gap-2 text-gray-700">
          <MessageSquare className="h-4 w-4 text-orange-500" />
          <span className="text-left">
            {formatNumber(item.comment_count)} comments
          </span>
        </div>
        <div className="flex items-center gap-2 text-gray-700">
          <Share2 className="h-4 w-4 text-green-500" />
          <span className="text-left">
            {formatNumber(item.reshare_count)} shares
          </span>
        </div>
        <div className="flex items-center gap-2 text-gray-700">
          <Heart className="h-4 w-4 text-red-500" />
          <span className="text-left">
            {formatNumber(item.like_count)} likes
          </span>
        </div>
      </div>
    );
  };

  const getMonitoredByArray = () => {
    if (Array.isArray(item.monitored_by)) {
      return item.monitored_by;
    }
    if (typeof item.monitored_by === "string") {
      return item.monitored_by
        .replace(/[{}]/g, "")
        .split(",")
        .map((username: string) => username.trim());
    }
    return [];
  };
  console.log(item);
  const formattedPublishDate = formatDate(item.publish_date);
  const formattedCreatedDate = formatDate(item.created_at);
  const formattedUpdatedDate = formatDate(item.updated_at);

  return (
    <motion.tr
      key={item.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="group border-b border-gray-100 hover:bg-gray-50/50"
    >
      <TableCell className="py-4 text-left align-middle">
        <div className="mx-auto w-fit">{renderVideoThumbnail(item)}</div>
      </TableCell>
      <TableCell className="text-left align-middle">
        <div className="mx-auto w-fit">{renderEngagement(item)}</div>
      </TableCell>
      <TableCell className="text-left align-middle">
        <div className="flex flex-col space-y-1 mx-auto w-fit">
          <div className="flex items-center text-sm text-gray-700">
            <Calendar className="h-3.5 w-3.5 mr-1.5 text-gray-500" />
            {formattedPublishDate.date}
          </div>
          <div className="flex items-center text-sm text-gray-500">
            <Clock className="h-3.5 w-3.5 mr-1.5 text-gray-400" />
            {formattedPublishDate.time}
          </div>
        </div>
      </TableCell>
      <TableCell className="text-left align-middle">
        <div className="mx-auto w-fit">
          <Badge className="bg-[#405de6] text-white border-none px-3 py-1 hover:opacity-90 transition-opacity">
            <a
              href={`https://www.instagram.com/${item.username}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              @{item.username}
            </a>
          </Badge>
        </div>
      </TableCell>
      {type === "monitored" && (
        <TableCell className="text-center align-middle">
          <div className="flex flex-col gap-2 items-center justify-center">
            {getMonitoredByArray().map((username: string, index: number) => (
              <Badge
                key={index}
                className="px-2 py-1 rounded-full bg-primary text-white border-1 border-black hover:bg-purple-300 cursor-pointer"
                onClick={() => onUserClick(username)}
              >
                @{username}
              </Badge>
            ))}
          </div>
        </TableCell>
      )}
      <TableCell className="text-center align-middle">
        {item.is_watched && item.is_monitored ? (
          <Badge className="px-2 py-1 rounded-full bg-purple-100 text-purple-700">
            Both
          </Badge>
        ) : item.is_watched ? (
          <Badge className="px-2 py-1 rounded-full bg-green-100 text-green-700">
            Watched
          </Badge>
        ) : (
          <Badge className="px-2 py-1 rounded-full bg-blue-100 text-blue-700">
            Monitored
          </Badge>
        )}
      </TableCell>
      <TableCell className="text-center align-middle">
        <Badge
          variant={!item.nbAlerts ? "default" : "outline"}
          className="px-2 py-1"
        >
          {item.nbAlerts || 0}
        </Badge>
      </TableCell>
      <TableCell className="text-left align-middle">
        <div className="flex flex-col space-y-1 mx-auto w-fit">
          <div className="flex items-center text-sm text-gray-700">
            <Calendar className="h-3.5 w-3.5 mr-1.5 text-gray-500" />
            {formattedCreatedDate.date}
          </div>
          <div className="flex items-center text-sm text-gray-500">
            <Clock className="h-3.5 w-3.5 mr-1.5 text-gray-400" />
            {type === "monitored"
              ? formattedCreatedDate.time
              : formattedUpdatedDate.time}
          </div>
        </div>
      </TableCell>
      <TableCell className="text-center align-middle">
        <Badge
          className={`px-2 py-1 ${
            item.status.toLowerCase() === "active"
              ? "bg-green-100 text-green-700 hover:bg-green-200"
              : "bg-red-100 text-red-700 hover:bg-red-200"
          }`}
        >
          {item.status.toLowerCase() === "active" ? (
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
              Active
            </div>
          ) : (
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-red-500"></div>
              Inactive
            </div>
          )}
        </Badge>
      </TableCell>
      <TableCell className="text-center align-middle">
        <div className="flex items-center justify-center">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onStatusToggle(item)}
            className={`${
              item.status.toLowerCase() === "active"
                ? "text-green-500 hover:text-green-600 hover:bg-green-50"
                : "text-red-500 hover:text-red-600 hover:bg-red-50"
            }`}
          >
            {item.status.toLowerCase() === "active" ? (
              <PowerOff className="w-5 h-5" />
            ) : (
              <Power className="w-5 h-5" />
            )}
          </Button>
        </div>
      </TableCell>
      <TableCell className="text-center align-middle">
        <div className="flex items-center justify-center">
          {refreshingContentCode === item.code ? (
            <LoadingSpinner size="sm" />
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onRefresh(item)}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Refresh Content
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </TableCell>
    </motion.tr>
  );
};
