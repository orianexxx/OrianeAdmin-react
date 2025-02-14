/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import useApi from "@/hooks/useApi";
import ImageWithProxy from "@/components/common/ImageWithProxy";
import { toast } from "sonner";

export default function MatchesList() {
  const api = useApi();
  const [matches, setMatches] = useState<any[]>([]);
  const [_loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 10;

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    setLoading(true);
    try {
      const response = await api.get.getAllMatches();
      setMatches(response);
    } catch (err) {
      console.error(err);
      toast.error("Error", { description: "Failed to fetch matches." });
    } finally {
      setLoading(false);
    }
  };

  const filteredMatches = matches.filter((match) =>
    match.protected_creator.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const paginatedMatches = filteredMatches.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  return (
    <div className="p-6 w-full">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold flex items-center gap-2">
          Matches
        </h1>
        <Input
          placeholder="Search matches..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-md"
        />
      </div>

      <div className="border rounded-lg overflow-x-auto w-full">
        <Table className="min-w-max w-full">
          <TableHeader className="bg-gray-50/80">
            <TableRow className="border-b">
              <TableHead className="text-center">Monitored</TableHead>
              <TableHead className="text-center">Watched</TableHead>
              <TableHead className="text-center">IG User</TableHead>
              <TableHead className="text-center">Oriane User</TableHead>
              <TableHead className="text-center">Watched</TableHead>
              <TableHead className="text-center">Created Date</TableHead>
              <TableHead className="text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedMatches.length > 0 ? (
              paginatedMatches.map((match) => (
                <TableRow key={match.id} className="border-b hover:bg-gray-50">
                  {/* Protected Content */}
                  <TableCell className="p-2 text-center">
                    <div className="flex flex-col items-center">
                      <ImageWithProxy
                        imageUrl={match.protected_image}
                        altText={match.protected_title}
                        className="h-16 w-16 rounded object-cover"
                      />
                      <span className="text-xs text-gray-500 truncate">
                        {match.protected_title}
                      </span>
                    </div>
                  </TableCell>

                  {/* Watched Content */}
                  <TableCell className="p-2 text-center">
                    <div className="flex flex-col items-center">
                      <ImageWithProxy
                        imageUrl={match.watched_image}
                        altText={match.watched_title}
                        className="h-16 w-16 rounded object-cover"
                      />
                      <span className="text-xs text-gray-500 truncate">
                        {match.watched_title}
                      </span>
                    </div>
                  </TableCell>

                  {/* Estimated Value */}
                  <TableCell className="p-2 text-center font-semibold text-green-600">
                    ${match.estimated_value.toLocaleString()}
                  </TableCell>

                  {/* Protected Creator */}
                  <TableCell className="p-2 text-center">
                    <Badge className="text-purple-600 bg-purple-100">
                      {match.protected_creator}
                    </Badge>
                  </TableCell>

                  {/* Watched Creator */}
                  <TableCell className="p-2 text-center">
                    <Badge className="text-blue-600 bg-blue-100">
                      {match.watched_creator}
                    </Badge>
                  </TableCell>

                  {/* Created Date */}
                  <TableCell className="p-2 text-center">
                    {match.created_date}
                  </TableCell>

                  {/* Status Dropdown */}
                  <TableCell className="p-2 text-center">
                    <Select value={match.status}>
                      <SelectTrigger className="w-32">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Pending">Pending</SelectItem>
                        <SelectItem value="Not a match">Not a match</SelectItem>
                        <SelectItem value="DM sent">DM sent</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center py-4 text-gray-500"
                >
                  No matches found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      <div className="flex justify-center w-full mt-4">
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              />
            </PaginationItem>
            <PaginationItem>
              <PaginationNext
                onClick={() => setCurrentPage((prev) => prev + 1)}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>
    </div>
  );
}
