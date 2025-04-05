import { useState, useEffect } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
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
import { Badge } from "@/components/ui/badge";
import { formatNumber } from "@/utils/content/formatters";
import { toast } from "sonner";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

import useApi from "@/hooks/useApi";
import { BaseContent } from "@/types/content.types";
import { ContentHeader } from "./ui/ContentHeader";
import { ContentSearch } from "./ui/ContentSearch";
import { ContentTable } from "./tables/ContentTable";
import { AddContentModal } from "./modals/AddContentModal";
import { useContentData } from "@/hooks/content/useContentData";
import { usePagination } from "@/hooks/content/usePagination";

const LIMIT = 25;

export default function ContentList() {
  const { get } = useApi();
  const [activeTab, setActiveTab] = useState<"monitored" | "watched">(
    "monitored"
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedContent, setSelectedContent] = useState<BaseContent | null>(
    null
  );
  const [refreshingContentCode, setRefreshingContentCode] = useState<
    string | null
  >(null);
  const [updateProgress, setUpdateProgress] = useState<string>("0%");

  const {
    data,
    count,
    searchTerm,
    setSearchTerm,
    fetchContent,
    handleStatusToggle,
    handleAddContent,
  } = useContentData({
    type: activeTab,
    limit: LIMIT,
    onPaginationUpdate: (total) => {
      updatePaginationState(total);
    },
  });

  const {
    pageNumber,
    totalPages,
    nextPage,
    prevPage,
    goToNextPage,
    goToPrevPage,
    handlePageInputChange,
    handlePageSubmit,
    updatePaginationState,
  } = usePagination({
    limit: LIMIT,
    onPageChange: fetchContent,
  });

  const handleContentUpdate = async () => {
    try {
      setUpdateProgress("0%");
      const response = await get.contentUpdate();

      if (response.success) {
        toast.success("Content update started", {
          description: response.message,
        });
      } else {
        toast.error("Error", {
          description: response.message,
        });
        setUpdateProgress("0%");
      }
    } catch (error) {
      console.error("Error starting content update:", error);
      toast.error("Error", {
        description: "Failed to start content update",
      });
      setUpdateProgress("0%");
    }
  };

  const refreshContent = async (content: BaseContent) => {
    setRefreshingContentCode(content.code);
    try {
      const response = await get.refreshContentByCode(content.code);
      if (response.success) {
        toast.success("Content refreshed successfully", {
          description: response.message,
        });
        fetchContent(0);
      } else {
        toast.error("Error", {
          description: response.message,
        });
      }
    } catch (error) {
      console.error("Error refreshing content:", error);
      toast.error("Error", {
        description: "Failed to refresh content. Please try again.",
      });
    } finally {
      setRefreshingContentCode(null);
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

  const handleUserClick = (username: string) => {
    setSearchTerm(username);
  };

  useEffect(() => {
    const checkUpdateProgress = async () => {
      try {
        const progressResponse = await get.contentUpdateProgress();
        if (progressResponse) {
          const progressValue = progressResponse.progress;
          const progressWithPercent = progressValue.toFixed(2) + "%";
          setUpdateProgress(progressWithPercent);
        }
      } catch (error) {
        console.error("Error checking update progress:", error);
      }
    };

    const interval = setInterval(checkUpdateProgress, 5000);
    checkUpdateProgress();

    return () => clearInterval(interval);
  }, [get]);

  return (
    <div className="p-6 w-full">
      <ContentHeader
        type={activeTab}
        refreshingContentCode={refreshingContentCode}
        updateProgress={updateProgress}
        onUpdate={handleContentUpdate}
        onAddContent={() => setIsModalOpen(true)}
      />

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
            <ContentSearch
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
            />
            <Badge
              variant="outline"
              className="bg-blue-50 text-blue-600 border-blue-200 px-2.5 py-1"
            >
              {formatNumber(count)} records
            </Badge>
          </div>
          <ContentTable
            type="monitored"
            data={data}
            onStatusToggle={handleOpenDialog}
            onUserClick={handleUserClick}
            onRefresh={refreshContent}
            refreshingContentCode={refreshingContentCode}
          />
        </TabsContent>

        <TabsContent value="watched">
          <div className="flex justify-between items-center mb-6">
            <ContentSearch
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
            />
            <Badge
              variant="outline"
              className="bg-blue-50 text-blue-600 border-blue-200 px-2.5 py-1"
            >
              {formatNumber(count)} records
            </Badge>
          </div>
          <ContentTable
            type="watched"
            data={data}
            onStatusToggle={handleOpenDialog}
            onUserClick={handleUserClick}
            onRefresh={refreshContent}
            refreshingContentCode={refreshingContentCode}
          />
        </TabsContent>
      </Tabs>

      <div className="mt-4 flex justify-center w-full bottom-0 z-10">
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
                onChange={handlePageInputChange}
                onBlur={handlePageSubmit}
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

      <AddContentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleAddContent}
      />

      {selectedContent && (
        <AlertDialog open={isDialogOpen} onOpenChange={handleCloseDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              {selectedContent.status === "Active" ? (
                <AlertDialogDescription>
                  Do you really want to deactivate this media from{" "}
                  <strong>{selectedContent.username}</strong>?
                </AlertDialogDescription>
              ) : (
                <AlertDialogDescription>
                  Do you want to activate this media from{" "}
                  <strong>{selectedContent.username}</strong>?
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
                  onClick={() => handleStatusToggle(selectedContent)}
                >
                  Confirm
                </AlertDialogAction>
              ) : (
                <AlertDialogAction
                  className="bg-green-500 hover:bg-green-600 text-white"
                  onClick={() => handleStatusToggle(selectedContent)}
                >
                  Confirm
                </AlertDialogAction>
              )}
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
