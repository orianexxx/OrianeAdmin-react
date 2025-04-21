import { useState } from "react";
import { IconBrandInstagram } from "@tabler/icons-react";
import { Loader2, XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@radix-ui/react-label";

interface AddContentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (url: string, username: string) => Promise<void>;
}

export const AddContentModal = ({
  isOpen,
  onClose,
  onSubmit,
}: AddContentModalProps) => {
  const [url, setUrl] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(url, username);
      setUrl("");
      setUsername("");
      onClose();
    } catch (error) {
      console.error("Error adding content:", error);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-lg w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="text-right">
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 h-6 w-6 hover:bg-gray-100 rounded-full p-1"
          >
            <XIcon className="h-4 w-4" />
          </button>
        </div>
        <h2 className="text-lg font-semibold text-center mb-2">
          Add Instagram Content
        </h2>
        <p className="text-center text-sm text-gray-500 mb-3">
            Paste the URL of the Instagram post you want to add
          </p>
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
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Adding...
              </>
            ) : (
              "Add Content"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
};
