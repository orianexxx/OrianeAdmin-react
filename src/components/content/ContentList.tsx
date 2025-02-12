/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@radix-ui/react-label";
import LoadingSpinner from "@/components/common/LoadingSpinner";
import { IconBrandInstagram } from "@tabler/icons-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Power, PowerOff } from "lucide-react";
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
import { toast } from "sonner";
import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip";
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

import useApi from "@/hooks/useApi";
import ImageWithProxy from "../common/ImageWithProxy";
import { Badge } from "../ui/badge";
import { BaseContent } from "@/types/content.types";

export default function ContentTable() {
  const { get, post, put } = useApi();
  const [searchTerm, setSearchTerm] = useState("");
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [username, setUsername] = useState("");
  const [selectedContent, setSelectedContent] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const rowsPerPage = 25;
  const [_noResults, setNoResults] = useState(false);
  const [activeTab, setActiveTab] = useState<"protected" | "watched">(
    (localStorage.getItem("activeTab") as "protected" | "watched") ||
      "protected"
  );

  const handleAddContent = async () => {
    setLoading(true);

    try {
      const mediaData = await get.getMediaInfoByUrl(url);
      console.log(mediaData);

      const mediaOrAd = mediaData?.media_or_ad;
      if (!mediaOrAd || !mediaOrAd.pk) {
        alert("No valid media found from the provided URL.");
        setLoading(false);
        return;
      }

      const contentToSave = {
        user_id: String(mediaOrAd?.user?.pk) || "",
        username: mediaOrAd?.user?.username || "",
        media_id: String(mediaOrAd.pk),
        media_type: mediaOrAd?.media_type || null,
        caption: mediaOrAd?.caption?.text || "",
        thumbnail_url: mediaOrAd?.image_versions2?.candidates?.[0]?.url || "",
        like_count: mediaOrAd?.like_count || 0,
        comment_count: mediaOrAd?.comment_count || 0,
        views_count: mediaOrAd?.view_count || 0,
        created_at: new Date(mediaOrAd?.taken_at * 1000).toISOString(),
        updated_at: new Date().toISOString(),
        video_url: mediaOrAd?.video_versions?.[0]?.url || null,
        duration: mediaOrAd?.video_duration || 0,
        play_count: mediaOrAd?.play_count || 0,
        share_count: mediaOrAd?.reshare_count || 0,
        ig_play_count: mediaOrAd?.ig_play_count || 0,
        fb_play_count: mediaOrAd?.fb_aggregated_like_count || 0,
        engagement_rate: mediaOrAd?.engagement_rate || null,
        coauthor_producers: mediaOrAd?.coauthor_producers || [],
        status: mediaOrAd?.status || "",
        protected_date: new Date().toISOString(),
        protected_by: username,
        last_updated: new Date().toISOString(),
        location_pk: mediaOrAd?.location?.pk || null,
        location_name: mediaOrAd?.location?.name || "",
        location_address: mediaOrAd?.location?.address || "",
        location_city: mediaOrAd?.location?.city || "",
        owner_pk: mediaOrAd?.owner?.pk || null,
        owner_username: mediaOrAd?.owner?.username || "",
        owner_full_name: mediaOrAd?.owner?.full_name || "",
        owner_is_private: mediaOrAd?.owner?.is_private || false,
        owner_is_verified: mediaOrAd?.owner?.is_verified || false,
        code: mediaOrAd?.code || "",
        usertag_user_pk: mediaOrAd?.usertags?.[0]?.user?.pk || null,
        usertag_user_username: mediaOrAd?.usertags?.[0]?.user?.username || "",
        usertag_user_full_name: mediaOrAd?.usertags?.[0]?.user?.full_name || "",
        usertag_position_x: mediaOrAd?.usertags?.[0]?.position?.x || 0,
        usertag_position_y: mediaOrAd?.usertags?.[0]?.position?.y || 0,
        usertag_categories:
          mediaOrAd?.usertags?.[0]?.categories?.length > 0
            ? mediaOrAd.usertags[0].categories
            : [],
        original_width: mediaOrAd?.original_width || 0,
        original_height: mediaOrAd?.original_height || 0,
        video_type: mediaOrAd?.video_versions?.[0]?.type || 0,
        video_width: mediaOrAd?.video_versions?.[0]?.width || 0,
        video_height: mediaOrAd?.video_versions?.[0]?.height || 0,
        clips_original_sound_title:
          mediaOrAd?.clips_metadata?.original_sound_title || "",
        clips_duration_ms: mediaOrAd?.clips_metadata?.duration_ms || 0,
        clips_audio_asset_id: mediaOrAd?.clips_metadata?.audio_asset_id || "",
        music_canonical_id: mediaOrAd?.music_metadata?.music_canonical_id || "",
        music_audio_type: mediaOrAd?.music_metadata?.audio_type || "",
        music_is_explicit: mediaOrAd?.music_metadata?.is_explicit || false,
        music_artist: mediaOrAd?.music_info?.artist || "",
        music_album: mediaOrAd?.music_info?.album || "",
        mezql_token: mediaOrAd?.mezql_token || "",
        integrity_review_decision: mediaOrAd?.integrity_review_decision || "",
        is_visual_reply_commenter_notice_enabled:
          mediaOrAd?.is_visual_reply_commenter_notice_enabled || false,
        video_dash_manifest: mediaOrAd?.video_dash_manifest || "",
        scrubber_spritesheet_info_candidates:
          JSON.stringify(mediaOrAd?.scrubber_spritesheet_info_candidates) || "",
      };

      const instagramUsers = await get.instagramUsers();
      const userExists = instagramUsers.some(
        (user: any) => user.username === username
      );

      if (!userExists) {
        toast.error("Error", {
          description: "This handle does not exist on the database.",
        });
        setLoading(false);
        return;
      }

      const existingContentResponse = await get.getAllProtectedContentById(
        String(mediaOrAd.pk)
      );
      console.log("Existing Content Response:", existingContentResponse);

      if (existingContentResponse && existingContentResponse.contents) {
        const existingContent = existingContentResponse.contents.find(
          (content: any) =>
            content.media_id === String(mediaOrAd.pk) &&
            content.protected_by === username
        );

        if (existingContent) {
          console.error(
            `Duplicate found: media_id=${mediaOrAd.pk}, protected_by=${username}`
          );
          toast.error("Error", {
            description:
              "This media has already been protected by this handle.",
          });
          setLoading(false);
          return;
        }
      }
      await post.createProtectedContent(contentToSave);

      const updatedData = await fetchProtectedContent();

      setData(updatedData);

      toast.success("Successful", {
        description: "Content added!",
      });
      await fetchProtectedContent();
      setUrl("");
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error adding content:", error);
      toast.error("Error", {
        description: `This content already exists for ${username}`,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleAddContent();
  };

  const fetchProtectedContent = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await get.fetchAllProtectedContent();
      console.log(response);

      const fetchedData = response.map((item: any) => {
        const coauthors =
          item.coauthor_producers?.map((coauthor: any) => ({
            username: coauthor.username,
            profileUrl: `https://www.instagram.com/${coauthor.username}`,
          })) || [];

        return {
          id: item.id,
          thumbnail: item.thumbnail_url,
          caption: item.caption || "No caption",
          engagement: {
            views: item.play_count || 0,
            comments: item.comment_count || 0,
            shares: item.reshare_count || 0,
            likes: item.like_count || 0,
          },
          igCreatedDate: new Date(item.created_at).toLocaleDateString(),
          protectedBy: item.protected_by,
          creators: [
            {
              username: item.username || "Unknown",
              profileUrl: `https://www.instagram.com/${item.username}`,
            },
            ...coauthors,
          ],
          nbAlerts: item.nb_alerts || 0,
          createdDate: new Date(item.protected_date).toISOString(),
          status: item.status || "Active",
          media_id: item.media_id || "",
          media_type: item.media_type || null,
          created_at: item.created_at || "",
          updated_at: item.updated_at || "",
          video_url: item.video_url || null,
          duration: item.video_duration || 0,
          play_count: item.play_count || 0,
          ig_play_count: item.ig_play_count || 0,
          fb_play_count: item.fb_aggregated_like_count || 0,
          engagement_rate: item.engagement_rate || null,
          location_pk: item.location?.pk || "",
          location_name: item.location?.name || "",
          location_address: item.location?.address || "",
          location_city: item.location?.city || "",
          owner_pk: item.owner?.pk || "",
          owner_username: item.owner?.username || "",
          owner_full_name: item.owner?.full_name || "",
          owner_is_private: item.owner?.is_private || false,
          owner_is_verified: item.owner?.is_verified || false,
          code: item.code || "",
          usertag_user_pk: item.usertags?.[0]?.user?.pk || "",
          usertag_user_username: item.usertags?.[0]?.user?.username || "",
          usertag_user_full_name: item.usertags?.[0]?.user?.full_name || "",
          usertag_position_x: item.usertags?.[0]?.position?.x || 0,
          usertag_position_y: item.usertags?.[0]?.position?.y || 0,
          usertag_categories:
            item.usertags?.[0]?.categories?.length > 0
              ? item.usertags[0].categories
              : [],
          original_width: item.original_width || 0,
          original_height: item.original_height || 0,
          video_type: item.video_versions?.[0]?.type || 0,
          video_width: item.video_versions?.[0]?.width || 0,
          video_height: item.video_versions?.[0]?.height || 0,
          clips_original_sound_title:
            item.clips_metadata?.original_sound_title || "",
          clips_duration_ms: item.clips_metadata?.duration_ms || 0,
          clips_audio_asset_id: item.clips_metadata?.audio_asset_id || "",
          music_canonical_id: item.music_metadata?.music_canonical_id || "",
          music_audio_type: item.music_metadata?.audio_type || "",
          music_is_explicit: item.music_metadata?.is_explicit || false,
          music_artist: item.music_info?.artist || "",
          music_album: item.music_info?.album || "",
          mezql_token: item.mezql_token || "",
          integrity_review_decision: item.integrity_review_decision || "",
          is_visual_reply_commenter_notice_enabled:
            item.is_visual_reply_commenter_notice_enabled || false,
          video_dash_manifest: item.video_dash_manifest || "",
          scrubber_spritesheet_info_candidates:
            JSON.stringify(item.scrubber_spritesheet_info_candidates) || "",
        };
      });

      const sortedData = fetchedData.sort(
        (
          a: { createdDate: string | number | Date },
          b: { createdDate: string | number | Date }
        ) =>
          new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime()
      );
      return sortedData;

      if (
        searchTerm &&
        sortedData.filter((item: { protectedBy: string }) =>
          item.protectedBy.toLowerCase().includes(searchTerm.toLowerCase())
        ).length === 0
      ) {
        setNoResults(true);
      }
    } catch (err) {
      console.error("Error fetching protected content:", err);
      setError("Failed to load protected content.");
      return [];
    } finally {
      setLoading(false);
    }
  };

  const fetchWatchedContent = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await get.fetchAllWatchedContent();
      console.log(response);

      const fetchedData = response.map((item: any) => {
        const coauthors =
          item.coauthor_producers?.map((coauthor: any) => ({
            username: coauthor.username,
            profileUrl: `https://www.instagram.com/${coauthor.username}`,
          })) || [];

        return {
          id: item.id,
          thumbnail: item.thumbnail_url,
          caption: item.caption || "No caption",
          engagement: {
            views: item.play_count || 0,
            comments: item.comment_count || 0,
            shares: item.reshare_count || 0,
            likes: item.like_count || 0,
          },
          igCreatedDate: new Date(item.created_at).toLocaleDateString(),
          protectedBy: item.watched_by,
          creators: [
            {
              username: item.owner_username || "Unknown",
              profileUrl: `https://www.instagram.com/${item.owner_username}`,
            },
            ...coauthors,
          ],
          nbAlerts: item.nb_alerts || 0,
          createdDate: new Date(item.last_updated).toISOString(),
          status: item.status || "Active",
          media_id: item.media_id || "",
          media_type: item.media_type || null,
          created_at: item.created_at || "",
          updated_at: item.updated_at || "",
          video_url: item.video_url || null,
          duration: item.video_duration || 0,
          play_count: item.play_count || 0,
          ig_play_count: item.ig_play_count || 0,
          fb_play_count: item.fb_aggregated_like_count || 0,
          engagement_rate: item.engagement_rate || null,
          location_pk: item.location?.pk || "",
          location_name: item.location?.name || "",
          location_address: item.location?.address || "",
          location_city: item.location?.city || "",
          owner_pk: item.owner?.pk || "",
          owner_username: item.owner?.username || "",
          owner_full_name: item.owner?.full_name || "",
          owner_is_private: item.owner?.is_private || false,
          owner_is_verified: item.owner?.is_verified || false,
          code: item.code || "",
          usertag_user_pk: item.usertags?.[0]?.user?.pk || "",
          usertag_user_username: item.usertags?.[0]?.user?.username || "",
          usertag_user_full_name: item.usertags?.[0]?.user?.full_name || "",
          usertag_position_x: item.usertags?.[0]?.position?.x || 0,
          usertag_position_y: item.usertags?.[0]?.position?.y || 0,
          usertag_categories:
            item.usertags?.[0]?.categories?.length > 0
              ? item.usertags[0].categories
              : [],
          original_width: item.original_width || 0,
          original_height: item.original_height || 0,
          video_type: item.video_versions?.[0]?.type || 0,
          video_width: item.video_versions?.[0]?.width || 0,
          video_height: item.video_versions?.[0]?.height || 0,
          clips_original_sound_title:
            item.clips_metadata?.original_sound_title || "",
          clips_duration_ms: item.clips_metadata?.duration_ms || 0,
          clips_audio_asset_id: item.clips_metadata?.audio_asset_id || "",
          music_canonical_id: item.music_metadata?.music_canonical_id || "",
          music_audio_type: item.music_metadata?.audio_type || "",
          music_is_explicit: item.music_metadata?.is_explicit || false,
          music_artist: item.music_info?.artist || "",
          music_album: item.music_info?.album || "",
          mezql_token: item.mezql_token || "",
          integrity_review_decision: item.integrity_review_decision || "",
          is_visual_reply_commenter_notice_enabled:
            item.is_visual_reply_commenter_notice_enabled || false,
          video_dash_manifest: item.video_dash_manifest || "",
          scrubber_spritesheet_info_candidates:
            JSON.stringify(item.scrubber_spritesheet_info_candidates) || "",
        };
      });

      const sortedData = fetchedData.sort(
        (
          a: { createdDate: string | number | Date },
          b: { createdDate: string | number | Date }
        ) =>
          new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime()
      );
      return sortedData;

      if (
        searchTerm &&
        sortedData.filter((item: { protectedBy: string }) =>
          item.protectedBy.toLowerCase().includes(searchTerm.toLowerCase())
        ).length === 0
      ) {
        setNoResults(true);
      }
    } catch (err) {
      console.error("Error fetching protected content:", err);
      setError("Failed to load protected content.");
      return [];
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (content: BaseContent) => {
    setSelectedContent(content);
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setSelectedContent(null);
  };

  const handleToggleStatus = async (content: BaseContent) => {
    if (!selectedContent) return;

    try {
      const updatedStatus =
        content.status === "Active" ? "Not Active" : "Active";
      if (activeTab === "protected") {
        await put.updateProtectedContentStatusById(
          selectedContent.id,
          updatedStatus
        );
      } else {
        await put.updateWatchedContentStatusById(
          selectedContent.id,
          updatedStatus
        );
      }

      toast.success("Success", {
        description: `Content status changed to "${updatedStatus}" successfully.`,
      });

      let updatedData = [];
      if (activeTab === "protected") {
        updatedData = await fetchProtectedContent();
      } else {
        updatedData = await fetchWatchedContent();
      }
      setData(updatedData);
      handleCloseDialog();
    } catch (error) {
      console.error("Error updating content status:", error);
      toast.error("Error", {
        description: "Failed to update content status. Please try again.",
      });
    }
  };

  const formatNumber = (num: number) => {
    if (num >= 1000 && num < 1000000) {
      return `${(num / 1000).toFixed(0)}K`;
    } else if (num >= 1000000) {
      return `${(num / 1000000).toFixed(0)}M`;
    }
    return num.toString();
  };

  const filteredProtectedData = Array.isArray(data)
    ? searchTerm.trim() === ""
      ? data
      : data.filter(
          (item) =>
            item.creators.some((creator: { username: string }) =>
              creator.username.toLowerCase().includes(searchTerm.toLowerCase())
            ) || item.caption.toLowerCase().includes(searchTerm.toLowerCase())
        )
    : [];

  const filteredWatchedData = Array.isArray(data)
    ? searchTerm.trim() === ""
      ? data
      : data.filter(
          (item) =>
            item.creators.some((creator: { username: string }) =>
              creator.username.toLowerCase().includes(searchTerm.toLowerCase())
            ) || item.caption.toLowerCase().includes(searchTerm.toLowerCase())
        )
    : [];
  const paginatedProtectedData = Array.isArray(filteredProtectedData)
    ? filteredProtectedData.slice(
        (currentPage - 1) * rowsPerPage,
        currentPage * rowsPerPage
      )
    : [];

  const paginatedWatchedData = Array.isArray(filteredProtectedData)
    ? filteredWatchedData.slice(
        (currentPage - 1) * rowsPerPage,
        currentPage * rowsPerPage
      )
    : [];

  const totalPages =
    activeTab === "protected"
      ? Math.ceil(filteredProtectedData.length / rowsPerPage)
      : Math.ceil(filteredWatchedData.length / rowsPerPage);

  useEffect(() => {
    const loadContent = async () => {
      setLoading(true);
      setError("");

      try {
        let content =
          activeTab === "protected"
            ? await fetchProtectedContent()
            : await fetchWatchedContent();

        if (!content || !Array.isArray(content)) content = []; // Asegura que sea un array válido

        setData(content);
        setNoResults(
          searchTerm.trim() !== "" &&
            content.filter((item: { protectedBy: string; watchedBy: string }) =>
              activeTab === "protected"
                ? item.protectedBy
                    ?.toLowerCase()
                    .includes(searchTerm.toLowerCase())
                : item.watchedBy
                    ?.toLowerCase()
                    .includes(searchTerm.toLowerCase())
            ).length === 0
        );
      } catch (err) {
        setError("Failed to load content.");
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    loadContent();
  }, [searchTerm, activeTab]);

  return (
    <div className="p-6 w-full">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold mb-6">
          {activeTab === "protected" ? "Protected Content" : "Watched Content"}
        </h1>
        <div className="flex gap-3">
          <Button
            className="bg-purple-500 hover:bg-purple-600"
            onClick={() => setIsModalOpen(true)}
          >
            Add Content
          </Button>
        </div>
      </div>

      {selectedContent && (
        <AlertDialog open={isDialogOpen} onOpenChange={handleCloseDialog}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure?</AlertDialogTitle>
              {selectedContent.status === "Active" ? (
                <AlertDialogDescription>
                  Do you really want to deactivate this media from{" "}
                  <strong>{selectedContent.protectedBy}</strong>?
                </AlertDialogDescription>
              ) : (
                <AlertDialogDescription>
                  Do you want to activate this media from{" "}
                  <strong>{selectedContent.protectedBy}</strong>?
                </AlertDialogDescription>
              )}
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel onClick={handleCloseDialog}>
                Cancel
              </AlertDialogCancel>
              {selectedContent.status === "Active" ? (
                <AlertDialogAction
                  className="bg-red-500 hover:bg-red-600 text-white"
                  onClick={() => handleToggleStatus(selectedContent)}
                >
                  Confirm
                </AlertDialogAction>
              ) : (
                <AlertDialogAction
                  className="bg-green-500 hover:bg-green-600 text-white"
                  onClick={() => handleToggleStatus(selectedContent)}
                >
                  Confirm
                </AlertDialogAction>
              )}
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}

      {isModalOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-white rounded-lg shadow-lg w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-right">
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-gray-500 hover:text-gray-700"
              >
                &times;
              </button>
            </div>
            <h2 className="text-lg font-semibold text-center mb-4">
              Add Instagram Content
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label
                  htmlFor="instagram-url"
                  className="text-sm font-medium text-gray-700"
                >
                  Instagram Post URL
                </Label>
                <div className="relative">
                  <Input
                    id="instagram-url"
                    type="url"
                    placeholder="https://www.instagram.com/p/..."
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  />
                  <IconBrandInstagram className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                </div>
                <div className="space-y-2">
                  <Label
                    htmlFor="username"
                    className="text-sm font-medium text-gray-700"
                  >
                    Username
                  </Label>
                  <Input
                    id="username"
                    type="text"
                    placeholder="Enter username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="pl-3 pr-4 py-2 w-full border border-gray-300 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>
              <Button
                type="submit"
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold py-2 px-4 rounded-md hover:from-purple-600 hover:to-pink-600 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50 transition-all duration-300"
              >
                Add Content
              </Button>
              <p className="text-center text-sm text-gray-500">
                Paste the URL of the Instagram post you want to add
              </p>
            </form>
          </div>
        </div>
      )}

      {/* 🔴 Selector de Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          setActiveTab(value as "protected" | "watched");
          localStorage.setItem("activeTab", value);
        }}
        className="w-full"
      >
        <TabsList className="flex gap-4 mb-4 max-w-[200px]">
          <TabsTrigger value="protected">Protected</TabsTrigger>
          <TabsTrigger value="watched">Watched</TabsTrigger>
        </TabsList>

        {/* 🔴 Protected Content Table */}
        <TabsContent value="protected">
          <div className="flex justify-between items-center mb-6">
            <Input
              placeholder="Search content..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
            <span className="text-sm text-gray-500">
              {filteredProtectedData.length} records
            </span>
          </div>

          {loading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 z-50">
              <div className="flex flex-col items-center">
                <LoadingSpinner />
                <p className="text-primary font-medium mt-2">
                  Loading content...
                </p>
              </div>
            </div>
          ) : error ? (
            <p className="text-red-500">{error}</p>
          ) : filteredProtectedData.length === 0 && searchTerm.trim() !== "" ? (
            <p className="text-center text-gray-500">
              No results found for "{searchTerm}"
            </p>
          ) : Array.isArray(paginatedProtectedData) &&
            paginatedProtectedData.length > 0 ? (
            <div className="border rounded-lg overflow-x-auto w-full">
              <div className="flex-1">
                <Table className="min-w-max w-full">
                  <TableHeader className="bg-gray-50/80">
                    <TableRow className="border-b">
                      <TableHead className="text-center">Thumbnail</TableHead>
                      <TableHead className="text-center">
                        IG Engagement
                      </TableHead>
                      <TableHead className="text-center">
                        IG Created date
                      </TableHead>
                      <TableHead className="text-center">IG User</TableHead>
                      <TableHead className="text-center">Oriane User</TableHead>
                      <TableHead className="text-center">Nb Alerts</TableHead>
                      <TableHead className="text-center">
                        Created Date
                      </TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead className="text-center">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedProtectedData.map((item) => (
                      <TableRow key={item.id} className="hover:bg-gray-50">
                        <TableCell className="py-4 text-center align-middle">
                          <div className="flex flex-col items-center justify-center space-y-4 max-w-[70px] mx-auto">
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger>
                                  <div
                                    className="relative w-full max-w-[70px] h-[120px] aspect-square rounded-lg overflow-hidden items-center justify-center bg-gray-50 border-gray-600 border-2"
                                    onClick={() =>
                                      window.open(
                                        `https://www.instagram.com/reel/${item.code}`,
                                        "_blank"
                                      )
                                    }
                                  >
                                    <ImageWithProxy
                                      imageUrl={item.thumbnail}
                                      altText={item.caption}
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
                                </TooltipTrigger>
                                <TooltipContent
                                  className="bg-gray-800 max-w-[250px]"
                                  data-side="right"
                                >
                                  <p className="text-sm text-white">
                                    {item.caption}
                                  </p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>
                        </TableCell>
                        <TableCell className="text-left align-middle">
                          <div className="flex flex-col justify-center items-center h-full">
                            <div className="space-y-1 text-left">
                              <p className="font-semibold">
                                {formatNumber(item.engagement.views)} views
                              </p>
                              <p className="font-semibold">
                                {formatNumber(item.engagement.comments)}{" "}
                                comments
                              </p>
                              <p className="font-semibold">
                                {formatNumber(item.engagement.shares)} shares
                              </p>
                              <p className="font-semibold">
                                {formatNumber(item.engagement.likes)} likes
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          {item.igCreatedDate}
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex flex-col items-center justify-center space-y-2">
                            {item.creators.map(
                              (
                                creator: {
                                  username: string;
                                  profileUrl: string;
                                },
                                index: number
                              ) => (
                                <Badge
                                  key={index}
                                  className="px-2 py-1 rounded-full bg-[#405de6] hover:bg-blue-300 text-white border-1 border-black"
                                >
                                  <a
                                    href={creator.profileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-medium"
                                  >
                                    @{creator.username}
                                  </a>
                                </Badge>
                              )
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge className="px-2 py-1 rounded-full bg-primary text-white border-1 border-black hover:bg-purple-300">
                            <a
                              href={`/users?filter=${item.protectedBy}`}
                              className="text-white font-medium"
                            >
                              {item.protectedBy}
                            </a>
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          {item.nbAlerts}
                        </TableCell>
                        <TableCell className="text-center">
                          {new Date(item.createdDate).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-center">
                          {item.status}
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="relative">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleOpenDialog(item)}
                              className={`${
                                item.status === "Active"
                                  ? "text-green-500"
                                  : "text-red-500"
                              } hover:text-opacity-80`}
                            >
                              {item.status === "Active" ? (
                                <PowerOff className="w-5 h-5" />
                              ) : (
                                <Power className="w-5 h-5" />
                              )}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="flex justify-center w-full bg-gray-50 sticky bottom-0 z-10 shadow-md">
                <Pagination>
                  <PaginationContent>
                    {/* Botón Anterior */}
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        onClick={() =>
                          setCurrentPage((prev) => Math.max(prev - 1, 1))
                        }
                        className={
                          currentPage === 1
                            ? "cursor-not-allowed opacity-50"
                            : ""
                        }
                      >
                        Previous
                      </PaginationPrevious>
                    </PaginationItem>

                    {/* Páginas dinámicas */}
                    {Array.from({ length: totalPages }).map((_, index) => {
                      const pageNumber = index + 1;

                      if (
                        pageNumber === 1 ||
                        pageNumber === totalPages ||
                        (pageNumber >= currentPage - 2 &&
                          pageNumber <= currentPage + 2)
                      ) {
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

                      if (
                        (pageNumber === 2 && currentPage > 4) ||
                        (pageNumber === totalPages - 1 &&
                          currentPage < totalPages - 3)
                      ) {
                        return (
                          <PaginationItem key={`ellipsis-${pageNumber}`}>
                            <PaginationEllipsis />
                          </PaginationItem>
                        );
                      }

                      return null;
                    })}

                    {/* Botón Siguiente */}
                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        onClick={() =>
                          setCurrentPage((prev) =>
                            Math.min(prev + 1, totalPages)
                          )
                        }
                        className={
                          currentPage === totalPages
                            ? "cursor-not-allowed opacity-50"
                            : ""
                        }
                      >
                        Next
                      </PaginationNext>
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            </div>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 z-50">
              <div className="flex flex-col items-center">
                <LoadingSpinner />
                <p className="text-primary font-medium mt-2">
                  Loading content...
                </p>
              </div>
            </div>
          )}

          <div className="mt-4 text-right text-sm text-gray-500">
            Sum :{" "}
            {filteredProtectedData.reduce(
              (sum, item) => sum + item.nbAlerts,
              0
            )}
          </div>
        </TabsContent>

        {/* 🔵 Watched Content Table */}
        <TabsContent value="watched">
          <div className="flex justify-between items-center mb-6">
            <Input
              placeholder="Search content..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
            <span className="text-sm text-gray-500">
              {filteredWatchedData.length} records
            </span>
          </div>

          {loading ? (
            <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 z-50">
              <div className="flex flex-col items-center">
                <LoadingSpinner />
                <p className="text-primary font-medium mt-2">
                  Loading content...
                </p>
              </div>
            </div>
          ) : error ? (
            <p className="text-red-500">{error}</p>
          ) : filteredWatchedData.length === 0 && searchTerm.trim() !== "" ? (
            <p className="text-center text-gray-500">
              No results found for "{searchTerm}"
            </p>
          ) : Array.isArray(paginatedWatchedData) &&
            paginatedWatchedData.length > 0 ? (
            <div className="border rounded-lg overflow-x-auto w-full">
              <div className="flex-1">
                <Table className="min-w-max w-full">
                  <TableHeader className="bg-gray-50/80">
                    <TableRow className="border-b">
                      <TableHead className="text-center">Thumbnail</TableHead>
                      <TableHead className="text-center">
                        IG Engagement
                      </TableHead>
                      <TableHead className="text-center">
                        IG Created date
                      </TableHead>
                      <TableHead className="text-center">IG User</TableHead>
                      <TableHead className="text-center">Oriane User</TableHead>
                      <TableHead className="text-center">Nb Alerts</TableHead>
                      <TableHead className="text-center">
                        Created Date
                      </TableHead>
                      <TableHead className="text-center">Status</TableHead>
                      <TableHead className="text-center">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedWatchedData.map((item) => (
                      <TableRow key={item.id} className="hover:bg-gray-50">
                        <TableCell className="py-4 text-center align-middle">
                          <div className="flex flex-col items-center justify-center space-y-4 max-w-[70px] mx-auto">
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger>
                                  <div
                                    className="relative w-full max-w-[70px] h-[120px] aspect-square rounded-lg overflow-hidden items-center justify-center bg-gray-50 border-gray-600 border-2"
                                    onClick={() =>
                                      window.open(
                                        `https://www.instagram.com/reel/${item.code}`,
                                        "_blank"
                                      )
                                    }
                                  >
                                    <ImageWithProxy
                                      imageUrl={item.thumbnail}
                                      altText={item.caption}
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
                                </TooltipTrigger>
                                <TooltipContent
                                  className="bg-gray-800 max-w-[250px]"
                                  data-side="right"
                                >
                                  <p className="text-sm text-white">
                                    {item.caption}
                                  </p>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </div>
                        </TableCell>
                        <TableCell className="text-left align-middle">
                          <div className="flex flex-col justify-center items-center h-full">
                            <div className="space-y-1 text-left">
                              <p className="font-semibold">
                                {formatNumber(item.engagement.views)} views
                              </p>
                              <p className="font-semibold">
                                {formatNumber(item.engagement.comments)}{" "}
                                comments
                              </p>
                              <p className="font-semibold">
                                {formatNumber(item.engagement.shares)} shares
                              </p>
                              <p className="font-semibold">
                                {formatNumber(item.engagement.likes)} likes
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          {item.igCreatedDate}
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex flex-col items-center justify-center space-y-2">
                            {item.creators.map(
                              (
                                creator: {
                                  username: string;
                                  profileUrl: string;
                                },
                                index: number
                              ) => (
                                <Badge
                                  key={index}
                                  className="px-2 py-1 rounded-full bg-[#405de6] hover:bg-blue-300 text-white border-1 border-black"
                                >
                                  <a
                                    href={creator.profileUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="font-medium"
                                  >
                                    @{creator.username}
                                  </a>
                                </Badge>
                              )
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge className="px-2 py-1 rounded-full bg-primary text-white border-1 border-black hover:bg-purple-300">
                            <a
                              href={`/users?filter=${item.protectedBy}`}
                              className="text-white font-medium"
                            >
                              {item.protectedBy}
                            </a>
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center">
                          {item.nbAlerts}
                        </TableCell>
                        <TableCell className="text-center">
                          {new Date(item.createdDate).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="text-center">
                          {item.status}
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="relative">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleOpenDialog(item)}
                              className={`${
                                item.status === "Active"
                                  ? "text-green-500"
                                  : "text-red-500"
                              } hover:text-opacity-80`}
                            >
                              {item.status === "Active" ? (
                                <PowerOff className="w-5 h-5" />
                              ) : (
                                <Power className="w-5 h-5" />
                              )}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <div className="flex justify-center w-full bg-gray-50 sticky bottom-0 z-10 shadow-md">
                <Pagination>
                  <PaginationContent>
                    {/* Botón Anterior */}
                    <PaginationItem>
                      <PaginationPrevious
                        href="#"
                        onClick={() =>
                          setCurrentPage((prev) => Math.max(prev - 1, 1))
                        }
                        className={
                          currentPage === 1
                            ? "cursor-not-allowed opacity-50"
                            : ""
                        }
                      >
                        Previous
                      </PaginationPrevious>
                    </PaginationItem>

                    {Array.from({ length: totalPages }).map((_, index) => {
                      const pageNumber = index + 1;

                      if (
                        pageNumber === 1 ||
                        pageNumber === totalPages ||
                        (pageNumber >= currentPage - 2 &&
                          pageNumber <= currentPage + 2)
                      ) {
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

                      if (
                        (pageNumber === 2 && currentPage > 4) ||
                        (pageNumber === totalPages - 1 &&
                          currentPage < totalPages - 3)
                      ) {
                        return (
                          <PaginationItem key={`ellipsis-${pageNumber}`}>
                            <PaginationEllipsis />
                          </PaginationItem>
                        );
                      }

                      return null;
                    })}

                    {/* Botón Siguiente */}
                    <PaginationItem>
                      <PaginationNext
                        href="#"
                        onClick={() =>
                          setCurrentPage((prev) =>
                            Math.min(prev + 1, totalPages)
                          )
                        }
                        className={
                          currentPage === totalPages
                            ? "cursor-not-allowed opacity-50"
                            : ""
                        }
                      >
                        Next
                      </PaginationNext>
                    </PaginationItem>
                  </PaginationContent>
                </Pagination>
              </div>
            </div>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-75 z-50">
              <div className="flex flex-col items-center">
                <LoadingSpinner />
                <p className="text-primary font-medium mt-2">
                  Loading content...
                </p>
              </div>
            </div>
          )}

          <div className="mt-4 text-right text-sm text-gray-500">
            Sum :{" "}
            {filteredWatchedData.reduce((sum, item) => sum + item.nbAlerts, 0)}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
