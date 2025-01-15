/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@radix-ui/react-label";
import { IconBrandInstagram } from "@tabler/icons-react";
import { toast } from "@/hooks/use-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import useApi from "@/hooks/useApi";
import ImageWithProxy from "../common/imageWithProxy";

interface ContentItem {
  id: string;
  thumbnail: string;
  caption: string;
  engagement: {
    views: number;
    comments: number;
    shares: number;
    likes: number;
  };
  igCreatedDate: string;
  creator: string;
  protectedBy: string;
  nbAlerts: number;
  createdDate: string;
  status: string;
}

export default function ContentTable() {
  const { get, post } = useApi();
  const [searchTerm, setSearchTerm] = useState("");
  const [data, setData] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [username, setUsername] = useState("");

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
        created_at: new Date(mediaOrAd?.taken_at * 1000).toISOString(),
        video_url: mediaOrAd?.video_url || null,
        play_count: mediaOrAd?.play_count || 0,
        share_count: mediaOrAd?.reshare_count || 0,
        ig_play_count: mediaOrAd?.ig_play_count || 0,
        fb_play_count: mediaOrAd?.fb_aggregated_like_count || 0,
        protected_date: new Date().toISOString(),
        status: mediaOrAd?.status || "",
        protected_by: username,
      };

      const instagramUsers = await get.instagramUsers();
      const userExists = instagramUsers.some(
        (user: any) => user.username === username
      );

      if (!userExists) {
        toast({
          variant: "destructive",
          title: "Error",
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
          toast({
            variant: "destructive",
            title: "Error",
            description:
              "This media has already been protected by this handle.",
          });
          setLoading(false);
          return;
        }
      }
      await post.createProtectedContent(contentToSave);

      toast({
        title: "Successful",
        description: "Content added!",
      });
      setUrl("");
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error adding content:", error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to add content. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleAddContent();
  };

  useEffect(() => {
    const fetchProtectedContent = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await get.fetchAllProtectedContent();
        const fetchedData = response.map((item: any) => ({
          id: item.id,
          thumbnail: item.thumbnail_url,
          caption: item.caption || "No caption",
          engagement: {
            views: item.play_count || 0,
            comments: item.comment_count || 0,
            shares: item.share_count || 0,
            likes: item.like_count || 0,
          },
          igCreatedDate: new Date(item.created_at).toLocaleDateString(),
          protectedBy: item.protected_by,
          creator: item.username || "Unknown",
          nbAlerts: item.nb_alerts || 0,
          createdDate: new Date(item.protected_date).toLocaleDateString(),
          status: item.status || "Active",
        }));
        setData(fetchedData);
      } catch (err) {
        console.error("Error fetching protected content:", err);
        setError("Failed to load protected content.");
      } finally {
        setLoading(false);
      }
    };

    fetchProtectedContent();
  }, []);

  const formatNumber = (num: number) => {
    if (num >= 1000) {
      return `${(num / 1000).toFixed(0)}K`;
    }
    return num.toString();
  };

  const filteredData = data.filter((item) =>
    item.caption.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-semibold">Contents</h1>
        <div className="flex gap-3">
          <Button
            className="bg-purple-500 hover:bg-purple-600"
            onClick={() => setIsModalOpen(true)}
          >
            Add Content
          </Button>
        </div>
      </div>

      {/* Modal */}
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
                Add Post
              </Button>
              <p className="text-center text-sm text-gray-500">
                Paste the URL of the Instagram post you want to add
              </p>
            </form>
          </div>
        </div>
      )}

      <div className="flex justify-between items-center mb-6">
        <Input
          placeholder="Search content..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
        <span className="text-sm text-gray-500">
          {filteredData.length} records
        </span>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : (
        <Table>
          <TableHeader>
            <TableRow className="bg-gray-50">
              <TableHead className="w-[200px]">Thumbnail</TableHead>
              <TableHead>IG Engagement</TableHead>
              <TableHead>IG Created date</TableHead>
              <TableHead>IG Creator</TableHead>
              <TableHead>Protected By</TableHead>
              <TableHead>Nb Alerts</TableHead>
              <TableHead>Created Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredData.map((item) => (
              <TableRow key={item.id} className="hover:bg-gray-50">
                <TableCell className="py-4">
                  <div className="flex items-start space-x-4">
                    <div className="relative w-20 h-20 flex-shrink-0 overflow-hidden rounded-lg border border-gray-200">
                      <ImageWithProxy
                        imageUrl={item.thumbnail}
                        altText={item.caption}
                        className="rounded object-cover"
                      />
                    </div>
                    <p className="text-sm text-gray-500 mt-1 truncate max-w-[100px]">
                      {item.caption}
                    </p>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="space-y-1">
                    <p>{formatNumber(item.engagement.views)} views</p>
                    <p>{formatNumber(item.engagement.comments)} comments</p>
                    <p>{formatNumber(item.engagement.shares)} shares</p>
                    <p>{formatNumber(item.engagement.likes)} likes</p>
                  </div>
                </TableCell>
                <TableCell>{item.igCreatedDate}</TableCell>
                <TableCell>
                  <span className="text-purple-600">{item.creator}</span>
                </TableCell>
                <TableCell>
                  <span className="text-purple-600">{item.protectedBy}</span>
                </TableCell>
                <TableCell>{item.nbAlerts}</TableCell>
                <TableCell>{item.createdDate}</TableCell>
                <TableCell>{item.status}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="link"
                      className="text-purple-600 hover:text-purple-700"
                    >
                      Delete
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <div className="mt-4 text-right text-sm text-gray-500">
        Sum : {filteredData.reduce((sum, item) => sum + item.nbAlerts, 0)}
      </div>
    </div>
  );
}
