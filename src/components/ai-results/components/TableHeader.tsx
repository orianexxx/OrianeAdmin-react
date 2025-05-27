import { ArrowDown } from "lucide-react";
import { TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface TableHeaderProps {
  order: 'asc' | 'desc' | null;
  setOrder: (order: 'asc' | 'desc' | null) => void;
  sortBy: string;
  setSortBy: (sortBy: string) => void;
}

export function TableHeaderComponent({ order, setOrder, sortBy, setSortBy }: TableHeaderProps) {
  const handleSortClick = (sortBy: string) => {
    const newOrder = order === 'asc' ? 'desc' : 'asc';
    setOrder(newOrder);
    setSortBy(sortBy);
  };

  return (
    <TableHeader className="bg-gray-50/80">
      <TableRow className="border-b">
        <TableHead className="text-center p-4 font-medium text-gray-500 min-w-40">
          Job ID
        </TableHead>
        <TableHead className="text-center p-4 font-medium text-gray-500 min-w-40">
          Monitored
        </TableHead>
        <TableHead className="text-center p-4 font-medium text-gray-500 min-w-44">
          Watched
        </TableHead>
        <TableHead className="text-center p-4 font-medium text-gray-500 min-w-44">
          Monitored by
        </TableHead>
        <TableHead className="text-center p-4 font-medium text-gray-500 min-w-60">
          AI Model
        </TableHead>
        <TableHead 
          className="text-center p-4 font-medium text-gray-500 cursor-pointer hover:bg-gray-100"
          onClick={() => handleSortClick('similarity')}
        >
          <div className="flex items-center justify-center gap-1">
            Model Similarity
            <ArrowDown 
              className={`h-4 w-4 text-gray-500 ${
                order === 'asc' && sortBy === 'similarity' ? 'text-violet-600 rotate-180 mb-1' : 
                order === 'desc' && sortBy === 'similarity' ? 'text-violet-600' : ''
              }`} 
            />
          </div>
        </TableHead>
        <TableHead 
          className="text-center p-4 font-medium text-gray-500 cursor-pointer hover:bg-gray-100"
          onClick={() => handleSortClick('max_similarity')}
        >
          <div className="flex items-center justify-center gap-1">
            Max Videos Similarity
            <ArrowDown 
              className={`h-4 w-4 text-gray-500 ${
                order === 'asc' && sortBy === 'max_similarity' ? 'text-violet-600 rotate-180 mb-1' : 
                order === 'desc' && sortBy === 'max_similarity' ? 'text-violet-600' : ''
              }`} 
            />
          </div>
        </TableHead>
        <TableHead 
          className="text-center p-4 font-medium text-gray-500 cursor-pointer hover:bg-gray-100"
          onClick={() => handleSortClick('avg_similarity')}
        >
          <div className="flex items-center justify-center gap-1">
            Avg Videos Similarity
            <ArrowDown 
              className={`h-4 w-4 text-gray-500 ${
                order === 'asc' && sortBy === 'avg_similarity' ? 'text-violet-600 rotate-180 mb-1' : 
                order === 'desc' && sortBy === 'avg_similarity' ? 'text-violet-600' : ''
              }`} 
            />
          </div>
        </TableHead>
        <TableHead className="text-center p-4 font-medium text-gray-500 min-w-60">
          Matching Videos
        </TableHead>
        <TableHead 
          className="text-center p-4 font-medium text-gray-500 cursor-pointer hover:bg-gray-100"
          onClick={() => handleSortClick('created_at')}
        >
          <div className="flex items-center justify-center gap-1">
            Created At
            <ArrowDown 
              className={`h-4 w-4 text-gray-500 ${
                order === 'asc' && sortBy === 'created_at' ? 'text-violet-600 rotate-180 mb-1' : 
                order === 'desc' && sortBy === 'created_at' ? 'text-violet-600' : ''
              }`} 
            />
          </div>
        </TableHead>
        <TableHead className="text-center p-4 font-medium text-gray-500 min-w-28">
          Actions
        </TableHead>
      </TableRow>
    </TableHeader>
  );
}
