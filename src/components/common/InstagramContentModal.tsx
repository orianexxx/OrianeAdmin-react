import { useState } from "react";
import { motion } from "framer-motion";
import {
  X,
  ChevronDown,
  ChevronUp,
  Heart,
  MessageCircle,
  Eye,
  Share2,
  Play,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import ImageWithProxy from "./ImageWithProxy";

interface AccordionProps {
  title: string;
  children: React.ReactNode;
}

const Accordion: React.FC<AccordionProps> = ({ title, children }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border-b border-gray-200">
      <button
        className="flex justify-between items-center w-full py-4 px-6 text-left"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="font-medium text-gray-700">{title}</span>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-gray-500" />
        ) : (
          <ChevronDown className="w-5 h-5 text-gray-500" />
        )}
      </button>
      {isOpen && <div className="px-6 pb-4">{children}</div>}
    </div>
  );
};

interface InstagramContentModalProps {
  isOpen: boolean;
  onClose: () => void;
  content: ContentItem;
}

export default function InstagramContentModal({
  isOpen,
  onClose,
  content,
}: InstagramContentModalProps) {
  if (!isOpen) return null;
  console.log("Content passed to modal:", content);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="bg-white rounded-lg shadow-xl w-full max-w-6xl h-[90vh] overflow-hidden flex"
      >
        {/* Left side: Image/Video and Engagement */}
        <div className="w-1/2 bg-black flex flex-col">
          <div className="flex-1 relative">
            <ImageWithProxy
              imageUrl={content.thumbnail_url || "/placeholder.svg"}
              altText={content.caption}
              className="object-contain"
            />
            {content.media_type === 2 && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Play className="w-16 h-16 text-white opacity-75" />
              </div>
            )}
          </div>
          <div className="bg-white p-4 flex justify-between items-center">
            <div className="flex space-x-4">
              <div className="flex items-center">
                <Heart className="w-6 h-6 text-gray-600 mr-2" />
                <span>{content.like_count}</span>
              </div>
              <div className="flex items-center">
                <MessageCircle className="w-6 h-6 text-gray-600 mr-2" />
                <span>{content.comment_count}</span>
              </div>
              <div className="flex items-center">
                <Eye className="w-6 h-6 text-gray-600 mr-2" />
                <span>{content.views_count}</span>
              </div>
              <div className="flex items-center">
                <Share2 className="w-6 h-6 text-gray-600 mr-2" />
                <span>{content.share_count}</span>
              </div>
            </div>
            <div>
              <span className="font-medium">Engagement Rate: </span>
              <span>{content.engagement_rate}%</span>
            </div>
          </div>
        </div>

        {/* Right side: Content Information */}
        <div className="w-1/2 flex flex-col">
          <div className="flex justify-between items-center p-4 border-b">
            <h2 className="text-xl font-semibold">Content Details</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700"
            >
              <X className="h-6 w-6" />
            </Button>
          </div>
          <ScrollArea className="flex-1">
            <Accordion title="General Information">
              <div className="space-y-2">
                <p>
                  <span className="font-medium">ID:</span> {content.id}
                </p>
                <p>
                  <span className="font-medium">Caption:</span>{" "}
                  {content.caption}
                </p>
                <p>
                  <span className="font-medium">Media ID:</span>{" "}
                  {content.media_id}
                </p>
                <p>
                  <span className="font-medium">Media Type:</span>{" "}
                  {content.media_type}
                </p>
                <p>
                  <span className="font-medium">Status:</span> {content.status}
                </p>
                <p>
                  <span className="font-medium">Created At:</span>{" "}
                  {content.created_at}
                </p>
                <p>
                  <span className="font-medium">Updated At:</span>{" "}
                  {content.updated_at}
                </p>
                <p>
                  <span className="font-medium">Protected Date:</span>{" "}
                  {content.protected_date}
                </p>
                <p>
                  <span className="font-medium">Protected By:</span>{" "}
                  {content.protected_by}
                </p>
                <p>
                  <span className="font-medium">Code:</span> {content.code}
                </p>
              </div>
            </Accordion>
            <Accordion title="Original User">
              <div className="space-y-2">
                <p>
                  <span className="font-medium">User ID:</span>{" "}
                  {content.user_id}
                </p>
                <p>
                  <span className="font-medium">Username:</span>{" "}
                  {content.username}
                </p>
                <p>
                  <span className="font-medium">Owner PK:</span>{" "}
                  {content.owner_pk}
                </p>
                <p>
                  <span className="font-medium">Owner Username:</span>{" "}
                  {content.owner_username}
                </p>
                <p>
                  <span className="font-medium">Owner Full Name:</span>{" "}
                  {content.owner_full_name}
                </p>
                <p>
                  <span className="font-medium">Is Private:</span>{" "}
                  {content.owner_is_private ? "Yes" : "No"}
                </p>
                <p>
                  <span className="font-medium">Is Verified:</span>{" "}
                  {content.owner_is_verified ? "Yes" : "No"}
                </p>
              </div>
            </Accordion>
            <Accordion title="Multimedia">
              <div className="space-y-2">
                <p>
                  <span className="font-medium">Video URL:</span>{" "}
                  {content.video_url}
                </p>
                <p>
                  <span className="font-medium">Duration:</span>{" "}
                  {content.duration}
                </p>
                <p>
                  <span className="font-medium">Video Type:</span>{" "}
                  {content.video_type}
                </p>
                <p>
                  <span className="font-medium">Video Width:</span>{" "}
                  {content.video_width}
                </p>
                <p>
                  <span className="font-medium">Video Height:</span>{" "}
                  {content.video_height}
                </p>
                <p>
                  <span className="font-medium">Video Dash Manifest:</span>{" "}
                  {content.video_dash_manifest}
                </p>
              </div>
            </Accordion>
            <Accordion title="Location">
              <div className="space-y-2">
                <p>
                  <span className="font-medium">Location PK:</span>{" "}
                  {content.location_pk}
                </p>
                <p>
                  <span className="font-medium">Location Name:</span>{" "}
                  {content.location_name}
                </p>
                <p>
                  <span className="font-medium">Address:</span>{" "}
                  {content.location_address}
                </p>
                <p>
                  <span className="font-medium">City:</span>{" "}
                  {content.location_city}
                </p>
              </div>
            </Accordion>
            <Accordion title="User Tags">
              {content.usertags?.map((usertag, index) => (
                <div key={index} className="mb-4 last:mb-0">
                  <p>
                    <span className="font-medium">User PK:</span>{" "}
                    {usertag.user?.pk}
                  </p>
                  <p>
                    <span className="font-medium">Username:</span>{" "}
                    {usertag.user?.username}
                  </p>
                  <p>
                    <span className="font-medium">Full Name:</span>{" "}
                    {usertag.user?.full_name}
                  </p>
                  <p>
                    <span className="font-medium">Position:</span> X:{" "}
                    {usertag.position?.x}, Y: {usertag.position?.y}
                  </p>
                  <p>
                    <span className="font-medium">Categories:</span>{" "}
                    {usertag.categories?.join(", ")}
                  </p>
                </div>
              ))}
            </Accordion>
            <Accordion title="Music">
              <div className="space-y-2">
                <p>
                  <span className="font-medium">Canonical ID:</span>{" "}
                  {content.music_canonical_id}
                </p>
                <p>
                  <span className="font-medium">Audio Type:</span>{" "}
                  {content.music_audio_type}
                </p>
                <p>
                  <span className="font-medium">Explicit:</span>{" "}
                  {content.music_is_explicit ? "Yes" : "No"}
                </p>
                <p>
                  <span className="font-medium">Artist:</span>{" "}
                  {content.music_artist}
                </p>
                <p>
                  <span className="font-medium">Album:</span>{" "}
                  {content.music_album}
                </p>
              </div>
            </Accordion>
            <Accordion title="Clips">
              <div className="space-y-2">
                <p>
                  <span className="font-medium">Original Sound:</span>{" "}
                  {content.clips_original_sound}
                </p>
                <p>
                  <span className="font-medium">Duration (ms):</span>{" "}
                  {content.clips_duration_ms}
                </p>
                <p>
                  <span className="font-medium">Audio Asset ID:</span>{" "}
                  {content.clips_audio_asset_id}
                </p>
              </div>
            </Accordion>
            <Accordion title="Advanced Metadata">
              <div className="space-y-2">
                <p>
                  <span className="font-medium">Mezql Token:</span>{" "}
                  {content.mezql_token}
                </p>
                <p>
                  <span className="font-medium">
                    Integrity Review Decision:
                  </span>{" "}
                  {content.integrity_review_decision}
                </p>
                <p>
                  <span className="font-medium">
                    Visual Reply Notice Enabled:
                  </span>{" "}
                  {content.is_visual_reply_commenter_notice_enabled
                    ? "Yes"
                    : "No"}
                </p>
              </div>
            </Accordion>
          </ScrollArea>
        </div>
      </motion.div>
    </motion.div>
  );
}
