import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface AiJobsHeaderProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  count: number | null;
  setIsModalOpen: (open: boolean) => void;
}

const formatNumber = (num: number) => {
  return new Intl.NumberFormat('en-US').format(num);
};

export const AiJobsHeader: React.FC<AiJobsHeaderProps> = ({
  searchTerm,
  setSearchTerm,
  count,
  setIsModalOpen,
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
        <span className="text-sm text-gray-500">
          {count !== null ? formatNumber(count) : 0} records
        </span>
      </div>
    </>
  );
};
