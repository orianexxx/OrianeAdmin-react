import React, { useState, useEffect } from 'react';
import { IconX } from '@tabler/icons-react';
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
import models from '@/models/models.json';

interface NewJobModalProps {
  isModalOpen: boolean;
  onClose: () => void;
  runAiJob: (monitored_video_code: string, model: string) => Promise<void>;
  getAnalysisExpCost: (num_of_videos: number) => string;
}

export const NewAiJobModal: React.FC<NewJobModalProps> = ({
  isModalOpen, onClose, runAiJob, getAnalysisExpCost
}) => {
  const [model, setModel] = useState('');
  const [monitoredVideo, setMonitoredVideo] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [gpu, setGpu] = useState(false);
  const [isSelectMonitoredModalOpen, setIsSelectMonitoredModalOpen] = useState(false);
  const [watchedStats, setWatchedStats] = useState<{ 
    watched_videos: number; fetched: number; extracted: number 
  } | null>(null);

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
    await runAiJob(monitoredVideo, model);
    onClose();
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
        <h2 className="text-lg font-semibold text-center mt-4 mb-6">
          Monitor a new video
        </h2>
        <p className="text-sm text-gray-500 text-start mb-1">
          Select a video to monitor and a model to use.
        </p>
        <p className="text-sm text-gray-500 text-start mb-1">
          We currently support {models.length} models.
        </p>
        <p className="text-sm text-gray-500 text-start mb-6">
          The cost of a single comparison is {getAnalysisExpCost(1)} USD.
        </p>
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
              <WatchedContentDisplay 
                monitoredVideo={monitoredVideo}
                isLoading={isLoading}
                setIsLoading={setIsLoading}
                onStatsUpdate={setWatchedStats}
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
                ? `Analyze ${watchedStats?.extracted?.toLocaleString()} videos.`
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
        onSelect={setMonitoredVideo}
        onClose={() => setIsSelectMonitoredModalOpen(false)}
      />
    </div>
  );
};
