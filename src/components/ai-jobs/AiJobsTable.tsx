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
  AlertCircle,
  BarChart2,
  Film,
  Trash,
  MoreVertical,
  // Calendar,
  // Pickaxe,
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
import { VideoMobile } from "@/components/common/VideoMobile";
import { useClipboard } from "@/hooks/useClipboard";
import useApi from "@/hooks/useApi";
import { AiJobsHeader } from "./AiJobsHeader";
import { AiJobsFooter } from "./AiJobsFooter";
import { NewAiJobModal } from "./NewAiJobModal";
// import { AnalysisProgress } from "./AnalysisProgress";
import { Matches } from "./Matches";
// import { JobDuration } from "./JobDuration";
import { RerunJobModal } from "./RerunJobModal";
import { ConfirmationModal } from "../common/ConfirmationModal";

const LIMIT = 25;

export default function AiJobsTable() {
  const api = useApi();
  const { copyToClipboard } = useClipboard();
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
  const [editingThreshold, setEditingThreshold] = useState<string | null>(null);
  const [rerunModalOpen, setRerunModalOpen] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string>("");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  console.log(jobStates, setJobStates, setNewContents);

  // const handleJobStateUpdate = (jobId: string, state: string) => {
  //   setJobStates((prev) => ({
  //     ...prev,
  //     [jobId]: state,
  //   }));
  // };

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
      const res = await api.get.aiJobs(offset, limit, searchTerm);
      if (!res || !res.data) {
        throw new Error("Invalid API res");
      }
      setData(res.data);
      setCount(res.total);
      // const progressPromises = res.data.map(async (job: AiJob) => {
      //   const totalRes = await get.getJobTotalProcessedVideos(job.id);
      //   const progressRes = await get.getAnalysisProgress(job.id);
        
      //   if (totalRes && progressRes) {
      //     return {
      //       id: job.id,
      //       newContent: progressRes.total - totalRes.total
      //     };
      //   }
      //   return null;
      // });
      // const progressResults = await Promise.all(progressPromises);
      // const newContentsObj = progressResults.reduce((acc, result) => {
      //   if (result) {
      //     acc[result.id] = result.newContent;
      //   }
      //   return acc;
      // }, {} as Record<string, number>);
      // setNewContents(newContentsObj);
      // res.data.forEach((job: AiJob) => {
      //   if (!jobStates[job.id]) {
      //     setJobStates((prev) => ({
      //       ...prev,
      //       [job.id]: job.state,
      //     }));
      //   }
      // });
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

  const startAiJob = async (monitored_video_code: string, model: string, useGpu: boolean = false) => {
    try {
      const res = await api.post.startAiJob(monitored_video_code, model, useGpu);
      console.log({res});
    } catch (error) {
      console.error(error);
    }
  };

  const runAiJob = async (monitored_video_code: string, model: string) => {
    try {
      const res = await api.post.startAiJob(monitored_video_code, model);
      if (res) {
        toast.success(`Started AI job for ${monitored_video_code}`);
      }
    } catch (error) {
      console.error(error);
      toast.error(`Error running AI job for ${monitored_video_code}. Please try again.`);
    }
  };

  const refresh = () => {
    fetchAiJobs(offset, LIMIT, searchTerm);
  };

  const getInstagramUrl = (code: string) => {
    return `https://www.instagram.com/reels/${code}/`;
  };

  const handleThresholdEdit = async (jobId: string, newThreshold: number, oldThreshold: number) => {
    if (newThreshold === oldThreshold) {
      setEditingThreshold(null);
      return;
    }
    try {
      // Convert percentage input back to decimal (60 -> 0.6)
      const decimalThreshold = newThreshold / 100;
      const success = await api.put.updateAiJobThreshold(jobId, decimalThreshold);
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

  // const getProgress = (progress: number, total: number): number => {
  //   return Math.round((progress / total) * 10000) / 100;
  // };

  const getAnalysisExpCost = (num_of_videos: number): string => {
    const num_of_vid_per_lambda = 10;
    const avg_duration_per_lambda = 53.20;
    const num_of_gb_per_sec = 3;
    const cost_gb_per_sec = 0.0000166667;
    return String((num_of_videos / num_of_vid_per_lambda) * avg_duration_per_lambda
      * num_of_gb_per_sec * cost_gb_per_sec);
  }

  const handleRerunClick = (jobId: string) => {
    setSelectedJobId(jobId);
    setRerunModalOpen(true);
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await api.del.aiJob(selectedJobId);
      toast.success("Job deleted successfully");
      setIsDeleteModalOpen(false);
      refresh();
    } catch (error) {
      console.error("Error deleting job:", error);
      toast.error("Failed to delete job");
    } finally {
      setIsDeleting(false);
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
          loading={loading}
        />
        <div className="border rounded-lg overflow-x-auto w-full">
          <div className="flex-1">
            <TooltipProvider delayDuration={100}>
              <Table className="min-w-max w-full">
                <TableHeader className="bg-gray-50/80">
                  <TableRow className="border-b">
                    <TableHead className="text-center whitespace-nowrap w-16">Id</TableHead>
                    <TableHead className="text-center whitespace-nowrap">Monitored Code</TableHead>
                    <TableHead className="text-center whitespace-nowrap">Monitored Video</TableHead>
                    <TableHead className="text-center min-w-96">Job Details</TableHead>
                    <TableHead className="text-center min-w-64">Runs</TableHead>
                    <TableHead className="text-center whitespace-nowrap">Similarity Threshold</TableHead>
                    <TableHead className="text-center whitespace-nowrap">Actions</TableHead>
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
                        {/* ID */}
                        <TableCell className="text-center relative p-1 w-16">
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
                        {/* Monitored Code */}
                        <TableCell className="text-center p-1">
                          <a href={getInstagramUrl(item.monitored_video)} target="_blank" rel="noopener noreferrer">
                            <div className="flex items-center justify-center">
                              <div className="bg-violet-100 p-1 rounded-lg">
                                <Film className="h-4 w-4 text-violet-600" />
                              </div>
                              <span className="font-mono text-sm text-violet-600 ml-2">
                                {item.monitored_video}
                              </span>
                            </div>
                          </a>
                        </TableCell>
                        {/* Monitored Video */}
                        <TableCell className="text-center relative p-1">
                          <div className="mx-auto w-fit my-2">
                            <VideoMobile code={item.monitored_video} caption={null} size="md" />
                          </div>
                        </TableCell>
                        {/* Job Details */}
                        <TableCell className="text-center relative space-y-2 align-top pt-5 px-2 xs:px-4 sm:px-6 lg:px-8">
                          <div className="-ml-1 flex justify-between w-full">
                            <div className="flex">
                              <div className="">
                                <div className="ml-1 text-xs text-start text-gray-700 py-1 font-mono font-medium">
                                  Model
                              </div>
                              <div className="flex items-center justify-start">
                                {getModelBadge(item.model)}
                              </div>
                            </div>
                            <div className="ml-3">
                              <div className="ml-1 text-xs text-start text-gray-700 py-1 font-mono font-medium">
                                GPU
                              </div>
                              <Badge
                                variant="outline"
                                className="bg-gray-50 text-gray-600 border-gray-200 px-2.5 py-1 font-mono text-xs !m-0 !-my-0"
                              >
                                {item.use_gpu ? "YES" : "NO"}
                              </Badge>
                            </div>
                          </div>
                          {/* <div className="">
                            <div className="ml-0.5 text-xs text-start text-gray-700 py-1 font-mono font-medium">
                              State
                            </div>
                            <AnalysisState
                              jobId={item.id}
                              setJobIdState={handleJobStateUpdate}
                            />
                          </div> */}
                          </div>
                          <div className="flex pt-2">
                            <div className="text-xs text-start text-gray-700 py-1 font-mono font-medium">
                              Created at:
                            </div>
                            <span className="text-[13px] ml-2 text-gray-700">
                              {new Intl.DateTimeFormat('en-US', {
                                dateStyle: 'full',
                                timeStyle: 'short'
                              }).format(new Date(item.created_at))}
                            </span>
                          </div>
                          <div className="flex">
                            <div className="text-xs text-start text-gray-700 font-mono font-medium">
                              Estimated cost:
                            </div>
                            <span className="text-sm ml-2 text-gray-800">
                              💵 $77.7
                              {/* {Math.round(item.cost_estimations.reduce((acc, curr) => acc + curr, 0)*100)/100
                                || Math.round(Number(getAnalysisExpCost(item.end_videos.reduce((acc, curr) => acc + curr, 0)))*100)/100} */}
                            </span>
                          </div>
                          {/* <div className="">
                            <AnalysisProgress
                              id={item.id}
                              state={jobStates[item.id]}
                              setNewContents={setNewContents}
                              newContents={newContents}
                            />
                          </div> */}
                          <div className="pt-1 w-full text-start flex items-center">
                            <span className="text-xs text-start text-gray-700 py-1 font-mono font-medium">
                              New contents:
                            </span>
                            <BarChart2 className="h-4 w-4 text-gray-400 ml-2 -mt-1" />
                            <span className="text-sm ml-2 text-gray-800 font-semibold -mt-0.5">
                              {newContents[item.id]?.toLocaleString()} <span className="text-xs font-normal">new videos ready to be analyzed</span>
                            </span>
                          </div>
                        </TableCell>
                        {/* Runs */}
                        <TableCell className="text-center relative align-top pt-5 px-2 xs:px-4 sm:px-6 lg:px-8">
                          <div 
                            className="h-44 w-full border border-gray-200 rounded-xl p-1 overflow-hidden overflow-y-scroll
                              scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent space-y-2"
                          >
                            <div className="relative space-y-2 flex flex-col justify-start align-top w-full">
                              {/* {item.start_videos?.map((_, i, arr) => {
                                const reverseIndex = arr.length - 1 - i;
                                const run = {
                                  index: reverseIndex,
                                  startVideos: item.start_videos[reverseIndex],
                                  endVideos: item.end_videos[reverseIndex],
                                  startDate: item.start_dates[reverseIndex],
                                  endDate: item.end_dates[reverseIndex],
                                  costEstimation: item.cost_estimations[reverseIndex]
                                };
                                return (
                                  <div 
                                    key={reverseIndex} 
                                    className={`bg-white rounded-xl p-4 w-full flex flex-col gap-2 justify-start flex-shrink-0 snap-start ${reverseIndex === 0 ? 'ml-auto' : ''}`}
                                  >
                                    <span className="font-mono text-sm text-start w-full">Run {reverseIndex + 1}</span>
                                    <div className="flex items-center w-full justify-start text-[14px] text-gray-600">
                                      <Pickaxe className="h-4 w-4" />
                                      <span className="ml-2 mr-1">{run.endVideos?.toLocaleString() || 0}</span> / {run.startVideos?.toLocaleString() || 0} 
                                      <span className="ml-2 font-semibold">
                                        {getProgress(run.endVideos, run.startVideos) || 0}%
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-1 w-full justify-start text-[14px] text-gray-700">
                                      <Calendar className="h-4 w-4" />
                                      <span className="text-sm ml-2">
                                        {new Date(run.endDate).toLocaleString()}
                                      </span>
                                    </div>
                                    <div className="flex flex-wrap text-start gap-1 w-full justify-start text-[14px] text-gray-700">
                                      <span className="text-sm text-start">
                                        <JobDuration
                                          startDate={run.startDate}
                                          endDate={run.endDate}
                                          jobState={jobStates[item.id]}
                                        />
                                      </span>
                                      <span className="text-sm ml-3">
                                        💵 ${run.costEstimation?.toFixed(2)
                                          || (Number(getAnalysisExpCost(run.endVideos)) || 0).toFixed(2)}
                                      </span>
                                    </div>
                                  </div>
                                );
                              })} */}
                            </div>
                            {/* {item.start_videos?.length > 2 && (
                              <div className="absolute right-0 top-0 bottom-0 w-12 bg-gradient-to-l from-white to-transparent pointer-events-none" />
                            )} */}
                          </div>
                        </TableCell>
                        {/* Similarity Threshold */}
                        <TableCell className="relative items-center align-middle justify-center">
                          <div className="flex flex-col items-center">
                            {editingThreshold === item.id ? (
                              <form
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  const form = e.target as HTMLFormElement;
                                  const value = parseFloat((form.elements.namedItem('threshold') as HTMLInputElement).value);
                                  if (!isNaN(value)) {
                                    handleThresholdEdit(item.id, value, item.threshold);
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
                                  className="w-14 text-center rounded-md px-2 py-1.5 text-sm border-none border-purple-200 focus:border-purple-400 focus:outline-none focus:ring-1 focus:ring-purple-400 bg-white shadow-sm transition-colors"
                                  autoFocus
                                  onBlur={(e) => {
                                    const value = parseFloat(e.target.value);
                                    if (!isNaN(value)) {
                                      handleThresholdEdit(item.id, value, Math.round(item.threshold * 100));
                                    } else {
                                      setEditingThreshold(null);
                                    }
                                  }}
                                />
                              </form>
                            ) : (
                              <span 
                                className="font-mono text-sm cursor-pointer hover:bg-gray-100 py-[6px] px-3 rounded-md border border-purple-400" 
                                onClick={() => setEditingThreshold(item.id)}
                              >
                                {">"} {Math.round(item.threshold * 100)}%
                              </span>
                            )}
                            <div className="flex items-center justify-center mt-2">
                              <Matches jobId={item.id} threshold={item.threshold} />
                            </div>
                          </div>
                        </TableCell>
                        {/* Actions */}
                        <TableCell className="text-center p-1 sm:p-2">
                          <div className="flex justify-center">
                            <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="border hover:shadow-inner hover:shadow-gray-200 hover:bg-gray-100">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                              <DropdownMenuContent
                                align="end"
                                className="w-44 p-1"
                              >
                                <DropdownMenuItem
                                  className="cursor-pointer flex items-center gap-4 py-2"
                                  onClick={() => handleRerunClick(item.id)}
                                >
                                  <Play className="h-4 w-4" />
                                  Launch a new run
                                </DropdownMenuItem>
                                <DropdownMenuItem 
                                  onClick={() => {
                                    setSelectedJobId(item.id);
                                    setIsDeleteModalOpen(true);
                                  }} 
                                  className="p-2 pr-4 cursor-pointer"
                                >
                                  <Trash className="h-4 w-4 mr-2" />
                                  Delete row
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
                        colSpan={9}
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
        startAiJob={startAiJob}
        getAnalysisExpCost={getAnalysisExpCost}
        onSuccess={refresh}
      />
      <RerunJobModal
        isOpen={rerunModalOpen}
        onClose={() => setRerunModalOpen(false)}
        jobId={selectedJobId}
        runAiJob={runAiJob}
      />
      <ConfirmationModal
        open={isDeleteModalOpen}
        onOpenChange={setIsDeleteModalOpen}
        title="Delete Job"
        description={`Are you sure you want to delete this job? Its AI results will be deleted as well. This action cannot be undone.`}
        confirmText="Delete"
        isDestructive={true}
        onConfirm={handleDelete}
        isConfirmLoading={isDeleting}
      />
    </>
  );
}
