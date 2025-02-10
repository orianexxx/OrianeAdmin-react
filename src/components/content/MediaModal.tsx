/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useState, useRef } from "react";
import { BadgeCheck, Play, Pause, LockOpen, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import useApi from "@/hooks/useApi";
import ImageWithProxy from "@/components/common/ImageWithProxy";
import LoadingSpinner from "@/components/common/LoadingSpinner";
console.log("test");

interface MediaModalProps {
  isOpen: boolean;
  mediaId: string;
  onClose: () => void;
  thumbnailUrl: string;
  profilePic: string;
  profileName: string;
  caption: string;
  likeCount: number;
  commentCount: number;
  createdAt: string;
  mediaLocation: any;
  videoUrl: string;
  isVerified: boolean;
  isProtected: boolean;
}

interface Comment {
  pk: string;
  text: string;
  user: {
    pk: string | number;
    id?: string | number | null;
    username?: string | null;
    full_name?: string | null;
    profile_pic_url?: string | null;
  };
  created_at_utc: number;
  like_count: number | null;
}

interface Likers {
  profile_pic_url: string;
  username: string;
}

const MediaModal: React.FC<MediaModalProps> = ({
  isOpen,
  mediaId,
  onClose,
  thumbnailUrl,
  profilePic,
  profileName,
  caption,
  createdAt,
  mediaLocation,
  videoUrl,
  isVerified,
  isProtected,
}) => {
  const { get } = useApi();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);
  const [likers, setLikers] = useState<Likers[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [_loadingLikers, setLoadingLikers] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handlePlay = () => {
    if (videoRef.current) {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const handlePause = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const fetchComments = async () => {
    setLoadingComments(true);
    try {
      const commentData = await get.getMediaComments(mediaId);
      const mappedComments =
        commentData?.response?.comments?.map((comment: Comment) => ({
          pk: comment.pk,
          text: comment.text,
          user: {
            pk: comment.user.pk,
            username: comment.user.username,
            full_name: comment.user.full_name,
            profile_pic_url: comment.user.profile_pic_url,
          },
          created_at_utc: comment.created_at_utc,
          like_count: comment.like_count || 0,
        })) || [];
      setComments(mappedComments);
    } catch (error) {
      console.error("Error fetching comments:", error);
    } finally {
      setLoadingComments(false);
    }
  };

  const fetchLikers = async () => {
    setLoadingLikers(true);
    try {
      const likerData = await get.getMediaLikers(mediaId);
      const mappedLikers =
        likerData?.users?.map((liker: any) => ({
          username: liker.username,
          profile_pic_url: liker.profile_pic_url,
        })) || [];
      setLikers(mappedLikers);
    } catch (error) {
      console.error("Error fetching likers:", error);
    } finally {
      setLoadingLikers(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchComments();
      fetchLikers();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const displayedLikers = likers.slice(0, 3);

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50 transition-opacity duration-300"
      onClick={onClose}
    >
      <div
        className="flex flex-col md:flex-row w-full max-w-6xl h-auto bg-white text-black transform transition-all duration-300 scale-95 hover:scale-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: Image Section */}
        <div className="relative flex-1 bg-black order-1 md:order-none">
          {videoUrl ? (
            <>
              <video
                ref={videoRef}
                className={`w-full h-full object-contain ${
                  isPlaying ? "" : "hidden"
                }`}
                controls={false}
              >
                <source src={videoUrl} type="video/mp4" />
              </video>

              {!isPlaying && (
                <div className="absolute inset-0 flex items-center justify-center bg-black">
                  <ImageWithProxy
                    imageUrl={thumbnailUrl}
                    altText="Video thumbnail"
                    className="w-full h-full object-contain"
                  />
                  <button
                    className="absolute flex items-center justify-center p-4"
                    onClick={handlePlay}
                  >
                    <Play className="w-12 h-12 text-white" />
                  </button>
                </div>
              )}

              {isPlaying && (
                <button
                  className="absolute top-4 right-4 flex items-center justify-center p-2"
                  onClick={handlePause}
                >
                  <Pause className="w-6 h-6 text-white" />
                </button>
              )}
            </>
          ) : (
            <ImageWithProxy
              imageUrl={thumbnailUrl}
              altText="Post content"
              className="w-full h-full aspect-square object-cover"
            />
          )}
        </div>

        {/* Right: Info Section */}
        <div className="w-full md:w-[450px] flex flex-col bg-white order-2">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-1 border-gray-200">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-14 h-14 p-1 rounded-full bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500">
                  <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                    <ImageWithProxy
                      imageUrl={profilePic || "/placeholder.svg"}
                      altText={`Profile picture`}
                      className="w-10 h-10 rounded-full object-cover"
                    />
                  </div>
                </div>
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1">
                  <h3 className="font-semibold text-gray-800">{profileName}</h3>
                  {isVerified && (
                    <BadgeCheck color="white" className="fill-blue-500" />
                  )}
                </div>
                <span className="text-sm text-gray-400">
                  {mediaLocation?.name || ""}
                </span>
              </div>
            </div>
          </div>
          {/* Comments Section */}
          <div>
            {/* Caption */}
            <div className="p-4">
              <div className="flex items-start gap-3 mb-2">
                <div className="relative">
                  <div className="w-14 h-14 p-1 rounded-full bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500">
                    <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                      <ImageWithProxy
                        imageUrl={profilePic || "/placeholder.svg"}
                        altText={`Profile picture`}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                    </div>
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800">{profileName}</h3>
                  <p>{caption}</p>

                  <p className="mt-2 text-xs text-gray-500">{createdAt}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Comments */}
          <div className="px-4 overflow-y-scroll flex-1 hidden md:block">
            {loadingComments ? (
              <div className="flex flex-col items-center justify-center h-full space-y-2">
                <LoadingSpinner />
                <span className="text-sm font-medium">Loading comments...</span>
              </div>
            ) : (
              comments.map((comment) => (
                <div key={comment.pk} className="py-4 flex items-start gap-3">
                  <div className="relative">
                    <div className="w-12 h-12 p-1 rounded-full bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500">
                      <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                        <ImageWithProxy
                          imageUrl={
                            comment.user.profile_pic_url || "/placeholder.svg"
                          }
                          altText={`Profile picture`}
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex-1">
                    <div>
                      <span className="font-semibold">
                        {comment.user.username}
                      </span>{" "}
                      <span>{comment.text}</span>
                      <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                        <span>{comment.created_at_utc}</span>
                        <span>{comment.like_count} likes</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-1 border-gray-200">
            <div className="p-4">
              <div className="flex justify-between items-center mb-3">
                <div className="flex items-center px-4 py-2">
                  {displayedLikers.map((liker, index) => (
                    <ImageWithProxy
                      key={index}
                      imageUrl={liker.profile_pic_url}
                      altText={liker.username}
                      className={`w-8 h-8 rounded-full border-2 border-white -mr-4 ${
                        index > 0 ? "-mr-4" : ""
                      }`}
                    />
                  ))}
                  <p className="ml-4 text-sm text-gray-800">
                    Liked by <strong>{displayedLikers[0]?.username}</strong> and{" "}
                    {likers.length - displayedLikers.length > 0
                      ? `${likers.length - displayedLikers.length} more`
                      : "more"}
                  </p>
                </div>
                <div className="mx-4">
                  {isProtected ? (
                    <div className="flex items-center gap-1 text-yellow-500">
                      <Lock className="w-4 h-4" />
                      <Badge>Protected</Badge>
                    </div>
                  ) : (
                    <LockOpen />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MediaModal;
