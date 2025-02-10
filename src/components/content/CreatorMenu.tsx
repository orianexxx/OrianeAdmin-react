/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useState } from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Heart,
  MessageCircle,
  Grid,
  Film,
  Eye,
  Lock,
  LockOpen,
} from "lucide-react";
import useApi from "@/hooks/useApi";
import { InstagramProfile } from "@/types/database.types";
import { ITEMS_PER_PAGE } from "@/constants";
import ImageWithProxy from "../common/ImageWithProxy";
import MediaModal from "./MediaModal";
import LoadingSpinner from "../common/LoadingSpinner";

interface UserContent {
  id: string;
  pk: string;
  media_id: string;
  thumbnail_url: string;
  like_count: number;
  view_count: number;
  share_count: number;
  play_count: number;
  ig_play_count: number;
  fb_play_count: number;
  comment_count: number;
  created_at: string;
  caption: string;
  location: any;
  video_url: string;
  status: string;
  media_type: number;
  is_protected: boolean;
}

export default function ProfileMenu({ username }: { username: string }) {
  const { get, post } = useApi();
  const [profile, setProfile] = useState<InstagramProfile | null>(null);
  const [posts, setPosts] = useState<UserContent[]>([]);
  const [reels, setReels] = useState<UserContent[]>([]);
  const [selectedContents, setSelectedContents] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, _setLoading] = useState(false);
  const [loadingPosts, setLoadingPosts] = useState(false);
  const [loadingReels, setLoadingReels] = useState(false);
  const [activeTab, setActiveTab] = useState<"posts" | "reels">("posts");
  const [totalContents, _setTotalContents] = useState(0);
  const [nextPageId, setNextPageId] = useState<string | null>(null);
  const [selectedPost, setSelectedPost] = useState<UserContent | null>(null);

  const fetchProfile = async () => {
    try {
      const data = await get.instagramUsers(username);
      setProfile(data as InstagramProfile);
    } catch (error) {
      console.error("Error fetching profile:", error);
    }
  };

  const fetchContent = async (pageId?: string) => {
    if (!profile?.user_id) {
      console.error("Profile or user ID is not available.");
      return;
    }

    try {
      setLoadingPosts(true);

      const mediaData = await get.getUserMedias(profile.user_id, pageId);
      const items = mediaData?.response?.items || [];
      const nextId = mediaData?.response?.next_max_id || null;

      const protectedData = await get.getAllProtectedContentById(
        profile.user_id
      );
      const protectedIds = protectedData.contents.map((item: any) =>
        String(item.media_id)
      );

      const mappedContent = items.map((item: any) => ({
        id: item.id,
        media_id: String(item.pk),
        thumbnail_url:
          item.image_versions2?.candidates[0]?.url || "/placeholder.svg",
        like_count: item.like_count,
        comment_count: item.comment_count,
        share_count: item.share_count,
        created_at: new Date(item.taken_at * 1000).toISOString(),
        caption: item.caption?.text || "",
        status: item.caption?.status || "",
        location: item.location,
        video_url: item.video_url || null,
        media_type: item.media_type,
        is_protected: protectedIds.includes(String(item.pk)),
      }));

      setPosts((prevPosts) => {
        const uniqueNewPosts = mappedContent.filter(
          (newPost: any) =>
            !prevPosts.some(
              (existingPost) => existingPost.media_id === newPost.media_id
            )
        );
        return [...prevPosts, ...uniqueNewPosts];
      });

      setNextPageId(nextId);
    } catch (error) {
      console.error("Error fetching content:", error);
    } finally {
      setLoadingPosts(false);
    }
  };

  const fetchClips = async (pageId?: string) => {
    if (!profile?.user_id) {
      console.error("Profile or user ID is not available.");
      return;
    }

    try {
      setLoadingReels(true);

      const clipsData = await get.getUserClips(profile.user_id, pageId);
      const items = clipsData?.response?.items || [];
      const nextId = clipsData?.response?.next_max_id || null;

      const protectedData = await get.getAllProtectedContentById(
        profile.user_id
      );
      const protectedIds = protectedData.contents.map((item: any) =>
        String(item.media_id)
      );

      console.log("Protected IDs (clips):", protectedIds);

      const mappedContent = items.map((item: any) => {
        const media = item.media || {};
        return {
          id: media.id,
          media_id: String(media.pk),
          media_type: media.media_type,
          thumbnail_url:
            media.thumbnail_url ||
            media.image_versions2?.candidates?.[0]?.url ||
            "/placeholder.svg",
          like_count: media.like_count || 0,
          view_count: media.play_count || 0,
          comment_count: media.comment_count || 0,
          share_count: media.share_count || 0,
          play_count: media.play_count || 0,
          fb_play_count: media.fb_play_count || 0,
          ig_play_count: media.ig_play_count || 0,
          created_at: media.taken_at
            ? new Date(media.taken_at * 1000).toISOString()
            : null,
          caption: media.caption?.text || "",
          location: media.location,
          video_url: media.video_url || null,
          is_protected: protectedIds.includes(String(media.pk)),
        };
      });

      setReels((prevReels) => {
        const uniqueNewReels = mappedContent.filter(
          (newReel: any) =>
            !prevReels.some(
              (existingReel) => existingReel.media_id === newReel.media_id
            )
        );
        return [...prevReels, ...uniqueNewReels];
      });

      setNextPageId(nextId);
    } catch (error) {
      console.error("Error fetching clips:", error);
    } finally {
      setLoadingReels(false);
    }
  };

  console.log({ posts, reels });

  const saveSelectedContents = async () => {
    if (selectedContents.length === 0) return;

    const confirmed = window.confirm(
      `Do you want to save these ${selectedContents.length} media(s) as protected?`
    );
    if (!confirmed) return;

    try {
      const contentsToSave = [...posts, ...reels].filter((content) =>
        selectedContents.includes(content.media_id)
      );

      await Promise.all(
        contentsToSave.map((content) =>
          post.createProtectedContent({
            user_id: profile?.user_id,
            username: profile?.username,
            media_id: content.media_id,
            media_type: content.media_type,
            caption: content.caption,
            thumbnail_url: content.thumbnail_url,
            like_count: content.like_count,
            comment_count: content.comment_count,
            created_at: content.created_at,
            video_url: content.video_url,
            play_count: content.play_count,
            share_count: content.share_count,
            ig_play_count: content.ig_play_count,
            fb_play_count: content.fb_play_count,
            location: content.location,
            protected_date: new Date().toISOString(),
            status: content.status,
          })
        )
      );

      alert("Content saved as protected!");
      setSelectedContents([]);
      fetchContent();
    } catch (error) {
      console.error("Error saving content:", error);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [username]);

  useEffect(() => {
    if (profile?.user_id) {
      if (activeTab === "posts") {
        fetchContent();
      } else if (activeTab === "reels") {
        fetchClips();
      }
    }
  }, [activeTab, profile]);

  useEffect(() => {
    const fetchData = async () => {
      if (profile?.user_id) {
        await fetchContent();
      }
    };
    fetchData();
  }, [profile?.user_id, currentPage]);

  const totalPages = Math.ceil(totalContents / ITEMS_PER_PAGE);
  console.log(profile?.profile_pic);

  return (
    <div className="max-w-4xl mx-auto p-4">
      {profile ? (
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6 mb-8">
          <div className="relative">
            <div className="w-32 h-32 rounded-full p-1 bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500">
              <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                <ImageWithProxy
                  imageUrl={profile.profile_pic || "/placeholder.svg"}
                  altText={`${username}'s profile picture`}
                  className="w-28 h-28 rounded-full object-cover"
                />
              </div>
            </div>
          </div>
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-2xl font-semibold">{profile.full_name}</h1>
            <p className="text-gray-500">@{profile.username}</p>
            <p className="mt-2">{profile.biography}</p>
          </div>
        </div>
      ) : (
        <LoadingSpinner />
      )}

      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as "posts" | "reels")}
        className="w-full"
      >
        <TabsList className="grid w-full grid-cols-2 mb-8">
          <TabsTrigger value="posts" className="flex items-center gap-2">
            <Grid className="w-4 h-4" />
            Posts
          </TabsTrigger>
          <TabsTrigger value="reels" className="flex items-center gap-2">
            <Film className="w-4 h-4" />
            Reels
          </TabsTrigger>
        </TabsList>

        <TabsContent value="posts">
          {loadingPosts ? (
            <div className="flex items-center">
              <LoadingSpinner />
            </div>
          ) : posts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {loading && !posts.length ? (
                <LoadingSpinner />
              ) : posts.length > 0 ? (
                posts.map((post) => (
                  <Card
                    key={post.media_id}
                    className={`overflow-hidden group relative ${
                      post.is_protected
                        ? "border border-yellow-500 bg-yellow-50"
                        : selectedContents.includes(post.media_id)
                        ? "border border-blue-500 bg-blue-50"
                        : "bg-white"
                    }`}
                    onClick={() =>
                      setSelectedContents((prev) =>
                        prev.includes(post.media_id)
                          ? prev.filter((id) => id !== post.media_id)
                          : [...prev, post.media_id]
                      )
                    }
                  >
                    <CardContent className="p-0 relative">
                      <ImageWithProxy
                        imageUrl={post.thumbnail_url}
                        altText={post.caption}
                        className="w-full aspect-square object-cover"
                      />
                      <button
                        className={`absolute top-2 right-2 p-1 rounded-full ${
                          post.is_protected
                            ? "bg-yellow-500 text-white"
                            : selectedContents.includes(post.media_id)
                            ? "bg-blue-500 text-white"
                            : "bg-gray-200 text-gray-700"
                        }`}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (post.is_protected) return;
                          setSelectedContents((prev) =>
                            prev.includes(post.media_id)
                              ? prev.filter((id) => id !== post.media_id)
                              : [...prev, post.media_id]
                          );
                        }}
                      >
                        {post.is_protected ? (
                          <Lock className="w-5 h-5" />
                        ) : selectedContents.includes(post.media_id) ? (
                          <Lock className="w-5 h-5" />
                        ) : (
                          <LockOpen className="w-5 h-5" />
                        )}
                      </button>

                      <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
                        <div className="flex gap-6 text-white">
                          <div className="flex items-center gap-1">
                            <Heart className="w-6 h-6" />
                            <span>{post.like_count}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MessageCircle className="w-6 h-6" />
                            <span>{post.comment_count}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Button
                              className="bg-blue-500 text-white p-2 rounded-full"
                              onClick={() => setSelectedPost(post)}
                            >
                              <Eye className="w-6 h-6" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <p>No posts available</p>
              )}
            </div>
          ) : (
            <p>No posts available</p>
          )}
          <div className="flex justify-between items-center mt-6">
            <Button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1 || loading}
            >
              Previous
            </Button>
            <span className="text-gray-600 font-medium">
              Page {currentPage} of {totalPages}
            </span>
            {nextPageId ? (
              <Button
                onClick={() => fetchContent(nextPageId)}
                disabled={loading}
                className="bg-blue-500 text-white"
              >
                {loading ? <LoadingSpinner /> : "Load More"}
              </Button>
            ) : (
              <p className="text-gray-500">No more content to load</p>
            )}
          </div>
          <Button
            onClick={saveSelectedContents}
            className="mt-4 bg-blue-500 text-white"
            disabled={!selectedContents.length}
          >
            Save Selected as Protected
          </Button>
        </TabsContent>

        <TabsContent value="reels">
          {loadingReels && !reels.length ? (
            <div className="flex items-center">
              <LoadingSpinner />
            </div>
          ) : reels.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {reels.map((reel) => (
                <Card
                  key={reel.media_id}
                  className={`overflow-hidden group relative ${
                    reel.is_protected
                      ? "border border-yellow-500 bg-yellow-50"
                      : selectedContents.includes(reel.media_id)
                      ? "border border-blue-500 bg-blue-50"
                      : "bg-white"
                  }`}
                  onClick={() =>
                    setSelectedContents((prev) =>
                      prev.includes(reel.media_id)
                        ? prev.filter((id) => id !== reel.media_id)
                        : [...prev, reel.media_id]
                    )
                  }
                >
                  <CardContent className="p-0 relative">
                    <ImageWithProxy
                      imageUrl={reel.thumbnail_url}
                      altText={reel.caption}
                      className="w-full aspect-[9/16] object-cover"
                    />
                    <button
                      className={`absolute top-2 right-2 p-1 rounded-full ${
                        reel.is_protected
                          ? "bg-yellow-500 text-white"
                          : selectedContents.includes(reel.media_id)
                          ? "bg-blue-500 text-white"
                          : "bg-gray-200 text-gray-700"
                      }`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (reel.is_protected) return;
                        setSelectedContents((prev) =>
                          prev.includes(reel.media_id)
                            ? prev.filter((id) => id !== reel.media_id)
                            : [...prev, reel.media_id]
                        );
                      }}
                    >
                      {reel.is_protected ? (
                        <Lock className="w-5 h-5" />
                      ) : selectedContents.includes(reel.media_id) ? (
                        <Lock className="w-5 h-5" />
                      ) : (
                        <LockOpen className="w-5 h-5" />
                      )}
                    </button>
                    <div className="absolute bottom-2 left-2 flex items-center text-white text-sm">
                      <Eye className="w-4 h-4 mr-1" />
                      <span>
                        {reel.view_count >= 1000
                          ? `${Math.floor(reel.view_count / 1000)}${
                              reel.view_count >= 10000 ? " mil" : "K"
                            }`
                          : reel.view_count}
                      </span>
                    </div>
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition-all duration-200 flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <div className="flex flex-col items-center gap-4 text-white">
                        <div className="flex gap-6">
                          <div className="flex items-center gap-1">
                            <Heart className="w-6 h-6" />
                            <span>{reel.like_count}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <MessageCircle className="w-6 h-6" />
                            <span>{reel.comment_count}</span>
                          </div>
                        </div>

                        <Button
                          className="bg-blue-500 text-white p-2 rounded-full"
                          onClick={() => setSelectedPost(reel)}
                        >
                          View Details
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <p>No reels available</p>
          )}
          <div className="flex justify-between items-center mt-6">
            <Button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1 || loading}
            >
              Previous
            </Button>
            <span className="text-gray-600 font-medium">
              Page {currentPage} of {totalPages}
            </span>
            {nextPageId ? (
              <Button
                onClick={() => fetchClips(nextPageId)}
                disabled={loading}
                className="bg-blue-500 text-white"
              >
                {loading ? <LoadingSpinner /> : "Load More"}
              </Button>
            ) : (
              <p className="text-gray-500">No more content to load</p>
            )}
          </div>
          <Button
            onClick={saveSelectedContents}
            className="mt-4 bg-blue-500 text-white"
            disabled={!selectedContents.length}
          >
            Save Selected as Protected
          </Button>
        </TabsContent>
      </Tabs>

      {selectedPost && (
        <MediaModal
          isOpen={!!selectedPost}
          profilePic={profile?.profile_pic || "/placeholder.svg"}
          profileName={profile?.username || ""}
          mediaId={selectedPost?.media_id || ""}
          thumbnailUrl={selectedPost?.thumbnail_url || "/placeholder.svg"}
          caption={selectedPost?.caption || ""}
          likeCount={selectedPost?.like_count || 0}
          commentCount={selectedPost?.comment_count || 0}
          createdAt={selectedPost?.created_at}
          mediaLocation={selectedPost?.location}
          videoUrl={selectedPost?.video_url}
          isVerified={profile?.is_verified || false}
          isProtected={selectedPost?.is_protected || false}
          onClose={() => setSelectedPost(null)}
        />
      )}
    </div>
  );
}
