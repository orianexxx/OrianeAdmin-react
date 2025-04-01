/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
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
import { Play, Copy, Download } from "lucide-react";
import { toast } from "sonner";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AiJobsHeader } from "./AiJobsHeader";
import { AiJobsFooter } from "./AiJobsFooter";
import { NewAiJobModal } from "./NewAiJobModal";
import { FrameProgress } from "./FrameProgress";
import { AnalysisProgress } from "./AnalysisProgress";
import { AiJobState } from "./JobState";
import { useClipboard } from "@/hooks/useClipboard";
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
  const { copyToClipboard } = useClipboard();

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
      const extractFramesRes = await get.runExtractFramesByPublishedDate(
        publishedDate
      );
      toast.success(
        `Started job extraction for ${jobId}: ${extractFramesRes.dispatched}/${extractFramesRes.total}`
      );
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
      const runJobRes = await get.runJobAnalysis(jobId);
      console.log({ runJobRes });
      if (runJobRes) {
        toast.success(
          `Started job analysis for ${jobId}: ${runJobRes.dispatched}/${runJobRes.total}`
        );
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
                    <TableHead className="text-center">Model</TableHead>
                    <TableHead className="text-center">GPU</TableHead>
                    <TableHead className="text-center">
                      Monitored Video
                    </TableHead>
                    <TableHead className="text-center">Progress</TableHead>
                    <TableHead className="text-center">State</TableHead>
                    <TableHead className="text-center">Created At</TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.length > 0 ? (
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
                        <TableCell className="text-center max-w-44 relative">
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div className="overflow-x-auto whitespace-nowrap">
                                {item.model}
                              </div>
                            </TooltipTrigger>
                            <TooltipContent side="bottom" align="center">
                              FrameComparisonModel
                            </TooltipContent>
                          </Tooltip>
                        </TableCell>
                        <TableCell className="text-center">
                          {item.use_gpu ? "Yes" : "No"}
                        </TableCell>
                        <TableCell className="text-center max-w-44 relative">
                          <div className="overflow-x-auto whitespace-nowrap">
                            {item.monitored_video}
                          </div>
                        </TableCell>
                        <TableCell className="text-center min-w-[300px]">
                          <div className="space-y-2">
                            <FrameProgress shortcode={item.monitored_video} />
                            <AnalysisProgress id={item.id} />
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <AiJobState jobId={item.id}/>
                        </TableCell>
                        <TableCell className="text-center">
                          {new Date(item.created_at).toLocaleString()}
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex justify-center gap-2">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() => runJobExtraction(item.id)}
                                >
                                  <Download className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent side="bottom" align="center">
                                Run Frame Extraction
                              </TooltipContent>
                            </Tooltip>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() => runJobAnalysis(item.id)}
                                >
                                  <Play className="h-4 w-4" />
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent side="bottom" align="center">
                                Run Analysis
                              </TooltipContent>
                            </Tooltip>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={9}
                        className="text-center py-4 text-gray-500 h-[50vh]"
                      >
                        No AI Jobs found. Start a new job.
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
