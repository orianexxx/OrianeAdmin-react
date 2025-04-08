import { useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import {
  Play,
  Copy,
  MoreHorizontal,
  AlertCircle,
  Clock,
  BarChart2,
  Film,
  Zap,
  Layers,
  Cpu,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LoadingSpinner } from "@/components/common/LoadingSpinner";
import { AiJobsHeader } from "./AiJobsHeader";
import { AiJobsFooter } from "./AiJobsFooter";
import { NewAiJobModal } from "./NewAiJobModal";
import { ExtractionProgress } from "./ExtractionProgress";
import { AnalysisProgress } from "./AnalysisProgress";
import { AnalysisState } from "./AnalysisState";
import { Matches } from "./Matches";
import { useClipboard } from "@/hooks/useClipboard";
import { formatDuration } from "@/lib/utils";
import useApi from "@/hooks/useApi";

export default function AiJobsTable() {
  const { get, post } = useApi();
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [data, setData] = useState<AiJob[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const LIMIT = 25;
  const [offset, setOffset] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [count, setCount] = useState(0);
  const [jobStates, setJobStates] = useState<{ [key: string]: string }>({});
  const [newContent, setNewContent] = useState(0);
  const { copyToClipboard } = useClipboard();

  const handleJobStateUpdate = (jobId: string, state: string) => {
    setJobStates((prev) => ({
      ...prev,
      [jobId]: state,
    }));
  };

  const fetchAiJobs = async (
    offset = 0,
    limit = LIMIT,
    searchTerm?: string
  ) => {
    if (loading) {
      return;
    }
    setLoading(true);
    try {
      const res = await get.aiJobs(offset, limit, searchTerm);
      if (!res || !res.data) {
        throw new Error("Invalid API res");
      }
      setData(res.data);
      setCount(res.total);
      res.data.forEach((job: AiJob) => {
        if (!jobStates[job.id]) {
          setJobStates((prev) => ({
            ...prev,
            [job.id]: job.state,
          }));
        }
      });
      const calculatedTotalPages = Math.ceil(res.total / LIMIT) || 1;
      setTotalPages(calculatedTotalPages);
    } catch (err) {
      console.error("Error fetching content:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setPageNumber(1);
    setOffset(0);
    fetchAiJobs(offset, LIMIT, searchTerm);
  }, [searchTerm]);

  const goToNextPage = () => {
    const newPageNumber = pageNumber + 1;
    const newOffset = offset + LIMIT;
    if (newPageNumber <= totalPages) {
      setPageNumber(newPageNumber);
      setOffset(newOffset);
      fetchAiJobs(newOffset, LIMIT, searchTerm);
    }
  };

  const goToPrevPage = () => {
    const newPageNumber = pageNumber - 1;
    const newOffset = offset - LIMIT;
    if (newPageNumber >= 1) {
      setPageNumber(newPageNumber);
      setOffset(newOffset);
      fetchAiJobs(newOffset, LIMIT, searchTerm);
    }
  };

  const contentPageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPage = parseInt(e.target.value, 10) || 1;
    setPageNumber(newPage);
  };

  const contentPageSubmit = () => {
    const validPageNumber = Math.min(Math.max(pageNumber, 1), totalPages);
    const newOffset = (validPageNumber - 1) * LIMIT;
    setPageNumber(validPageNumber);
    setOffset(newOffset);
    fetchAiJobs(newOffset, LIMIT, searchTerm);
  };

  const postAiJob = async (job: AiJobPost): Promise<string | null> => {
    try {
      const res = await post.aiJobs(job);
      setIsModalOpen(false);
      fetchAiJobs(offset, LIMIT, searchTerm);
      return res.id;
    } catch (error) {
      console.error("Error submitting AI job:", error);
      return null;
    }
  };

  const runJobExtraction = async (jobId: string) => {
    if (!jobId) {
      toast.error("No job ID provided in run extraction");
      return;
    }
    try {
      toast.info("Starting job extraction...");
      const res = await get.aiJob(jobId);
      if (!res) {
        toast.error("No job found in run extraction");
        return;
      }
      const publishedDate = res.published_date;
      if (!publishedDate) {
        toast.error("No published date found in run extraction");
        return;
      }
      const runExtrRes = await get.runExtractFramesByPublishedDate(
        publishedDate
      );
      if (runExtrRes) {
        toast.success(`Started job extraction for ${jobId}`);
      } else {
        throw new Error("Error running the AI job. Please try again.");
      }
    } catch (error) {
      console.error(error);
      toast.error(`Error extracting frames for ${jobId}. Please try again.`);
    }
  };

  const runJobAnalysis = async (jobId: string) => {
    if (!jobId) {
      toast.error("No job ID provided in run analysis");
      return;
    }
    try {
      toast.info("Starting job analysis...");
      const [runJobRes] = await Promise.all([
        get.runJobAnalysis(jobId),
        runJobExtraction(jobId),
      ]);
      if (runJobRes) {
        toast.success(`Started job analysis for ${jobId}`);
      } else {
        throw new Error("Error running the AI job. Please try again.");
      }
    } catch (error) {
      console.error(error);
      toast.error(`Error analyzing job ${jobId}. Please try again.`);
    }
  };

  const refresh = () => {
    fetchAiJobs(offset, LIMIT, searchTerm);
  };

  const getModelBadge = (model: string) => {
    if (model.includes("ADVANCED")) {
      return (
        <Badge className="bg-violet-50 text-violet-600 border-violet-200 px-2.5 py-1 flex items-center gap-1.5">
          <Zap className="h-3.5 w-3.5" />
          Advanced
        </Badge>
      );
    } else if (model.includes("MIXUP")) {
      return (
        <Badge className="bg-blue-50 text-blue-600 border-blue-200 px-2.5 py-1 flex items-center gap-1.5">
          <Layers className="h-3.5 w-3.5" />
          MixUp
        </Badge>
      );
    } else {
      return (
        <Badge className="bg-gray-50 text-gray-600 border-gray-200 px-2.5 py-1 flex items-center gap-1.5">
          <Cpu className="h-3.5 w-3.5" />
          {model.split("_").pop()}
        </Badge>
      );
    }
  };

  return (
    <>
      <div className="p-6 w-full">
        <AiJobsHeader
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          count={count}
          setIsModalOpen={setIsModalOpen}
          refresh={refresh}
        />
        <div className="border rounded-lg overflow-x-auto w-full">
          <div className="flex-1">
            <TooltipProvider delayDuration={100}>
              <Table className="min-w-max w-full">
                <TableHeader className="bg-gray-50/80">
                  <TableRow className="border-b">
                    <TableHead className="text-center">Id</TableHead>
                    <TableHead className="text-center">Created At</TableHead>
                    <TableHead className="text-center">
                      Monitored Video
                    </TableHead>
                    <TableHead className="text-center">Model</TableHead>
                    <TableHead className="text-center">GPU</TableHead>
                    <TableHead className="text-center">Progress</TableHead>
                    <TableHead className="text-center">State</TableHead>
                    <TableHead className="text-center">Duration</TableHead>
                    <TableHead className="text-center">Matches</TableHead>
                    <TableHead className="text-center">New Content</TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {loading ? (
                    <TableRow>
                      <TableCell colSpan={11} className="text-center py-8">
                        <div className="flex flex-col items-center justify-center space-y-2 h-[50vh]">
                          <LoadingSpinner size="md" />
                          <span className="text-sm text-gray-500">
                            Loading AI jobs...
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : data.length > 0 ? (
                    data.map((item) => (
                      <TableRow key={item.id} className="hover:bg-gray-50">
                        <TableCell className="text-center max-w-52 relative">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => copyToClipboard(item.id)}
                              >
                                <Copy className="h-4 w-4" />
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent side="bottom" align="center">
                              Copy ID: {item.id}
                            </TooltipContent>
                          </Tooltip>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex flex-col">
                            <span className="font-medium text-gray-900">
                              {
                                new Date(item.created_at)
                                  .toLocaleString()
                                  .split(",")[0]
                              }
                            </span>
                            <span className="text-xs text-gray-500">
                              {
                                new Date(item.updated_at)
                                  .toLocaleString()
                                  .split(",")[1]
                              }
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center max-w-44 relative">
                          <div className="flex items-center gap-2">
                            <div className="bg-violet-100 p-1 rounded">
                              <Film className="h-4 w-4 text-violet-600" />
                            </div>
                            <span className="font-mono text-sm text-violet-600">
                              {item.monitored_video}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center max-w-44 relative">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              {getModelBadge(item.model)}
                            </TooltipTrigger>
                            <TooltipContent side="bottom" align="center">
                              FrameComparisonModel
                            </TooltipContent>
                          </Tooltip>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge
                            variant="outline"
                            className="bg-gray-50 text-gray-600 border-gray-200 px-2.5 py-1 font-mono text-xs"
                          >
                            {item.use_gpu ? "YES" : "NO"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center min-w-[300px]">
                          <div className="space-y-2">
                            <ExtractionProgress
                              shortcode={item.monitored_video}
                              state={jobStates[item.id]}
                              jobId={item.id}
                            />
                            <AnalysisProgress
                              id={item.id}
                              state={jobStates[item.id]}
                              setNewContent={setNewContent}
                            />
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="space-y-2">
                            <AnalysisState
                              jobId={item.id}
                              setJobIdState={handleJobStateUpdate}
                            />
                            {item.state === "FINISHED" && (
                              <div className="text-xs text-gray-500">
                                <div>
                                  {
                                    new Date(
                                      item.end_dates[item.end_dates.length - 1]
                                    )
                                      .toLocaleString()
                                      .split(",")[0]
                                  }
                                </div>
                                <div>
                                  {
                                    new Date(
                                      item.end_dates[item.end_dates.length - 1]
                                    )
                                      .toLocaleString()
                                      .split(",")[1]
                                  }
                                </div>
                              </div>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex flex-col items-center gap-1">
                            <div className="flex items-center gap-1.5">
                              <Clock className="h-4 w-4 text-gray-400" />
                              <div className="flex flex-col items-center">
                                <span className="font-mono text-sm">
                                  {formatDuration(
                                    new Date(item.start_dates[0]),
                                    new Date(
                                      item.end_dates[item.end_dates.length - 1]
                                    )
                                  )}
                                </span>
                                <span className="text-xs text-gray-500">
                                  {formatDuration(
                                    new Date(
                                      item.start_dates[
                                        item.start_dates.length - 1
                                      ]
                                    ),
                                    new Date(
                                      item.end_dates[item.end_dates.length - 1]
                                    )
                                  )}
                                </span>
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-center space-y-2">
                          <Matches jobId={item.id} />
                        </TableCell>
                        <TableCell className="items-center justify-center space-y-2">
                          <div className="flex w-[90%] mx-auto justify-center text-center gap-1.5">
                            <BarChart2 className="h-4 w-4 text-gray-400" />
                            <span className="font-mono text-sm">
                              {Math.max(newContent, 0).toLocaleString()}
                            </span>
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
                              <DropdownMenuContent
                                align="end"
                                className="w-32 p-1"
                              >
                                <DropdownMenuItem
                                  className="cursor-pointer flex items-center gap-2 py-2"
                                  onClick={() => runJobAnalysis(item.id)}
                                >
                                  <Play className="h-4 w-4" />
                                  Rerun job
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={11}
                        className="text-center py-8 text-gray-500"
                      >
                        <div className="flex flex-col items-center gap-2 w-full">
                          <AlertCircle className="h-8 w-8 text-gray-400" />
                          <p>No jobs found</p>
                          <p className="text-sm text-gray-400">
                            Try adjusting your search
                          </p>
                        </div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TooltipProvider>
          </div>
        </div>
        <AiJobsFooter
          pageNumber={pageNumber}
          totalPages={totalPages}
          prevPage={pageNumber > 1}
          nextPage={pageNumber < totalPages}
          onNextPage={goToNextPage}
          onPrevPage={goToPrevPage}
          onPageInputChange={contentPageInputChange}
          onPageSubmit={contentPageSubmit}
        />
      </div>
      <NewAiJobModal
        isModalOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        postAiJob={postAiJob}
      />
    </>
  );
}
