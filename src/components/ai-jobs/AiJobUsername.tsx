import { useEffect, useState } from "react";
import { Instagram, Loader2 } from "lucide-react";
import useApi from '@/hooks/useApi';

interface AiJobUsernameProps {
  jobId: string;
}

export function AiJobUsername({ jobId }: AiJobUsernameProps) {
  const { get } = useApi();
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    get.aiJobUsername(jobId).then((username) => {
      setUsername(username);
      setLoading(false);
    });
  }, [jobId]);
  
  return (
    <a href={`https://www.instagram.com/${username}`} target="_blank" rel="noopener noreferrer">
      <div className="flex items-center justify-start">
        <div className="bg-violet-100 p-1 rounded-lg">
          {loading 
          ? <Loader2 className="h-4 w-4 animate-spin" />
          : <Instagram className="h-4 w-4 text-violet-600" />
        }
      </div>
      <span className="font-mono text-xs text-violet-600 ml-2 pt-0.5">
          {loading ? "Loading username..." : username}
        </span>
      </div>
    </a>
  )
}

