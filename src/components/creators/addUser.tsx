import React, { useState, useEffect } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "../ui/alert";
import { OrianeUser } from "@/types/database.types";

interface AddUserProps {
  isOpen: boolean;
  user: OrianeUser | null;
  onClose: () => void;
  onUserAdded: (newUser: {
    username: string;
    priority: string;
    is_creator: boolean;
    is_watched: boolean;
    environment: string;
  }) => Promise<void>;
  existingUsers: OrianeUser[];
}

const AddUser: React.FC<AddUserProps> = ({
  isOpen,
  user,
  onClose,
  onUserAdded,
  existingUsers,
}) => {
  const [username, setUsername] = useState("");
  const [priority, setPriority] = useState("low");
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [_isCreator, setIsCreator] = useState(false);
  const [error, setError] = useState("");
  const [role, setRole] = useState<"creator" | "watched" | "both">("creator");

  useEffect(() => {
    if (!isOpen) {
      setUsername("");
      setPriority("low");
      setIsCreator(false);
      setError("");
    }
  }, [isOpen]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!username.trim()) {
      setError("You must provide a username.");
      return;
    }

    if (username.startsWith("@")) {
      setError("Please enter the username without the '@' symbol.");
      return;
    }

    const isDuplicate = existingUsers.some(
      (existingUser) =>
        existingUser.username === username && existingUser.id !== user?.id
    );

    if (isDuplicate) {
      setError("This handle already exists.");
      return;
    }

    try {
      await onUserAdded({
        username,
        priority,
        is_creator: role === "creator" || role === "both",
        is_watched: role === "watched" || role === "both",
        environment: "dev",
      });
      onClose();
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        const errorMessage = err.response?.data?.message;

        if (errorMessage === "User already exists") {
          setError("This handle already exists.");
        } else {
          setError(errorMessage || "An unexpected error occurred.");
        }
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("An unknown error occurred.");
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-semibold">Add New User</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          >
            ✖
          </button>
        </div>
        <div className="p-4">
          <div className="mb-4">
            <label className="block text-gray-700">Username</label>
            <Input
              value={username}
              onChange={(e) => setUsername(e.target.value.replace(/@/g, ""))}
              onKeyDown={(e) => {
                if (e.key === "@") {
                  e.preventDefault();
                }
              }}
              onBeforeInput={(
                e: React.FormEvent<HTMLInputElement> & { data?: string }
              ) => {
                if (e.data === "@") {
                  e.preventDefault();
                }
              }}
              placeholder="Enter username (without '@')"
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div className="mb-4 flex items-center">
            <label className="block text-gray-700">Role</label>
            <select
              value={role}
              onChange={(e) =>
                setRole(e.target.value as "creator" | "watched" | "both")
              }
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
            >
              <option value="creator">Creator</option>
              <option value="watched">Watched</option>
              <option value="both">Both</option>
            </select>
          </div>

          <div className="mb-4">
            <label className="block text-gray-700">Environment</label>
            <Input
              value="dev"
              disabled
              className="cursor-not-allowed bg-gray-100"
            />
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </div>

        <div className="flex justify-end p-4 border-t">
          <Button variant="outline" onClick={onClose} className="mr-2">
            Cancel
          </Button>
          <Button onClick={handleSave}>Save</Button>
        </div>
      </div>
    </div>
  );
};

export default AddUser;
