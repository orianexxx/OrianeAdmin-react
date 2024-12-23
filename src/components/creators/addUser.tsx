/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import useApi from "@/hooks/useApi";
import { PlusIcon } from "lucide-react";

export default function AddUser({ onUserAdded }: { onUserAdded: () => void }) {
  const api = useApi();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    is_creator: false,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prevData) => ({
      ...prevData,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    try {
      await api.post.addHandle({
        ...formData,
        check_frequency: 43200,
        priority: "medium",
        environment: "dev",
        is_deactivated: false,
      });

      setIsModalOpen(false);
      setFormData({ username: "", is_creator: false });
      onUserAdded();
    } catch (err) {
      console.error("Error adding user:", err);
      setError("Failed to add user. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        variant="outline"
        className="bg-purple-200 hover:bg-purple-600"
        onClick={() => setIsModalOpen(true)}
      >
        <PlusIcon className="mr-2 h-4 w-4" />
        Add User
      </Button>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New User</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Username
              </label>
              <Input
                name="username"
                value={formData.username}
                onChange={handleInputChange}
                placeholder="Enter Instagram username"
                required
              />
            </div>

            <div className="flex items-center gap-2">
              <label className="block text-sm font-medium text-gray-700">
                Is Creator?
              </label>
              <input
                type="checkbox"
                name="is_creator"
                checked={formData.is_creator}
                onChange={handleInputChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
            </div>

            {error && <p className="text-red-600 text-sm mt-2">{error}</p>}

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button
                variant="default"
                onClick={handleSubmit}
                disabled={loading || !formData.username}
              >
                {loading ? "Adding..." : "Add User"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
