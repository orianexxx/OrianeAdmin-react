import { TableHead, TableHeader, TableRow } from "@/components/ui/table";

export function TableHeaderComponent() {
  return (
    <TableHeader className="bg-gray-50/80">
      <TableRow className="border-b">
        <TableHead className="text-center p-4 font-medium text-gray-500">
          Job ID
        </TableHead>
        <TableHead className="text-center p-4 font-medium text-gray-500">
          Monitored
        </TableHead>
        <TableHead className="text-center p-4 font-medium text-gray-500">
          Watched
        </TableHead>
        <TableHead className="text-center p-4 font-medium text-gray-500">
          Monitored by
        </TableHead>
        <TableHead className="text-center p-4 font-medium text-gray-500">
          Similarity
        </TableHead>
        <TableHead className="text-center p-4 font-medium text-gray-500">
          Frames Similarity
        </TableHead>
        <TableHead className="text-center p-4 font-medium text-gray-500">
          Matching moments
        </TableHead>
        <TableHead className="text-center p-4 font-medium text-gray-500">
          AI Model
        </TableHead>
        <TableHead className="text-center p-4 font-medium text-gray-500">
          Created date
        </TableHead>
        <TableHead className="text-center p-4 font-medium text-gray-500">
          Actions
        </TableHead>
      </TableRow>
    </TableHeader>
  );
}
