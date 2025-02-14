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

  useEffect(() => {
    console.log("🟢 Matches updated in state:", matches);
  }, [matches]);

  const fetchMatches = async () => {
    setLoading(true);
    try {
      const response = await api.get.getAllMatches();
      console.log("🟢 Matches API Response:", response);

      if (!response || !Array.isArray(response)) {
        console.error("❌ API response is invalid:", response);
        return;
      }

      const [protectedData, watchedData] = await Promise.all([
        api.get.fetchAllProtectedContent(),
        api.get.fetchAllWatchedContent(),
      ]);

      console.log(protectedData);
      console.log(watchedData);

      if (!protectedData || !watchedData) {
        console.error("❌ protectedData or watchedData is undefined");
        return;
      }

      // Mapear los datos con la información correcta
      const formattedMatches = response.map((match: any) => {
        const protectedContent = protectedData.find(
          (item: any) => item.id === match.protected_id
        );
        const watchedContent = watchedData.find(
          (item: any) => item.id === match.watched_id
        );

        return {
          id: match.id,
          protected: {
            image: protectedContent?.thumbnail_url || "",
            title: protectedContent?.caption || "No title",
            user: protectedContent?.username || "Unknown",
            mediaId: protectedContent?.media_id || "",
            code: protectedContent?.code || "",
            quality: match.protected_quality || "N/A",
            duration: match.protected_duration_in_sec || "N/A",
            frames: match.protected_frames || "N/A",
          },
          watched: {
            image: watchedContent?.thumbnail_url || "",
            title: watchedContent?.caption || "No title",
            user: watchedContent?.owner_username || "Unknown",
            mediaId: watchedContent?.media_id || "",
            code: watchedContent?.code || "",
            quality: match.watched_quality || "N/A",
            duration: match.watched_duration_in_sec || "N/A",
            frames: match.watched_frames || "N/A",
          },
          analyzed: {
            video_similarity: match.video_similarity || 0,
            analyzed_frames: match.analyzed_frames || 0,
            time_to_process: match.time_to_process_in_sec || 0,
          },
          created_at: match.created_at
            ? new Date(match.created_at).toLocaleString()
            : "Unknown date",
        };
      });
      console.log("🛠 Formatted Matches:", formattedMatches);
      setMatches(formattedMatches);
    } catch (err) {
      console.error("❌ Error fetching matches:", err);
      toast.error("Error", { description: "Failed to fetch matches." });
    } finally {
      setLoading(false);
    }
  };

  const filteredMatches = matches.filter((match) =>
    match.protected.user.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const paginatedMatches = filteredMatches.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage
  );

  return (
    <>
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
                <TableHead className="text-center">Oriane User</TableHead>
                <TableHead className="text-center">IG User</TableHead>
                <TableHead className="text-center">Video Similarity</TableHead>
                <TableHead className="text-center">Analyzed Frames</TableHead>
                <TableHead className="text-center">Time to Process</TableHead>
                <TableHead className="text-center">Created Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.isArray(paginatedMatches) &&
              paginatedMatches.length > 0 ? (
                paginatedMatches.map((match) => (
                  <TableRow
                    key={match.id}
                    className="border-b hover:bg-gray-50"
                  >
                    <TableCell className="p-2 text-center">
                      <div
                        className="relative w-full max-w-[70px] h-[120px] aspect-square rounded-lg overflow-hidden items-center justify-center bg-gray-50 border-gray-600 border-2"
                        onClick={() =>
                          window.open(
                            `https://www.instagram.com/reel/${match.protected.code}`,
                            "_blank"
                          )
                        }
                      >
                        <ImageWithProxy
                          imageUrl={match.protected.image}
                          altText={match.protected.caption}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute top-[-5px] left-1/2 transform -translate-x-1/2 bg-gray-700 rounded-full w-2 h-2 z-10"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="bg-white rounded-full p-1">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-4 w-4 text-gray-700"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                            >
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="p-2 text-center">
                      <div
                        className="relative w-full max-w-[70px] h-[120px] aspect-square rounded-lg overflow-hidden items-center justify-center bg-gray-50 border-gray-600 border-2"
                        onClick={() =>
                          window.open(
                            `https://www.instagram.com/reel/${match.watched.code}`,
                            "_blank"
                          )
                        }
                      >
                        <ImageWithProxy
                          imageUrl={match.watched.image}
                          altText={match.watched.caption}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute top-[-5px] left-1/2 transform -translate-x-1/2 bg-gray-700 rounded-full w-2 h-2 z-10"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="bg-white rounded-full p-1">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              className="h-4 w-4 text-gray-700"
                              viewBox="0 0 24 24"
                              fill="currentColor"
                            >
                              <path d="M8 5v14l11-7z" />
                            </svg>
                          </div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="p-2 text-center">
                      {match.protected.user}
                    </TableCell>
                    <TableCell className="p-2 text-center">
                      {match.watched.user}
                    </TableCell>
                    <TableCell className="p-2 text-center">
                      {match.analyzed.video_similarity?.toFixed(2)}%
                    </TableCell>
                    <TableCell className="p-2 text-center">
                      {match.analyzed.analyzed_frames}
                    </TableCell>
                    <TableCell className="p-2 text-center">
                      {match.analyzed.time_to_process?.toFixed(2)}s
                    </TableCell>
                    <TableCell className="p-2 text-center">
                      {match.created_at}
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={8}
                    className="text-center py-4 text-gray-500"
                  >
                    No matches found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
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
    </>
  );
}
