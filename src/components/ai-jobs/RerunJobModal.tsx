import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
// import { ContentStatusDisplay } from "@/components/content/ui/ContentStatusDisplay";
import { useState, useEffect } from "react";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import useApi from "@/hooks/useApi";

interface RerunJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  jobId: string;
  runAiJob: (monitored_video_code: string, model: string) => Promise<void>;
}

export function RerunJobModal({ isOpen, onClose, jobId,runAiJob }: RerunJobModalProps) {
  const [loading, setLoading] = useState(true);
  // const [newContentsCount, setNewContentsCount] = useState(0);
  const { get } = useApi();

  useEffect(() => {
    if (isOpen && jobId) {
      fetchNewContentsCount();
    }
  }, [isOpen, jobId]);

  const fetchNewContentsCount = async () => {
    setLoading(true);
    try {
      // const totalRes = await get.getJobTotalProcessedVideos(jobId);
      // const progressRes = await get.getAnalysisProgress(jobId);
      
      // if (totalRes && progressRes) {
      //   setNewContentsCount(progressRes.total - totalRes.total);
      // }
    } catch (error) {
      console.error("Error fetching new contents count:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    const job = await get.aiJob(jobId);
    if (job) {
      await runAiJob(job.monitored_video, job.model);
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Rerun Job Analysis</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          {loading ? (
            <div className="flex justify-center py-4">
              <LoadingSpinner size="md" />
            </div>
          ) : (
            <>
              <div className="flex flex-col space-y-2">
                <span className="text-sm text-gray-600">New contents detected:</span>
                {/* <div className="text-2xl font-semibold">{newContentsCount.toLocaleString()}</div> */}
              </div>
              {/* <ContentStatusDisplay progress="0%" /> */}
              <div className="text-sm text-gray-500">
                Starting a new analysis will process all new content since the last run.
              </div>
            </>
          )}
        </div>
        <div className="flex justify-end space-x-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={loading}>
            Start Analysis
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
} 