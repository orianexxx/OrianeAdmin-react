import React, { useState, useEffect } from 'react';
import { IconX } from '@tabler/icons-react';
import { toast } from 'sonner';
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { SelectVideoModal } from './SelectVideoModal';
import { WatchedContentDisplay } from './WatchedContentDisplay';
import useApi from '@/hooks/useApi';
import models from '@/models/models.json';

interface NewJobModalProps {
  isModalOpen: boolean;
  onClose: () => void;
  postAiJob: (job: AiJobPost) => Promise<string | null>;
  getExtractionExpCost: (num_of_videos: number) => string;
  getAnalysisExpCost: (num_of_videos: number) => string;
}

export const NewAiJobModal: React.FC<NewJobModalProps> = ({
  isModalOpen, onClose, postAiJob, getExtractionExpCost, getAnalysisExpCost
}) => {
  const { get } = useApi();
  const [model, setModel] = useState('');
  const [monitoredVideo, setMonitoredVideo] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [gpu, setGpu] = useState(false);
  const [isSelectMonitoredModalOpen, setIsSelectMonitoredModalOpen] = useState(false);
  const [watchedStats, setWatchedStats] = useState<{ 
    watched_videos: number; fetched: number; extracted: number 
  } | null>(null);
  const [publishedDate, setPublishedDate] = useState<Date>();

  useEffect(() => {
    if (!isModalOpen) {
      setModel(models[0]);
      setMonitoredVideo('');
      setGpu(false);
      setWatchedStats(null);
    }
  }, [isModalOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!monitoredVideo || !watchedStats || !publishedDate) {
      console.error('Missing required fields:', {
        hasMonitoredVideo: !!monitoredVideo,
        hasWatchedStats: !!watchedStats,
        hasPublishedDate: !!publishedDate
      });
      return;
    }
    const jobBody: AiJobPost = {
      state: 'STARTING',
      model,
      use_gpu: gpu,
      monitored_video: monitoredVideo,
      published_date: publishedDate,
      start_videos: [],
      end_videos: [],
      start_dates: [],
      end_dates: [],
      cost_estimations: [],
      threshold: 0.5,
    };
    try {
      const jobId = await postAiJob(jobBody);
      onClose();
      if (jobId) {
        if (publishedDate) {
          const res = await get.runExtractFramesByPublishedDate(publishedDate);
          if (res) {
            toast.success(`Started job extraction for ${monitoredVideo}: ${res.dispatched}/${res.total}`);
          } else {
            throw new Error('Error running the AI job. Please try again.');
          }
        }
        const runJobRes = await get.runJobAnalysis(jobId);
        if (runJobRes) {
          toast.success(`Started job analysis for ${monitoredVideo}`);
        } else {
          throw new Error('Error running the AI job. Please try again.');
        }
      } else {
        throw new Error('Error posting the AI job. Please try again.');
      }
    } catch (error) {
      console.error(error);
      toast.error('Error submitting AI job. Please try again.');
    }
  };

  const handleMonitoredVideoSelect = async (videoCode: string) => {
    setMonitoredVideo(videoCode);
    try {
      const publishDate = await get.getPublishedDateByShortcode(videoCode);
      if (publishDate) {
        setPublishedDate(publishDate);
      }
    } catch (error) {
      console.error('Error fetching video published date:', error);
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
          Start a New AI Job
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div className="flex">
              <div className="space-y-1 w-10/12">
                <Label htmlFor="select-model" className="text-sm font-medium text-gray-700">
                  Select Model
                </Label>
                <Select value={model} onValueChange={(value) => setModel(value)}>
                  <SelectTrigger id="select-model">
                    <SelectValue placeholder="Select a model..." />
                  </SelectTrigger>
                  <SelectContent>
                    {models.map((model) => (
                      <SelectItem key={model} value={model}>
                        {model}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="w-2/12 space-y-2 mx-4 flex flex-col justify-center">
                <div>
                  <Label htmlFor="select-model" className="text-sm font-medium text-gray-700">
                    Use GPU
                  </Label>
                </div>
                <div className="ml-2">
                  <Switch
                    checked={gpu}
                    onCheckedChange={setGpu}
                    aria-label="GPU Switch"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-sm font-medium text-gray-700">
                Monitored Video
              </Label>
              <Button
                type="button"
                onClick={() => setIsSelectMonitoredModalOpen(true)}
                className="w-full bg-white text-gray-800 border border-gray-200 rounded-md
                  hover:bg-white hover:border-gray-300"
              >
                {monitoredVideo ? `Selected: ${monitoredVideo}` : "Select Video"}
              </Button>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">
                Watched Videos
              </Label>
              <WatchedContentDisplay 
                monitoredVideo={monitoredVideo}
                isLoading={isLoading}
                setIsLoading={setIsLoading}
                setPublishedDate={setPublishedDate}
                onStatsUpdate={setWatchedStats}
                getExtractionExpCost={getExtractionExpCost}
                getAnalysisExpCost={getAnalysisExpCost}
              />
            </div>
          </div>

          <div className="flex">
            <Button
              type="submit"
              disabled={!model || !monitoredVideo || isLoading || !watchedStats}
              className="mt-4 w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white
                font-semibold py-2 px-4 rounded-md hover:from-purple-600 hover:to-pink-600 disabled:opacity-50"
            >
              {watchedStats?.watched_videos
                ? `Extract ${(watchedStats?.watched_videos - watchedStats?.extracted)?.toLocaleString()} 
                  and analyze ${watchedStats?.watched_videos?.toLocaleString()} videos`
                : 'Fill in all fields'
              }
            </Button>
          </div>
        </form>
      </div>
      <SelectVideoModal
        model={model}
        isModalOpen={isSelectMonitoredModalOpen}
        initialSelectedVideoCode={monitoredVideo}
        onSelect={handleMonitoredVideoSelect}
        onClose={() => setIsSelectMonitoredModalOpen(false)}
      />
    </div>
  );
};
