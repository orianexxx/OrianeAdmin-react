import { useState, useEffect } from "react";
import { RefreshCwIcon, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Tabs, TabsContent } from "@/components/ui/tabs";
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
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Button } from "@/components/ui/button";
import { useContentData } from "@/hooks/content/useContentData";
import { usePagination } from "@/hooks/content/usePagination";
import { useContentUpdate } from "@/hooks/content/useContentUpdate";
import { formatNumber } from "@/utils/content/formatters";
import type { BaseContent } from "@/types/content.types";
import useApi from "@/hooks/useApi";
import { ContentHeader } from "./ui/ContentHeader";
import { ContentSearch } from "./ui/ContentSearch";
import { ContentTable } from "./tables/ContentTable";
import { AddContentModal } from "./modals/AddContentModal";

const LIMIT = 25;

export default function ContentsTables() {
  const { get, del } = useApi();
  const [activeTab, setActiveTab] = useState<"monitored" | "watched">(
    () => {
      const storedTab = localStorage.getItem("activeTab");
      return storedTab === "monitored" || storedTab === "watched" ? storedTab as "monitored" | "watched" : "monitored";
    }
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedContent, setSelectedContent] = useState<BaseContent | null>(
    null
  );
  const [refreshingContentCode, setRefreshingContentCode] = useState<
    string | null
  >(null);
  const [loading, setLoading] = useState(true);
  const { isUpdating, updateProgress, handleContentUpdate, total, fetched } =
    useContentUpdate();
  const [totalContents, setTotalContents] = useState(0);
  const [downloaded, setDownloaded] = useState(0);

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
    onFetchStart: () => setLoading(true),
    onFetchComplete: () => setLoading(false),
  });

  useEffect(() => {
    const loadContent = async () => {
      setLoading(true);
      try {
        await fetchContent(0);
        const total = await get.getContentsCount();
        setTotalContents(total);
        const downloadedCount = await get.getContentsDownloadedCount();
        setDownloaded(downloadedCount);
      } finally {
        setLoading(false);
      }
    };
    
    loadContent();
  }, [activeTab]);

  const handleContentFetch = async (page: number) => {
    setLoading(true);
    await fetchContent(page);
    setLoading(false);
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

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedContent(null);
  };

  const handleUserClick = (username: string) => {
    setSearchTerm(username);
  };

  const handleTabChange = (value: "monitored" | "watched") => {
    setActiveTab(value);
  };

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
    onPageChange: handleContentFetch,
  });

  const refreshTable = async () => {
    setLoading(true);
    await fetchContent(0);
  };

  const handleDelete = async (id: string) => {
    await del.contentById(id);
    toast.success("Content deleted successfully");

  };

  return (
    <div className="p-6 w-full overflow-x-hidden">
      <ContentHeader
        type={activeTab}
        refreshingContentCode={refreshingContentCode}
        progress={updateProgress}
        total={totalContents}
        downloaded={downloaded}
        usersTotal={total}
        usersUpdated={fetched}
        onUpdate={handleContentUpdate}
        onAddContent={() => setIsModalOpen(true)}
        isAcquisitionRunning={isUpdating}
        onTabChange={handleTabChange}
      />

      <Tabs value={activeTab} className="w-full">
        <TabsContent value="monitored">
          <div className="flex justify-between items-center mb-4">
            <ContentSearch
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
            />
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className="bg-blue-50 text-blue-600 border-blue-200 px-2.5 py-1"
              >
                {loading ? (
                  <span className="inline-flex items-center">
                    <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                    <span>Loading contents...</span>
                  </span>
                ) : (
                  `${formatNumber(count)} monitored videos`
                )}
              </Badge>
              <Button
                variant="outline"
                size="icon"
                onClick={refreshTable}
                className="border-gray-200 bg-white hover:bg-gray-50 shadow-sm h-7 w-7"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCwIcon className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
          <div className="rounded-lg w-full">
            <ContentTable
              type="monitored"
              data={data}
              onUserClick={handleUserClick}
              onRefresh={refreshContent}
              refreshingContentCode={refreshingContentCode}
              loading={loading}
              onDelete={handleDelete}
              onDeleteRefresh={refreshTable}
            />
          </div>
        </TabsContent>

        <TabsContent value="watched">
          <div className="flex justify-between items-center mb-4">
            <ContentSearch
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
            />
            <div className="flex items-center gap-2">
              <Badge
                variant="outline"
                className="bg-blue-50 text-blue-600 border-blue-200 px-2.5 py-1"
              >
                {loading ? (
                  <span className="inline-flex items-center">
                    <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                    <span>Loading contents...</span>
                  </span>
                ) : (
                  `${formatNumber(count)} watched videos`
                )}
              </Badge>
              <Button
                variant="outline"
                size="icon"
                onClick={refreshTable}
                className="border-gray-200 bg-white hover:bg-gray-50 shadow-sm h-7 w-7"
                disabled={loading}
              >
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCwIcon className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
          <div className="rounded-lg overflow-x-auto w-full">
            <ContentTable
              type="watched"
              data={data}
              onUserClick={handleUserClick}
              onRefresh={refreshContent}
              refreshingContentCode={refreshingContentCode}
              loading={loading}
              onDelete={(id: string) => del.contentById(id)}
              onDeleteRefresh={refreshTable}
            />
          </div>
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
