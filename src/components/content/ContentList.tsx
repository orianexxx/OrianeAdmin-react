/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Img } from "react-image";
import { Input } from "@/components/ui/input";
import { Label } from "@radix-ui/react-label";
import { IconBrandInstagram } from "@tabler/icons-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Power, PowerOff, RefreshCw } from "lucide-react";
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
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

import useApi from "@/hooks/useApi";
import { Badge } from "../ui/badge";
import { BaseContent } from "@/types/content.types";

export default function ContentTable() {
  const { get, post, put } = useApi();
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [_loading, setLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [_error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [username, setUsername] = useState("");
  const [selectedContent, setSelectedContent] = useState<any>(null);
  const LIMIT = 25;
  const [offset, setOffset] = useState(0);
  const [nextPage, setNextPage] = useState(false);
  const [prevPage, setPrevPage] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [activeTab, setActiveTab] = useState<"monitored" | "watched">(
    "monitored"
  );
  const [count, setCount] = useState(0);
  const [data, setData] = useState<any[]>([]);

  // Modify the state variables for content update
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateProgress, setUpdateProgress] = useState<string>("0%");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshProgress, setRefreshProgress] = useState<string>("");

  useEffect(() => {
    let interval: NodeJS.Timeout;

    const checkUpdateProgress = async () => {
      try {
        const progressResponse = await get.contentUpdateProgress();
        console.log("Progress response:", progressResponse);

        // Extraer el valor de progress, formatearlo y añadir el símbolo %
        const progressValue = progressResponse.progress;
        const progressWithPercent = progressValue.toFixed(2) + "%";
        setUpdateProgress(progressWithPercent);
        setIsUpdating(progressValue !== 100);

        if (progressValue === 100) {
          console.log("Clearing interval - reached 100%");
          clearInterval(interval);
        }
      } catch (error) {
        console.error("Error checking update progress:", error);
      }
    };

    // Comprobación inicial
    checkUpdateProgress();

    // Configuración del interval para actualizar el progreso cada 5 segundos
    interval = setInterval(checkUpdateProgress, 5000);

    // Limpieza del interval en el desmontaje
    return () => {
      console.log("Cleaning up interval");
      clearInterval(interval);
    };
  }, []);

  const renderProtectedRoleBadge = (isWatched: boolean) => {
    let label = "";
    let badgeClass = "";

    if (isWatched) {
      label = "Both";
      badgeClass = "bg-purple-100 text-purple-700";
    } else {
      label = "Monitored";
      badgeClass = "bg-blue-100 text-blue-700";
    }

    return (
      <Badge className={`px-2 py-1 rounded-full ${badgeClass}`}>{label}</Badge>
    );
  };

  const renderWatchedRoleBadge = (isMonitored: boolean) => {
    let label = "";
    let badgeClass = "";

    if (isMonitored) {
      label = "Both";
      badgeClass = "bg-purple-100 text-purple-700";
    } else {
      label = "Watched";
      badgeClass = "bg-green-100 text-green-700";
    }

    return (
      <Badge className={`px-2 py-1 rounded-full ${badgeClass}`}>{label}</Badge>
    );
  };

  const fetchContent = async (
    type: "monitored" | "watched",
    offset = 0,
    limit = LIMIT,
    searchTerm?: string
  ) => {
    setLoading(true);

    try {
      const response = await get.fetchContent(type, offset, limit, searchTerm);
      if (!response || !response.data) {
        throw new Error("Invalid API response");
      }

      setData(response.data);
      setCount(response.total);

      const calculatedTotalPages = Math.ceil(response.total / LIMIT) || 1;
      setTotalPages(calculatedTotalPages);

      setNextPage(offset + LIMIT < response.total);
      setPrevPage(offset > 0);

      setError("");
    } catch (err) {
      console.error("Error fetching content:", err);
      setError("Failed to load content.");
    } finally {
      setLoading(false);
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
      setData(response.data);
      fetchContent(activeTab, 0, LIMIT, searchTerm);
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

  const paginatedContent = data;

  useEffect(() => {
    setPageNumber(1);
    setOffset(0);
    fetchContent(activeTab, 0, LIMIT, searchTerm);
  }, [activeTab, searchTerm]);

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
      if (activeTab === "monitored") {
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

      const updatedResponse = await get.fetchContent(
        activeTab,
        0,
        LIMIT,
        searchTerm
      );

      setData(updatedResponse.data);
      handleCloseDialog();
    } catch (error) {
      console.error("Error updating content status:", error);
      toast.error("Error", {
        description: "Failed to update content status. Please try again.",
      });
    }
  };

  const goToNextPage = () => {
    const newPageNumber = pageNumber + 1;
    const newOffset = offset + LIMIT;

    if (newPageNumber <= totalPages) {
      setPageNumber(newPageNumber);
      setOffset(newOffset);
      fetchContent(activeTab, newOffset, LIMIT, searchTerm);
    }
  };

  const goToPrevPage = () => {
    const newPageNumber = pageNumber - 1;
    const newOffset = offset - LIMIT;

    if (newPageNumber >= 1) {
      setPageNumber(newPageNumber);
      setOffset(newOffset);
      fetchContent(activeTab, newOffset, LIMIT, searchTerm);
    }
  };

  const contentPageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPage = parseInt(e.target.value, 10) || 1;
    setPageNumber(newPage);
  };

  const contentPageSubmit = () => {
    const validPageNumber = Math.min(Math.max(pageNumber, 1), totalPages);
    const newOffset = (validPageNumber - 1) * LIMIT;
    setPageNumber(validPageNumber);
    setOffset(newOffset);
    fetchContent(activeTab, newOffset, LIMIT, searchTerm);
  };

  const formatNumber = (num: number) => {
    if (num >= 1000 && num < 1000000) {
      return `${(num / 1000).toFixed(0)}K`;
    } else if (num >= 1000000) {
      return `${(num / 1000000).toFixed(0)}M`;
    }
    return String(num);
  };

  const handleUserClick = (username: string) => {
    setSearchTerm(username);
  };

  // Modify the content update handler
  const handleContentUpdate = async () => {
    try {
      setIsUpdating(true);
      setUpdateProgress("0%"); // Reset progress when starting new update
      const response = await get.contentUpdate();

      if (response.success) {
        toast.success("Content update started", {
          description: response.message,
        });
      } else {
        toast.error("Error", {
          description: response.message,
        });
        setIsUpdating(false);
      }
    } catch (error) {
      console.error("Error starting content update:", error);
      toast.error("Error", {
        description: "Failed to start content update",
      });
      setIsUpdating(false);
    }
  };

  // Function to handle content refresh
  const handleContentRefresh = async () => {
    try {
      setIsRefreshing(true);
      const response = await get.contentRefresh();

      if (response.success) {
        toast.success("Content refresh started", {
          description: response.message,
        });

        // Start polling for progress
        const progressInterval = setInterval(async () => {
          try {
            const progressResponse = await get.contentRefreshProgress();
            if (progressResponse.success) {
              setRefreshProgress(progressResponse.message);
              if (
                progressResponse.message.includes("100%") ||
                progressResponse.message.includes("completed")
              ) {
                clearInterval(progressInterval);
                setIsRefreshing(false);
                setRefreshProgress("");
                // Refresh the content list
                fetchContent(activeTab, offset, LIMIT, searchTerm);
              }
            }
          } catch (error) {
            console.error("Error checking refresh progress:", error);
          }
        }, 2000); // Poll every 2 seconds
      } else {
        toast.error("Error", {
          description: response.message,
        });
        setIsRefreshing(false);
      }
    } catch (error) {
      console.error("Error starting content refresh:", error);
      toast.error("Error", {
        description: "Failed to start content refresh",
      });
      setIsRefreshing(false);
    }
  };

  return (
    <div className="p-6 w-full">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-4">
          <h1 className="text-2xl font-semibold">Content</h1>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleContentRefresh}
                  disabled={isRefreshing}
                  className={`${isRefreshing ? "animate-spin" : ""}`}
                >
                  <RefreshCw className="h-5 w-5" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                {isRefreshing
                  ? `Refresh in progress: ${refreshProgress}`
                  : "Refresh content"}
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <div className="flex items-center gap-4">
          {activeTab === "monitored" && (
            <Button
              className="bg-purple-500 hover:bg-purple-600"
              onClick={() => setIsModalOpen(true)}
            >
              Add Content
            </Button>
          )}
          {activeTab === "watched" && (
            <div className="flex items-center gap-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <div>
                      <Button
                        onClick={handleContentUpdate}
                        disabled={!updateProgress.includes("100%")}
                        className={`bg-blue-500 hover:bg-blue-600 text-white ${
                          !updateProgress.includes("100%")
                            ? "opacity-75 cursor-not-allowed"
                            : ""
                        }`}
                      >
                        Launch acquisition
                      </Button>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>
                    {!updateProgress.includes("100%")
                      ? "Acquisition in progress"
                      : "Start content acquisition"}
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <Badge
                className={`px-3 py-1 ${
                  updateProgress.includes("100%")
                    ? "bg-green-100 text-green-800"
                    : "bg-blue-100 text-blue-800"
                }`}
              >
                Status: {updateProgress}
              </Badge>
            </div>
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
                  ></Input>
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
          setActiveTab(value as "monitored" | "watched");
          localStorage.setItem("activeTab", value);
        }}
        className="w-full"
      >
        <TabsList className="pl-3 flex gap-4 mb-4 max-w-[230px]">
          <TabsTrigger value="monitored">From Users</TabsTrigger>
          <TabsTrigger value="watched">From Watchlist</TabsTrigger>
        </TabsList>

        <TabsContent value="monitored">
          <div className="flex justify-between items-center mb-6">
            <Input
              placeholder="Search content..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
            <span className="text-sm text-gray-500">
              {count != null ? formatNumber(count) : 0} records
            </span>
          </div>

          <div className="border rounded-lg overflow-x-auto w-full">
            <div className="flex-1">
              <Table className="min-w-max w-full">
                <TableHeader className="bg-gray-50/80">
                  <TableRow className="border-b">
                    <TableHead className="text-center">Thumbnail</TableHead>
                    <TableHead className="text-center">IG Engagement</TableHead>
                    <TableHead className="text-center">
                      IG Created date
                    </TableHead>
                    <TableHead className="text-center">IG User</TableHead>
                    <TableHead className="text-center">Oriane User</TableHead>
                    <TableHead className="text-center">Type</TableHead>
                    <TableHead className="text-center">Nb Alerts</TableHead>
                    <TableHead className="text-center">Created Date</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedContent?.length > 0 ? (
                    paginatedContent.map((item) => (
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
                                    <Img
                                      src={item.image_url}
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
                        <TableCell className="text-center">
                          <div className="flex flex-col gap-2 items-center justify-center">
                            {(() => {
                              let monitoredByArray: string[] = [];

                              // Si ya viene como array, lo tomamos directamente
                              if (Array.isArray(item.monitored_by)) {
                                monitoredByArray = item.monitored_by;
                              }
                              // Si viene como string: "{yuri_mhln,julienverse}"
                              else if (typeof item.monitored_by === "string") {
                                // 1. Eliminar llaves con replace
                                const cleanedString = item.monitored_by.replace(
                                  /[{}]/g,
                                  ""
                                );
                                // 2. Separar por comas
                                monitoredByArray = cleanedString
                                  .split(",")
                                  .map((username: string) => username.trim());
                              }

                              return monitoredByArray.map(
                                (username: string, index: number) => (
                                  <Badge
                                    key={index}
                                    className="px-2 py-1 rounded-full bg-primary text-white border-1 border-black hover:bg-purple-300 cursor-pointer"
                                    onClick={() => handleUserClick(username)}
                                  >
                                    @{username}
                                  </Badge>
                                )
                              );
                            })()}
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          {renderProtectedRoleBadge(item.is_watched)}
                        </TableCell>
                        <TableCell className="text-center">
                          {item.nbAlerts || 0}
                        </TableCell>
                        <TableCell className="text-center">
                          {new Date(item.created_at).toLocaleDateString()}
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
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className="text-center py-4 text-gray-500"
                      >
                        No user content found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="watched">
          <div className="flex justify-between items-center mb-6">
            <Input
              placeholder="Search content..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
            <span className="text-sm text-gray-500">
              {count != null ? formatNumber(count) : 0} records
            </span>
          </div>

          <div className="border rounded-lg overflow-x-auto w-full">
            <div className="flex-1">
              <Table className="min-w-max w-full">
                <TableHeader className="bg-gray-50/80">
                  <TableRow className="border-b">
                    <TableHead className="text-center">Thumbnail</TableHead>
                    <TableHead className="text-center">IG Engagement</TableHead>
                    <TableHead className="text-center">
                      IG Created date
                    </TableHead>
                    <TableHead className="text-center">IG User</TableHead>
                    <TableHead className="text-center">Type</TableHead>
                    <TableHead className="text-center">Nb Alerts</TableHead>
                    <TableHead className="text-center">Created Date</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedContent?.length > 0 ? (
                    paginatedContent.map((item) => (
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
                                    <Img
                                      src={item.image_url}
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
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          {renderWatchedRoleBadge(item.is_monitored)}
                        </TableCell>
                        <TableCell className="text-center">
                          {item.nbAlerts || 0}
                        </TableCell>
                        <TableCell className="text-center">
                          {new Date(item.created_at).toLocaleDateString()}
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
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className="text-center py-4 text-gray-500"
                      >
                        No watched content found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </TabsContent>
      </Tabs>
      <div className="flex justify-center w-full bg-gray-50 sticky bottom-0 z-10 shadow-md">
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={goToPrevPage}
                className={!prevPage ? "cursor-not-allowed opacity-50" : ""}
                isActive={!prevPage}
              >
                Previous
              </PaginationPrevious>
            </PaginationItem>
            <PaginationItem className="flex items-center">
              <input
                type="number"
                value={pageNumber}
                onChange={contentPageInputChange}
                onBlur={contentPageSubmit}
                min={1}
                max={totalPages}
                className="w-12 text-center border rounded-md border-gray-300"
              />
              <span className="mx-2">/</span>
              <span className="mr-2">{totalPages}</span>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={goToNextPage}
                className={!nextPage ? "cursor-not-allowed opacity-50" : ""}
                isActive={!nextPage}
              >
                Next
              </PaginationNext>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
      <div className="mt-4 text-right text-sm text-gray-500">
        Sum : {data?.reduce((sum, item) => sum + item.nbAlerts, 0)}
      </div>
    </div>
  );
}
