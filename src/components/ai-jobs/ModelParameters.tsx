import React from 'react';
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Label } from '@/components/ui/label';

interface ModelParamatersProps {
  variant: string;
  startFrame: string;
  endFrame: string;
  splitFrames: string;
  setStartFrame: (value: string) => void;
  setEndFrame: (value: string) => void;
  setSplitFrames: (value: string) => void;
}

export const ModelParameters: React.FC<ModelParamatersProps> = ({ 
  variant,
  startFrame,
  endFrame,
  splitFrames,
  setStartFrame,
  setEndFrame,
  setSplitFrames,
}) => {

  return variant === "frames_window" ? (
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
    ) : variant === "frames_splitting" ? (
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
    )
};
