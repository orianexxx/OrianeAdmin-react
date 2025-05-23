import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

interface ContentSearchProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
}

export function ContentSearch({
  searchTerm,
  onSearchChange,
}: ContentSearchProps) {
  return (
    <div className="relative w-96">
      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-500" />
      <Input
        type="text"
        placeholder="Search content..."
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
        className="pl-10"
      />
    </div>
  );
}
