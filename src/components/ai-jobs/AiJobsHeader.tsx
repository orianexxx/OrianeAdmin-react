import React from 'react';
import { RefreshCwIcon } from "lucide-react"
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface AiJobsHeaderProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  count: number | null;
  setIsModalOpen: (open: boolean) => void;
  refresh: () => void;
}

const formatNumber = (num: number) => {
  return new Intl.NumberFormat('en-US').format(num);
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
        <h1 className="text-2xl font-semibold">AI Jobs</h1>
        <div className="flex gap-3">
          <Button
            className="bg-purple-500 hover:bg-purple-600"
            onClick={() => setIsModalOpen(true)}
          >
            Start a job
          </Button>
        </div>
      </div>
      <div className="flex justify-between items-center mb-6">
        <Input
          placeholder="Search for jobs..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
        <div>
          <span className="text-sm text-gray-500">
            {count !== null ? formatNumber(count) : 0} records
          </span>
          <Button
            className="ml-4 bg-gray-400 hover:bg-gray-500 w-8 h-8"
            onClick={refresh}
          >
            <RefreshCwIcon className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </>
  );
};
