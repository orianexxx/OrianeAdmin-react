import React, { useState, useEffect, useRef } from "react";
import {
  IconX,
  IconArrowUp,
  IconArrowDown,
  IconDownload,
  IconLoader,
  IconCheck,
  IconBrain,
} from "@tabler/icons-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useApi from "@/hooks/useApi";
import { Loader2 } from "lucide-react";

interface SelectVideoProps {
  model: string;
  isModalOpen: boolean;
  onClose: () => void;
  onSelect: (videoCode: string) => void;
  initialSelectedVideoCode?: string;
}

type VideoCode = { code: string; is_extracted: boolean };
type UserVideos = { id: string; username: string; video_codes: VideoCode[] };
type UsersVideos = UserVideos[];

const LIMIT = 1000;

export const SelectVideoModal: React.FC<SelectVideoProps> = ({
  model,
  isModalOpen,
  onClose,
  onSelect,
  initialSelectedVideoCode,
}) => {
  const { get, post } = useApi();
  const [searchTerm, setSearchTerm] = useState("");
  const [searchShortcode, setSearchShortcode] = useState("");
  const [usersVideos, setUsersVideos] = useState<UsersVideos>([]);
  const [offset, setOffset] = useState(0);
  const [totalUsernames, setTotalUsernames] = useState(0);
  const [totalUsernamesLoaded, setTotalUsernamesLoaded] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedVideoCode, setSelectedVideoCode] = useState<string | undefined>(initialSelectedVideoCode);
  const [extractionStatus, setExtractionStatus] = useState<{[code: string]: "idle" | "running" | "done"}>({});
  const extractionIntervalsRef = useRef<{[code: string]: NodeJS.Timeout}>({});
  const [existingJobs, setExistingJobs] = useState<{ [code: string]: boolean }>({});
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isModalOpen) {
      setUsersVideos([]);
      setOffset(0);
      setTotalUsernames(0);
      setTotalUsernamesLoaded(0);
      setSelectedVideoCode(initialSelectedVideoCode);
      setExtractionStatus({});
      fetchUsers(0);
    }
  }, [isModalOpen, searchTerm, initialSelectedVideoCode]);

  useEffect(() => {
    if (searchShortcode.trim()) {
      const foundShortcode = usersVideos.some((userVideos) =>
        userVideos.video_codes.some(
          (video) => video.code === searchShortcode.trim()
        )
      );
      if (foundShortcode) {
        setSelectedVideoCode(searchShortcode.trim());
      }
    }
  }, [searchShortcode, usersVideos]);

  const fetchUsers = async (newOffset: number) => {
    setLoading(true);
    setError(null);
    try {
      const res = await get.monitoredVideosByUsernamesOrCodes(
        newOffset,
        LIMIT,
        searchTerm
      );
      if (res?.data) {
        const newData = res.data as unknown as UsersVideos;
        const jobChecks = await Promise.all(
          newData.flatMap((user) =>
            user.video_codes.map(async (video) => {
              const job = await get.aiJobByCode(video.code);
              return { code: video.code, hasJob: job && job.model === model };
            })
          )
        );
        const jobsMap = jobChecks.reduce((acc, { code, hasJob }) => {
          acc[code] = hasJob;
          return acc;
        }, {} as { [code: string]: boolean });
        setExistingJobs((prev) => ({ ...prev, ...jobsMap }));
        if (newOffset === 0) {
          setUsersVideos(newData);
          setTotalUsernamesLoaded(newData.length);
        } else {
          setUsersVideos((prev) => {
            const mergedMap = new Map<string, UserVideos>();
            for (const user of prev) {
              mergedMap.set(user.username, { ...user });
            }
            for (const user of newData) {
              if (mergedMap.has(user.username)) {
                const existing = mergedMap.get(user.username)!;
                const combinedCodes = [
                  ...existing.video_codes,
                  ...user.video_codes,
                ];
                const seen = new Set<string>();
                const uniqueCodes = combinedCodes.filter((vc) => {
                  if (seen.has(vc.code)) return false;
                  seen.add(vc.code);
                  return true;
                });
                mergedMap.set(user.username, {
                  ...existing,
                  video_codes: uniqueCodes,
                });
              } else {
                mergedMap.set(user.username, { ...user });
              }
            }
            const merged = Array.from(mergedMap.values());
            setTotalUsernamesLoaded(merged.length);
            return merged;
          });
        }
        setTotalUsernames(res.total);
        setOffset(newOffset + res.data.length);
      }
    } catch (error) {
      console.error("Error fetching videos:", error);
      setError("Failed to load videos. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    fetchUsers(offset > 0 ? 0 : offset);
  };

  const handleScroll = () => {
    if (containerRef.current) {
      const { scrollTop, clientHeight, scrollHeight } = containerRef.current;
      if (scrollHeight <= clientHeight) return;
      if (
        scrollTop + clientHeight >= scrollHeight - 10 &&
        !loading &&
        offset < totalUsernames
      ) {
        fetchUsers(offset);
      }
    }
  };

  const runExtraction = async (videoCode: string) => {
    try {
      await post.runExtractVideoByCode(videoCode);
      setExtractionStatus((prev) => ({ ...prev, [videoCode]: "running" }));
      const intervalId = setInterval(async () => {
        try {
          const verifiedRes = await get.verifyFramesExtractionByCode(videoCode); // TODO: change to embeddings or both
          if (verifiedRes === true) {
            clearInterval(extractionIntervalsRef.current[videoCode]);
            delete extractionIntervalsRef.current[videoCode];
            setExtractionStatus((prev) => ({ ...prev, [videoCode]: "done" }));
            setUsersVideos((prevUsersVideos) =>
              prevUsersVideos.map((userVideos) => ({
                ...userVideos,
                video_codes: userVideos.video_codes.map((video) =>
                  video.code === videoCode
                    ? { ...video, is_extracted: true }
                    : video
                ),
              }))
            );
          }
        } catch (error) {
          console.error("Error verifying extraction for", videoCode, error);
        }
      }, 10000);
      extractionIntervalsRef.current[videoCode] = intervalId;
    } catch (error) {
      console.error("Error running extraction for", videoCode, error);
    }
  };

  const handleVideoClick = (video: VideoCode) => {
    if (video.is_extracted || extractionStatus[video.code] === "done") {
      setSelectedVideoCode(video.code);
      setSearchShortcode(video.code);
    } else if (
      !video.is_extracted &&
      extractionStatus[video.code] !== "running"
    ) {
      runExtraction(video.code);
    }
  };

  const scrollToTop = () => {
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const scrollToBottom = () => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (
      selectedVideoCode &&
      usersVideos.some((userVideos) =>
        userVideos.video_codes.some(
          (video) =>
            video.code === selectedVideoCode &&
            (video.is_extracted || extractionStatus[video.code] === "done")
        )
      )
    ) {
      onSelect(selectedVideoCode);
      onClose();
    }
  };

  if (!isModalOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-auto p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
        >
          <IconX className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-semibold text-center mb-4">
          Select a video
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="w-full flex justify-between items-end mb-4">
            <div className="w-2/3 space-y-1">
              <Input
                type="text"
                placeholder="Search by username or code..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="w-1/3 flex flex-col items-end">
              <span className="text-sm text-gray-700">
                {totalUsernames} users
              </span>
              <span className="text-sm text-gray-700">
                {totalUsernamesLoaded} loaded
              </span>
            </div>
          </div>
          <div className="relative">
            <div
              ref={containerRef}
              onScroll={handleScroll}
              className="border shadow-inner h-96 overflow-y-scroll rounded-xl"
            >
              {error ? (
                <div key="error-container" className="flex flex-col items-center justify-center h-full p-4">
                  <p className="text-red-500 mb-4">{error}</p>
                  <Button 
                    onClick={handleRetry}
                    variant="outline"
                    className="flex items-center gap-2"
                  >
                    Try Again
                  </Button>
                </div>
              ) : (
                <>
                  {usersVideos.map((userVideos) => (
                    <div key={userVideos.id} className="border-b py-2 px-4">
                      <h3 className="font-semibold">{userVideos.username}</h3>
                      <div className="flex flex-wrap gap-2 mt-2">
                        {userVideos.video_codes.map((video) => {
                          const isSelected = selectedVideoCode === video.code;
                          const matchesSearch =
                            searchShortcode && video.code.includes(searchShortcode);
                          const hasExistingJob = existingJobs[video.code];
                          return (
                            <TooltipProvider key={`tooltip-${video.code}`} delayDuration={100}>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span
                                    key={`video-${video.code}`}
                                    onClick={() =>
                                      !hasExistingJob && handleVideoClick(video)
                                    }
                                    className={`px-3 pr-2 py-1 ${
                                      hasExistingJob
                                        ? "cursor-not-allowed opacity-50"
                                        : "cursor-pointer"
                                    } 
                                      text-sm rounded-lg border flex items-center gap-1 ${
                                        isSelected
                                          ? "bg-primary text-white border-gray-500 shadow-inner"
                                          : matchesSearch
                                          ? "bg-yellow-100 border-yellow-400"
                                          : "bg-gray-200 hover:bg-gray-300"
                                      } ${
                                      video.is_extracted
                                        ? "border border-green-500"
                                        : ""
                                    } ${
                                      hasExistingJob
                                        ? "border !border-blue-500"
                                        : ""
                                    }`}
                                  >
                                    {video.code}
                                    {/* Show icons based on extraction status */}
                                    {!video.is_extracted &&
                                      !extractionStatus[video.code] &&
                                      !hasExistingJob && (
                                        <IconDownload
                                          key={`download-${video.code}`}
                                          className="w-4 h-4 ml-1"
                                          title="Click to extract frames"
                                        />
                                      )}
                                    {extractionStatus[video.code] === "running" &&
                                      !hasExistingJob && (
                                        <IconLoader
                                          key={`loader-${video.code}`}
                                          className="w-4 h-4 ml-1 animate-spin"
                                          title="Extraction in progress"
                                        />
                                      )}
                                    {(video.is_extracted ||
                                      extractionStatus[video.code] === "done") &&
                                      !hasExistingJob && (
                                        <IconCheck
                                          key={`check-${video.code}`}
                                          className={`w-4 h-4 ml-1 text-green-500 ${
                                            isSelected ? "text-white" : ""
                                          }`}
                                          title="Extraction completed"
                                        />
                                      )}
                                    {hasExistingJob && (
                                      <IconBrain
                                        key={`brain-${video.code}`}
                                        className="w-4 h-4 ml-1 text-blue-500"
                                        title="Video already analyzed"
                                      />
                                    )}
                                  </span>
                                </TooltipTrigger>
                                <TooltipContent
                                  key={`tooltip-content-${video.code}`}
                                  side="bottom"
                                  align="center"
                                  className="bg-gray-200 text-gray-800"
                                >
                                  {hasExistingJob
                                    ? `This video code is already analyzed with model: ${model}`
                                    : video.is_extracted
                                    ? "Video frames extracted"
                                    : "Click to extract frames"}
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                  {loading && (
                    <div key="loading-container" className="text-center py-4 text-primary font-bold h-full flex items-center justify-center">
                      <Loader2 className="w-4 h-4 animate-spin text-primary -ml-4" />
                      <span className="ml-2">Loading...</span>
                    </div>
                  )}
                </>
              )}
            </div>
            <div className="absolute bottom-2 right-2 flex flex-col space-y-1">
              <Button
                type="button"
                variant="outline"
                onClick={scrollToTop}
                className="p-1"
              >
                <IconArrowUp className="w-4 h-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={scrollToBottom}
                className="p-1"
              >
                <IconArrowDown className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="w-2/3 space-y-1 my-2 mt-4">
            <Label className="text-sm font-medium text-gray-700">
              Selected shortcode:
            </Label>
            <Input
              type="text"
              value={searchShortcode}
              onChange={(e) => setSearchShortcode(e.target.value)}
            />
          </div>
          <Button
            type="submit"
            disabled={
              !selectedVideoCode ||
              !usersVideos.some((userVideos) =>
                userVideos.video_codes.some(
                  (video) =>
                    video.code === selectedVideoCode &&
                    (video.is_extracted ||
                      extractionStatus[video.code] === "done")
                )
              )
            }
            className="mt-4 w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white
              font-semibold py-2 px-4 rounded-md hover:from-purple-600 hover:to-pink-600 disabled:opacity-50"
          >
            Select Video
          </Button>
        </form>
      </div>
    </div>
  );
};
