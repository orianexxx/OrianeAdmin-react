import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Power, PowerOff } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
} from "@/components/ui/alert-dialog";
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
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { formatNumber } from "@/lib/contentUtils";
import { Badge } from "../ui/badge";
import { BaseContent } from "@/types/content.types";
import { ContentTableProps } from "@/types/content.types";
import LoadingSpinner from "../common/LoadingSpinner";

export default function ContentTable({
  data,
  loading,
  activeTab,
  error,
  toggleStatus,
}: ContentTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedContent, setSelectedContent] = useState<BaseContent | null>(
    null
  );

  const rowsPerPage = 25;
  const totalPages = Math.ceil(data.length / rowsPerPage);
  const paginatedData = data.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  if (loading) return <LoadingSpinner />;

  const handleOpenDialog = (content: BaseContent) => {
    setSelectedContent(content);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedContent(null);
  };

  const handleToggleStatus = async () => {
    if (!selectedContent) return;
    try {
      await toggleStatus(selectedContent.media_id);
      toast.success("Success", {
        description: `Content status updated successfully.`,
      });
      handleCloseDialog();
    } catch (error) {
      console.error(error);
      toast.error("Error", {
        description: "Failed to update content status. Please try again.",
      });
    }
  };

  return (
    <div className="p-6 w-full">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">
          {activeTab === "protected" ? "Protected Content" : "Watched Content"}
        </h1>
        <Input
          placeholder="Search content..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
      </div>

      {selectedContent && (
        <AlertDialog open={isDialogOpen} onOpenChange={handleCloseDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Confirm Action</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to{" "}
                {selectedContent.status === "Active"
                  ? "deactivate"
                  : "activate"}{" "}
                this content?
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={handleCloseDialog}>
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                className={`${
                  selectedContent.status === "Active"
                    ? "bg-red-500 hover:bg-red-600"
                    : "bg-green-500 hover:bg-green-600"
                } text-white`}
                onClick={handleToggleStatus}
              >
                Confirm
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}

      <Tabs value={activeTab} className="w-full">
        <TabsList className="flex gap-4 mb-4">
          <TabsTrigger value="protected">Protected</TabsTrigger>
          <TabsTrigger value="watched">Watched</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab}>
          {loading ? (
            <p>Loading...</p>
          ) : error ? (
            <p className="text-red-500">{error}</p>
          ) : paginatedData.length === 0 ? (
            <p className="text-center text-gray-500">No records found</p>
          ) : (
            <div className="border rounded-lg overflow-x-auto">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow>
                    <TableHead className="text-center">Thumbnail</TableHead>
                    <TableHead className="text-center">Engagement</TableHead>
                    <TableHead className="text-center">IG Created</TableHead>
                    <TableHead className="text-center">IG User</TableHead>
                    <TableHead className="text-center">Oriane User</TableHead>
                    <TableHead className="text-center">Nb Alerts</TableHead>
                    <TableHead className="text-center">Created Date</TableHead>
                    <TableHead className="text-center">Status</TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedData.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="text-center">
                        <img
                          src={item.thumbnail_url}
                          alt="Thumbnail"
                          className="w-16 h-16 object-cover rounded"
                        />
                      </TableCell>
                      <TableCell className="text-center">
                        {formatNumber(item.play_count)} views
                      </TableCell>
                      <TableCell className="text-center">
                        {new Date(item.created_at).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge>@{item.username}</Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge>
                          {activeTab === "protected"
                            ? item.protected_by
                            : item.watched_by}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        {item.alerts || 0}
                      </TableCell>
                      <TableCell className="text-center">
                        {new Date(
                          item.source === "protected"
                            ? item.protected_date!
                            : item.watched_date!
                        ).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="text-center">
                        {item.status}
                      </TableCell>
                      <TableCell className="text-center">
                        <Button
                          variant="ghost"
                          size="icon"
                          className={
                            item.status === "Active"
                              ? "text-green-500"
                              : "text-red-500"
                          }
                          onClick={() => handleOpenDialog(item)}
                        >
                          {item.status === "Active" ? <PowerOff /> : <Power />}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  href="#"
                  onClick={() =>
                    setCurrentPage((prev) => Math.max(prev - 1, 1))
                  }
                  className={
                    currentPage === 1 ? "cursor-not-allowed opacity-50" : ""
                  }
                />
              </PaginationItem>

              <PaginationItem>
                <PaginationLink href="#" onClick={() => setCurrentPage(1)}>
                  1
                </PaginationLink>
              </PaginationItem>

              {currentPage > 4 && (
                <PaginationItem>
                  <PaginationEllipsis />
                </PaginationItem>
              )}

              {Array.from({ length: totalPages }).map((_, index) => {
                const pageNumber = index + 1;
                if (pageNumber === 1 || pageNumber === totalPages) return null;

                if (Math.abs(pageNumber - currentPage) <= 2) {
                  return (
                    <PaginationItem key={pageNumber}>
                      <PaginationLink
                        href="#"
                        onClick={(e) => {
                          e.preventDefault();
                          setCurrentPage(pageNumber);
                        }}
                        className={
                          currentPage === pageNumber
                            ? "font-bold text-blue-600"
                            : ""
                        }
                      >
                        {pageNumber}
                      </PaginationLink>
                    </PaginationItem>
                  );
                }

                return null;
              })}

              {currentPage < totalPages - 3 && (
                <PaginationItem>
                  <PaginationEllipsis />
                </PaginationItem>
              )}

              {totalPages > 1 && (
                <PaginationItem>
                  <PaginationLink
                    href="#"
                    onClick={() => setCurrentPage(totalPages)}
                  >
                    {totalPages}
                  </PaginationLink>
                </PaginationItem>
              )}

              <PaginationItem>
                <PaginationNext
                  href="#"
                  onClick={() =>
                    setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                  }
                  className={
                    currentPage === totalPages
                      ? "cursor-not-allowed opacity-50"
                      : ""
                  }
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </TabsContent>
      </Tabs>
    </div>
  );
}
