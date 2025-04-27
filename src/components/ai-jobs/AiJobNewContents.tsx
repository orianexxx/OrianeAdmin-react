import { useEffect, useState } from "react";
import { BarChart2, Loader2 } from "lucide-react";
import useApi from "@/hooks/useApi";

interface AiJobNewContentsProps {
  jobId: string;
  setAiJobNewContents: React.Dispatch<React.SetStateAction<Record<string, number>>>;
}

export function AiJobNewContents({ jobId, setAiJobNewContents }: AiJobNewContentsProps) {
  const { get } = useApi();
  const [isLoading, setIsLoading] = useState(true);
  const [newContents, setNewContents] = useState<number>(0);

  useEffect(() => {
    setIsLoading(true);
    get.aiJobNewContents(jobId).then((data) => {
      setNewContents(data.total);
      setAiJobNewContents((prev) => ({
        ...prev,
        [jobId]: data.total
      }));
      setIsLoading(false);
    });
  }, [jobId]);

  return (
    <div className="pt-1 w-full text-start flex items-center">
      <span className="text-xs text-start text-gray-700 py-1 font-mono font-medium">
        New contents:
      </span>
      {isLoading 
        ? <Loader2 className="h-4 w-4 text-gray-400 ml-2 -mt-1 animate-spin" />
        : <BarChart2 className="h-4 w-4 text-gray-400 ml-2 -mt-1" />
      }
      <span className="text-sm ml-1 text-gray-600 font-semibold -mt-0.5">
        {isLoading ? '' : newContents?.toLocaleString()} 
        <span className="text-xs  text-gray-800 font-normal pl-1">
          {isLoading ? 'Loading new contents...' : 'new videos ready to be analyzed'}
        </span>
      </span>
    </div>
  );
}


