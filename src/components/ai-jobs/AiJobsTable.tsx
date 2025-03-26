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
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Pause, Play, Trash2 } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import useApi from "@/hooks/useApi";
import { AiJobsHeader } from "./AiJobsHeader";
import { AiJobsFooter } from "./AiJobsFooter";
import { NewAiJobModal } from "./NewAiJobModal";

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
      const response = await get.aiJobs(offset, limit, searchTerm);

      if (!response || !response.data) {
        throw new Error("Invalid API response");
      }

      setData(response.data);
      setCount(response.total);

      // Initialize job states if not already set
      response.data.forEach((job: AiJob) => {
        if (!jobStates[job.id]) {
          setJobStates(prev => ({
            ...prev,
            [job.id]: job.state
          }));
        }
      });

      const calculatedTotalPages = Math.ceil(response.total / LIMIT) || 1;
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

  const postAiJob = async (job: AiJobPost): Promise<boolean> => {
    try {
      await post.aiJobs(job);
      setIsModalOpen(false);
      fetchAiJobs(offset, LIMIT, searchTerm);
      return true;
    } catch (error) {
      console.error("Error submitting AI job:", error);
      return false;
    }
  };

  const refresh = () => {
    fetchAiJobs(offset, LIMIT, searchTerm);
  }

  const handlePauseResume = (jobId: string) => {
    setJobStates(prev => ({
      ...prev,
      [jobId]: prev[jobId] === 'paused' ? 'running' : 'paused'
    }));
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
                    <TableHead className="text-center">Monitored Video</TableHead>
                    <TableHead className="text-center">Progress</TableHead>
                    <TableHead className="text-center">State</TableHead>
                    <TableHead className="text-center">Created At</TableHead>
                    <TableHead className="text-center">Finished At</TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.length > 0 ? (
                    data.map((item) => (
                      <TableRow key={item.id} className="hover:bg-gray-50">
                        <TableCell className="text-center max-w-52 relative">
                          <div className="overflow-x-auto whitespace-nowrap">{item.id}</div>
                        </TableCell>
                        <TableCell className="text-center max-w-44 relative">
                          <div className="overflow-x-auto whitespace-nowrap">{item.model}</div>
                        </TableCell>
                        <TableCell className="text-center">
                          {item.use_gpu ? 'Yes' : 'No'}
                        </TableCell>
                        <TableCell className="text-center max-w-44 relative">
                          <div className="overflow-x-auto whitespace-nowrap">{item.monitored_video}</div>
                        </TableCell>
                        <TableCell className="text-center min-w-[300px]">
                          <div className="space-y-2">
                            <div className="space-y-1">
                              <div className="flex justify-between text-xs text-gray-500">
                                <span>Extracted</span>
                                <span>{item.extracted_videos} / {item.watched_videos}</span>
                              </div>
                              <Progress 
                                value={(item.extracted_videos / item.watched_videos) * 100} 
                                className="h-1"
                              />
                            </div>
                            <div className="space-y-1">
                              <div className="flex justify-between text-xs text-gray-500">
                                <span>Analyzed</span>
                                <span>{item.analyzed_videos} / {item.watched_videos}</span>
                              </div>
                              <Progress 
                                value={(item.analyzed_videos / item.watched_videos) * 100} 
                                className="h-1 bg-blue-200"
                              />
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">{item.state}</TableCell>
                        <TableCell className="text-center">
                          {new Date(item.created_at).toLocaleString()}
                        </TableCell>
                        <TableCell className="text-center">
                          {item.finished_at ? new Date(item.finished_at).toLocaleString() : '-'}
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex justify-center gap-2">
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() => handlePauseResume(item.id)}
                                >
                                  {jobStates[item.id] === 'paused' ? (
                                    <Play className="h-4 w-4" />
                                  ) : (
                                    <Pause className="h-4 w-4" />
                                  )}
                                </Button>
                              </TooltipTrigger>
                              <TooltipContent side="bottom" align="center">
                                {jobStates[item.id] === 'paused' ? 'Resume job' : 'Pause job'}
                              </TooltipContent>
                            </Tooltip>
                            {jobStates[item.id] === 'paused' && (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-red-500 hover:text-red-600"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </TooltipTrigger>
                                <TooltipContent side="bottom" align="center">
                                  Delete job
                                </TooltipContent>
                              </Tooltip>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-4 text-gray-500 h-[50vh]">
                        No AI Jobs found. Start a new job.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TooltipProvider>
          </div>   
            <Table className="min-w-max w-full">
              <TableHeader className="bg-gray-50/80">
                <TableRow className="border-b">
                  <TableHead className="text-center">Id</TableHead>
                  <TableHead className="text-center">Name</TableHead>
                  <TableHead className="text-center">Model</TableHead>
                  <TableHead className="text-center">Variant</TableHead>
                  <TableHead className="text-center">Parameters</TableHead>
                  <TableHead className="text-center">
                    Monitored Videos
                  </TableHead>
                  <TableHead className="text-center">Watched Videos</TableHead>
                  <TableHead className="text-center">Permutations</TableHead>
                  <TableHead className="text-center">Processed</TableHead>
                  <TableHead className="text-center">State</TableHead>
                  <TableHead className="text-center">Created At</TableHead>
                  <TableHead className="text-center">Finished At</TableHead>
                  <TableHead className="text-center">Finished In</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.length > 0 ? (
                  data.map((item) => (
                    <TableRow key={item.id} className="hover:bg-gray-50">
                      <TableCell className="text-center max-w-32 relative">
                        <div className="overflow-x-auto whitespace-nowrap">
                          {item.id}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">{item.name}</TableCell>
                      <TableCell className="text-center max-w-44 relative">
                        <div className="overflow-x-auto whitespace-nowrap">
                          {item.model}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        {item.variant}
                      </TableCell>
                      <TableCell className="text-center max-w-44 relative">
                        <div className="overflow-x-auto whitespace-nowrap">
                          {JSON.stringify(item.params)}
                        </div>
                      </TableCell>
                      <TableCell className="text-center max-w-44 relative">
                        <div className="overflow-x-auto whitespace-nowrap">
                          {JSON.stringify(item.monitored_videos)}
                        </div>
                      </TableCell>
                      <TableCell className="text-center max-w-44 relative">
                        <div className="overflow-x-auto whitespace-nowrap">
                          {JSON.stringify(item.watched_videos)}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        {item.number_of_permutations}
                      </TableCell>
                      <TableCell className="text-center">
                        {item.permutations_processed}
                      </TableCell>
                      <TableCell className="text-center">
                        {item.state}
                      </TableCell>
                      <TableCell className="text-center">
                        {new Date(item.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-center">
                        {item.finished_at
                          ? new Date(item.finished_at).toLocaleDateString()
                          : "-"}
                      </TableCell>
                      <TableCell className="text-center">
                        {item.finished_in || "-"}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={15}
                      className="text-center py-4 text-gray-500 h-[50vh]"
                    >
                      No AI Jobs found. Start a new job.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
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
