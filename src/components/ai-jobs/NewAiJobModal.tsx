import React, { useState, useEffect } from 'react';
import { IconX } from '@tabler/icons-react';
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { SelectUsersModal } from './SelectUsersModal';

interface NewJobModalProps {
  isModalOpen: boolean;
  onClose: () => void;
  onSubmit: (job: {
    name: string;
    model: string;
    variant: string;
    startFrame?: string;
    endFrame?: string;
    splitFrames?: string;
    userVideoCodes: string[];
    watchedVideoCodes: string[];
  }) => void;
}

export const NewAiJobModal: React.FC<NewJobModalProps> = ({ isModalOpen, onClose, onSubmit }) => {
  const [name, setName] = useState('');
  const [model, setModel] = useState('');
  const [variant, setVariant] = useState('');
  const [startFrame, setStartFrame] = useState('');
  const [endFrame, setEndFrame] = useState('');
  const [splitFrames, setSplitFrames] = useState('');
  const [selectedUserType, setSelectedUserType] = useState<'users' | 'watched'>('users');

  const [isSelectUsersModalOpen, setIsSelectUsersModalOpen] = useState(false);
  const [selectedUserVideoCodes, setSelectedUserVideoCodes] = useState<string[]>([]);
  const [selectedWatchedVideoCodes, setSelectedWatchedVideoCodes] = useState<string[]>([]);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      name,
      model,
      variant,
      startFrame: variant === 'frames-window' ? startFrame : undefined,
      endFrame: variant === 'frames-window' ? endFrame : undefined,
      splitFrames: variant === 'frames-splitting' ? splitFrames : undefined,
      userVideoCodes: selectedUserVideoCodes,
      watchedVideoCodes: selectedWatchedVideoCodes,
    });
    onClose();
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
                  <SelectItem value="frames-window">Frames Window</SelectItem>
                  <SelectItem value="frames-splitting">Frames Splitting</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Parameters */}
            <div className="space-y-1">
              <Label className="text-sm font-medium text-gray-700">Parameters</Label>
              {variant === "frames-window" ? (
                <>
                  <div className="w-full flex">
                    <div className="w-1/2 mr-2">
                      <Label htmlFor="start-frame" className="text-sm text-gray-700">
                        Start Frame
                      </Label>
                      <Select value={startFrame} onValueChange={(value) => setStartFrame(value)}>
                        <SelectTrigger id="select-start-frame">
                          <SelectValue placeholder="Select start frame..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0">0</SelectItem>
                          <SelectItem value="8">8</SelectItem>
                          <SelectItem value="16">16</SelectItem>
                          <SelectItem value="32">32</SelectItem>
                          <SelectItem value="64">64</SelectItem>
                          <SelectItem value="96">96</SelectItem>
                          <SelectItem value="128">128</SelectItem>
                          <SelectItem value="160">160</SelectItem>
                          <SelectItem value="192">192</SelectItem>
                          <SelectItem value="224">224</SelectItem>
                          <SelectItem value="256">256</SelectItem>
                          <SelectItem value="288">288</SelectItem>
                          <SelectItem value="320">320</SelectItem>
                          <SelectItem value="352">352</SelectItem>
                          <SelectItem value="384">384</SelectItem>
                          <SelectItem value="416">416</SelectItem>
                          <SelectItem value="448">448</SelectItem>
                          <SelectItem value="480">480</SelectItem>
                          <SelectItem value="512">512</SelectItem>
                          <SelectItem value="576">576</SelectItem>
                          <SelectItem value="640">640</SelectItem>
                          <SelectItem value="704">704</SelectItem>
                          <SelectItem value="768">768</SelectItem>
                          <SelectItem value="832">832</SelectItem>
                          <SelectItem value="896">896</SelectItem>
                          <SelectItem value="960">960</SelectItem>
                          <SelectItem value="1024">1024</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="w-1/2 ml-2">
                      <Label htmlFor="end-frame" className="text-sm text-gray-700">
                        End Frame
                      </Label>
                      <Select value={endFrame} onValueChange={(value) => setEndFrame(value)}>
                        <SelectTrigger id="select-end-frame">
                          <SelectValue placeholder="Select end frame..." />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="8">8</SelectItem>
                          <SelectItem value="16">16</SelectItem>
                          <SelectItem value="32">32</SelectItem>
                          <SelectItem value="64">64</SelectItem>
                          <SelectItem value="96">96</SelectItem>
                          <SelectItem value="128">128</SelectItem>
                          <SelectItem value="160">160</SelectItem>
                          <SelectItem value="192">192</SelectItem>
                          <SelectItem value="224">224</SelectItem>
                          <SelectItem value="256">256</SelectItem>
                          <SelectItem value="288">288</SelectItem>
                          <SelectItem value="320">320</SelectItem>
                          <SelectItem value="352">352</SelectItem>
                          <SelectItem value="384">384</SelectItem>
                          <SelectItem value="416">416</SelectItem>
                          <SelectItem value="448">448</SelectItem>
                          <SelectItem value="480">480</SelectItem>
                          <SelectItem value="512">512</SelectItem>
                          <SelectItem value="576">576</SelectItem>
                          <SelectItem value="640">640</SelectItem>
                          <SelectItem value="704">704</SelectItem>
                          <SelectItem value="768">768</SelectItem>
                          <SelectItem value="832">832</SelectItem>
                          <SelectItem value="896">896</SelectItem>
                          <SelectItem value="960">960</SelectItem>
                          <SelectItem value="1024">1024</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  {startFrame && endFrame && Number(startFrame) >= Number(endFrame) && (
                    <div className="pt-2">
                      <div className="border border-red-500/50 p-4 rounded-xl text-sm shadow-md">
                        <span className="font-bold text-red-500 pr-1">· Error:</span> End Frame must be greater than Start Frame.
                      </div>
                    </div>
                  )}
                </>
              ) : variant === "frames-splitting" ? (
                <div>
                  <Label htmlFor="split-frames" className="text-sm text-gray-700">
                    Split Frames
                  </Label>
                  <Select value={splitFrames} onValueChange={(value) => setSplitFrames(value)}>
                    <SelectTrigger id="select-split-frame">
                      <SelectValue placeholder="Select number of frames to split the video..." />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="8">8</SelectItem>
                      <SelectItem value="16">16</SelectItem>
                      <SelectItem value="32">32</SelectItem>
                      <SelectItem value="64">64</SelectItem>
                      <SelectItem value="96">96</SelectItem>
                      <SelectItem value="128">128</SelectItem>
                      <SelectItem value="160">160</SelectItem>
                      <SelectItem value="192">192</SelectItem>
                      <SelectItem value="224">224</SelectItem>
                      <SelectItem value="256">256</SelectItem>
                      <SelectItem value="288">288</SelectItem>
                      <SelectItem value="320">320</SelectItem>
                      <SelectItem value="352">352</SelectItem>
                      <SelectItem value="384">384</SelectItem>
                      <SelectItem value="416">416</SelectItem>
                      <SelectItem value="448">448</SelectItem>
                      <SelectItem value="480">480</SelectItem>
                      <SelectItem value="512">512</SelectItem>
                      <SelectItem value="576">576</SelectItem>
                      <SelectItem value="640">640</SelectItem>
                      <SelectItem value="704">704</SelectItem>
                      <SelectItem value="768">768</SelectItem>
                      <SelectItem value="832">832</SelectItem>
                      <SelectItem value="896">896</SelectItem>
                      <SelectItem value="960">960</SelectItem>
                      <SelectItem value="1024">1024</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              ) : (
                <p className="text-sm text-gray-500">
                  Select a variant to configure parameters...
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">
                Monitored Content (Users)
              </Label>
              <div>
                <Button 
                  onClick={() => {
                    setSelectedUserType('users');
                    setIsSelectUsersModalOpen(true);
                  }}
                >
                  Select Users
                </Button>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-sm font-medium text-gray-700">
                Monitored Content (Watched)
              </Label>
              <div>
                <Button 
                  onClick={() => {
                    setSelectedUserType('watched');
                    setIsSelectUsersModalOpen(true);
                  }}
                >
                  Select Watched
                </Button>
              </div>
            </div>
            <SelectUsersModal 
              isModalOpen={isSelectUsersModalOpen}
              onClose={() => setIsSelectUsersModalOpen(false)}
              type={selectedUserType}
              onSelect={(videoCodes) => handleSelectVideoCodes(videoCodes, selectedUserType)}
            />
          </div>

          <Button
            type="submit"
            className="mt-4 w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold py-2 px-4 rounded-md hover:from-purple-600 hover:to-pink-600"
          >
            Start Job
          </Button>
        </form>
      </div>
    </div>
  );
};
