import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import useApi from "@/hooks/useApi";
import { toast } from "sonner";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { S3Image } from "../common/S3Image";

export default function AIResultsList() {
  const { get } = useApi();
  const [data, setData] = useState<any[]>([]);
  const [_loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [_error, setError] = useState<string | null>(null);
  const LIMIT = 25;
  const [offset, setOffset] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [nextPage, setNextPage] = useState(false);
  const [prevPage, setPrevPage] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  const [count, setCount] = useState(0);
  const [activeTab, setActiveTab] = useState<"all" | "matches">(() => {
    const storedTab = localStorage.getItem("activeTab");
    return storedTab === "all" || storedTab === "matches" ? storedTab : "all";
  });

  const fetchAIResults = async (
    currentOffset = 0,
    limit = LIMIT,
    term?: string
  ) => {
    setLoading(true);
    try {
      const response = await get.fetchAIResults(currentOffset, limit, term);
      if (!response || !response.data) {
        throw new Error("Invalid API response");
      }
      setData(response.data);
      setCount(response.total);
      const calculatedTotalPages = Math.ceil(response.total / LIMIT) || 1;
      setTotalPages(calculatedTotalPages);
      setNextPage(currentOffset + LIMIT < response.total);
      setPrevPage(currentOffset > 0);
      setError(null);
    } catch (err: any) {
      console.error("Error fetching AI results:", err);
      setError("Error fetching AI results.");
      toast.error("Error", {
        description: "Error fetching AI results. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchAIMatches = async (
    currentOffset = 0,
    limit = LIMIT,
    term?: string
  ) => {
    setLoading(true);
    try {
      const response = await get.fetchAIMatches(currentOffset, limit, term);
      if (!response || !response.data) {
        throw new Error("Invalid API response");
      }
      setData(response.data);
      setCount(response.total);
      const calculatedTotalPages = Math.ceil(response.total / LIMIT) || 1;
      setTotalPages(calculatedTotalPages);
      setNextPage(currentOffset + LIMIT < response.total);
      setPrevPage(currentOffset > 0);
      setError(null);
    } catch (error) {
      console.error("Error fetching AI results:", error);
      setError("Error fetching AI results.");
      toast.error("Error", {
        description: "Error fetching AI results. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  // Reiniciamos la paginación cuando cambia el activeTab
  useEffect(() => {
    setOffset(0);
    setPageNumber(1);
  }, [activeTab]);

  // Según activeTab, se llama a la función correspondiente
  useEffect(() => {
    if (activeTab === "all") {
      fetchAIResults(offset, LIMIT, searchTerm);
    } else if (activeTab === "matches") {
      fetchAIMatches(offset, LIMIT, searchTerm);
    }
  }, [activeTab, offset, searchTerm]);

  const renderMatchBadge = (result: number) => {
    let label = "";
    let badgeClass = "";
    if (result >= 75) {
      label = "Match";
      badgeClass = "bg-green-100 text-green-700";
    } else if (result >= 50 && result < 75) {
      label = "Kind of matches";
      badgeClass = "bg-yellow-100 text-yellow-700";
    } else if (result < 50) {
      label = "Not a match";
      badgeClass = "bg-red-100 text-red-800";
    } else {
      label = "N/A";
      badgeClass = "bg-gray-100 text-gray-700";
    }
    return (
      <Badge className={`px-2 py-1 rounded-full ${badgeClass}`}>{label}</Badge>
    );
  };

  const goToNextPage = () => {
    const newPage = pageNumber + 1;
    const newOffset = offset + LIMIT;
    if (newPage <= totalPages) {
      setPageNumber(newPage);
      setOffset(newOffset);
    }
  };

  const goToPrevPage = () => {
    const newPage = pageNumber - 1;
    const newOffset = offset - LIMIT;
    if (newPage >= 1) {
      setPageNumber(newPage);
      setOffset(newOffset);
    }
  };

  const resultsPageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPage = parseInt(e.target.value, 10) || 1;
    setPageNumber(newPage);
  };

  const resultsPageSubmit = () => {
    const validPageNumber = Math.min(Math.max(pageNumber, 1), totalPages);
    const newOffset = (validPageNumber - 1) * LIMIT;
    setPageNumber(validPageNumber);
    setOffset(newOffset);
  };

  const formatNumber = (num: number) => {
    if (num >= 1000 && num < 1000000) {
      return `${(num / 1000).toFixed(0)}K`;
    } else if (num >= 1000000) {
      return `${(num / 1000000).toFixed(0)}M`;
    }
    return String(num);
  };

  const paginatedAIResults = data;

  return (
    <div className="p-6 w-full">
      <h1 className="text-2xl font-semibold mb-6">
        {activeTab === "all" ? "All" : "Matches"}
      </h1>
      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          setActiveTab(value as "all" | "matches");
          localStorage.setItem("activeTab", value);
        }}
        className="w-full"
      >
        <TabsList className="flex gap-4 mb-4 max-w-[190px]">
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="matches">Matches</TabsTrigger>
        </TabsList>
        <div className="flex flex-wrap justify-between items-center mb-4 gap-4">
          <Input
            placeholder="Search AI results"
            className="max-w-md flex-grow"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="flex flex-col gap-4">
            <span className="text-sm text-gray-500">
              {formatNumber(count)} records
            </span>
          </div>
        </div>
        <TabsContent value="all">
          <div className="border rounded-lg overflow-x-auto w-full">
            <Table className="min-w-max w-full">
              <TableHeader className="bg-gray-50/80">
                <TableRow className="border-b">
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Monitored
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Monitored by
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Watched
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Similarity
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Result
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Matching moments
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    AI Model
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Created date
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedAIResults.length > 0 ? (
                  paginatedAIResults.map((e) => (
                    <TableRow key={e.id} className="border-b hover:bg-gray-50">
                      {/* Monitored Cell */}
                      <TableCell className="p-2 text-center align-middle">
                        <div
                          className="relative w-full max-w-[70px] h-[120px] mx-auto aspect-square rounded-lg overflow-hidden bg-gray-50 border-gray-600 border-2"
                          onClick={() =>
                            window.open(
                              `https://www.instagram.com/reel/${e.monitored_video}`,
                              "_blank"
                            )
                          }
                        >
                          <S3Image
                            id_code={e.monitored_video}
                            alt={e.monitoredContent?.caption || ""}
                          />
                          <div className="absolute top-[-5px] left-1/2 transform -translate-x-1/2 bg-gray-700 rounded-full w-2 h-2 z-10"></div>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="bg-white rounded-full p-1">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4 text-gray-700"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                              >
                                <path d="M8 5v14l11-7z" />
                              </svg>
                            </div>
                          </div>
                        </div>
                        <div className="mt-2 text-xs font-medium">
                          {/* Badge del username */}
                          <Badge className="px-2 py-1 rounded-full bg-[#405de6] hover:bg-blue-300 text-white border border-black">
                            <a
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-medium"
                            >
                              @{e.monitoredContent?.username}
                            </a>
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="p-2 text-center align-middle">
                        {Array.isArray(e.monitoredContent?.monitored_by) &&
                          e.monitoredContent.monitored_by.length > 0 && (
                            <div className="mt-1 flex flex-col gap-1">
                              {e.monitoredContent.monitored_by.map(
                                (user: string, index: number) => (
                                  <Badge
                                    key={index}
                                    className="px-2 py-1 rounded-full bg-green-100 hover:bg-green-200 text-green-800 border border-green-300"
                                  >
                                    @{user}
                                  </Badge>
                                )
                              )}
                            </div>
                          )}
                      </TableCell>
                      {/* Watched Cell */}
                      <TableCell className="p-2 text-center align-middle">
                        <div
                          className="relative w-full max-w-[70px] h-[120px] mx-auto aspect-square rounded-lg overflow-hidden bg-gray-50 border-gray-600 border-2"
                          onClick={() =>
                            window.open(
                              `https://www.instagram.com/reel/${e.watched_video}`,
                              "_blank"
                            )
                          }
                        >
                          <S3Image
                            id_code={e.watched_video}
                            alt={e.watchedContent?.caption || ""}
                          />
                          <div className="absolute top-[-5px] left-1/2 transform -translate-x-1/2 bg-gray-700 rounded-full w-2 h-2 z-10"></div>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="bg-white rounded-full p-1">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4 text-gray-700"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                              >
                                <path d="M8 5v14l11-7z" />
                              </svg>
                            </div>
                          </div>
                        </div>
                        <div className="mt-2 text-xs font-medium">
                          <Badge className="px-2 py-1 rounded-full bg-primary text-white border-1 border-black hover:bg-purple-300">
                            <a
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-medium"
                            >
                              @{e.watchedContent?.username}
                            </a>
                          </Badge>
                        </div>
                      </TableCell>
                      {/* Similarity */}
                      <TableCell className="p-2 text-center">
                        <div className="flex flex-col items-center gap-1">
                          <Badge className="bg-blue-100 text-blue-800">
                            Avg: {(e.avg_similarity * 100).toFixed(2)}%
                          </Badge>
                          <Badge className="bg-green-100 text-green-800">
                            Max: {(e.max_similarity * 100).toFixed(2)}%
                          </Badge>
                        </div>
                      </TableCell>
                      {/* Result */}
                      <TableCell className="p-2 text-center">
                        {renderMatchBadge(e.max_similarity * 100)}
                      </TableCell>
                      {/* Matching moments */}
                      <TableCell className="p-2 text-center">
                        {Array.isArray(e.frame_results) ? (
                          (() => {
                            const filteredFrames = (
                              e.frame_results as {
                                similarity: number;
                                frame_number: number;
                              }[]
                            ).filter((frame) => frame.similarity > 0.5);
                            return filteredFrames.length > 0 ? (
                              <Badge className="bg-purple-100 text-purple-800">
                                {filteredFrames
                                  .map((frame) => frame.frame_number)
                                  .join(", ")}
                              </Badge>
                            ) : (
                              <Badge className="bg-red-100 text-red-800">
                                No frames above threshold
                              </Badge>
                            );
                          })()
                        ) : (
                          <Badge className="bg-gray-100 text-gray-700">
                            No data
                          </Badge>
                        )}
                      </TableCell>

                      {/* AI Model */}
                      <TableCell className="p-2 text-center">
                        <Badge className="bg-indigo-100 text-indigo-800">
                          FCM
                        </Badge>
                      </TableCell>
                      {/* Created Date */}
                      <TableCell className="p-2 text-center">
                        {new Date(e.created_at).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="text-center py-4 text-gray-500"
                    >
                      No AI results found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
        <TabsContent value="matches">
          <div className="border rounded-lg overflow-x-auto w-full">
            <Table className="min-w-max w-full">
              <TableHeader className="bg-gray-50/80">
                <TableRow className="border-b">
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Monitored
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Monitored by
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Watched
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Similarity
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Result
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Matching moments
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    AI Model
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Created date
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedAIResults.length > 0 ? (
                  paginatedAIResults.map((e) => (
                    <TableRow key={e.id} className="border-b hover:bg-gray-50">
                      {/* Monitored Cell */}
                      <TableCell className="p-2 text-center align-middle">
                        <div
                          className="relative w-full max-w-[70px] h-[120px] mx-auto aspect-square rounded-lg overflow-hidden bg-gray-50 border-gray-600 border-2"
                          onClick={() =>
                            window.open(
                              `https://www.instagram.com/reel/${e.monitored_video}`,
                              "_blank"
                            )
                          }
                        >
                          <S3Image
                            id_code={e.monitored_video}
                            alt={e.monitoredContent?.caption || ""}
                          />
                          <div className="absolute top-[-5px] left-1/2 transform -translate-x-1/2 bg-gray-700 rounded-full w-2 h-2 z-10"></div>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="bg-white rounded-full p-1">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4 text-gray-700"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                              >
                                <path d="M8 5v14l11-7z" />
                              </svg>
                            </div>
                          </div>
                        </div>
                        <div className="mt-2 text-xs font-medium">
                          {/* Badge del username */}
                          <Badge className="px-2 py-1 rounded-full bg-[#405de6] hover:bg-blue-300 text-white border border-black">
                            <a
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-medium"
                            >
                              @{e.monitoredContent?.username}
                            </a>
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="p-2 text-center align-middle">
                        {Array.isArray(e.monitoredContent?.monitored_by) &&
                          e.monitoredContent.monitored_by.length > 0 && (
                            <div className="mt-1 flex flex-col gap-1">
                              {e.monitoredContent.monitored_by.map(
                                (user: string, index: number) => (
                                  <Badge
                                    key={index}
                                    className="px-2 py-1 rounded-full bg-green-100 hover:bg-green-200 text-green-800 border border-green-300"
                                  >
                                    @{user}
                                  </Badge>
                                )
                              )}
                            </div>
                          )}
                      </TableCell>
                      {/* Watched Cell */}
                      <TableCell className="p-2 text-center align-middle">
                        <div
                          className="relative w-full max-w-[70px] h-[120px] mx-auto aspect-square rounded-lg overflow-hidden bg-gray-50 border-gray-600 border-2"
                          onClick={() =>
                            window.open(
                              `https://www.instagram.com/reel/${e.watched_video}`,
                              "_blank"
                            )
                          }
                        >
                          <S3Image
                            id_code={e.watched_video}
                            alt={e.watchedContent?.caption || ""}
                          />
                          <div className="absolute top-[-5px] left-1/2 transform -translate-x-1/2 bg-gray-700 rounded-full w-2 h-2 z-10"></div>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="bg-white rounded-full p-1">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4 text-gray-700"
                                viewBox="0 0 24 24"
                                fill="currentColor"
                              >
                                <path d="M8 5v14l11-7z" />
                              </svg>
                            </div>
                          </div>
                        </div>
                        <div className="mt-2 text-xs font-medium">
                          <Badge className="px-2 py-1 rounded-full bg-primary text-white border-1 border-black hover:bg-purple-300">
                            <a
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-medium"
                            >
                              @{e.watchedContent?.username}
                            </a>
                          </Badge>
                        </div>
                      </TableCell>
                      {/* Similarity */}
                      <TableCell className="p-2 text-center">
                        <div className="flex flex-col items-center gap-1">
                          <Badge className="bg-blue-100 text-blue-800">
                            Avg: {(e.avg_similarity * 100).toFixed(2)}%
                          </Badge>
                          <Badge className="bg-green-100 text-green-800">
                            Max: {(e.max_similarity * 100).toFixed(2)}%
                          </Badge>
                        </div>
                      </TableCell>
                      {/* Result */}
                      <TableCell className="p-2 text-center">
                        {renderMatchBadge(e.max_similarity * 100)}
                      </TableCell>
                      {/* Matching moments */}
                      <TableCell className="p-2 text-center">
                        {Array.isArray(e.frame_results) ? (
                          (() => {
                            const filteredFrames = (
                              e.frame_results as {
                                similarity: number;
                                frame_number: number;
                              }[]
                            ).filter((frame) => frame.similarity > 0.5);
                            return filteredFrames.length > 0 ? (
                              <Badge className="bg-purple-100 text-purple-800">
                                {filteredFrames
                                  .map((frame) => frame.frame_number)
                                  .join(", ")}
                              </Badge>
                            ) : (
                              <Badge className="bg-red-100 text-red-800">
                                No frames above threshold
                              </Badge>
                            );
                          })()
                        ) : (
                          <Badge className="bg-gray-100 text-gray-700">
                            No data
                          </Badge>
                        )}
                      </TableCell>

                      {/* AI Model */}
                      <TableCell className="p-2 text-center">
                        <Badge className="bg-indigo-100 text-indigo-800">
                          FCM
                        </Badge>
                      </TableCell>
                      {/* Created Date */}
                      <TableCell className="p-2 text-center">
                        {new Date(e.created_at).toLocaleDateString()}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={8}
                      className="text-center py-4 text-gray-500"
                    >
                      No AI matches found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
      <div className="flex justify-center w-full mt-4">
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={goToPrevPage}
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
                onChange={resultsPageInputChange}
                onBlur={resultsPageSubmit}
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
                onClick={goToNextPage}
                className={!nextPage ? "cursor-not-allowed opacity-50" : ""}
                isActive={!nextPage}
              >
                Next
              </PaginationNext>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
