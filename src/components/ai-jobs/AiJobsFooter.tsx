import React from 'react';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationPrevious,
  PaginationNext,
} from '@/components/ui/pagination';

interface AiJobItem {
  nbAlerts: number;
  [key: string]: any;
}

interface AiJobsFooterProps {
  pageNumber: number;
  totalPages: number;
  prevPage: boolean;
  nextPage: boolean;
  data: AiJobItem[];
  onNextPage: (e: React.MouseEvent) => void;
  onPrevPage: (e: React.MouseEvent) => void;
  onPageInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onPageSubmit: (e: React.FocusEvent<HTMLInputElement>) => void;
}

export const AiJobsFooter: React.FC<AiJobsFooterProps> = ({
  pageNumber,
  totalPages,
  prevPage,
  nextPage,
  data,
  onNextPage,
  onPrevPage,
  onPageInputChange,
  onPageSubmit,
}) => {
  return (
    <div className="flex flex-col items-center mt-4">
      <div className="flex justify-center w-full sticky bottom-0 z-10">
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={onPrevPage}
                className={!prevPage ? 'cursor-not-allowed opacity-50' : ''}
                isActive={!prevPage}
              >
                Previous
              </PaginationPrevious>
            </PaginationItem>

            <PaginationItem className="flex items-center">
              <input
                type="number"
                value={pageNumber}
                onChange={onPageInputChange}
                onBlur={onPageSubmit}
                min={1}
                max={totalPages}
                className="w-12 text-center border rounded-md border-gray-300"
              />
              <span className="mx-2">/</span>
              <span className="mr-2">{totalPages}</span>
            </PaginationItem>

            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={onNextPage}
                className={!nextPage ? 'cursor-not-allowed opacity-50' : ''}
                isActive={!nextPage}
              >
                Next
              </PaginationNext>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>

      <div className="mt-4 text-right text-sm text-gray-500 w-full">
        Sum: {data.reduce((sum, item) => sum + item.nbAlerts, 0)}
      </div>
    </div>
  );
};
