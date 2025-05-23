import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { AddContentModalProps } from "@/types/content.types";

export default function AddContentModal({
  isOpen,
  onClose,
  url,
  setUrl,
  username,
  setUsername,
  handleSubmit,
}: AddContentModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-lg font-semibold">Add Instagram Content</h2>
        <Input
          type="url"
          placeholder="Instagram Post URL"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
        />
        <Input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <Button onClick={handleSubmit}>Add Content</Button>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </div>
  );
}
