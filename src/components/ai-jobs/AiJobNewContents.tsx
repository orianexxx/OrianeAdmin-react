import { useEffect, useState } from "react";
import { BarChart2, Loader2 } from "lucide-react";
import useApi from "@/hooks/useApi";

interface AiJobNewContentsProps {
  jobId: string;
}

export function AiJobNewContents({ jobId }: AiJobNewContentsProps) {
  const { get } = useApi();
  const [isLoading, setIsLoading] = useState(true);
  const [newContents, setNewContents] = useState<number>(0);

  useEffect(() => {
    setIsLoading(true);
    get.aiJobNewContents(jobId).then((data) => {
      setNewContents(data.total);
      setIsLoading(false);
    });
  }, [jobId]);

  return (
    <div className="pt-1 w-full text-start flex items-center">
      <span className="text-xs text-start text-gray-700 py-1 font-mono font-medium">
        New contents:
      </span>
      <BarChart2 className="h-4 w-4 text-gray-400 ml-2 -mt-1" />
      <span className="text-sm ml-2 text-gray-800 font-semibold -mt-0.5">
        {isLoading ? <Loader2 className="h-4 w-4 text-gray-400 ml-2 -mt-1 animate-spin" /> : newContents?.toLocaleString()} <span className="text-xs font-normal">new videos ready to be analyzed</span>
      </span>
    </div>
  );
}


