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
  BarChart2,
  Film,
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
import { getModelBadge } from "@/components/ai-results/modelsBadges";
import { useClipboard } from "@/hooks/useClipboard";
import useApi from "@/hooks/useApi";
import { AiJobsHeader } from "./AiJobsHeader";
import { AiJobsFooter } from "./AiJobsFooter";
import { NewAiJobModal } from "./NewAiJobModal";
import { ExtractionProgress } from "./ExtractionProgress";
import { AnalysisProgress } from "./AnalysisProgress";
import { AnalysisState } from "./AnalysisState";
import { Matches } from "./Matches";
import { JobDuration } from "./JobDuration";

const LIMIT = 25;

export default function AiJobsTable() {
  const { get, post, put } = useApi();
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [data, setData] = useState<AiJob[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [offset, setOffset] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [count, setCount] = useState(0);
  const [jobStates, setJobStates] = useState<{ [key: string]: string }>({});
  const [newContents, setNewContents] = useState<Record<string, number>>({});
  const { copyToClipboard } = useClipboard();
  const [editingThreshold, setEditingThreshold] = useState<string | null>(null);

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

      // Fetch initial progress for all jobs
      const progressPromises = res.data.map(async (job: AiJob) => {
        const totalRes = await get.getJobTotalProcessedVideos(job.id);
        const progressRes = await get.getAnalysisProgress(job.id);
        
        if (totalRes && progressRes) {
          return {
            id: job.id,
            newContent: progressRes.total - totalRes.total
          };
        }
        return null;
      });

      const progressResults = await Promise.all(progressPromises);
      const newContentsObj = progressResults.reduce((acc, result) => {
        if (result) {
          acc[result.id] = result.newContent;
        }
        return acc;
      }, {} as Record<string, number>);

      setNewContents(newContentsObj);

      // Set job states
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

  const getInstagramUrl = (code: string) => {
    return `https://www.instagram.com/reels/${code}/`;
  };

  const handleThresholdEdit = async (jobId: string, newThreshold: number) => {
    try {
      // Convert percentage input back to decimal (60 -> 0.6)
      const decimalThreshold = newThreshold / 100;
      const success = await put.updateAiJobThreshold(jobId, decimalThreshold);
      if (success) {
        toast.success('Threshold updated successfully');
        setEditingThreshold(null);
        refresh();
      } else {
        throw new Error('Failed to update threshold');
      }
    } catch (error) {
      console.error('Error updating threshold:', error);
      toast.error('Failed to update threshold');
    }
  };

  const getProgress = (progress: number, total: number) => {
    return Math.round((progress / total) * 10000) / 100;
  };

  const getExtractionExpCost = (num_of_videos: number) => {
    const num_of_vid_per_lambda = 1000;
    const avg_duration_per_lambda = 8.79;
    const num_of_gb_per_sec = 0.512;
    const cost_gb_per_sec = 0.0000166667;
    return ((num_of_videos / num_of_vid_per_lambda) * avg_duration_per_lambda
      * num_of_gb_per_sec * cost_gb_per_sec).toFixed(2);
  }

  const getAnalysisExpCost = (num_of_videos: number) => {
    const num_of_vid_per_lambda = 10;
    const avg_duration_per_lambda = 103.99;
    const num_of_gb_per_sec = 3;
    const cost_gb_per_sec = 0.0000166667;
    return ((num_of_videos / num_of_vid_per_lambda) * avg_duration_per_lambda
      * num_of_gb_per_sec * cost_gb_per_sec).toFixed(2);
  }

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
                    <TableHead className="text-center">Runs</TableHead>
                    <TableHead className="text-center">Threshold</TableHead>
                    <TableHead className="text-center">Matches</TableHead>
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
                          <a href={getInstagramUrl(item.monitored_video)} target="_blank">
                            <div className="flex items-center gap-2 justify-center">
                              <div className="bg-violet-100 p-1 rounded">
                                <Film className="h-4 w-4 text-violet-600" />
                              </div>
                              <span className="font-mono text-sm text-violet-600">
                                {item.monitored_video}
                              </span>
                            </div>
                          </a>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex items-center justify-center h-full">
                            {getModelBadge(item.model)}
                          </div>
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
                          <div className="pt2">
                            <div className="space-y-2">
                              <ExtractionProgress
                                shortcode={item.monitored_video}
                                state={jobStates[item.id]}
                                jobId={item.id}
                              />
                              <AnalysisProgress
                                id={item.id}
                                state={jobStates[item.id]}
                                setNewContents={setNewContents}
                                newContents={newContents}

                              />
                            </div>
                            <div className="pt-4">
                              <span className="text-sm text-gray-500">
                                Total estimated cost:
                              </span>
                              <span className="text-sm ml-4 text-gray-800">
                                💵 ${item.cost_estimations.reduce((acc, curr) => acc + curr, 0)
                                  || (Number(getExtractionExpCost(item.end_videos.reduce((acc, curr) => acc + curr, 0)))
                                  + Number(getAnalysisExpCost(item.end_videos.reduce((acc, curr) => acc + curr, 0)))).toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="space-y-2">
                            <AnalysisState
                              jobId={item.id}
                              setJobIdState={handleJobStateUpdate}
                            />
                          </div>
                        </TableCell>
                        <TableCell className="text-center w-60">
                          <div className="flex flex-col border-l my-1 p-1 pl-3 justify-start space-y-2">
                            {item.start_videos?.map((e, i) => {
                              return (
                                <div className="flex flex-col items-center gap-1 justify-start">
                                  <span className="font-mono text-sm text-start w-full">Run {i + 1}</span>
                                  <div className="flex items-center gap-1 w-full justify-start text-[14px] text-gray-600">
                                    ⛏️ {item.end_videos[i]?.toLocaleString()}/{e?.toLocaleString()} 
                                    <span>
                                      {getProgress(item.end_videos[i], e)}%
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1 w-full justify-start text-[14px] text-gray-700">
                                    <span className="text-sm">
                                      📅 {new Date(item.end_dates[i]).toLocaleString()}
                                    </span>
                                  </div>
                                  <div className="flex flex-wrap text-start gap-1 w-full justify-start text-[14px] text-gray-700">
                                    <span className="text-sm text-start">
                                      <JobDuration
                                        startDate={item.start_dates[i]}
                                        endDate={item.end_dates[i]}
                                        jobState={jobStates[item.id]}
                                      />
                                    </span>
                                    <span className="text-sm ml-4">
                                      💵 ${item.cost_estimations[i]?.toLocaleString() 
                                        || (Number(getExtractionExpCost(item.end_videos[i])) + Number(getAnalysisExpCost(item.end_videos[i]))).toLocaleString()}
                                    </span>
                                  </div>
                                </div>
                              )
                            })}
                          </div>
                          <div className="flex w-[90%] mx-auto justify-start text-center pl-0.5 mt-2">
                            <BarChart2 className="h-4 w-4 text-gray-400" />
                            <span className="font-mono text-sm pl-1.5">
                              {newContents[item.id]?.toLocaleString()} new contents
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          {editingThreshold === item.id ? (
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                const form = e.target as HTMLFormElement;
                                const value = parseFloat((form.elements.namedItem('threshold') as HTMLInputElement).value);
                                if (!isNaN(value)) {
                                  handleThresholdEdit(item.id, value);
                                }
                              }}
                              className="flex items-center justify-center"
                            >
                              <input
                                name="threshold"
                                type="number"
                                step="1"
                                min="0"
                                max="100"
                                defaultValue={Math.round(item.threshold * 100)}
                                className="w-20 text-center border rounded p-1 font-mono text-sm"
                                autoFocus
                                onBlur={(e) => {
                                  const value = parseFloat(e.target.value);
                                  if (!isNaN(value)) {
                                    handleThresholdEdit(item.id, value);
                                  } else {
                                    setEditingThreshold(null);
                                  }
                                }}
                              />
                            </form>
                          ) : (
                            <span 
                              className="font-mono text-sm cursor-pointer hover:bg-gray-100 px-2 py-1 rounded"
                              onClick={() => setEditingThreshold(item.id)}
                            >
                              {Math.round(item.threshold * 100)}%
                            </span>
                          )}
                        </TableCell>
                        <TableCell className="text-center space-y-2">
                          <Matches jobId={item.id} threshold={item.threshold} />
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
        getExtractionExpCost={getExtractionExpCost}
        getAnalysisExpCost={getAnalysisExpCost}
      />
    </>
  );
}
