import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import useApi from "@/hooks/useApi";
import { toast } from "sonner";
import {
  Info,
  Search,
  BarChart2,
  Shield,
  Zap,
  CheckCircle2,
  Copy,
  Calendar,
  Clock,
  MoreHorizontal,
  Eye,
  Download,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { motion, AnimatePresence } from "framer-motion";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { S3Image } from "../common/S3Image";

interface FrameResult {
  similarity: number;
  frame_number: number;
}

export default function AIResultsList() {
  const { get } = useApi();
  const [data, setData] = useState<any[]>([]);
  const [_loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [_error, setError] = useState<string | null>(null);
  const [_hoveredRow, setHoveredRow] = useState<string | null>(null);
  const LIMIT = 25;
  const [offset, setOffset] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [nextPage, setNextPage] = useState(false);
  const [prevPage, setPrevPage] = useState(false);
  const [totalPages, setTotalPages] = useState(1);
  const [count, setCount] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"all" | "matches">(() => {
    const storedTab = localStorage.getItem("activeTab");
    return storedTab === "all" || storedTab === "matches" ? storedTab : "all";
  });

  const getSimilarityColor = (percentage: number) => {
    if (percentage >= 70) return "text-red-500 bg-red-50";
    if (percentage >= 50) return "text-orange-500 bg-orange-50";
    return "text-blue-500 bg-blue-50";
  };

  const getSimilarityGradient = (percentage: number) => {
    if (percentage >= 70) return "from-red-500 to-red-600";
    if (percentage >= 50) return "from-orange-500 to-orange-600";
    return "from-blue-500 to-blue-600";
  };

  const copyToClipboard = (id: string) => {
    navigator.clipboard.writeText(id);
    setCopiedId(id);
    toast.success("Job ID copied to clipboard", {
      description: id,
      duration: 2000,
    });

    // Reset copied state after 2 seconds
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

  useEffect(() => {
    setOffset(0);
    setPageNumber(1);
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === "all") {
      fetchAIResults(offset, LIMIT, searchTerm);
    } else if (activeTab === "matches") {
      fetchAIMatches(offset, LIMIT, searchTerm);
    }
  }, [activeTab, offset, searchTerm]);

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

  const renderMatchingMoments = (
    moments: number[] | FrameResult[] | string
  ) => {
    if (typeof moments === "string") {
      return (
        <Badge
          variant="outline"
          className="bg-red-50 text-red-500 border-red-200 px-3 py-1"
        >
          {moments}
        </Badge>
      );
    }

    let momentNumbers: number[] = [];
    if (Array.isArray(moments)) {
      if (
        moments.length > 0 &&
        typeof moments[0] === "object" &&
        moments[0] !== null
      ) {
        momentNumbers = (moments as FrameResult[])
          .filter((frame) => frame.similarity * 100 > 50)
          .map((frame) => frame.frame_number);
      } else {
        momentNumbers = moments as number[];
      }
    }

    if (momentNumbers.length === 0) {
      return (
        <Badge
          variant="outline"
          className="bg-red-50 text-red-500 border-red-200 px-3 py-1"
        >
          No frames above threshold
        </Badge>
      );
    }

    if (momentNumbers.length <= 3) {
      return (
        <div className="flex flex-wrap gap-1.5">
          {momentNumbers.map((moment, idx) => (
            <Badge
              key={idx}
              className="bg-purple-100 text-purple-700 border-none px-2.5 py-1"
            >
              {moment}
            </Badge>
          ))}
        </div>
      );
    }

    return (
      <div className="flex flex-wrap gap-1.5">
        {momentNumbers.slice(0, 3).map((moment, idx) => (
          <Badge
            key={idx}
            className="bg-purple-100 text-purple-700 border-none px-2.5 py-1"
          >
            {moment}
          </Badge>
        ))}
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge className="bg-purple-100 text-purple-700 border-none px-2.5 py-1 cursor-pointer hover:bg-purple-200 transition-colors">
                +{momentNumbers.length - 3}
              </Badge>
            </TooltipTrigger>
            <TooltipContent side="top" className="p-2 bg-purple-900 text-white">
              <p className="text-sm">All moments: {momentNumbers.join(", ")}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    );
  };

  const paginatedAIResults = data;

  return (
    <div className="p-6 w-full">
      <div className="flex justify-between items-start mb-4">
        <div className="flex flex-col">
          <div className="flex items-center gap-3">
            <div className="bg-blue-500 p-2 rounded-lg">
              <BarChart2 className="h-5 w-5 text-white" />
            </div>
            <h2 className="text-2xl font-semibold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              AI Results
            </h2>
          </div>
          <div className="mt-3 relative w-full sm:w-[300px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by ID, username..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="flex items-center">
          <Badge
            variant="outline"
            className="bg-blue-50 text-blue-600 border-blue-200 px-2.5 py-1"
          >
            {formatNumber(count)} records
          </Badge>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          setActiveTab(value as "all" | "matches");
          localStorage.setItem("activeTab", value);
        }}
        className="w-full"
      >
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

        <TabsContent value="all">
          <div className="border overflow-x-auto w-full">
            <Table>
              <TableHeader className="bg-gray-50/80">
                <TableRow className="border-b">
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Job ID
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Monitored
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Watched
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Monitored by
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Similarity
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
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedAIResults.map((e) => (
                  <motion.tr
                    key={e.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    onMouseEnter={() => setHoveredRow(e.id)}
                    onMouseLeave={() => setHoveredRow(null)}
                    className="group border-b border-gray-100 hover:bg-gray-50"
                  >
                    <TableCell className="text-center align-middle">
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-sm font-mono text-gray-600 max-w-[70px] truncate">
                          {e.job_id}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-full hover:bg-gray-100"
                          onClick={() => copyToClipboard(e.job_id)}
                        >
                          <AnimatePresence mode="wait">
                            {copiedId === e.job_id ? (
                              <motion.div
                                key="check"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0 }}
                                transition={{ duration: 0.2 }}
                              >
                                <CheckCircle2 className="h-4 w-4 text-green-500" />
                              </motion.div>
                            ) : (
                              <motion.div
                                key="copy"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0 }}
                                transition={{ duration: 0.2 }}
                              >
                                <Copy className="h-4 w-4 text-gray-500" />
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell className="text-center align-middle">
                      <div className="flex flex-col items-center justify-center h-full">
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
                            alt={e.monitored_caption || ""}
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
                          <Badge className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-none mx-auto px-3 py-1 shadow-sm hover:shadow-md transition-shadow">
                            <a target="_blank" rel="noopener noreferrer">
                              @{e.monitored_username}
                            </a>
                          </Badge>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center align-middle">
                      <div className="flex flex-col items-center justify-center h-full">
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
                            alt={e.watched_caption || ""}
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
                          <Badge className="bg-gradient-to-r from-purple-500 to-purple-600 text-white border-none mx-auto px-3 py-1 shadow-sm hover:shadow-md transition-shadow">
                            <a target="_blank" rel="noopener noreferrer">
                              @{e.watched_username}
                            </a>
                          </Badge>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center align-middle">
                      {Array.isArray(e.monitored_monitored_by) &&
                        e.monitored_monitored_by.length > 0 && (
                          <div className="mt-1 inline-flex flex-col gap-1">
                            {e.monitored_monitored_by.map(
                              (user: string, index: number) => (
                                <Badge
                                  key={index}
                                  className="bg-green-100 text-green-700 border-none px-3 py-1.5 shadow-sm hover:shadow transition-shadow"
                                >
                                  <Shield className="h-3.5 w-3.5 mr-1" />
                                  {user}
                                </Badge>
                              )
                            )}
                          </div>
                        )}
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="space-y-3 items-center">
                        <div className="w-[90%] mx-auto">
                          <div className="flex flex-col items-center justify-center gap-2">
                            <Badge
                              variant="outline"
                              className={`${getSimilarityColor(
                                e.avg_similarity * 100
                              )} px-3 py-1.5 shadow-sm`}
                            >
                              <BarChart2 className="h-3.5 w-3.5 mr-1.5" />
                              Avg: {(e.avg_similarity * 100).toFixed(2)}%
                            </Badge>
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Info className="h-4 w-4 text-gray-400 cursor-help" />
                                </TooltipTrigger>
                                <TooltipContent
                                  side="top"
                                  className="bg-gray-900 text-white"
                                >
                                  <p className="text-sm">
                                    Average similarity across all frames
                                  </p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge
                              variant="outline"
                              className={`${getSimilarityColor(
                                e.max_similarity * 100
                              )} px-3 py-1.5 shadow-sm`}
                            >
                              <Zap className="h-3.5 w-3.5 mr-1.5" />
                              Max: {(e.max_similarity * 100).toFixed(2)}%
                            </Badge>
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Info className="h-4 w-4 text-gray-400 cursor-help" />
                                </TooltipTrigger>
                                <TooltipContent
                                  side="top"
                                  className="bg-gray-900 text-white"
                                >
                                  <p className="text-sm">
                                    Maximum similarity detected
                                  </p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>
                        </div>
                        <div className="w-[90%] mx-auto bg-gray-200 rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-2 rounded-full bg-gradient-to-r ${getSimilarityGradient(
                              e.max_similarity * 100
                            )}`}
                            style={{ width: `${e.max_similarity * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="w-[90%] mx-auto justify-center">
                        {renderMatchingMoments(e.frame_results)}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center gap-2 justify-center">
                        <Badge className="bg-blue-100 text-blue-700 border-none px-3 py-1.5 shadow-sm">
                          FCM
                        </Badge>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="h-4 w-4 text-gray-400 cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent
                              side="top"
                              className="bg-gray-900 text-white"
                            >
                              <p className="text-sm">Frames Comparison Modal</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    </TableCell>
                    <TableCell className="text-center justify-center">
                      <div className="space-y-1 text-center w-[90%] mx-auto">
                        <div className=" w-[90%] mx-auto flex items-center text-sm text-gray-700">
                          <Calendar className="h-3.5 w-3.5 mr-1.5 text-gray-500" />
                          {new Date(e.created_at).toLocaleDateString()}
                        </div>
                        <div className=" w-[90%] mx-auto flex items-center text-sm text-gray-500">
                          <Clock className="h-3.5 w-3.5 mr-1.5 text-gray-400" />
                          {new Date(e.created_at).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex justify-center">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-full hover:bg-gray-100"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56 p-1">
                            <DropdownMenuItem className="cursor-pointer flex items-center gap-2 py-2">
                              <Eye className="h-4 w-4" />
                              View details
                            </DropdownMenuItem>
                            <DropdownMenuItem className="cursor-pointer flex items-center gap-2 py-2">
                              <BarChart2 className="h-4 w-4" />
                              Compare videos
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="cursor-pointer flex items-center gap-2 py-2">
                              <Download className="h-4 w-4" />
                              Export report
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </motion.tr>
                ))}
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
                    Job ID
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Monitored
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Watched
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Monitored by
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Similarity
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
                  <TableHead className="text-center p-4 font-medium text-gray-500">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedAIResults.map((e) => (
                  <motion.tr
                    key={e.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    onMouseEnter={() => setHoveredRow(e.id)}
                    onMouseLeave={() => setHoveredRow(null)}
                    className="group border-b border-gray-100 hover:bg-gray-50"
                  >
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-sm font-mono text-gray-600 max-w-[70px] truncate">
                          {e.job_id}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 rounded-full hover:bg-gray-100"
                          onClick={() => copyToClipboard(e.job_id)}
                        >
                          <AnimatePresence mode="wait">
                            {copiedId === e.job_id ? (
                              <motion.div
                                key="check"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0 }}
                                transition={{ duration: 0.2 }}
                              >
                                <CheckCircle2 className="h-4 w-4 text-green-500" />
                              </motion.div>
                            ) : (
                              <motion.div
                                key="copy"
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                exit={{ scale: 0 }}
                                transition={{ duration: 0.2 }}
                              >
                                <Copy className="h-4 w-4 text-gray-500" />
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </Button>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex flex-col items-center justify-center h-full">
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
                            alt={e.monitored_caption || ""}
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
                          <Badge className="bg-gradient-to-r from-blue-500 to-blue-600 text-white border-none mx-auto px-3 py-1 shadow-sm hover:shadow-md transition-shadow">
                            <a target="_blank" rel="noopener noreferrer">
                              @{e.monitored_username}
                            </a>
                          </Badge>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex flex-col items-center justify-center h-full">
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
                            alt={e.watched_caption || ""}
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
                          <Badge className="bg-gradient-to-r from-purple-500 to-purple-600 text-white border-none mx-auto px-3 py-1 shadow-sm hover:shadow-md transition-shadow">
                            <a target="_blank" rel="noopener noreferrer">
                              @{e.watched_username}
                            </a>
                          </Badge>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      {Array.isArray(e.monitored_monitored_by) &&
                        e.monitored_monitored_by.length > 0 && (
                          <div className="mt-1 inline-flex flex-col gap-1">
                            {e.monitored_monitored_by.map(
                              (user: string, index: number) => (
                                <Badge
                                  key={index}
                                  className="bg-green-100 text-green-700 border-none px-3 py-1.5 shadow-sm hover:shadow transition-shadow"
                                >
                                  <Shield className="h-3.5 w-3.5 mr-1" />
                                  {user}
                                </Badge>
                              )
                            )}
                          </div>
                        )}
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="space-y-3 items-center">
                        <div className="w-[90%] mx-auto">
                          <div className="flex items-center justify-center gap-2">
                            <Badge
                              variant="outline"
                              className={`${getSimilarityColor(
                                e.avg_similarity * 100
                              )} px-3 py-1.5 shadow-sm`}
                            >
                              <BarChart2 className="h-3.5 w-3.5 mr-1.5" />
                              Avg: {(e.avg_similarity * 100).toFixed(2)}%
                            </Badge>
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Info className="h-4 w-4 text-gray-400 cursor-help" />
                                </TooltipTrigger>
                                <TooltipContent
                                  side="top"
                                  className="bg-gray-900 text-white"
                                >
                                  <p className="text-sm">
                                    Average similarity across all frames
                                  </p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>
                          <div className="flex items-center justify-center gap-2">
                            <Badge
                              variant="outline"
                              className={`${getSimilarityColor(
                                e.max_similarity * 100
                              )} px-3 py-1.5 shadow-sm`}
                            >
                              <Zap className="h-3.5 w-3.5 mr-1.5" />
                              Max: {(e.max_similarity * 100).toFixed(2)}%
                            </Badge>
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Info className="h-4 w-4 text-gray-400 cursor-help" />
                                </TooltipTrigger>
                                <TooltipContent
                                  side="top"
                                  className="bg-gray-900 text-white"
                                >
                                  <p className="text-sm">
                                    Maximum similarity detected
                                  </p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>
                        </div>
                        <div className="w-[90%] mx-auto bg-gray-200 rounded-full h-2 overflow-hidden">
                          <div
                            className={`h-2 rounded-full bg-gradient-to-r ${getSimilarityGradient(
                              e.max_similarity * 100
                            )}`}
                            style={{ width: `${e.max_similarity * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="w-[90%] mx-auto">
                        {renderMatchingMoments(e.frame_results)}
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center gap-2 justify-center">
                        <Badge className="bg-blue-100 text-blue-700 border-none px-3 py-1.5 shadow-sm">
                          FCM
                        </Badge>
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Info className="h-4 w-4 text-gray-400 cursor-help" />
                            </TooltipTrigger>
                            <TooltipContent
                              side="top"
                              className="bg-gray-900 text-white"
                            >
                              <p className="text-sm">Frames Comparison Modal</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="space-y-1 text-center w-[90%] mx-auto">
                        <div className=" w-[90%] mx-auto flex items-center text-sm text-gray-700">
                          <Calendar className="h-3.5 w-3.5 mr-1.5 text-gray-500" />
                          {new Date(e.created_at).toLocaleDateString()}
                        </div>
                        <div className=" w-[90%] mx-auto flex items-center text-sm text-gray-500">
                          <Clock className="h-3.5 w-3.5 mr-1.5 text-gray-400" />
                          {new Date(e.created_at).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex justify-center">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-full hover:bg-gray-100"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56 p-1">
                            <DropdownMenuItem className="cursor-pointer flex items-center gap-2 py-2">
                              <Eye className="h-4 w-4" />
                              View details
                            </DropdownMenuItem>
                            <DropdownMenuItem className="cursor-pointer flex items-center gap-2 py-2">
                              <BarChart2 className="h-4 w-4" />
                              Compare videos
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem className="cursor-pointer flex items-center gap-2 py-2">
                              <Download className="h-4 w-4" />
                              Export report
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </TableCell>
                  </motion.tr>
                ))}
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
