import { useState } from "react";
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
import useApi from "@/hooks/useApi";
import { BaseContent } from "@/types/content.types";
import { ContentHeader } from "./ui/ContentHeader";
import { ContentSearch } from "./ui/ContentSearch";
import { ContentTable } from "./tables/ContentTable";
import { AddContentModal } from "./modals/AddContentModal";
import { useContentData } from "@/hooks/content/useContentData";
import { usePagination } from "@/hooks/content/usePagination";
import { AiJobsFooter } from "../ai-jobs/AiJobsFooter";

const LIMIT = 25;

export default function ContentList() {
  const { get } = useApi();
  const [activeTab] = useState<"monitored" | "watched">("monitored");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedContent, setSelectedContent] = useState<BaseContent | null>(
    null
  );
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [updateProgress, setUpdateProgress] = useState<string>("0%");
  const [refreshProgress, setRefreshProgress] = useState<string>("0%");

  const {
    data,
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

  const handleContentRefresh = async () => {
    try {
      setIsRefreshing(true);
      setRefreshProgress("0%");
      const response = await get.contentRefresh();

      if (response.success) {
        toast.success("Content refresh started", {
          description: response.message,
        });

        const progressInterval = setInterval(async () => {
          try {
            const progressResponse = await get.contentRefreshProgress();
            if (progressResponse) {
              const progressValue = progressResponse.progress;
              setRefreshProgress(`${progressValue}%`);
              if (progressValue >= 100) {
                clearInterval(progressInterval);
                setIsRefreshing(false);
                setRefreshProgress("100%");
                fetchContent(0);
              }
            }
          } catch (error) {
            console.error("Error checking refresh progress:", error);
          }
        }, 2000);
      } else {
        toast.error("Error", {
          description: response.message,
        });
        setIsRefreshing(false);
        setRefreshProgress("0%");
      }
    } catch (error) {
      console.error("Error starting content refresh:", error);
      toast.error("Error", {
        description: "Failed to start content refresh",
      });
      setIsRefreshing(false);
      setRefreshProgress("0%");
    }
  };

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

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedContent(null);
  };

  return (
    <div className="p-6 w-full">
      <ContentHeader
        type={activeTab}
        isRefreshing={isRefreshing}
        updateProgress={updateProgress}
        refreshProgress={refreshProgress}
        onRefresh={handleContentRefresh}
        onUpdate={handleContentUpdate}
        onAddContent={() => setIsModalOpen(true)}
      />
      <ContentSearch searchTerm={searchTerm} onSearchChange={setSearchTerm} />
      <ContentTable
        data={data}
        type={activeTab}
        onStatusToggle={handleStatusToggle}
        onUserClick={(username) =>
          window.open(`https://www.instagram.com/${username}`, "_blank")
        }
      />
      <AiJobsFooter
        pageNumber={pageNumber}
        totalPages={totalPages}
        prevPage={prevPage}
        nextPage={nextPage}
        onNextPage={goToNextPage}
        onPrevPage={goToPrevPage}
        onPageInputChange={handlePageInputChange}
        onPageSubmit={handlePageSubmit}
      />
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
                  Do you really want to deactivate this media?
                </AlertDialogDescription>
              ) : (
                <AlertDialogDescription>
                  Do you want to activate this media?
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
