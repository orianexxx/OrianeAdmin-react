import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

interface PaginationComponentProps {
  pageNumber: number;
  totalPages: number;
  prevPage: boolean;
  nextPage: boolean;
  onPageChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onPageSubmit: () => void;
  onNextPage: () => void;
  onPrevPage: () => void;
}

export function PaginationComponent({
  pageNumber,
  totalPages,
  prevPage,
  nextPage,
  onPageChange,
  onPageSubmit,
  onNextPage,
  onPrevPage,
}: PaginationComponentProps) {
  return (
    <div className="flex justify-center w-full mt-4">
      <Pagination>
        <PaginationContent>
          <PaginationItem>
            <PaginationPrevious
              href="#"
              onClick={onPrevPage}
              className={!prevPage ? "cursor-not-allowed opacity-50" : ""}
              isActive={!prevPage}
            >
              Previous
            </PaginationPrevious>
          </PaginationItem>
          <PaginationItem className="flex items-center">
            <input
              type="number"
              value={pageNumber}
              onChange={onPageChange}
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
              className={!nextPage ? "cursor-not-allowed opacity-50" : ""}
              isActive={!nextPage}
            >
              Next
            </PaginationNext>
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  );
}
