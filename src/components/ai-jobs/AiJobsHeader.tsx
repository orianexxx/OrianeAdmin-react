import React from "react";
import { RefreshCwIcon, BrainCircuit } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ExtractionButton } from "./ExtractionButton";

interface AiJobsHeaderProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  count: number | null;
  setIsModalOpen: (open: boolean) => void;
  refresh: () => void;
}

const formatNumber = (num: number) => {
  return new Intl.NumberFormat("en-US").format(num);
};

export const AiJobsHeader: React.FC<AiJobsHeaderProps> = ({
  searchTerm,
  setSearchTerm,
  count,
  setIsModalOpen,
  refresh,
}) => {
  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-3 mb-3">
          <div className="bg-gradient-to-br from-violet-500 to-fuchsia-600 p-2.5 rounded-xl shadow-md">
            <BrainCircuit className="h-5 w-5 text-white" />
          </div>
          <h2 className="text-2xl font-semibold bg-gradient-to-r from-violet-600 via-fuchsia-600 to-violet-600 bg-clip-text text-transparent">
            AI Jobs
          </h2>
        </div>
        <div>
          <ExtractionButton
            progress="0"
            isProcessRunning={false}
            onLaunch={() => Promise.resolve({ success: true })}
            processType="Extraction"
          />
        <Button
          className="bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 
            text-white shadow-md"
          onClick={() => setIsModalOpen(true)}
        >
          Start a job
        </Button>
        </div>
      </div>
      <div className="flex justify-between items-center mb-4">
        <Input
          placeholder="Search for jobs..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
        <div>
          
          <div className="flex items-center gap-2">
            <Badge
              variant="outline"
              className="bg-violet-50 text-violet-600 border-violet-200 px-2.5 py-1"
            >
              {formatNumber(count || 0)} records
            </Badge>
            <Button
              variant="outline"
              size="icon"
              onClick={refresh}
              className="border-gray-200 bg-white hover:bg-gray-50 shadow-sm h-7 w-7"
            >
              <RefreshCwIcon className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};
