/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@radix-ui/react-label";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { IconBrandInstagram } from "@tabler/icons-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Power, PowerOff } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

import useApi from "@/hooks/useApi";
import ImageWithProxy from "../common/ImageWithProxy";
import { Badge } from "../ui/badge";
import { BaseContent } from "@/types/content.types";
import { ProtectedContent, WatchedContent } from "@/types/database.types";
export default function ContentTable() {
  const { get, post, put } = useApi();
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [username, setUsername] = useState("");
  const [selectedContent, setSelectedContent] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 25;
  const [_noResults, setNoResults] = useState(false);
  const location = useLocation();
  const basePath = import.meta.env.VITE_BASE_PATH || "";
  const fullPath = `${basePath}${location.pathname}`;
  console.log(fullPath);

  const getDefaultTab = () => {
    const savedTab = localStorage.getItem("activeTab");
    return savedTab === "protected" || savedTab === "watched"
      ? savedTab
      : "protected";
  };
  const [activeTab, setActiveTab] = useState<"protected" | "watched">(
    getDefaultTab()
  );

  const getTypeBadge = (type: "Monitored" | "Watched" | "Both") => {
    switch (type) {
      case "Monitored":
        return <Badge className="bg-blue-100 text-blue-700">Monitored</Badge>;
      case "Watched":
        return <Badge className="bg-green-100 text-green-700">Watched</Badge>;
      case "Both":
        return <Badge className="bg-purple-100 text-purple-700">Both</Badge>;
      default:
        return <Badge className="bg-gray-100 text-gray-500">Unknown</Badge>;
    }
  };

  const handleAddContent = async () => {
    setLoading(true);

    try {
      const response = await post.createProtectedContent(url, username);

      if (response.success === false) {
        toast.error("Error", {
          description: response.message,
        });
      } else {
        toast.success("Successful", {
          description: "Content added!",
        });
      }

      setUrl("");
      setIsModalOpen(false);
      await loadContent();

      let updatedData = [];
      if (activeTab === "protected") {
        updatedData = await fetchProtectedContent();
      } else {
        updatedData = await fetchWatchedContent();
      }

      setData(updatedData);
    } catch (error: any) {
      if (error.response?.data?.message?.includes("already monitored")) {
        toast.error("Error", {
          description: `This content is already monitored by ${username}.`,
        });
      } else {
        toast.error("Error", {
          description: `Failed to add content for ${username}`,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleAddContent();
  };

  const fetchProtectedContent = async () => {
    setLoading(true);
    setError("");

    try {
      const protectedData = await get.fetchAllProtectedContent();
      const watchedData = await get.fetchAllWatchedContent();

      const mediaTypeMap = new Map<string, "Monitored" | "Watched" | "Both">();

      protectedData.forEach((item: ProtectedContent) => {
        if (item.is_watched) {
          mediaTypeMap.set(item.code, "Both");
        } else {
          mediaTypeMap.set(item.code, "Monitored");
        }
      });

      watchedData.forEach((item: WatchedContent) => {
        if (item.is_monitorized) {
          mediaTypeMap.set(item.code, "Both");
        } else if (!mediaTypeMap.has(item.code)) {
          mediaTypeMap.set(item.code, "Watched");
        }
      });

      const combinedData = [
        ...protectedData,
        ...watchedData.filter(
          (item: { is_monitorized: any }) => item.is_monitorized
        ),
      ];

      const fetchedData = combinedData.map((item: any) => ({
        id: item.id,
        thumbnail: item.thumbnail_url,
        caption: item.caption || "No caption",
        engagement: {
          views: item.ig_play_count || 0,
          comments: item.comment_count || 0,
          shares: item.reshare_count || 0,
          likes: item.like_count || 0,
        },
        igCreatedDate: new Date(item.created_at).toLocaleDateString(),
        protectedBy: item.protected_by || item.monitorized_by,
        creators: [
          {
            username: item.username || item.owner_username || "Unknown",
            profileUrl: `https://www.instagram.com/${
              item.username || item.owner_username
            }`,
          },
          ...(item.coauthor_producers || []).map((coauthor: any) => ({
            username: coauthor.username,
            profileUrl: `https://www.instagram.com/${coauthor.username}`,
          })),
        ],
        nbAlerts: item.nb_alerts || 0,
        createdDate:
          item.updated_at && !isNaN(new Date(item.updated_at).getTime())
            ? new Date(item.updated_at).toISOString()
            : item.created_at && !isNaN(new Date(item.created_at).getTime())
            ? new Date(item.created_at).toISOString()
            : "No available date",
        status: item.status || "Active",
        media_id: item.media_id || "",
        type: mediaTypeMap.get(item.code) || "Unknown",
        code: item.code || "",
      }));

      const sortedData = fetchedData.sort(
        (a, b) =>
          new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime()
      );

      return sortedData;
    } catch (err) {
      console.error("Error fetching protected content:", err);
      setError("Failed to load protected content.");
      return [];
    } finally {
      setLoading(false);
    }
  };

  const fetchWatchedContent = async () => {
    setLoading(true);
    setError("");

    try {
      const protectedData = await get.fetchAllProtectedContent();
      const watchedData = await get.fetchAllWatchedContent();

      const mediaTypeMap = new Map<string, "Monitored" | "Watched" | "Both">();

      watchedData.forEach((item: WatchedContent) => {
        if (item.is_monitorized) {
          mediaTypeMap.set(item.code, "Both");
        } else {
          mediaTypeMap.set(item.code, "Watched");
        }
      });

      protectedData.forEach((item: ProtectedContent) => {
        if (item.is_watched) {
          mediaTypeMap.set(item.code, "Both");
        } else if (!mediaTypeMap.has(item.code)) {
          mediaTypeMap.set(item.code, "Monitored");
        }
      });

      const combinedData = [
        ...watchedData,
        ...protectedData.filter((item: { is_watched: any }) => item.is_watched),
      ];

      const fetchedData = combinedData.map((item: any) => ({
        id: item.id,
        thumbnail: item.thumbnail_url,
        caption: item.caption || "No caption",
        engagement: {
          views: item.ig_play_count || 0,
          comments: item.comment_count || 0,
          shares: item.reshare_count || 0,
          likes: item.like_count || 0,
        },
        igCreatedDate: new Date(item.created_at).toLocaleDateString(),
        watchedBy: item.monitorized_by || item.protected_by,
        creators: [
          {
            username: item.username || item.owner_username || "Unknown",
            profileUrl: `https://www.instagram.com/${
              item.username || item.owner_username
            }`,
          },
          ...(item.coauthor_producers || []).map((coauthor: any) => ({
            username: coauthor.username,
            profileUrl: `https://www.instagram.com/${coauthor.username}`,
          })),
        ],
        nbAlerts: item.nb_alerts || 0,
        createdDate: new Date(item.created_at).toISOString(),
        status: item.status || "Active",
        media_id: item.media_id || "",
        type: mediaTypeMap.get(item.code) || "Unknown",
        code: item.code || "",
      }));

      const sortedData = fetchedData.sort(
        (a, b) =>
          new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime()
      );

      return sortedData;
    } catch (err) {
      console.error("Error fetching watched content:", err);
      setError("Failed to load watched content.");
      return [];
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (content: BaseContent) => {
    setSelectedContent(content);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedContent(null);
  };

  const handleToggleStatus = async (content: BaseContent) => {
    if (!selectedContent) return;

    try {
      const updatedStatus =
        content.status === "Active" ? "Not Active" : "Active";
      if (activeTab === "protected") {
        await put.updateProtectedContentStatusById(
          selectedContent.id,
          updatedStatus
        );
      } else {
        await put.updateWatchedContentStatusById(
          selectedContent.id,
          updatedStatus
        );
      }

      toast.success("Success", {
        description: `Content status changed to "${updatedStatus}" successfully.`,
      });

      let updatedData = [];
      if (activeTab === "protected") {
        updatedData = await fetchProtectedContent();
      } else {
        updatedData = await fetchWatchedContent();
      }
      setData(updatedData);
      handleCloseDialog();
    } catch (error) {
      console.error("Error updating content status:", error);
      toast.error("Error", {
        description: "Failed to update content status. Please try again.",
      });
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000 && num < 1000000) {
      return `${(num / 1000).toFixed(0)}K`;
    } else if (num >= 1000000) {
      return `${(num / 1000000).toFixed(0)}M`;
    }
    return num.toString();
  };

  const handleUserClick = (username: string) => {
    setSearchTerm(username);
  };

  const safeSearchTerm = String(searchTerm || "")
    .trim()
    .toLowerCase();

  const filteredProtectedData = useMemo(() => {
    return data.filter(
      (item) =>
        item.creators.some((creator: { username: string }) =>
          creator.username.toLowerCase().includes(searchTerm.toLowerCase())
        ) ||
        item.caption.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (Array.isArray(item.protectedBy)
          ? item.protectedBy.some((protector: string) =>
              protector.toLowerCase().includes(searchTerm.toLowerCase())
            )
          : item.protectedBy?.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [searchTerm, data]);

  const filteredWatchedData = data.filter(
    (item) =>
      item.creators.some((creator: { username: string }) =>
        creator.username.toLowerCase().includes(safeSearchTerm)
      ) || item.caption.toLowerCase().includes(safeSearchTerm)
  );

  const paginatedProtectedData = Array.isArray(filteredProtectedData)
    ? filteredProtectedData.slice(
        (currentPage - 1) * rowsPerPage,
        currentPage * rowsPerPage
      )
    : [];

  const paginatedWatchedData = Array.isArray(filteredProtectedData)
    ? filteredWatchedData.slice(
        (currentPage - 1) * rowsPerPage,
        currentPage * rowsPerPage
      )
    : [];

  const totalPages =
    activeTab === "protected"
      ? Math.ceil(filteredProtectedData.length / rowsPerPage)
      : Math.ceil(filteredWatchedData.length / rowsPerPage);

  const loadContent = async () => {
    setLoading(true);
    setError("");

    try {
      let content =
        activeTab === "protected"
          ? await fetchProtectedContent()
          : await fetchWatchedContent();

      if (!content || !Array.isArray(content)) content = [];

      setData(content);
      setNoResults(
        searchTerm.trim() !== "" &&
          content.filter((item) => {
            const protectedBy = (item as any).protected_by?.toLowerCase();
            const watchedBy = (item as any).watched_by?.toLowerCase();

            return activeTab === "protected"
              ? protectedBy?.includes(searchTerm.toLowerCase())
              : watchedBy?.includes(searchTerm.toLowerCase());
          }).length === 0
      );
    } catch (err) {
      setError("Failed to load content.");
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContent();
  }, [activeTab]);

  return (
    <div className="p-6 w-full">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold mb-6">Content</h1>
        <div className="flex gap-3">
          {activeTab === "protected" && (
            <Button
              className="bg-purple-500 hover:bg-purple-600"
              onClick={() => setIsModalOpen(true)}
            >
              Add Content
            </Button>
          )}
        </div>
      </div>

      {selectedContent && (
        <AlertDialog open={isDialogOpen} onOpenChange={handleCloseDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              {selectedContent.status === "Active" ? (
                <AlertDialogDescription>
                  Do you really want to deactivate this media from{" "}
                  <strong>{selectedContent.protectedBy}</strong>?
                </AlertDialogDescription>
              ) : (
                <AlertDialogDescription>
                  Do you want to activate this media from{" "}
                  <strong>{selectedContent.protectedBy}</strong>?
                </AlertDialogDescription>
              )}
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={handleCloseDialog}>
                Cancel
              </AlertDialogCancel>
              {selectedContent.status === "Active" ? (
                <AlertDialogAction
                  className="bg-red-500 hover:bg-red-600 text-white"
                  onClick={() => handleToggleStatus(selectedContent)}
                >
                  Confirm
                </AlertDialogAction>
              ) : (
                <AlertDialogAction
                  className="bg-green-500 hover:bg-green-600 text-white"
                  onClick={() => handleToggleStatus(selectedContent)}
                >
                  Confirm
                </AlertDialogAction>
              )}
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}

      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-white rounded-lg shadow-lg w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-right">
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                &times;
              </button>
            </div>
            <h2 className="text-lg font-semibold text-center mb-4">
              Add Instagram Content
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label
                  htmlFor="instagram-url"
                  className="text-sm font-medium text-gray-700"
                >
                  Instagram Post URL
                </Label>
                <div className="relative">
                  <Input
                    id="instagram-url"
                    type="url"
                    placeholder="https://www.instagram.com/p/..."
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  />
                  <IconBrandInstagram className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="username"
                    className="text-sm font-medium text-gray-700"
                  >
                    Username
                  </Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder="Enter username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="pl-3 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>
              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold py-2 px-4 rounded-md hover:from-purple-600 hover:to-pink-600 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50 transition-all duration-300"
              >
                Add Content
              </Button>
              <p className="text-center text-sm text-gray-500">
                Paste the URL of the Instagram post you want to add
              </p>
            </form>
          </div>
        </div>
      )}

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          setActiveTab(value as "protected" | "watched");
          localStorage.setItem("activeTab", value);
        }}
        className="w-full"
      >
        <TabsList className="pl-3 flex gap-4 mb-4 max-w-[230px]">
          <TabsTrigger value="protected">From Users</TabsTrigger>
          <TabsTrigger value="watched">From Watchlist</TabsTrigger>
        </TabsList>

        <TabsContent value="protected">
          <div className="flex justify-between items-center mb-6">
            <Input
              placeholder="Search content..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
            <span className="text-sm text-gray-500">
              {filteredProtectedData.length} records
            </span>
          </div>

          {loading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 z-50">
              <div className="flex flex-col items-center">
                <LoadingSpinner />
                <p className="text-primary font-medium mt-2">
                  Loading content...
                </p>
              </div>
            </div>
          ) : error ? (
            <p className="text-red-500">{error}</p>
          ) : filteredProtectedData.length === 0 && searchTerm.trim() !== "" ? (
            <p className="text-center text-gray-500">
              No results found for "{searchTerm}"
            </p>
          ) : Array.isArray(paginatedProtectedData) &&
            paginatedProtectedData.length > 0 ? (
            <div className="border rounded-lg overflow-x-auto w-full">
              <div className="flex-1">
                <Table className="min-w-max w-full">
                  <TableHeader className="bg-gray-50/80">
                    <TableRow className="border-b">
                      <TableHead className="text-center">Thumbnail</TableHead>
                      <TableHead className="text-center">
                        IG Engagement
                      </TableHead>
                      <TableHead className="text-center">
                        IG Created date
                      </TableHead>
                      <TableHead className="text-center">IG User</TableHead>
                      <TableHead className="text-center">Oriane User</TableHead>
                      <TableHead className="text-center">Type</TableHead>
                      <TableHead className="text-center">Nb Alerts</TableHead>
                      <TableHead className="text-center">
                        Created Date
                      </TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead className="text-center">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedProtectedData.map((item) => (
                      <TableRow key={item.id} className="hover:bg-gray-50">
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
                                    <ImageWithProxy
                                      imageUrl={item.thumbnail}
                                      altText={item.caption}
                                      className="h-full w-full object-cover"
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
                                  <p className="text-sm text-white">
                                    {item.caption}
                                  </p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>
                        </TableCell>
                        <TableCell className="text-left align-middle">
                          <div className="flex flex-col justify-center items-center h-full">
                            <div className="space-y-1 text-left">
                              <p className="font-semibold">
                                {formatNumber(item.engagement.views)} views
                              </p>
                              <p className="font-semibold">
                                {formatNumber(item.engagement.comments)}{" "}
                                comments
                              </p>
                              <p className="font-semibold">
                                {formatNumber(item.engagement.shares)} shares
                              </p>
                              <p className="font-semibold">
                                {formatNumber(item.engagement.likes)} likes
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          {item.igCreatedDate}
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex flex-col items-center justify-center space-y-2">
                            {item.creators.map(
                              (
                                creator: {
                                  username: string;
                                  profileUrl: string;
                                },
                                index: number
                              ) => (
                                <Badge
                                  key={index}
                                  className="px-2 py-1 rounded-full bg-[#405de6] hover:bg-blue-300 text-white border-1 border-black"
                                >
                                  <a
                                    href={creator.profileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-medium"
                                  >
                                    @{creator.username}
                                  </a>
                                </Badge>
                              )
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex flex-col gap-2 items-center justify-center">
                            {Array.isArray(item.protectedBy) ? (
                              item.protectedBy.map(
                                (username: string, index: number) => (
                                  <Badge
                                    key={index}
                                    className="px-2 py-1 rounded-full bg-primary text-white border-1 border-black hover:bg-purple-300"
                                    onClick={() => handleUserClick(username)}
                                  >
                                    {username}
                                  </Badge>
                                )
                              )
                            ) : (
                              <Badge
                                className="px-2 py-1 rounded-full bg-primary text-white border-1 border-black hover:bg-purple-300"
                                onClick={() =>
                                  handleUserClick(item.protectedBy)
                                }
                              >
                                {item.protectedBy}
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          {getTypeBadge(item.type)}
                        </TableCell>
                        <TableCell className="text-center">
                          {item.nbAlerts}
                        </TableCell>
                        <TableCell className="text-center">
                          {new Date(item.createdDate).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-center">
                          {item.status}
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="relative">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleOpenDialog(item)}
                              className={`${
                                item.status === "Active"
                                  ? "text-green-500"
                                  : "text-red-500"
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
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="flex justify-center w-full bg-gray-50 sticky bottom-0 z-10 shadow-md">
                <Pagination>
                  <PaginationContent>
                    {/* Botón Anterior */}
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        onClick={() =>
                          setCurrentPage((prev) => Math.max(prev - 1, 1))
                        }
                        className={
                          currentPage === 1
                            ? "cursor-not-allowed opacity-50"
                            : ""
                        }
                      >
                        Previous
                      </PaginationPrevious>
                    </PaginationItem>

                    {/* Páginas dinámicas */}
                    {Array.from({ length: totalPages }).map((_, index) => {
                      const pageNumber = index + 1;

                      if (
                        pageNumber === 1 ||
                        pageNumber === totalPages ||
                        (pageNumber >= currentPage - 2 &&
                          pageNumber <= currentPage + 2)
                      ) {
                        return (
                          <PaginationItem key={pageNumber}>
                            <PaginationLink
                              href="#"
                              onClick={(e) => {
                                e.preventDefault();
                                setCurrentPage(pageNumber);
                              }}
                              className={
                                currentPage === pageNumber
                                  ? "font-bold text-blue-600"
                                  : ""
                              }
                            >
                              {pageNumber}
                            </PaginationLink>
                          </PaginationItem>
                        );
                      }

                      if (
                        (pageNumber === 2 && currentPage > 4) ||
                        (pageNumber === totalPages - 1 &&
                          currentPage < totalPages - 3)
                      ) {
                        return (
                          <PaginationItem key={`ellipsis-${pageNumber}`}>
                            <PaginationEllipsis />
                          </PaginationItem>
                        );
                      }

                      return null;
                    })}

                    {/* Botón Siguiente */}
                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        onClick={() =>
                          setCurrentPage((prev) =>
                            Math.min(prev + 1, totalPages)
                          )
                        }
                        className={
                          currentPage === totalPages
                            ? "cursor-not-allowed opacity-50"
                            : ""
                        }
                      >
                        Next
                      </PaginationNext>
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            </div>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 z-50">
              <div className="flex flex-col items-center">
                <LoadingSpinner />
                <p className="text-primary font-medium mt-2">
                  Loading content...
                </p>
              </div>
            </div>
          )}

          <div className="mt-4 text-right text-sm text-gray-500">
            Sum :{" "}
            {filteredProtectedData.reduce(
              (sum, item) => sum + item.nbAlerts,
              0
            )}
          </div>
        </TabsContent>

        {/* 🔵 Watched Content Table */}
        <TabsContent value="watched">
          <div className="flex justify-between items-center mb-6">
            <Input
              placeholder="Search content..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
            <span className="text-sm text-gray-500">
              {filteredWatchedData.length} records
            </span>
          </div>

          {loading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 z-50">
              <div className="flex flex-col items-center">
                <LoadingSpinner />
                <p className="text-primary font-medium mt-2">
                  Loading content...
                </p>
              </div>
            </div>
          ) : error ? (
            <p className="text-red-500">{error}</p>
          ) : filteredWatchedData.length === 0 && searchTerm.trim() !== "" ? (
            <p className="text-center text-gray-500">
              No results found for "{searchTerm}"
            </p>
          ) : Array.isArray(paginatedWatchedData) &&
            paginatedWatchedData.length > 0 ? (
            <div className="border rounded-lg overflow-x-auto w-full">
              <div className="flex-1">
                <Table className="min-w-max w-full">
                  <TableHeader className="bg-gray-50/80">
                    <TableRow className="border-b">
                      <TableHead className="text-center">Thumbnail</TableHead>
                      <TableHead className="text-center">
                        IG Engagement
                      </TableHead>
                      <TableHead className="text-center">
                        IG Created date
                      </TableHead>
                      <TableHead className="text-center">IG User</TableHead>
                      <TableHead className="text-center">Type</TableHead>
                      <TableHead className="text-center">Nb Alerts</TableHead>
                      <TableHead className="text-center">
                        Created Date
                      </TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead className="text-center">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedWatchedData.map((item) => (
                      <TableRow key={item.id} className="hover:bg-gray-50">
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
                                    <ImageWithProxy
                                      imageUrl={item.thumbnail}
                                      altText={item.caption}
                                      className="h-full w-full object-cover"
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
                                  <p className="text-sm text-white">
                                    {item.caption}
                                  </p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>
                        </TableCell>
                        <TableCell className="text-left align-middle">
                          <div className="flex flex-col justify-center items-center h-full">
                            <div className="space-y-1 text-left">
                              <p className="font-semibold">
                                {formatNumber(item.engagement.views)} views
                              </p>
                              <p className="font-semibold">
                                {formatNumber(item.engagement.comments)}{" "}
                                comments
                              </p>
                              <p className="font-semibold">
                                {formatNumber(item.engagement.shares)} shares
                              </p>
                              <p className="font-semibold">
                                {formatNumber(item.engagement.likes)} likes
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          {item.igCreatedDate}
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex flex-col items-center justify-center space-y-2">
                            {item.creators.map(
                              (
                                creator: {
                                  username: string;
                                  profileUrl: string;
                                },
                                index: number
                              ) => (
                                <Badge
                                  key={index}
                                  className="px-2 py-1 rounded-full bg-[#405de6] hover:bg-blue-300 text-white border-1 border-black"
                                >
                                  <a
                                    href={creator.profileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-medium"
                                  >
                                    @{creator.username}
                                  </a>
                                </Badge>
                              )
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          {getTypeBadge(item.type)}
                        </TableCell>
                        <TableCell className="text-center">
                          {item.nbAlerts}
                        </TableCell>
                        <TableCell className="text-center">
                          {new Date(item.createdDate).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-center">
                          {item.status}
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="relative">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleOpenDialog(item)}
                              className={`${
                                item.status === "Active"
                                  ? "text-green-500"
                                  : "text-red-500"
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
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="flex justify-center w-full bg-gray-50 sticky bottom-0 z-10 shadow-md">
                <Pagination>
                  <PaginationContent>
                    {/* Botón Anterior */}
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        onClick={() =>
                          setCurrentPage((prev) => Math.max(prev - 1, 1))
                        }
                        className={
                          currentPage === 1
                            ? "cursor-not-allowed opacity-50"
                            : ""
                        }
                      >
                        Previous
                      </PaginationPrevious>
                    </PaginationItem>

                    {Array.from({ length: totalPages }).map((_, index) => {
                      const pageNumber = index + 1;

                      if (
                        pageNumber === 1 ||
                        pageNumber === totalPages ||
                        (pageNumber >= currentPage - 2 &&
                          pageNumber <= currentPage + 2)
                      ) {
                        return (
                          <PaginationItem key={pageNumber}>
                            <PaginationLink
                              href="#"
                              onClick={(e) => {
                                e.preventDefault();
                                setCurrentPage(pageNumber);
                              }}
                              className={
                                currentPage === pageNumber
                                  ? "font-bold text-blue-600"
                                  : ""
                              }
                            >
                              {pageNumber}
                            </PaginationLink>
                          </PaginationItem>
                        );
                      }

                      if (
                        (pageNumber === 2 && currentPage > 4) ||
                        (pageNumber === totalPages - 1 &&
                          currentPage < totalPages - 3)
                      ) {
                        return (
                          <PaginationItem key={`ellipsis-${pageNumber}`}>
                            <PaginationEllipsis />
                          </PaginationItem>
                        );
                      }

                      return null;
                    })}

                    {/* Botón Siguiente */}
                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        onClick={() =>
                          setCurrentPage((prev) =>
                            Math.min(prev + 1, totalPages)
                          )
                        }
                        className={
                          currentPage === totalPages
                            ? "cursor-not-allowed opacity-50"
                            : ""
                        }
                      >
                        Next
                      </PaginationNext>
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            </div>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 z-50">
              <div className="flex flex-col items-center">
                <LoadingSpinner />
                <p className="text-primary font-medium mt-2">
                  Loading content...
                </p>
              </div>
            </div>
          )}

          <div className="mt-4 text-right text-sm text-gray-500">
            Sum :{" "}
            {filteredWatchedData.reduce((sum, item) => sum + item.nbAlerts, 0)}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
