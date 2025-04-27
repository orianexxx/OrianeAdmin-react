import { useState, useEffect, useRef } from "react";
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
  Film,
  Trash,
  MoreVertical,
  Calendar,
  Clock,
  AlertTriangle,
  Bug,
  Check,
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
import { AiJobsHeader } from "./AiJobsHeader";
import { AiJobsFooter } from "./AiJobsFooter";
import { NewAiJobModal } from "./NewAiJobModal";
import { Matches } from "./Matches";
import { RerunJobModal } from "./RerunJobModal";
import { ConfirmationModal } from "../common/ConfirmationModal";
import { AiJobRuns } from "./AiJobRuns";
import { AiJobNewContents } from "./AiJobNewContents";
import { AiJobUsername } from "./AiJobUsername";
import { useClipboard } from "@/hooks/useClipboard";
import useApi from "@/hooks/useApi";

const LIMIT = 10;

export default function AiJobsTable() {
  const api = useApi();
  const { copyToClipboard } = useClipboard();
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [jobs, setJobs] = useState<AiJob[]>([]);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [offset, setOffset] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [count, setCount] = useState(0);
  const [editingThreshold, setEditingThreshold] = useState<string | null>(null);
  const [rerunModalOpen, setRerunModalOpen] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string>("");
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [totalEstimatedCost, setTotalEstimatedCost] = useState<Record<string, number>>({});
  const [totalProcessed, setTotalProcessed] = useState<Record<string, number>>({});
  const [totalFailed, setTotalFailed] = useState<Record<string, number>>({});
  const [totalWarnings, setTotalWarnings] = useState<Record<string, number>>({});
  const [totalSeconds, setTotalSeconds] = useState<Record<string, number>>({});
  const [aiJobNewContents, setAiJobNewContents] = useState<Record<string, number>>({});
  const [lastPublishedDates, setLastPublishedDates] = useState<Record<string, Date>>({});
  const containerRefs = useRef<Record<string, HTMLDivElement | null>>({});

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
      setJobs(res.data);
      setCount(res.total);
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
      if (res) {
        toast.success(`Started a new AI job for ${monitored_video_code}`);
        refresh();
      }
    } catch (error) {
      console.error(error);
      toast.error(`Error starting AI job for ${monitored_video_code}. Please try again.`);
    }
  };

  const runAiJob = async (id: string) => {
    try {
      const res = await api.post.runAiJob(id);
      if (res) {
        toast.success(`Started a new run for AI job: ${id}`);
      }
    } catch (error) {
      console.error(error);
      toast.error(`Error running AI job: ${id}. Please try again.`);
    }
  };

  const refresh = () => {
    fetchAiJobs(offset, LIMIT, searchTerm);
  };

  const handleThresholdEdit = async (jobId: string, newThreshold: number, oldThreshold: number) => {
    if (newThreshold === oldThreshold) {
      setEditingThreshold(null);
      return;
    }
    try {
      /* Convert percentage input back to decimal (60 -> 0.6) */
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

  const getEstimatedCost = async (comparisons: number) => {
    const res = await api.get.aiJobEstimatedCostByComparisons(comparisons);
    console.log({res});
    return res;
    };

  const getDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'  
    });
  };

  const getTime = (date: string) => {
    return new Date(date).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric'
    });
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
                    <TableHead className="text-center min-w-96 max-w-96">Job Details</TableHead>
                    <TableHead className="text-center min-w-64 max-w-80">Runs</TableHead>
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
                  ) : jobs.length > 0 ? (
                    jobs.map((item, i) => (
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
                            <TooltipContent side="bottom" align="center" className="bg-gray-800">
                              Job ID: {item.id}
                            </TooltipContent>
                          </Tooltip>
                        </TableCell>
                        {/* Monitored Code */}
                        <TableCell className="text-center p-1">
                          <div className="flex items-center justify-start">
                            <div className="bg-violet-100 p-1 rounded-lg">
                              <Film className="h-4 w-4 text-violet-600" />
                            </div>
                            <span className="font-mono text-sm text-violet-600 ml-2">
                              {item.monitored_video}
                            </span>
                          </div>
                          <div className="flex items-center justify-start text-xs text-gray-700 mt-1">
                            <AiJobUsername jobId={item.id} />
                          </div>
                          <div className="flex items-center justify-start text-xs mt-2 text-gray-700">
                            <div className="bg-gray-100 p-1 rounded-lg">
                              <Calendar className="h-3 w-3" />
                            </div>
                            <span className="font-mono ml-2">
                              {getDate(String(item.published_date))}
                            </span>
                          </div>
                          <div className="flex items-center justify-start text-xs mt-1 text-gray-700">
                            <div className="bg-gray-100 p-1 rounded-lg">
                              <Clock className="h-3 w-3" />
                            </div>
                            <span className="font-mono ml-2">
                              {getTime(String(item.published_date))}
                            </span>
                          </div>
                        </TableCell>
                        {/* Monitored Video */}
                        <TableCell className="text-center relative p-1">
                          <div className="mx-auto w-fit my-2">
                            <VideoMobile code={item.monitored_video} caption={null} size="md" />
                          </div>
                        </TableCell>
                        {/* Job Details */}
                        <TableCell className="text-center relative space-y-2 align-top pl-2 sm:pl-4 lg:pl-6 xl:pl-8 2xl:pl-12">
                          <div className="max-w-96  w-full">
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
                              <span className="text-[13px] ml-2 text-gray-800 -mt-1">
                                💵 ${totalEstimatedCost[item.id]?.toFixed(2) || 0}
                              </span>
                            </div>
                            <div className="flex mt-1">
                              <div className="text-xs text-start text-gray-700 font-mono font-medium">
                                Computing time:
                              </div>
                              <span className="text-[13px] ml-2 text-gray-800 -mt-1">
                                🕒 {totalSeconds[item.id]?.toLocaleString()} seconds
                              </span>
                            </div>
                            <div className="flex mt-2">
                              <div className="text-xs text-start text-gray-700 font-mono font-medium mr-2">
                                Processed:
                              </div>
                              <div className="flex justify-between items-center -mt-1 space-x-1">
                                <div className="w-full border border-gray-200 rounded-full pl-1 pr-2 py-0.5 flex items-center gap-1">
                                  <Check className="h-3 w-3 text-green-500" />
                                  <span className="text-xs text-gray-700">
                                    {totalProcessed[item.id]?.toLocaleString()}
                                  </span>
                                </div>
                                <div className="w-full border border-gray-200 rounded-full pl-1 pr-2 py-0.5 flex items-center gap-1">
                                  <AlertTriangle className="h-3 w-3 text-yellow-500" />
                                  <span className="text-xs text-gray-700">
                                    {totalWarnings[item.id]?.toLocaleString()}
                                  </span>
                                </div>
                                <div className="w-full border border-gray-200 rounded-full pl-1 pr-2 py-0.5 flex items-center gap-1">
                                  <Bug className="h-3 w-3 text-red-500" />
                                  <span className="text-xs text-gray-700">
                                    {totalFailed[item.id]?.toLocaleString()}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <AiJobNewContents jobId={item.id} setAiJobNewContents={setAiJobNewContents} />
                          </div>
                        </TableCell>
                        {/* Runs */}
                        <TableCell className="text-center relative align-top px-2 sm:px-4 lg:px-6 flex justify-center">
                          <div
                            ref={(el) => {
                              containerRefs.current[item.id] = el;
                            }}
                            className="h-44 w-full border border-gray-200 rounded-xl p-1 overflow-hidden overflow-y-scroll
                              scrollbar-thin scrollbar-thumb-gray-200 scrollbar-track-transparent space-y-2 max-w-80 justify-center"
                          >
                            <div className="relative space-y-2 flex flex-col align-top w-full justify-center">
                              <AiJobRuns
                                jobId={item.id}
                                publishedDate={item.published_date}
                                setTotalEstimatedCost={setTotalEstimatedCost}
                                setTotalProcessed={setTotalProcessed}
                                setTotalFailed={setTotalFailed}
                                setTotalWarnings={setTotalWarnings}
                                setTotalSeconds={setTotalSeconds}
                                setLastPublishedDates={setLastPublishedDates}
                                scrollContainerRef={{ current: containerRefs.current[item.id] }}
                                scrollDelay={(i * 250) + 500}
                                />
                            </div>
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
                                className="font-mono text-sm cursor-pointer hover:bg-gray-100 py-[6px] px-3 rounded-md border border-dashed border-purple-400" 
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
        onSuccess={refresh}
        getEstimatedCost={getEstimatedCost}
      />
      <RerunJobModal
        isOpen={rerunModalOpen}
        onClose={() => setRerunModalOpen(false)}
        jobId={selectedJobId}
        runAiJob={runAiJob}
        aiJobNewContents={aiJobNewContents[selectedJobId]}
        lastPublishedDate={lastPublishedDates[selectedJobId]}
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
