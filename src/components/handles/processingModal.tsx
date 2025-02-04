import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";

interface ProcessingModalProps {
  isOpen: boolean;
  onClose: () => void;
  processingList: {
    username: string;
    status: "pending" | "success" | "error";
    error?: string;
  }[];
}

export default function ProcessingModal({
  isOpen,
  onClose,
  processingList,
}: ProcessingModalProps) {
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
      {isOpen && (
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
                onClick={onClose}
                className="hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <ScrollArea className="h-[350px] p-6">
              {processingList.length > 0 ? (
                <div className="space-y-3">
                  {processingList.map((item, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex flex-col p-2 rounded-lg ${
                        item.status === "success"
                          ? "bg-green-100"
                          : item.status === "error"
                          ? "bg-red-100"
                          : "bg-muted/50"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-sm">
                          {item.username}
                        </span>
                        <StatusIcon status={item.status} />
                      </div>

                      {item.status === "error" && item.error && (
                        <span className="text-xs text-red-600 mt-1">
                          {item.error}
                        </span>
                      )}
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
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
