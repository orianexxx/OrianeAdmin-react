import { AlertCircle } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ContentTableRow } from "./ContentTableRow";
import { BaseContent } from "@/types/content.types";
import { ContentTableSkeleton } from "./ContentTableSkeleton";
import { ContentTableSkeleton2 } from "./ContentTableSkeleton2";

interface ContentTableProps {
  type: "monitored" | "watched";
  data: BaseContent[];
  onUserClick: (username: string) => void;
  onRefresh: (content: BaseContent) => void;
  refreshingContentCode: string | null;
  loading?: boolean;
  onDelete: (id: string) => Promise<void>;
  onDeleteRefresh: () => void;
}

export function ContentTable({
  type,
  data,
  onUserClick,
  onRefresh,
  refreshingContentCode,
  loading = false,
  onDelete,
  onDeleteRefresh,
}: ContentTableProps) {
  return (
    <div className="border rounded-lg overflow-x-auto w-full">
      <div className="flex-1">
        <Table className="min-w-max w-full">
          <TableHeader className="bg-gray-50/80">
            <TableRow className="border-b">
              <TableHead className="text-center">Reel</TableHead>
              <TableHead className="text-center">IG Engagement</TableHead>
              <TableHead className="text-center">IG Published Date</TableHead>
              <TableHead className="text-center">IG User</TableHead>
              {type === "monitored" && (
                <TableHead className="text-center">Oriane User</TableHead>
              )}
              <TableHead className="text-center">Type</TableHead>
              <TableHead className="text-center">Nb Alerts</TableHead>
              <TableHead className="text-center">Added Date</TableHead>
              <TableHead className="text-center">Status</TableHead>
              <TableHead className="text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && type === "monitored" ? (
              <ContentTableSkeleton limit={25} />
            ) : loading && type === "watched" ? (
              <ContentTableSkeleton2 limit={25} />
            ) : data.length > 0 ? (
              data.map((item) => (
                <ContentTableRow
                  key={item.id}
                  item={item}
                  onUserClick={onUserClick}
                  type={type}
                  onRefresh={onRefresh}
                  refreshingContentCode={refreshingContentCode}
                  onDelete={onDelete}
                  onDeleteRefresh={onDeleteRefresh}
                />
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={type === "monitored" ? 10 : 9}
                  className="text-center py-8 text-gray-500"
                >
                  <div className="flex flex-col items-center gap-2">
                    <AlertCircle className="h-8 w-8 text-gray-400" />
                    <p>No content found</p>
                    <p className="text-sm text-gray-400">
                      Try adjusting your search
                    </p>
                  </div>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
