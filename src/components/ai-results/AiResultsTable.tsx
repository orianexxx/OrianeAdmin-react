import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import useApi from "@/hooks/useApi";
import { toast } from "sonner";
import { Search, BarChart2 } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody } from "@/components/ui/table";
import { TooltipProvider } from "@/components/ui/tooltip";
import { TableHeaderComponent } from "./components/TableHeader";
import { TableRow } from "./components/TableRow";
import { PaginationComponent } from "./components/PaginationComponent";
import { AIResult, TabType } from "./types";
import { formatNumber, calculatePagination } from "./utils";

export default function AIResultsList() {
  const { get } = useApi();
  const [data, setData] = useState<AIResult[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");
  const LIMIT = 25;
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

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchTerm.length >= 3 || searchTerm.length === 0) {
        setDebouncedSearchTerm(searchTerm);
      }
    }, 500); // 500ms delay

    return () => clearTimeout(timer);
  }, [searchTerm]);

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
    try {
      const response = await get.fetchAIResults(currentOffset, limit, term);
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
    }
  };

  const fetchAIMatches = async (
    currentOffset = 0,
    limit = LIMIT,
    term?: string
  ) => {
    try {
      const response = await get.fetchAIMatches(currentOffset, limit, term);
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
  }, [activeTab, offset, debouncedSearchTerm]);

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

  return (
    <div className="p-6 w-full">
      <div className="flex justify-between items-center mb-8">
        <div className="flex flex-col gap-6">
          <div className="flex items-center gap-3">
            <div className="bg-blue-500 p-2 rounded-lg">
              <BarChart2 className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-2xl font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              AI Results
            </h2>
          </div>
          <div className="relative w-full sm:w-[300px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by ID, username... (min 3 characters)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      <TooltipProvider>
        <Tabs
          value={activeTab}
          onValueChange={(value) => {
            setActiveTab(value as TabType);
            localStorage.setItem("activeTab", value);
          }}
          className="w-full"
        >
          <div className="flex justify-between items-center mb-6">
            <TabsList className="grid grid-cols-2 w-full sm:w-[220px] bg-gray-100 p-1">
              <TabsTrigger
                value="all"
                className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                All
              </TabsTrigger>
              <TabsTrigger
                value="matches"
                className="rounded-md data-[state=active]:bg-white data-[state=active]:shadow-sm"
              >
                Matches
              </TabsTrigger>
            </TabsList>
            <Badge
              variant="outline"
              className="bg-blue-50 text-blue-600 border-blue-200 px-2.5 py-1"
            >
              {formatNumber(count)} records
            </Badge>
          </div>

          <TabsContent value="all">
            <div className="border overflow-x-auto w-full">
              <Table>
                <TableHeaderComponent />
                <TableBody>
                  {data.map((result) => (
                    <TableRow
                      key={result.id}
                      result={result}
                      copiedId={copiedId}
                      onCopyId={copyToClipboard}
                      onMouseEnter={() => {}}
                      onMouseLeave={() => {}}
                    />
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
          <TabsContent value="matches">
            <div className="border rounded-lg overflow-x-auto w-full">
              <Table className="min-w-max w-full">
                <TableHeaderComponent />
                <TableBody>
                  {data.map((result) => (
                    <TableRow
                      key={result.id}
                      result={result}
                      copiedId={copiedId}
                      onCopyId={copyToClipboard}
                      onMouseEnter={() => {}}
                      onMouseLeave={() => {}}
                    />
                  ))}
                </TableBody>
              </Table>
            </div>
          </TabsContent>
        </Tabs>
      </TooltipProvider>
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
