import React, { useState, useEffect } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Alert, AlertDescription } from "../ui/alert";
import { OrianeUser } from "@/types/database.types";

interface EditUserModalProps {
  isOpen: boolean;
  user: OrianeUser | null;
  onClose: () => void;
  onSave: (updatedUser: OrianeUser) => Promise<void>;
}

const EditUserModal: React.FC<EditUserModalProps> = ({
  isOpen,
  user,
  onClose,
  onSave,
}) => {
  const [username, setUsername] = useState("");
  const [checkFrequencyValue, setCheckFrequencyValue] = useState<number | "">(
    ""
  );
  const [checkFrequencyUnit, setCheckFrequencyUnit] = useState<
    "hours" | "days" | "weeks" | "months"
  >("months");
  const [priority, setPriority] = useState("low");
  const [isCreator, setIsCreator] = useState(false);
  const [error, setError] = useState("");
  
  useEffect(() => {
    if (user) {
      setUsername(user.username || "");
      setCheckFrequencyValue(
        user.check_frequency ? user.check_frequency / 43200 : ""
      );
      setPriority(user.priority || "low");
      setIsCreator(user.is_creator || false);
    }
  }, [user]);

  const handleSave = async () => {
    setError("");

    if (!username.trim()) {
      setError("Username cannot be empty.");
      return;
    }

    if (username.startsWith("@")) {
      setError("Username cannot start with '@'.");
      return;
    }

    const frequencyInMinutes =
      checkFrequencyValue && checkFrequencyUnit === "hours"
        ? checkFrequencyValue * 60
        : checkFrequencyValue && checkFrequencyUnit === "days"
        ? checkFrequencyValue * 1440
        : checkFrequencyValue && checkFrequencyUnit === "weeks"
        ? checkFrequencyValue * 10080
        : checkFrequencyValue && checkFrequencyUnit === "months"
        ? checkFrequencyValue * 43200
        : 43200;

    try {
      const userWithCurrentUsername = {
        ...user!,
        currentUsername: user?.username,
        username,
        check_frequency: frequencyInMinutes,
        priority,
        is_creator: isCreator,
        account_status: "not checked",
        state_error: false,
      } as OrianeUser & { currentUsername: string };

      await onSave(userWithCurrentUsername);
      onClose();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (err: any) {
      if (err.response?.data?.message === "Username already exists") {
        setError("The username you are trying to set already exists.");
      } else {
        setError(
          err.response?.data?.message || "An unexpected error occurred."
        );
      }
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
              onChange={(e) => setUsername(e.target.value)}
              placeholder={user?.username || "Enter new username"}
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700">Check Frequency</label>
            <div className="flex items-center">
              <Input
                type="number"
                value={checkFrequencyValue}
                onChange={(e) =>
                  setCheckFrequencyValue(
                    e.target.value ? parseFloat(e.target.value) : ""
                  )
                }
                placeholder="1 (default is 1 month)"
                className="mr-2"
              />
              <select
                value={checkFrequencyUnit}
                onChange={(e) =>
                  setCheckFrequencyUnit(
                    e.target.value as typeof checkFrequencyUnit
                  )
                }
                className="border border-gray-300 rounded-lg px-3 py-2"
              >
                <option value="hours">Hours</option>
                <option value="days">Days</option>
                <option value="weeks">Weeks</option>
                <option value="months">Months</option>
              </select>
            </div>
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
            <input
              type="checkbox"
              checked={isCreator}
              onChange={(e) => setIsCreator(e.target.checked)}
              className="mr-2"
            />
            <label className="text-gray-700">Is this a creator account?</label>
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

export default EditUserModal;
