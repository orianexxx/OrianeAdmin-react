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
import { ProtectedContent } from "@/types/database.types";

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
  content: ProtectedContent;
}

export default function InstagramContentModal({
  isOpen,
  onClose,
  content,
}: InstagramContentModalProps) {
  if (!isOpen) return null;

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
              imageUrl={content.thumbnailUrl || "/placeholder.svg"}
              altText={content.caption}
              className="object-contain"
            />
            {content.mediaType === 2 && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Play className="w-16 h-16 text-white opacity-75" />
              </div>
            )}
          </div>
          <div className="bg-white p-4 flex justify-between items-center">
            <div className="flex space-x-4">
              <div className="flex items-center">
                <Heart className="w-6 h-6 text-gray-600 mr-2" />
                <span>{content.likeCount}</span>
              </div>
              <div className="flex items-center">
                <MessageCircle className="w-6 h-6 text-gray-600 mr-2" />
                <span>{content.commentCount}</span>
              </div>
              <div className="flex items-center">
                <Eye className="w-6 h-6 text-gray-600 mr-2" />
                <span>{content.viewsCount}</span>
              </div>
              <div className="flex items-center">
                <Share2 className="w-6 h-6 text-gray-600 mr-2" />
                <span>{content.reshareCount}</span>
              </div>
            </div>
            <div>
              <span className="font-medium">Engagement Rate: </span>
              <span>{content.engagementRate}%</span>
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
                  {content.mediaId}
                </p>
                <p>
                  <span className="font-medium">Media Type:</span>{" "}
                  {content.mediaType}
                </p>
                <p>
                  <span className="font-medium">Status:</span> {content.status}
                </p>
                <p>
                  <span className="font-medium">Created At:</span>{" "}
                  {content.createdAt}
                </p>
                <p>
                  <span className="font-medium">Updated At:</span>{" "}
                  {content.updatedAt}
                </p>
                <p>
                  <span className="font-medium">Protected Date:</span>{" "}
                  {content.protectedDate}
                </p>
                <p>
                  <span className="font-medium">Protected By:</span>{" "}
                  {content.protectedBy}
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
                  {content.userId}
                </p>
                <p>
                  <span className="font-medium">Username:</span>{" "}
                  {content.username}
                </p>
                <p>
                  <span className="font-medium">Owner PK:</span>{" "}
                  {content.ownerPk}
                </p>
                <p>
                  <span className="font-medium">Owner Username:</span>{" "}
                  {content.ownerUsername}
                </p>
                <p>
                  <span className="font-medium">Owner Full Name:</span>{" "}
                  {content.ownerFullName}
                </p>
                <p>
                  <span className="font-medium">Is Private:</span>{" "}
                  {content.ownerIsPrivate ? "Yes" : "No"}
                </p>
                <p>
                  <span className="font-medium">Is Verified:</span>{" "}
                  {content.ownerIsVerified ? "Yes" : "No"}
                </p>
              </div>
            </Accordion>
            <Accordion title="Multimedia">
              <div className="space-y-2">
                <p>
                  <span className="font-medium">Video URL:</span>{" "}
                  {content.videoUrl}
                </p>
                <p>
                  <span className="font-medium">Duration:</span>{" "}
                  {content.duration}
                </p>
                <p>
                  <span className="font-medium">Video Type:</span>{" "}
                  {content.videoType}
                </p>
                <p>
                  <span className="font-medium">Video Width:</span>{" "}
                  {content.videoWidth}
                </p>
                <p>
                  <span className="font-medium">Video Height:</span>{" "}
                  {content.videoHeight}
                </p>
                <p>
                  <span className="font-medium">Video Dash Manifest:</span>{" "}
                  {content.videoDashManifest}
                </p>
              </div>
            </Accordion>
            <Accordion title="Location">
              <div className="space-y-2">
                <p>
                  <span className="font-medium">Location PK:</span>{" "}
                  {content.locationPk}
                </p>
                <p>
                  <span className="font-medium">Location Name:</span>{" "}
                  {content.locationName}
                </p>
                <p>
                  <span className="font-medium">Address:</span>{" "}
                  {content.locationAddress}
                </p>
                <p>
                  <span className="font-medium">City:</span>{" "}
                  {content.locationCity}
                </p>
              </div>
            </Accordion>
            <Accordion title="Music">
              <div className="space-y-2">
                <p>
                  <span className="font-medium">Canonical ID:</span>{" "}
                  {content.musicCanonicalId}
                </p>
                <p>
                  <span className="font-medium">Audio Type:</span>{" "}
                  {content.musicAudioType}
                </p>
                <p>
                  <span className="font-medium">Explicit:</span>{" "}
                  {content.musicIsExplicit ? "Yes" : "No"}
                </p>
                <p>
                  <span className="font-medium">Artist:</span>{" "}
                  {content.musicArtist}
                </p>
                <p>
                  <span className="font-medium">Album:</span>{" "}
                  {content.musicAlbum}
                </p>
              </div>
            </Accordion>
            <Accordion title="Clips">
              <div className="space-y-2">
                <p>
                  <span className="font-medium">Original Sound:</span>{" "}
                  {content.clipsOriginalSound}
                </p>
                <p>
                  <span className="font-medium">Duration (ms):</span>{" "}
                  {content.clipsDurationMs}
                </p>
                <p>
                  <span className="font-medium">Audio Asset ID:</span>{" "}
                  {content.clipsAudioAssetId}
                </p>
              </div>
            </Accordion>
            <Accordion title="Advanced Metadata">
              <div className="space-y-2">
                <p>
                  <span className="font-medium">Mezql Token:</span>{" "}
                  {content.mezqlToken}
                </p>
                <p>
                  <span className="font-medium">
                    Integrity Review Decision:
                  </span>{" "}
                  {content.integrityReviewDecision}
                </p>
                <p>
                  <span className="font-medium">
                    Visual Reply Notice Enabled:
                  </span>{" "}
                  {content.isVisualReplyCommenterNoticeEnabled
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
