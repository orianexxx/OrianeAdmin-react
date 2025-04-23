import React from "react";
import { RefreshCwIcon, BrainCircuit, Rocket, Loader2 } from "lucide-react";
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
  loading: boolean;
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
  loading,
}) => {
  return (
    <>
      <div className="flex justify-start mb-4">
        <div className="flex gap-3 mb-8 h-10">
          <div className="bg-gradient-to-br from-violet-500 to-fuchsia-600 p-2.5 rounded-xl shadow-md">
            <BrainCircuit className="h-5 w-5 text-white" />
          </div>
          <h2 className="pt-1 text-2xl font-bold bg-gradient-to-r from-violet-600 via-fuchsia-600 to-violet-600 bg-clip-text text-transparent">
            AI Jobs
          </h2>
        </div>
      </div>
      <div className="flex items-center gap-2 justify-between w-full mb-4 -mt-4">
        {/* <div className="flex flex-col justify-end gap-3 mr-2">
          <ExtractionButton />
        </div> */}
        <Button
          className="bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 
            text-white shadow-md w-fit"
          onClick={() => setIsModalOpen(true)}
        >
          <Rocket className="h-4 w-4" />
          Launch a new job
        </Button>
        <ExtractionButton />
      </div>
      <div className="flex justify-between items-center mb-4">
        <Input
          placeholder="Search for jobs..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
          <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="bg-blue-50 text-blue-600 border-blue-200 px-2.5 py-1"
          >
            {loading ? (
              <span className="inline-flex items-center">
                <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                <span>Loading jobs...</span>
              </span>
            ) : (
              `${formatNumber(count || 0)} jobs`
            )}
          </Badge>
          <Button
            variant="outline"
            size="icon"
            onClick={refresh}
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
    </>
  );
};
