/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Upload, FileText, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import ProcessingModal from "@/components/handles/ProcessingModal";
import useApi from "@/hooks/useApi";
import { sleep } from "@/utils";

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: string[]) => void;
  onProcessUsername: (
    username: string
  ) => Promise<{ success: boolean; message: string }>;
  refreshUsers: () => Promise<void>;
  onProcessingUpdate?: (processingList: ProcessingStatus[]) => void;
}

type ProcessingStatus = {
  username: string;
  status: "pending" | "success" | "error";
  error?: string;
  message?: string;
};

export default function UploadModal({
  isOpen,
  onClose,
  onSubmit,
  onProcessUsername,
  refreshUsers,
  onProcessingUpdate,
}: UploadModalProps) {
  const api = useApi();
  const [usernames, setUsernames] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState("manual");
  const [isProcessingModalOpen, setIsProcessingModalOpen] = useState(false);
  const [processingList, setProcessingList] = useState<ProcessingStatus[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const handleClose = () => {
    setUsernames("");
    setFile(null);
    setProcessingList([]);
    setIsProcessingModalOpen(false);
    onClose();
  };

  const processUsernames = async (usernameList: string[]) => {
    const initialProcessingList = usernameList.map((username) => ({
      username,
      status: "pending" as const,
      error: undefined,
      message: undefined,
    }));

    setIsProcessingModalOpen(true);
    setProcessingList(initialProcessingList);
    
    // Notify parent component about processing start
    if (onProcessingUpdate) {
      onProcessingUpdate(initialProcessingList);
    }

    // Show initial processing message
    if (usernameList.length > 50) {
      toast.info(`Processing ${usernameList.length} handles. You can close this window and continue working.`);
    } else {
      toast.info(`Processing ${usernameList.length} handles...`);
    }

    for (let i = 0; i < usernameList.length; i++) {
      const username = usernameList[i];

      try {
        const result = await onProcessUsername(username);

        setProcessingList((prev) => {
          const updatedList = prev.map((item, index) =>
            index === i
              ? {
                  ...item,
                  status: result.success ? ("success" as const) : ("error" as const),
                  message: result.message,
                  error: result.success ? undefined : result.message,
                }
              : item
          );
          
          // Notify parent component about processing update
          if (onProcessingUpdate) {
            onProcessingUpdate(updatedList);
          }
          
          return updatedList;
        });
      } catch (err: any) {
        let errorMessage = "Unexpected error while processing user.";
        
        if (err.response?.status === 404) {
          errorMessage = "Handle not found or doesn't exist";
        } else if (err.response?.status === 409) {
          errorMessage = "Handle already exists in watchlist";
        } else if (err.response?.status === 400) {
          errorMessage = "Invalid handle or handle not found on Instagram";
        } else if (err.response?.data?.message) {
          errorMessage = err.response.data.message;
        } else if (err.message) {
          errorMessage = err.message;
        }
        
        setProcessingList((prev) => {
          const errorList = prev.map((item, index) =>
            index === i
              ? {
                  ...item,
                  status: "error" as const,
                  error: errorMessage,
                }
              : item
          );
          
          // Notify parent component about processing update
          if (onProcessingUpdate) {
            onProcessingUpdate(errorList);
          }
          
          return errorList;
        });
      }
      
      // Add a small delay between requests to avoid overwhelming the backend
      if (i < usernameList.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }
  };

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isProcessing) return;
    setIsProcessing(true);
    const usernameList = usernames
      .split("\n")
      .map((name) => name.trim())
      .filter(Boolean);
    if (usernameList.length === 0) {
      toast.error("Error", {
        description: "Please enter at least one username.",
      });
      setIsProcessing(false);
      return;
    }
    
    // Start processing and close this modal
    await processUsernames(usernameList);
    await refreshUsers();
    setIsProcessing(false);
    
    // Close the UploadModal and let ProcessingModal handle the rest
    onClose();
  };

  const handleFileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;
    setIsUploading(true);
    toast.warning(
      "CSV is being sent. The modal will close automatically when finished. Please, wait a moment."
    );

    const formData = new FormData();
    formData.append("file", file);

    try {
      await api.post.uploadCSV(file);
      toast.success("CSV uploaded successfully");
      await sleep(1000);
      toast.info("Handles will be processed in the background");
      await refreshUsers();
      setFile(null);
      setTimeout(() => {
        handleClose();
      }, 500);
    } catch (error) {
      toast.error("Error uploading CSV");
      console.error(error);
    }
  };

  useEffect(() => {
    if (!isOpen) {
      setUsernames("");
      setFile(null);
    }
  }, [isOpen]);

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
              <h2 className="text-2xl font-semibold">Add to Watchlist</h2>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleClose}
                className="hover:bg-muted"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="p-6"
            >
              <TabsList className="grid grid-cols-2 mb-6">
                <TabsTrigger value="manual" className="flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  Manual Input
                </TabsTrigger>
                <TabsTrigger value="file" className="flex items-center gap-2">
                  <Upload className="h-4 w-4" />
                  CSV Upload
                </TabsTrigger>
              </TabsList>

              <TabsContent value="manual" className="mt-0">
                <form onSubmit={handleManualSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="usernames">Watched handles</Label>
                    <Textarea
                      id="usernames"
                      placeholder="Enter usernames, one per line"
                      value={usernames}
                      onChange={(e) => setUsernames(e.target.value)}
                      className="h-[200px]"
                      required
                    />
                  </div>
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      Enter each username on a new line
                    </AlertDescription>
                  </Alert>
                  <div className="flex gap-2 justify-end">
                    <Button variant="outline" onClick={handleClose}>
                      Cancel
                    </Button>
                    <Button type="submit">Add Users</Button>
                  </div>
                </form>
              </TabsContent>

              <TabsContent value="file" className="mt-0">
                <form onSubmit={handleFileSubmit} className="space-y-4">
                  <div className="space-y-4">
                    <Label htmlFor="file">Upload CSV File</Label>
                    <div className="flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-8 bg-muted/50">
                      <Upload className="h-8 w-8 mb-2 text-muted-foreground" />
                      <input
                        id="file"
                        type="file"
                        accept=".csv"
                        onChange={(e) => setFile(e.target.files?.[0] || null)}
                        className="hidden"
                      />
                      <Label
                        htmlFor="file"
                        className="cursor-pointer text-sm text-muted-foreground hover:text-foreground transition-colors"
                      >
                        {file ? file.name : "Click to upload"}
                      </Label>
                      <p className="text-xs text-muted-foreground mt-2">
                        CSV files only
                      </p>
                    </div>
                  </div>
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      The CSV file should contain usernames (without '@') in the
                      same column but different rows.
                    </AlertDescription>
                  </Alert>
                  <div className="flex gap-2 justify-end">
                    <Button variant="outline" onClick={handleClose}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={!file || isUploading}>
                      {isUploading ? "Uploading..." : "Upload File"}
                    </Button>
                  </div>
                </form>
              </TabsContent>
            </Tabs>
            <ProcessingModal
              isOpen={isProcessingModalOpen}
              onClose={async () => {
                const successfulUsers = processingList
                  .filter((item) => item.status === "success")
                  .map((item) => item.username);

                onSubmit(successfulUsers);
                setIsProcessingModalOpen(false);
                setProcessingList([]);
                
                // Don't notify completion here - let HandlesTable handle it
                // The processing state should be preserved
              }}
              processingList={processingList}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
