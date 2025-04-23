import { motion } from "framer-motion";
import {
  BarChart3,
  MessageSquare,
  Share2,
  Heart,
  Calendar,
  Clock,
  MoreVertical,
  RefreshCw,
  Trash,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TableCell } from "@/components/ui/table";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { VideoMobile } from "@/components/common/VideoMobile";
import { ConfirmationModal } from "@/components/common/ConfirmationModal";
import { formatNumber } from "@/utils/content/formatters";
import { useState } from "react";
import type { BaseContent } from "@/types/content.types";
interface ContentTableRowProps {
  item: BaseContent;
  onUserClick: (username: string) => void;
  type: "monitored" | "watched";
  index?: number;
  onRefresh: (content: BaseContent) => void;
  refreshingContentCode: string | null;
  onDelete?: (id: string) => Promise<void>;
  onDeleteRefresh: () => void;
}

export const ContentTableRow = ({
  item,
  onUserClick,
  onRefresh,
  refreshingContentCode,
  type,
  index = 0,
  onDelete,
  onDeleteRefresh,
}: ContentTableRowProps) => {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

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

  const handleDelete = async () => {
    if (onDelete) {
      setIsDeleting(true);
      try {
        await onDelete(item.id);
        onDeleteRefresh();
      } finally {
        setIsDeleting(false);
        setIsDeleteModalOpen(false);
      }
    }
  };

  const formattedPublishDate = formatDate(item.publish_date);
  const formattedCreatedDate = formatDate(item.created_at);
  const formattedUpdatedDate = formatDate(item.updated_at);

  return (
    <>
      <motion.tr
        key={item.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: index * 0.05 }}
        className="group border-b border-gray-200 hover:bg-gray-50/50"
      >
        <TableCell className="py-4 text-left align-middle w-44">
          <div className="mx-auto w-fit"><VideoMobile code={item.code} caption={item.caption} /></div>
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
            <a
              href={`https://www.instagram.com/${item.username}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Badge 
              className="px-3 py-1 bg-primary text-white border-none hover:bg-primary transition-all
                hover:scale-105 shadow-gray-500/50 shadow-lg hover:shadow-primary/70 bg-black hover:bg-black">
                  @{item.username}
              </Badge>
            </a>
          </div>
        </TableCell>
        {type === "monitored" && (
          <TableCell className="text-center align-middle">
            <div className="flex flex-col gap-2 items-center justify-center">
              {getMonitoredByArray().map((username: string, index: number) => (
                <Badge
                  key={index}
                  className="px-3 py-1 rounded-full bg-primary text-white border-1 border-black hover:bg-primary cursor-pointer shadow-gray-500/50 shadow-lg hover:shadow-primary/70 transition-all"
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
            <Badge className="px-3 py-1 rounded-full text-white bg-pink-500 border-pink-500 shadow-gray-500/50 shadow-lg hover:shadow-pink-300 hover:bg-pink-500 transition-all">
              Both
            </Badge>
          ) : item.is_watched ? (
            <Badge className="px-3 py-1 rounded-full text-white bg-cyan-500 border-cyan-500 shadow-gray-500/50 shadow-lg hover:shadow-cyan-300 hover:bg-cyan-500 transition-all">
              Watched
            </Badge>
          ) : (
            <Badge className="px-3 py-1 rounded-full text-white bg-blue-500 border-blue-500 shadow-gray-500/50 shadow-lg hover:shadow-blue-300 hover:bg-blue-500 transition-all">
              Monitored
            </Badge>
          )}
        </TableCell>
        <TableCell className="text-center align-middle">
          <Badge
            variant={!item.nbAlerts ? "default" : "outline"}
            className="px-2 py-1 bg-gray-400 text-white shadow-gray-500 shadow-md hover:bg-gray-400 transition-colors"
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
            className={`px-3 py-1 shadow-gray-500/50 shadow-lg ${
              item.status.toLowerCase() === "active"
                ? "bg-green-700 text-white hover:bg-green-700"
                : "bg-red-700 text-white hover:bg-red-700"
            }`}
          >
            {item.status.toLowerCase() === "active" ? (
              <div className="flex items-center gap-1">
                <div className="mr-1 w-1.5 h-1.5 rounded-full bg-green-500"></div>
                Active
              </div>
            ) : (
              <div className="flex items-center gap-1">
                <div className="mr-1 w-1.5 h-1.5 rounded-full bg-red-500"></div>
                Inactive
              </div>
            )}
          </Badge>
        </TableCell>
        <TableCell className="text-center align-middle">
          <div className="flex items-center justify-center">
            {refreshingContentCode === item.code ? (
              <LoadingSpinner size="sm" />
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="border hover:shadow-inner hover:shadow-gray-200 hover:bg-gray-100">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => onRefresh(item)} className="p-2 pr-4 text-sm">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh metadata
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={() => setIsDeleteModalOpen(true)} 
                    className="p-2"
                  >
                    <Trash className="h-4 w-4 mr-2" />
                    Delete row
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </div>
        </TableCell>
      </motion.tr>
      <ConfirmationModal
        open={isDeleteModalOpen}
        onOpenChange={setIsDeleteModalOpen}
        title="Delete Content"
        description={`Are you sure you want to delete this content from ${item.username}? This action cannot be undone.`}
        confirmText="Delete"
        isDestructive={true}
        onConfirm={handleDelete}
        isConfirmLoading={isDeleting}
      />
    </>
  );
};
