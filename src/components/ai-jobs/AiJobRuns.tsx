import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowRight,
  AlertTriangle,
  Bug,  
  Check,
  Copy,
  CheckCircle,
  Loader2,
  Clock,
  DollarSign,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipTrigger, TooltipContent } from '@/components/ui/tooltip';
import { ProgressMultiColor } from '@/components/common/ProgressMultiColor';
import { AiJobRunDuration } from '@/components/ai-jobs/AiJobRunDuration';
import { useClipboard } from '@/hooks/useClipboard';
import useApi from '@/hooks/useApi';

interface AiJobRunsProps {
  jobId: string;
  publishedDate: Date;
  setTotalEstimatedCost: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  setTotalProcessed: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  setTotalFailed: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  setTotalWarnings: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  setTotalSeconds: React.Dispatch<React.SetStateAction<Record<string, number>>>;
  setLastPublishedDates: React.Dispatch<React.SetStateAction<Record<string, Date>>>;
}

export const AiJobRuns: React.FC<AiJobRunsProps> = ({ 
  jobId, 
  publishedDate, 
  setTotalEstimatedCost,
  setTotalProcessed,
  setTotalFailed,
  setTotalWarnings,
  setTotalSeconds,
  setLastPublishedDates,
}) => {
  const { get } = useApi();
  const { copyToClipboard } = useClipboard();
  const [runs, setRuns] = useState<AiJobRuns>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const [prevRunsLength, setPrevRunsLength] = useState(0);
  const lastItemRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchRuns = async () => {
      const res = await get.aiJobRuns(jobId);
      setRuns(res);
      const jobTotalCost = res.reduce((acc, run) => acc + (run.estimated_cost || 0), 0);      
      setTotalEstimatedCost(prevCosts => ({
        ...prevCosts,
        [jobId]: jobTotalCost
      }));
      const jobTotalProcessed = res.reduce((acc, run) => acc + (run.comparisons_processed || 0), 0);
      setTotalProcessed(prevProcessed => ({
        ...prevProcessed,
        [jobId]: jobTotalProcessed
      }));
      const jobTotalFailed = res.reduce((acc, run) => acc + (run.comparisons_failed || 0), 0);
      setTotalFailed(prevFailed => ({
        ...prevFailed,
        [jobId]: jobTotalFailed
      }));
      const jobTotalWarnings = res.reduce((acc, run) => acc + (run.warnings_count || 0), 0);
      setTotalWarnings(prevWarnings => ({
        ...prevWarnings,
        [jobId]: jobTotalWarnings
      }));
      const jobTotalSeconds = res.reduce((acc, run) => acc + (run.finished_at 
        ? new Date(run.finished_at).getTime() - new Date(run.started_at || run.created_at).getTime() : 
        new Date().getTime() - new Date(run.started_at || run.created_at).getTime()
      ), 0);
      setTotalSeconds(prevSeconds => ({
        ...prevSeconds,
        [jobId]: Math.round(jobTotalSeconds / 1000)
      }));
      setLastPublishedDates(prevDates => ({
        ...prevDates,
        [jobId]: runs.find(run => run.last_published_date)?.last_published_date || publishedDate
      }));
    };
    fetchRuns();
  }, [jobId, setTotalEstimatedCost, setTotalProcessed]);

  useEffect(() => {
    if (containerRef.current && runs.length > 0) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [runs]);

  useEffect(() => {
    if (containerRef.current && runs.length > prevRunsLength) {
      const timer = setTimeout(() => {
        if (containerRef.current) {
          containerRef.current.scrollTop = containerRef.current.scrollHeight;
        }
      }, 150);
      setPrevRunsLength(runs.length);
      return () => clearTimeout(timer);
    }
  }, [runs, prevRunsLength]);

  useEffect(() => {
    if (lastItemRef.current && runs.length > 0) {
      lastItemRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [runs]);

  const getProgress = (value: number, total: number) => {
    return (value / total) * 100
  }

  const formatTimeDifference = (startDate?: Date, endDate?: Date): string => {
    if (!startDate || !endDate) return '';
    const diffMs = new Date(endDate).getTime() - new Date(startDate).getTime();
    if (diffMs < 0) return '';
    const seconds = Math.floor((diffMs / 1000) % 60);
    const minutes = Math.floor((diffMs / (1000 * 60)) % 60);
    const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
    const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const parts = [];
    if (days > 0) parts.push(`${days}d`);
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`);
    if (seconds > 0) parts.push(`${seconds}s`);
    return parts.join(' ') || '0s';
  };

  const formatDate = (date?: Date | null): string => {
    if (!date) return 'Processing...';
    try {
      const dateObj = new Date(date);
      // Format: "May 15, 2023 at 14:32:18"
      const options: Intl.DateTimeFormatOptions = {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      };
      return new Intl.DateTimeFormat('en-US', options).format(dateObj);
    } catch {
      return 'Invalid date';
    }
  };

  const getStateBadge = (state: AiJobState) => {
    switch (state) {
      case 'STARTING':
        return <Badge variant="outline" className="bg-yellow-500 text-white">
          <Loader2 className="h-3 w-3 text-white animate-spin" />
          <span className="ml-1">{state}</span>
        </Badge>
      case 'RUNNING':
        return <Badge variant="outline" className="bg-blue-500 text-white">
          <Loader2 className="h-3 w-3 text-white animate-spin" />
          <span className="ml-1">{state}</span>
        </Badge>
      case 'FINISHED':
      case 'COMPLETED':
      case 'SUCCESS':
      case 'DONE':
        return <Badge variant="outline" className="bg-green-500 text-white">
          <CheckCircle className="h-3 w-3 text-white" />
          <span className="ml-1">{state}</span>
        </Badge>
      case 'FAILED':
        return <Badge variant="outline" className="bg-red-500 text-white">
          <AlertTriangle className="h-3 w-3 text-white" />
            <span className="ml-1">{state}</span>
        </Badge>
    }
  }

  return (
    <div 
      ref={containerRef} 
      className="flex flex-col gap-2 w-full justify-center overflow-auto max-h-[600px]"
    >
     {runs?.map((run, i) => (
        <div 
          key={`${run.job_id}-${run.id}`}
          ref={i === runs.length - 1 ? lastItemRef : null}
          className={`bg-white rounded-xl px-4 py-2.5 w-full flex flex-col gap-2 justify-start flex-shrink-0 snap-start`}
        >
          <div className="flex justify-between items-center gap-2">
            <div className="flex items-center gap-2">
              <div className="font-mono text-sm text-start">
                #{i + 1}
              </div>
              <div className="min-w-10">
                {getStateBadge(run.state)}
              </div>
            </div>
            <div className="flex space-x-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-full pl-1.5 pr-2 border border-gray-100 rounded-full"
                  >
                    <DollarSign className="!h-3 !w-3" />
                    <span className="text-xs -ml-2">
                      {run.estimated_cost?.toFixed(2)}
                    </span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom" align="center" className="bg-gray-800">
                  <AiJobRunDuration startDate={run.created_at} endDate={run.finished_at} />
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="!h-6 !w-6 p-1 px-1.5 border border-gray-100 rounded-full"
                    onClick={() => copyToClipboard(run.id)}
                  >
                    <Copy className="!h-3 !w-3" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="bottom" align="center" className="bg-gray-800">
                  Run ID: {run.id}
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
          <div className="items-center w-full justify-start text-[14px] text-gray-600">
            <ProgressMultiColor 
              values={[
                getProgress(run.comparisons_processed, run.comparisons_to_process),
                getProgress(run.warnings_count, run.comparisons_to_process),
                getProgress(run.comparisons_failed, run.comparisons_to_process)
              ]}
              colors={['green-500', 'yellow-300', 'red-500']}
              label={`${run.comparisons_to_process.toLocaleString()} videos`}
              height="h-1"
              textSize="text-xs"
            />
            <div className="flex justify-between items-center gap-1 mt-2">
              <div className="min-w-20 lg:min-w-24 border border-gray-200 rounded-full px-1 py-0.5 flex items-center gap-1">
                <Check className="h-3 w-3 text-green-500" />
                <span className="text-xs text-gray-700">
                  {run.comparisons_processed.toLocaleString()}
                </span>
              </div>
              <div className="min-w-16 lg:min-w-20 border border-gray-200 rounded-full px-1 py-0.5 flex items-center gap-1">
                <AlertTriangle className="h-3 w-3 text-yellow-500" />
                <span className="text-xs text-gray-700">
                  {run.warnings_count.toLocaleString()}
                </span>
              </div>
              <div className="min-w-16 lg:min-w-20 border border-gray-200 rounded-full px-1 py-0.5 flex items-center gap-1">
                <Bug className="h-3 w-3 text-red-500" />
                <span className="text-xs text-gray-700">
                  {run.comparisons_failed.toLocaleString()}
                </span>
              </div>
            </div>
            <div className="mt-2 flex justify-between items-center">
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-1">
                    {run.created_at && <CheckCircle className="h-3 w-3 text-green-400" />}
                    <span className="text-xs text-gray-700 cursor-default">
                      Initiated
                    </span>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="bottom" align="start" className="bg-gray-800">
                  {formatDate(run.created_at)}
                </TooltipContent>
              </Tooltip>
              <span className="text-xs">
                <ArrowRight className="h-3 w-3 text-gray-400" />
              </span>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-1">
                    {run.started_at ? 
                      <CheckCircle className="h-3 w-3 text-green-400" /> 
                      : run.created_at
                        ? <Clock className="h-3 w-3 text-gray-400" />
                        : <Loader2 className="h-2.5 w-2.5 text-gray-400 animate-spin" />
                    }
                    <span className="text-xs text-gray-700 cursor-default">
                      Started
                    </span>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="bottom" align="center" className="bg-gray-800">
                  {formatDate(run.started_at)} 
                  {run.created_at && run.started_at && (
                  <div className="text-xs">
                    Started in {formatTimeDifference(run.created_at, run.started_at)}.
                  </div>)}
                </TooltipContent>
              </Tooltip>
              <span className="text-xs">
                <ArrowRight className="h-3 w-3 text-gray-400" />
              </span>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="flex items-center gap-1">
                    {run.finished_at
                      ? <CheckCircle className="h-3 w-3 text-green-400" />
                      : run.started_at 
                        ? <Loader2 className="h-2.5 w-2.5 text-gray-400 animate-spin" />
                        : <Clock className="h-3 w-3 text-gray-400" />
                    }
                    <span className="text-xs text-gray-700 cursor-default">
                      Finished
                    </span>
                  </div>
                </TooltipTrigger>
                <TooltipContent side="bottom" align="end" className="bg-gray-800">
                  {formatDate(run.finished_at)}
                  {run.started_at && run.finished_at && (
                  <div className="text-xs">
                    Finished in {formatTimeDifference(run.started_at, run.finished_at)}.
                  </div>)}
                </TooltipContent>
              </Tooltip>
            </div>
            <div className="space-y-[1px] mt-1">
              <div className="flex justify-between items-center gap-1">
                <div className="text-xs text-gray-500">
                  Analyzed from: 
                </div>
                <div className="text-xs">
                  {publishedDate ? formatDate(publishedDate) : 'N/A'}
                </div>
              </div>
              <div className="flex justify-between items-center gap-1 -mt-1">
                <div className="text-xs text-gray-500">
                  Analyzed until: 
                </div>
                <div className="text-xs">
                  {run.last_published_date ? formatDate(run.last_published_date) : 'N/A'}
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
