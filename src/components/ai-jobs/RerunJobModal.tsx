import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import useApi from "@/hooks/useApi";
import { Rocket } from "lucide-react";

interface RerunJobModalProps {
  isOpen: boolean;
  onClose: () => void;
  jobId: string;
  runAiJob: (id: string) => Promise<void>;
  aiJobNewContents: number;
  lastPublishedDate: Date;
}

export function RerunJobModal({
  isOpen,
  onClose,
  jobId,
  runAiJob,
  aiJobNewContents,
  lastPublishedDate,
}: RerunJobModalProps) {
  const { get } = useApi();
  const [loading, setLoading] = useState(true);
  const [estimatedCost, setEstimatedCost] = useState(0);

  useEffect(() => {
    if (isOpen && jobId) {
      fetchEstimatedCost();
    }
  }, [isOpen, jobId]);

  const fetchEstimatedCost = async () => {
    setLoading(true);
    try {
      const cost = await get.aiJobEstimatedCost(jobId);
      setEstimatedCost(cost);
    } catch (error) {
      console.error("Error fetching estimated cost:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleConfirm = async () => {
    const job = await get.aiJob(jobId);
    if (job) {
      await runAiJob(job.id);
    }
    onClose();
  };

  const formatDate = (date: Date) => {
    return new Date(date)?.toLocaleDateString('en-US', 
      { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }
    );
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Rerun Job Analysis</DialogTitle>
        </DialogHeader>
        <div className="py-2">
          {loading ? (
            <div className="flex justify-center py-4">
              <LoadingSpinner size="md" />
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex space-x-2 w-full">
                <span className="text-sm text-gray-600">Last published date:</span>
                <span className="text-sm font-semibold">{formatDate(lastPublishedDate)}</span>
              </div>
              <div className="flex space-x-2 w-full">
                <span className="text-sm text-gray-600">New videos detected:</span>
                <span className="text-sm font-semibold">{aiJobNewContents?.toLocaleString()}</span>
              </div>
              <div className="flex space-x-2 w-full">
                <span className="text-sm text-gray-600">Estimated cost:</span>
                <span className="text-sm font-semibold">${estimatedCost?.toFixed(2)}</span>
              </div>
            </div>
          )}
        </div>
        <div className="flex justify-end space-x-2 -mt-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleConfirm} disabled={loading}>
            <Rocket className="w-4 h-4" />
            Rerun Job
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
} 