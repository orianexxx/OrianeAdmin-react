import React, { useState, useEffect, useRef } from 'react';
import { 
  IconX, 
  IconArrowUp, 
  IconArrowDown, 
  IconDownload, 
  IconLoader, 
  IconCheck 
} from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import useApi from '@/hooks/useApi';

interface SelectVideoProps {
  isModalOpen: boolean;
  onClose: () => void;
  onSelect: (videoCode: string) => void;
  initialSelectedVideoCode?: string;
}

type VideoCode = { code: string; is_extracted: boolean };
type User = { id: string; username: string; video_codes: VideoCode[] };
type Users = User[];

const LIMIT = 1000;

export const SelectVideoModal: React.FC<SelectVideoProps> = ({
  isModalOpen,
  onClose,
  onSelect,
  initialSelectedVideoCode
}) => {
  const { get } = useApi();
  const [searchTerm, setSearchTerm] = useState('');
  const [searchShortcode, setSearchShortcode] = useState('');
  const [users, setUsers] = useState<Users>([]);
  const [offset, setOffset] = useState(0);
  const [totalVideos, setTotalVideos] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedVideoCode, setSelectedVideoCode] = useState<string | undefined>(initialSelectedVideoCode);
  
  // State to keep track of extraction statuses for each video code:
  // 'idle' means no extraction process has been triggered,
  // 'running' means extraction is in progress,
  // 'done' means extraction is complete.
  const [extractionStatus, setExtractionStatus] = useState<{ [code: string]: 'idle' | 'running' | 'done' }>({});
  
  // Ref to store polling interval IDs for each video code extraction
  const extractionIntervalsRef = useRef<{ [code: string]: NodeJS.Timeout }>({});
  
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isModalOpen) {
      setUsers([]);
      setOffset(0);
      setTotalVideos(0);
      setSelectedVideoCode(initialSelectedVideoCode);
      setExtractionStatus({}); // reset extraction statuses on open
      fetchUsers(0);
    }
  }, [isModalOpen, searchTerm, initialSelectedVideoCode]);

  useEffect(() => {
    if (searchShortcode.trim()) {
      const foundShortcode = users.some(user => 
        user.video_codes.some(video => video.code === searchShortcode.trim())
      );
      if (foundShortcode) {
        setSelectedVideoCode(searchShortcode.trim());
      }
    }
  }, [searchShortcode, users]);

  const fetchUsers = async (newOffset: number) => {
    setLoading(true);
    const res = await get.monitoredVideosByUsernames(newOffset, LIMIT, searchTerm);
    if (res?.data) {
      if (newOffset === 0) {
        setUsers(res.data as unknown as Users);
      } else {
        setUsers((prev) => [...prev, ...res.data] as Users);
      }
      setTotalVideos(res.total);
      setOffset(newOffset + res.data.length);
    }
    setLoading(false);
  };

  const handleScroll = () => {
    if (containerRef.current) {
      const { scrollTop, clientHeight, scrollHeight } = containerRef.current;
      if (scrollTop + clientHeight >= scrollHeight - 10 && !loading && offset < totalVideos) {
        fetchUsers(offset);
      }
    }
  };

  // Function to run the extraction process for a given video code.
  const runExtraction = async (videoCode: string) => {
    try {
      await get.runExtractFramesByCode(videoCode);
      // Assuming the API returns a successful response indicating that the lambda job was activated.
    
        // Update the extraction status to 'running'
      setExtractionStatus(prev => ({ ...prev, [videoCode]: 'running' }));
      
      // Start polling every 10 seconds to check if extraction is complete.
      const intervalId = setInterval(async () => {
        try {
          const verifiedRes = await get.verifyExtractionByCode(videoCode);
          if (verifiedRes === true) {
            clearInterval(extractionIntervalsRef.current[videoCode]);
            delete extractionIntervalsRef.current[videoCode];
            // Update status to 'done'
            setExtractionStatus(prev => ({ ...prev, [videoCode]: 'done' }));
            // Also update the corresponding video_code in users state so that it's marked as extracted.
            setUsers(prevUsers =>
              prevUsers.map(user => ({
                ...user,
                video_codes: user.video_codes.map(video =>
                  video.code === videoCode ? { ...video, is_extracted: true } : video
                )
              }))
            );
          }
        } catch (error) {
          console.error('Error verifying extraction for', videoCode, error);
        }
      }, 10000);
      
      extractionIntervalsRef.current[videoCode] = intervalId;
      
    } catch (error) {
      console.error('Error running extraction for', videoCode, error);
    }
  };

  // Handle clicking on a video code.
  // If the video is already extracted (or extraction is done), select it.
  // Otherwise, if extraction isn’t already running, trigger the extraction process.
  const handleVideoClick = (video: VideoCode) => {
    if (video.is_extracted || extractionStatus[video.code] === 'done') {
      setSelectedVideoCode(video.code);
      setSearchShortcode(video.code);
    } else if (!video.is_extracted && extractionStatus[video.code] !== 'running') {
      runExtraction(video.code);
    }
    // If extraction is already running, clicking does nothing.
  };

  const scrollToTop = () => {
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const scrollToBottom = () => {
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: containerRef.current.scrollHeight, behavior: 'smooth' });
    }
  };

  // Allow submission only when the selected video code is extracted.
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (
      selectedVideoCode &&
      users.some(user =>
        user.video_codes.some(video =>
          video.code === selectedVideoCode && (video.is_extracted || extractionStatus[video.code] === 'done')
        )
      )
    ) {
      onSelect(selectedVideoCode);
      onClose();
    }
  };

  const totalVideoLoaded = users.reduce((acc, user) => acc + user.video_codes.length, 0);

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
        <h2 className="text-lg font-semibold text-center mb-4">Select a video</h2>
        <form onSubmit={handleSubmit}>
          <div className="w-full flex justify-between items-end mb-4">
            <div className="w-2/3 space-y-1">
              <Input
                type="text"
                placeholder="Search by username..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="w-1/3 flex flex-col items-end">
              <span className="text-sm text-gray-700">{totalVideos} videos</span>
              <span className="text-sm text-gray-700">{totalVideoLoaded} loaded</span>
            </div>
          </div>
          <div className="relative">
            <div
              ref={containerRef}
              onScroll={handleScroll}
              className="border shadow-inner h-96 overflow-y-scroll rounded-xl"
            >
              {users.map((user) => (
                <div key={user.id} className="border-b py-2 px-4">
                  <h3 className="font-semibold">{user.username}</h3>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {user.video_codes.map((video) => {
                      const isSelected = selectedVideoCode === video.code;
                      const matchesSearch = searchShortcode && video.code.includes(searchShortcode);
                      return (
                        <span
                          key={video.code}
                          onClick={() => handleVideoClick(video)}
                          className={`px-3 pr-2 py-1 cursor-pointer text-sm rounded-lg border flex items-center gap-1 ${
                            isSelected 
                              ? 'bg-primary text-white' 
                              : matchesSearch 
                                ? 'bg-yellow-100 border-yellow-400' 
                                : 'bg-gray-200 hover:bg-gray-300'
                          } ${
                            video.is_extracted ? 'border border-green-500' : ''
                          }`}
                        >
                          {video.code}
                          {/* Show icons based on extraction status */}
                          {(!video.is_extracted && !extractionStatus[video.code]) && (
                            <IconDownload className="w-4 h-4 ml-1" title="Click to extract frames" />
                          )}
                          {(extractionStatus[video.code] === 'running') && (
                            <IconLoader className="w-4 h-4 ml-1 animate-spin" title="Extraction in progress" />
                          )}
                          {(video.is_extracted || extractionStatus[video.code] === 'done') && (
                            <IconCheck className="w-4 h-4 ml-1 text-green-500" title="Extraction completed" />
                          )}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="text-center py-4 text-primary font-bold">Loading...</div>
              )}
            </div>
            <div className="absolute bottom-2 right-2 flex flex-col space-y-1">
              <Button type="button" variant="outline" onClick={scrollToTop} className="p-1">
                <IconArrowUp className="w-4 h-4" />
              </Button>
              <Button type="button" variant="outline" onClick={scrollToBottom} className="p-1">
                <IconArrowDown className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <div className="w-2/3 space-y-1 my-2 mt-4">
            <Label className="text-sm font-medium text-gray-700">Selected shortcode:</Label>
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
              !users.some(user =>
                user.video_codes.some(video =>
                  video.code === selectedVideoCode &&
                  (video.is_extracted || extractionStatus[video.code] === 'done')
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
