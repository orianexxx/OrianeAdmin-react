import { useState } from "react";

interface UsePaginationProps {
  limit: number;
  onPageChange: (offset: number, limit: number) => void;
}

export const usePagination = ({ limit, onPageChange }: UsePaginationProps) => {
  const [offset, setOffset] = useState(0);
  const [nextPage, setNextPage] = useState(false);
  const [prevPage, setPrevPage] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const updatePaginationState = (total: number) => {
    const calculatedTotalPages = Math.ceil(total / limit) || 1;
    setTotalPages(calculatedTotalPages);
    setNextPage(offset + limit < total);
    setPrevPage(offset > 0);
  };

  const goToNextPage = () => {
    const newPageNumber = pageNumber + 1;
    const newOffset = offset + limit;

    if (newPageNumber <= totalPages) {
      setPageNumber(newPageNumber);
      setOffset(newOffset);
      onPageChange(newOffset, limit);
    }
  };

  const goToPrevPage = () => {
    const newPageNumber = pageNumber - 1;
    const newOffset = offset - limit;

    if (newPageNumber >= 1) {
      setPageNumber(newPageNumber);
      setOffset(newOffset);
      onPageChange(newOffset, limit);
    }
  };

  const handlePageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPage = parseInt(e.target.value, 10) || 1;
    setPageNumber(newPage);
  };

  const handlePageSubmit = () => {
    const validPageNumber = Math.min(Math.max(pageNumber, 1), totalPages);
    const newOffset = (validPageNumber - 1) * limit;
    setPageNumber(validPageNumber);
    setOffset(newOffset);
    onPageChange(newOffset, limit);
  };

  const resetPagination = () => {
    setPageNumber(1);
    setOffset(0);
    onPageChange(0, limit);
  };

  return {
    offset,
    nextPage,
    prevPage,
    pageNumber,
    totalPages,
    updatePaginationState,
    goToNextPage,
    goToPrevPage,
    handlePageInputChange,
    handlePageSubmit,
    resetPagination,
  };
};
