import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";

interface ProcessingModalProps {
  isOpen: boolean;
  onClose: () => void;
  processingList: {
    username: string;
    status: "pending" | "success" | "error";
    error?: string;
    message?: string;
  }[];
}

const MAX_VISIBLE_HANDLES = 50;

export default function ProcessingModal({
  isOpen,
  onClose,
  processingList,
}: ProcessingModalProps) {
  const [autoHidden, setAutoHidden] = useState(false);
  
  // Auto-hide for large lists
  useEffect(() => {
    if (processingList.length > MAX_VISIBLE_HANDLES && !autoHidden) {
      setAutoHidden(true);
      toast.info("Processing in background. You can continue working. ✅");
    }
  }, [processingList.length, autoHidden]);

  // Auto-close when all processing is complete
  useEffect(() => {
    if (processingList.length > 0) {
      const allProcessed = processingList.every(
        (item) => item.status === "success" || item.status === "error"
      );
      
      if (allProcessed) {
        const successCount = processingList.filter(item => item.status === "success").length;
        const errorCount = processingList.filter(item => item.status === "error").length;
        
        // Show completion toast
        if (successCount > 0) {
          toast.success(`Processing complete! ${successCount} handles added successfully.`);
        }
        if (errorCount > 0) {
          toast.warning(`${errorCount} handles failed to process.`);
        }
        
        // Auto-close after a short delay
        setTimeout(() => {
          onClose();
        }, 2000);
      }
    }
  }, [processingList, onClose]);
  const StatusIcon = ({
    status,
  }: {
    status: "pending" | "success" | "error";
  }) => {
    switch (status) {
      case "pending":
        return (
          <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
        );
      case "success":
        return <CheckCircle2 className="h-4 w-4 text-green-500" />;
      case "error":
        return <XCircle className="h-4 w-4 text-red-500" />;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && !autoHidden && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-background rounded-xl shadow-xl max-w-md w-full overflow-hidden border"
          >
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-2xl font-semibold">Processing Handles</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  onClose();
                }}
                className="hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <ScrollArea className="h-[350px] p-6">
              {processingList.length > 0 ? (
                <div className="space-y-4">
                  {" "}
                  {processingList.map((item, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className={`flex items-center justify-between p-4 rounded-lg shadow ${
                        item.status === "success"
                          ? "bg-green-100"
                          : item.status === "error"
                          ? "bg-red-100"
                          : "bg-gray-100"
                      }`}
                    >
                      <div className="flex flex-col">
                        <span className="font-mono text-sm text-gray-800">
                          {item.username}
                        </span>

                        {item.status === "error" && item.error && (
                          <span className="text-xs text-red-600 mt-1">
                            {item.error}
                          </span>
                        )}

                        {item.status === "success" && item.message && (
                          <span className="text-xs text-green-600 mt-1">
                            {item.message}
                          </span>
                        )}
                      </div>

                      <StatusIcon status={item.status} />
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
                  No usernames to process
                </div>
              )}
            </ScrollArea>
            <div className="p-6 border-t">
              <h3 className="text-lg font-semibold mb-2">Summary</h3>
              <p>Total Processed: {processingList.length}</p>
              <p className="text-green-600">
                Successful:{" "}
                {
                  processingList.filter((item) => item.status === "success")
                    .length
                }
              </p>
              <p className="text-red-600">
                Failed:{" "}
                {
                  processingList.filter((item) => item.status === "error")
                    .length
                }
              </p>
              <div className="flex justify-end mt-4">
                <Button onClick={onClose} variant="outline">
                  Close
                </Button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
