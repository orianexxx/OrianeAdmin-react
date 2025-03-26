import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Power, PowerOff } from "lucide-react";
import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import { TableCell, TableRow } from "@/components/ui/table";
import { formatNumber } from "@/utils/content/formatters";
import { BaseContent } from "@/types/content.types";
import { S3Image } from "@/components/common/S3Image";
import useApi from "@/hooks/useApi";

interface ContentTableRowProps {
  item: BaseContent;
  onStatusToggle: (content: BaseContent) => void;
  onUserClick: (username: string) => void;
  type: "monitored" | "watched";
}

export const ContentTableRow = ({
  item,
  onStatusToggle,
  onUserClick,
  type,
}: ContentTableRowProps) => {
  const { get } = useApi();

  const renderRoleBadge = (isWatched: boolean, isMonitored: boolean) => {
    let label = "";
    let badgeClass = "";

    if (type === "monitored") {
      if (isWatched) {
        label = "Both";
        badgeClass = "bg-purple-100 text-purple-700";
      } else {
        label = "Monitored";
        badgeClass = "bg-blue-100 text-blue-700";
      }
    } else {
      if (isMonitored) {
        label = "Both";
        badgeClass = "bg-purple-100 text-purple-700";
      } else {
        label = "Watched";
        badgeClass = "bg-green-100 text-green-700";
      }
    }

    return (
      <Badge className={`px-2 py-1 rounded-full ${badgeClass}`}>{label}</Badge>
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

  return (
    <TableRow className="hover:bg-gray-50">
      <TableCell className="py-4 text-center align-middle">
        <div className="flex flex-col items-center justify-center space-y-4 max-w-[70px] mx-auto">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger>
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
                    getImageUrl={get.getImageUrl}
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
              </TooltipTrigger>
              <TooltipContent
                className="bg-gray-800 max-w-[250px]"
                data-side="right"
              >
                <p className="text-sm text-white">{item.caption}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </TableCell>
      <TableCell className="text-left align-middle">
        <div className="flex flex-col justify-center items-center h-full">
          <div className="space-y-1 text-left">
            <p className="font-semibold">
              {formatNumber(item.ig_play_count) || 0} views
            </p>
            <p className="font-semibold">
              {formatNumber(item.comment_count) || 0} comments
            </p>
            <p className="font-semibold">
              {item.reshare_count != null
                ? formatNumber(item.reshare_count)
                : "0"}{" "}
              shares
            </p>
            <p className="font-semibold">
              {formatNumber(item.like_count) || 0} likes
            </p>
          </div>
        </div>
      </TableCell>
      <TableCell className="text-center">
        {new Date(item.publish_date).toLocaleDateString()}
      </TableCell>
      <TableCell className="text-center">
        <div className="flex flex-col items-center justify-center space-y-2">
          <Badge className="px-2 py-1 rounded-full bg-[#405de6] hover:bg-blue-300 text-white border-1 border-black">
            <a
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium"
            >
              @{item.username}
            </a>
          </Badge>
        </div>
      </TableCell>
      {type === "monitored" && (
        <TableCell className="text-center">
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
      <TableCell className="text-center">
        {renderRoleBadge(item.is_watched, item.is_monitored)}
      </TableCell>
      <TableCell className="text-center">{item.nbAlerts || 0}</TableCell>
      <TableCell className="text-center">
        {new Date(item.created_at).toLocaleDateString()}
      </TableCell>
      <TableCell className="text-center">{item.status}</TableCell>
      <TableCell className="text-center">
        <div className="relative">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onStatusToggle(item)}
            className={`${
              item.status === "Active" ? "text-green-500" : "text-red-500"
            } hover:text-opacity-80`}
          >
            {item.status === "Active" ? (
              <PowerOff className="w-5 h-5" />
            ) : (
              <Power className="w-5 h-5" />
            )}
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
};
