import React, { useState } from "react";
import { Instagram } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface InstagramUrlFormProps {
  onSubmit: (url: string) => void;
}

function InstagramUrlForm({ onSubmit }: InstagramUrlFormProps) {
  const [url, setUrl] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url) {
      onSubmit(url);
      setUrl("");
    }
  };

  return (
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
          <Instagram className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
        </div>
      </div>
      <Button
        type="submit"
        className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold py-2 px-4 rounded-md hover:from-purple-600 hover:to-pink-600 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-opacity-50 transition-all duration-300"
      >
        Add Post
      </Button>
      <p className="text-center text-sm text-gray-500">
        Paste the URL of the Instagram post you want to add.
      </p>
    </form>
  );
}

export default function AddContentModal() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleUrlSubmit = (url: string) => {
    console.log("URL submitted:", url);
    setIsModalOpen(false);
  };

  return (
    <div>
      <Button
        onClick={() => setIsModalOpen(true)}
        className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-md"
      >
        Add Content
      </Button>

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
            <InstagramUrlForm onSubmit={handleUrlSubmit} />
          </div>
        </div>
      )}
    </div>
  );
}
