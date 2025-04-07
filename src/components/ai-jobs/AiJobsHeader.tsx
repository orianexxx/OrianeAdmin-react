import React from 'react';
import { RefreshCwIcon } from "lucide-react"
import { Badge } from '@/components/ui/badge';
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
        <div className="flex">
          <div className="flex justify-end">
            <Badge
              variant="outline"
              className="bg-blue-50 text-blue-600 border-blue-200 px-2.5 py-1"
            >
              {formatNumber(count || 0)} records
            </Badge>
            </div>
          <Button
            className="ml-3 bg-gray-400 hover:bg-gray-500 w-7 h-7"
            onClick={refresh}
          >
            <RefreshCwIcon className="w-3 h-3" />
          </Button>
        </div>
      </div>
    </>
  );
};
