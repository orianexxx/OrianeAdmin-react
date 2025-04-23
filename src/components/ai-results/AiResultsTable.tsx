import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Sparkles, RefreshCwIcon, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody } from "@/components/ui/table";
import { TooltipProvider } from "@/components/ui/tooltip";
import { TableHeaderComponent } from "./components/TableHeader";
import { TableRow } from "./components/TableRow";
import { PaginationComponent } from "./components/PaginationComponent";
import { TableSkeleton } from "./components/TableSkeleton";
import { AIResult, TabType } from "./types";
import { formatNumber, calculatePagination } from "./utils";
import useApi from "@/hooks/useApi";

const LIMIT = 25;

export default function AIResultsList() {
  const { get } = useApi();
  const [data, setData] = useState<AIResult[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const [offset, setOffset] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [nextPage, setNextPage] = useState(false);
  const [prevPage, setPrevPage] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  const [count, setCount] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>(() => {
    const storedTab = localStorage.getItem("activeTab");
    return storedTab === "all" || storedTab === "matches" ? storedTab : "all";
  });
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState<"asc" | "desc" | null>('desc');
  const [sortBy, setSortBy] = useState<string>('created_at');
  const [thresholds, setThresholds] = useState<Record<string, number>>({});

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm.length >= 3 || searchTerm.length === 0) {
        setDebouncedSearchTerm(searchTerm);
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    const fetchThresholds = async () => {
      const response = await get.getAiJobThresholds();
      setThresholds(response);
    };
    fetchThresholds();
  }, []);

  const copyToClipboard = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    toast.success("Job ID copied to clipboard", {
      description: id,
      duration: 2000,
    });

    setTimeout(() => {
      setCopiedId(null);
    }, 2000);
  };

  const fetchAIResults = async (
    currentOffset = 0,
    limit = LIMIT,
    term?: string
  ) => {
    setLoading(true);
    try {
      const response = await get.fetchAIResults(currentOffset, limit, order, sortBy, term);
      if (!response || !response.data) {
        throw new Error("Invalid API response");
      }
      setData(response.data);
      setCount(response.total);
      const { totalPages, nextPage, prevPage } = calculatePagination(
        currentOffset,
        limit,
        response.total
      );
      setTotalPages(totalPages);
      setNextPage(nextPage);
      setPrevPage(prevPage);
    } catch (error) {
      console.error("Error fetching AI results:", error);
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
      const response = await get.fetchAIMatches(currentOffset, limit, order, sortBy, term);
      if (!response || !response.data) {
        throw new Error("Invalid API response");
      }
      setData(response.data);
      setCount(response.total);
      const { totalPages, nextPage, prevPage } = calculatePagination(
        currentOffset,
        limit,
        response.total
      );
      setTotalPages(totalPages);
      setNextPage(nextPage);
      setPrevPage(prevPage);
    } catch (error) {
      console.error("Error fetching AI results:", error);
      toast.error("Error", {
        description: "Error fetching AI results. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setOffset(0);
    setPageNumber(1);
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === "all") {
      fetchAIResults(offset, LIMIT, debouncedSearchTerm);
    } else if (activeTab === "matches") {
      fetchAIMatches(offset, LIMIT, debouncedSearchTerm);
    }
  }, [activeTab, offset, debouncedSearchTerm, order, sortBy]);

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

  const refresh = () => {
    if (activeTab === "all") {
      fetchAIResults(offset, LIMIT, debouncedSearchTerm);
    } else if (activeTab === "matches") {
      fetchAIMatches(offset, LIMIT, debouncedSearchTerm);
    }
  };

  return (
    <div className="p-6 w-full">
      <div className="flex items-center gap-3 mb-3">
        <div className="bg-gradient-to-br from-violet-500 to-fuchsia-600 p-2.5 rounded-xl shadow-md">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        <h2 className="text-2xl font-semibold bg-gradient-to-r from-violet-600 via-fuchsia-600 to-violet-600 bg-clip-text text-transparent">
          AI Results
        </h2>
      </div>
      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          setActiveTab(value as "all" | "matches");
          localStorage.setItem("activeTab", value);
        }}
        className="w-full"
      >
        <TabsList className="flex gap-2 my-6 w-fit bg-white/80 backdrop-blur-sm p-1 shadow-sm border border-gray-100 rounded-lg">
          <TabsTrigger
            value="all"
            className="rounded-md px-3 py-1.5 text-sm font-medium transition-all data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-500 data-[state=active]:to-fuchsia-500 data-[state=active]:text-white data-[state=active]:shadow-sm hover:text-violet-600 data-[state=active]:hover:text-white"
          >
            All
          </TabsTrigger>
          <TabsTrigger
            value="matches"
            className="rounded-md px-3 py-1.5 text-sm font-medium transition-all data-[state=active]:bg-gradient-to-r data-[state=active]:from-violet-500 data-[state=active]:to-fuchsia-500 data-[state=active]:text-white data-[state=active]:shadow-sm hover:text-violet-600 data-[state=active]:hover:text-white"
          >
            Matches
          </TabsTrigger>
        </TabsList>
        <div className="flex flex-wrap justify-between items-center mb-4 gap-4">
          <Input
            placeholder="Search results..."
            className="max-w-md flex-grow"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="flex items-center gap-2 align-bottom">
            <Badge
              variant="outline"
              className="bg-blue-50 text-blue-600 border-blue-200 px-2.5 py-1"
            >
              {loading ? (
                <span className="inline-flex items-center">
                  <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                  <span>Loading records...</span>
                </span>
              ) : (
                `${formatNumber(count)} ${activeTab === "all" ? "total results" : "matches"}`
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
        <TooltipProvider>
          <TabsContent value="all">
            <div className="border rounded-lg overflow-x-auto w-full">
              <Table>
                <TableHeaderComponent 
                  order={order} 
                  setOrder={setOrder}
                  sortBy={sortBy}
                  setSortBy={setSortBy}
                />
                <TableBody>
                  {loading ? (
                    <TableSkeleton limit={LIMIT} />
                  ) : (
                    data.map((result) => (
                      <TableRow
                        key={result.id}
                        result={result}
                        copiedId={copiedId}
                        onCopyId={copyToClipboard}
                        onMouseEnter={() => {}}
                        onMouseLeave={() => {}}
                        threshold={thresholds[result.job_id]}
                      />
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
          <TabsContent value="matches">
            <div className="border rounded-lg overflow-x-auto w-full">
              <Table>
                <TableHeaderComponent 
                  order={order} 
                  setOrder={setOrder}
                  sortBy={sortBy}
                  setSortBy={setSortBy}
                />
                <TableBody>
                  {loading ? (
                    <TableSkeleton limit={LIMIT} />
                  ) : (
                    data.map((result) => (
                      <TableRow
                        key={result.id}
                        result={result}
                        copiedId={copiedId}
                        onCopyId={copyToClipboard}
                        onMouseEnter={() => {}}
                        onMouseLeave={() => {}}
                        fetchAIMatches={async () => await fetchAIMatches(offset, LIMIT, debouncedSearchTerm)}
                        threshold={thresholds[result.job_id]}
                        showMistakenMatchBtn={activeTab === "matches"}
                      />
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </TooltipProvider>
      </Tabs>
      <PaginationComponent
        pageNumber={pageNumber}
        totalPages={totalPages}
        prevPage={prevPage}
        nextPage={nextPage}
        onPageChange={resultsPageInputChange}
        onPageSubmit={resultsPageSubmit}
        onNextPage={goToNextPage}
        onPrevPage={goToPrevPage}
      />
    </div>
  );
}
