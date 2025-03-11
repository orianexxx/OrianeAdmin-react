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
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { SelectVideosModal } from './SelectVideosModal';
import { ModelParameters } from './ModelParameters';

interface NewJobModalProps {
  isModalOpen: boolean;
  onClose: () => void;
  onSubmit: (job: Omit<AiJob, 'id' | 'created_at'>) => Promise<void>;
}

export const NewAiJobModal: React.FC<NewJobModalProps> = ({ isModalOpen, onClose, onSubmit }) => {
  const [name, setName] = useState('')
  const [model, setModel] = useState('');
  const [variant, setVariant] = useState('');
  const [startFrame, setStartFrame] = useState('');
  const [endFrame, setEndFrame] = useState('');
  const [splitFrames, setSplitFrames] = useState('');
  const [selectedUserType, setSelectedUserType] = useState<'users' | 'watched'>('users');
  const [isSelectUsersModalOpen, setIsSelectUsersModalOpen] = useState(false);
  const [selectedUserVideoCodes, setSelectedUserVideoCodes] = useState<string[]>([]);
  const [selectedWatchedVideoCodes, setSelectedWatchedVideoCodes] = useState<string[]>([]);
  const numberOfPermutations =
    selectedUserVideoCodes.length > 0 && selectedWatchedVideoCodes.length > 0
      ? selectedUserVideoCodes.length * selectedWatchedVideoCodes.length
      : 0;
  const [gpu, setGpu] = useState(false);

  useEffect(() => {
    if (!isModalOpen) {
      setName('');
      setModel('');
      setVariant('');
      setStartFrame('');
      setEndFrame('');
      setSplitFrames('');
      setSelectedUserVideoCodes([]);
      setSelectedWatchedVideoCodes([]);
    }
  }, [isModalOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const jobBody: Omit<AiJob, 'id' | 'created_at'> = {
      name,
      description: null,
      model,
      variant,
      params: JSON.parse(JSON.stringify({
        startFrame: variant === 'frames_window' ? startFrame : undefined,
        endFrame: variant === 'frames_window' ? endFrame : undefined,
        splitFrames: variant === 'frames_splitting' ? splitFrames : undefined,
      })),
      monitored_videos: JSON.parse(JSON.stringify(selectedUserVideoCodes)),
      watched_videos: JSON.parse(JSON.stringify(selectedWatchedVideoCodes)),
      state: 'PROCESSING',
      number_of_permutations: numberOfPermutations,
      permutations_processed: 0,
      finished_at: null,
      finished_in: null,
      gpu,
    };
    try {
      await onSubmit(jobBody);
      onClose();
    } catch (error) {
      console.error("Error submitting AI job:", error);
    }
  };

  const handleSelectVideoCodes = (videoCodes: string[], type: 'users' | 'watched') => {
    if (type === 'users') {
      setSelectedUserVideoCodes(videoCodes);
    } else {
      setSelectedWatchedVideoCodes(videoCodes);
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
            <div className="space-y-1">
              <Label htmlFor="job-name" className="text-sm font-medium text-gray-700">
                Job Name
              </Label>
              <Input
                id="job-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter job name"
                required
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="select-model" className="text-sm font-medium text-gray-700">
                Select Model
              </Label>
              <Select value={model} onValueChange={(value) => setModel(value)}>
                <SelectTrigger id="select-model">
                  <SelectValue placeholder="Select a model..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="facebook/timesformer-base-finetuned-k400">
                    facebook/timesformer-base-finetuned-k400
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="select-variant" className="text-sm font-medium text-gray-700">
                Select Variant
              </Label>
              <Select value={variant} onValueChange={(value) => setVariant(value)}>
                <SelectTrigger id="select-variant">
                  <SelectValue placeholder="Select variant..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="frames_window">Frames Window</SelectItem>
                  <SelectItem value="frames_splitting">Frames Splitting</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-sm font-medium text-gray-700">
                Parameters
              </Label>
              <ModelParameters
                variant={variant}
                startFrame={startFrame}
                endFrame={endFrame}
                splitFrames={splitFrames}
                setStartFrame={setStartFrame}
                setEndFrame={setEndFrame}
                setSplitFrames={setSplitFrames}
              />
            </div>
            <div className="flex justify-between">
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Monitored Content
                </Label>
                <div>
                  <Button
                    type="button"
                    onClick={() => {
                      setSelectedUserType('users');
                      setIsSelectUsersModalOpen(true);
                    }}
                  >
                    {selectedUserVideoCodes.length > 0
                      ? `${selectedUserVideoCodes.length} selected videos`
                      : "Select Videos"}
                  </Button>
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-medium text-gray-700">
                  Watched Content
                </Label>
                <div>
                  <Button
                    type="button"
                    onClick={() => {
                      setSelectedUserType('watched');
                      setIsSelectUsersModalOpen(true);
                    }}
                  >
                    {selectedWatchedVideoCodes.length > 0
                      ? `${selectedWatchedVideoCodes.length} selected videos`
                      : "Select Videos"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
          <div className="my-4">
            {numberOfPermutations > 0 ? (
              <Label className="text-center text-sm text-gray-700">
                <span className="text-lg mr-2">{numberOfPermutations}</span>permutations
              </Label>
            ) : (
              <p className="text-center text-sm text-gray-700">
                Please select videos in both fields.
              </p>
            )}
          </div>
          <div className="flex items-center space-x-2 my-2 mt-4">
            <Switch
              checked={gpu}
              onCheckedChange={setGpu}
              aria-label="GPU Switch"
            />      
            <Label htmlFor="use-gpu" className="font-normal">Use GPU</Label>
          </div>
          <Button
            type="submit"
            className="mt-4 w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white
            font-semibold py-2 px-4 rounded-md hover:from-purple-600 hover:to-pink-600"
          >
            Start Job
          </Button>
        </form>
      </div>
      <SelectVideosModal
        isModalOpen={isSelectUsersModalOpen}
        type={selectedUserType}
        initialSelectedVideoCodes={
          selectedUserType === 'users'
            ? selectedUserVideoCodes
            : selectedWatchedVideoCodes
        }
        onSelect={(videoCodes: string[]) => handleSelectVideoCodes(videoCodes, selectedUserType)}
        onClose={() => setIsSelectUsersModalOpen(false)}
      />
    </div>
  );
};
