import React, { useState, useEffect } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { OrianeUser } from "@/types/database.types";

interface EditUserModalProps {
  isOpen: boolean;
  user: OrianeUser | null;
  onClose: () => void;
  onSave: (updatedUser: OrianeUser) => Promise<void>;
  existingUsers: OrianeUser[];
}

const EditUserModal: React.FC<EditUserModalProps> = ({
  isOpen,
  user,
  onClose,
  onSave,
  existingUsers,
}) => {
  const [username, setUsername] = useState("");
  const [priority, setPriority] = useState("low");
  const [validationErrors, setValidationErrors] = useState<{
    username?: string;
  }>({});
  const [role, setRole] = useState<"creator" | "watched" | "both" | "none">(
    "none"
  );

  useEffect(() => {
    if (user) {
      setUsername(user.username || "");
      setPriority(user.priority || "low");
      if (user.is_creator && user.is_watched) {
        setRole("both");
      } else if (user.is_creator) {
        setRole("creator");
      } else if (user.is_watched) {
        setRole("watched");
      } else {
        setRole("none");
      }
    }
  }, [user]);

  const handleSave = async () => {
    setValidationErrors({});

    if (!username.trim()) {
      setValidationErrors({ username: "Username cannot be empty." });
      return;
    }

    if (username.startsWith("@")) {
      setValidationErrors({ username: "Username cannot start with '@'." });
      return;
    }

    const isDuplicate = existingUsers.some(
      (existingUser) =>
        existingUser.username === username && existingUser.id !== user?.id
    );

    if (isDuplicate) {
      setValidationErrors({ username: "This handle already exists." });
      return;
    }

    if (
      username === user?.username &&
      priority === user.priority &&
      ((user.is_creator && user.is_watched && role === "both") ||
        (user.is_creator && !user.is_watched && role === "creator") ||
        (!user.is_creator && user.is_watched && role === "watched"))
    ) {
      setValidationErrors({ username: "No changes were made." });
      return;
    }

    try {
      const updatedUser: OrianeUser = {
        ...user!,
        username,
        priority,
        is_creator: role === "creator" || role === "both",
        is_watched: role === "watched" || role === "both",
      };

      await onSave(updatedUser);
      onClose();
    } catch (error) {
      console.error("Error saving user:", error);
    }
  };

  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-semibold">Edit User</h2>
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
              onChange={(e) => {
                setUsername(e.target.value);
                setValidationErrors((prev) => ({
                  ...prev,
                  username: undefined,
                }));
              }}
              placeholder="Enter new username"
              className="w-full"
            />
            {validationErrors.username && (
              <p className="text-red-500 text-sm mt-1">
                {validationErrors.username}
              </p>
            )}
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

          <div className="mb-4">
            <label className="block text-gray-700">Role</label>
            <select
              value={role}
              onChange={(e) =>
                setRole(e.target.value as "creator" | "watched" | "both")
              }
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
            >
              <option value="both">Both</option>
              <option value="creator">User</option>
              <option value="watched">Watched</option>
            </select>
          </div>
        </div>
        <div className="flex justify-end p-4 border-t">
          <Button variant="outline" onClick={onClose} className="mr-2">
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!!validationErrors.username}>
            Save
          </Button>
        </div>
      </div>
    </div>
  );
};

export default EditUserModal;
