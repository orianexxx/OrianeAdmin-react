import React, { useState } from "react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { OrianeUser } from "@/types/database.types";

interface EditUserModalProps {
  isOpen: boolean;
  user: OrianeUser | null;
  onClose: () => void;
  onSave: (updatedUser: OrianeUser) => void;
}

const EditUserModal: React.FC<EditUserModalProps> = ({
  isOpen,
  user,
  onClose,
  onSave,
}) => {
  const [username, setUsername] = useState(user?.username || "");
  const [checkFrequency, setCheckFrequency] = useState(
    user?.check_frequency || 0
  );

  const handleSave = () => {
    if (user) {
      const updatedUser = {
        ...user,
        username,
        check_frequency: checkFrequency,
      };
      onSave(updatedUser);
    }
  };

  if (!isOpen || !user) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full overflow-hidden">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-semibold">Editar Usuario</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
          ></button>
        </div>
        <div className="p-4">
          <div className="mb-4">
            <label className="block text-gray-700">Username</label>
            <Input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-700">
              Check Frequency (ex: 43200min is 1month)
            </label>
            <Input
              type="number"
              value={checkFrequency}
              onChange={(e) => setCheckFrequency(Number(e.target.value))}
            />
          </div>
        </div>
        <div className="flex justify-end p-4 border-t">
          <Button variant="outline" onClick={onClose} className="mr-2">
            Cancel
          </Button>
          <Button onClick={handleSave}>Guardar</Button>
        </div>
      </div>
    </div>
  );
};

export default EditUserModal;
