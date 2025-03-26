/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
// import { formatNumber } from "@/lib/utils";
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
import ImageWithProxy from "../common/ImageWithProxy";

interface AIResult {
  id: number;
  name: string;
  source: string;
  source_thumbnail: string;
  comparison: string;
  comparison_thumbnail: string;
  expected: string;
  matching_moments: string;
  similarity: number;
  uploadDate: string;
  createdDate: string;
  source_username: string;
  comparison_username: string;
}

export default function AIResultsList() {
  const [data, setData] = useState<AIResult[]>([]);
  const [_loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const LIMIT = 25;
  const [offset, setOffset] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [activeTab, setActiveTab] = useState<"all" | "matches">(() => {
    const storedTab = localStorage.getItem("activeTab");
    return storedTab === "all" || storedTab === "matches" ? storedTab : "all";
  });

  // Cada vez que activeTab o data cambien, reiniciamos la paginación
  useEffect(() => {
    setOffset(0);
    setPageNumber(1);
  }, [activeTab, data]);

  // Cargar el JSON desde public/data
  useEffect(() => {
    if (!loading) {
      setLoading(true);
      fetch("/data/fake-ai-results.json")
        .then((response) => {
          if (!response.ok) {
            throw new Error("Network response was not ok");
          }
          return response.json();
        })
        .then((jsonData) => {
          setData(jsonData);
          setLoading(false);
        })
        .catch((error) => {
          console.error("Error loading JSON:", error);
          setLoading(false);
        });
      }
  }, []);

  const renderMatchBadge = (result: string) => {
    let label = "";
    let badgeClass = "";

    if (result === "Match") {
      label = "Match";
      badgeClass = "bg-green-100 text-green-700";
    } else if (result === "Kind of matches") {
      label = "Kind of matches";
      badgeClass = "bg-yellow-100 text-yellow-700";
    } else if (result === "Not a match") {
      label = "Not a match";
      badgeClass = "bg-red-100 text-white-700";
    } else {
      label = "N/A";
      badgeClass = "bg-gray-100 text-gray-700";
    }

    return (
      <Badge className={`px-2 py-1 rounded-full ${badgeClass}`}>{label}</Badge>
    );
  };

  // Filtramos según búsqueda y según activeTab ("matches" => similarity > 75)
  const filteredData = data.filter((item) => {
    const matchesSearch = item.name
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    if (activeTab === "matches") {
      return matchesSearch && item.similarity > 75;
    }
    return matchesSearch;
  });

  filteredData.sort(
    (a, b) =>
      new Date(b.uploadDate).getTime() - new Date(a.uploadDate).getTime()
  );

  const total = activeTab === "all" ? 8670 : 223;
  const totalPages = Math.ceil(total / LIMIT) || 1;
  const paginatedAIResults = filteredData.slice(offset, offset + LIMIT);

  // Funciones de paginación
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

  // const handleUserClick = (username: string) => {
  //   setSearchTerm(username);
  // };

  // const paginatedContent = data;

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
              {activeTab === "all" ? formatNumber(8670) : formatNumber(223)}{" "}
              records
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
                      <TableCell className="p-2 text-purple-600 text-center align-middle">
                        <div
                          className="relative w-full max-w-[70px] h-[120px] mx-auto aspect-square rounded-lg overflow-hidden bg-gray-50 border-gray-600 border-2"
                          onClick={() => window.open(e.source, "_blank")}
                        >
                          <ImageWithProxy
                            imageUrl={e.source_thumbnail}
                            className="h-full w-full object-cover"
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
                          <Badge className="px-2 py-1 rounded-full bg-[#405de6] hover:bg-blue-300 text-white border-1 border-black">
                            <a
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-medium"
                            >
                              @{e.source_username}
                            </a>
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="p-2 text-center align-middle">
                        <div
                          className="relative w-full max-w-[70px] h-[120px] mx-auto aspect-square rounded-lg overflow-hidden bg-gray-50 border-gray-600 border-2"
                          onClick={() => window.open(e.comparison, "_blank")}
                        >
                          <ImageWithProxy
                            imageUrl={e.comparison_thumbnail}
                            className="h-full w-full object-cover"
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
                            @{e.comparison_username}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="p-2 text-center">
                        {e.similarity}
                      </TableCell>
                      <TableCell className="p-2 text-center">
                        {renderMatchBadge(e.expected)}
                      </TableCell>
                      <TableCell className="p-2 text-center">
                        {Array.isArray(e.matching_moments)
                          ? (e.matching_moments as number[])
                              .slice()
                              .sort((a, b) => a - b)
                              .join(", ")
                          : e.matching_moments}
                      </TableCell>
                      <TableCell className="p-2 text-center">Feiss</TableCell>
                      <TableCell className="p-2 text-center">
                        {e.uploadDate}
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
          {/* La pestaña "matches" usará el mismo renderizado, ya que el filtrado se hace arriba */}
          <div className="border rounded-lg overflow-x-auto w-full">
            <Table className="min-w-max w-full">
              <TableHeader className="bg-gray-50/80">
                <TableRow className="border-b">
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Monitored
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
                      <TableCell className="p-2 text-purple-600 text-center align-middle">
                        <div
                          className="relative w-full max-w-[70px] h-[120px] mx-auto aspect-square rounded-lg overflow-hidden bg-gray-50 border-gray-600 border-2"
                          onClick={() => window.open(e.source, "_blank")}
                        >
                          <ImageWithProxy
                            imageUrl={e.source_thumbnail}
                            className="h-full w-full object-cover"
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
                          <Badge className="px-2 py-1 rounded-full bg-[#405de6] hover:bg-blue-300 text-white border-1 border-black">
                            <a
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-medium"
                            >
                              @{e.source_username}
                            </a>
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="p-2 text-center align-middle">
                        <div
                          className="relative w-full max-w-[70px] h-[120px] mx-auto aspect-square rounded-lg overflow-hidden bg-gray-50 border-gray-600 border-2"
                          onClick={() => window.open(e.comparison, "_blank")}
                        >
                          <ImageWithProxy
                            imageUrl={e.comparison_thumbnail}
                            className="h-full w-full object-cover"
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
                            @{e.comparison_username}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="p-2 text-center">
                        {e.similarity}
                      </TableCell>
                      <TableCell className="p-2 text-center">
                        {renderMatchBadge(e.expected)}
                      </TableCell>
                      <TableCell className="p-2 text-center">
                        {Array.isArray(e.matching_moments)
                          ? (e.matching_moments as number[])
                              .slice()
                              .sort((a, b) => a - b)
                              .join(", ")
                          : e.matching_moments}
                      </TableCell>
                      <TableCell className="p-2 text-center">Feiss</TableCell>
                      <TableCell className="p-2 text-center">
                        {e.uploadDate}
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
      </Tabs>

      <div className="flex justify-center w-full mt-4">
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={goToPrevPage}
                className={offset === 0 ? "cursor-not-allowed opacity-50" : ""}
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
                className={
                  offset + LIMIT >= total ? "cursor-not-allowed opacity-50" : ""
                }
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
