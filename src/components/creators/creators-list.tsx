/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import useApi from "@/hooks/useApi";
import { OrianeUser, InstagramProfile } from "@/types/database.types";
import AddUser from "./addUser";
import EditUserModal from "./editUser";
import { Pencil } from "lucide-react";

export default function CreatorsList() {
  const api = useApi();

  const [users, setUsers] = useState<OrianeUser[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProfile, setSelectedProfile] =
    useState<InstagramProfile | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loadingScraping, setLoadingScraping] = useState<string | null>(null);
  const [_isLoading, setIsLoading] = useState(true);
  const [_error, setError] = useState<string | null>(null);
  const [profileError, setProfileError] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<OrianeUser | null>(null);

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedUser(null);
  };

  const refreshUsers = async () => {
    const fetchedUsers = await api.get.orianeUsers();
    setUsers(fetchedUsers);
  };

  useEffect(() => {
    const fetchUsersData = async () => {
      setIsLoading(true);
      try {
        const fetchedUsers = await api.get.orianeUsers();
        setUsers(fetchedUsers);
        setError(null);
      } catch (err) {
        console.error("Error fetching users:", err);
        setError("Failed to fetch users.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsersData();
  }, []);

  const filteredUsers = users.filter((user) =>
    user.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openEditModal = (user: OrianeUser) => {
    closeEditModal();
    setSelectedUser(user);
    setIsEditModalOpen(true);
  };

  const handleSaveUser = async (updatedUser: OrianeUser) => {
    try {
      await api.patch.patchOrianeUser(updatedUser.username, {
        checkFrequency: updatedUser.check_frequency,
        priority: updatedUser.priority,
        isCreator: updatedUser.is_creator,
      });

      await refreshUsers();
      alert("Usuario actualizado con éxito.");
      closeEditModal();
    } catch (error) {
      console.error("Error al actualizar el usuario:", error);
      alert("Cannot upgrade user now.");
    }
  };

  const toggleDeactivate = async (userId: string, isDeactivated: boolean) => {
    try {
      await api.patch.toggleDeactivate(userId, !isDeactivated);
      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user.id === userId
            ? { ...user, is_deactivated: !isDeactivated }
            : user
        )
      );
    } catch (err) {
      console.error("Error toggling deactivate:", err);
    }
  };

  const formatCheckFrequency = (minutes: number) => {
    if (minutes === 43200) {
      return "1 month";
    }
    if (minutes % 1440 === 0) {
      return `${minutes / 1440} days`;
    }
    if (minutes % 60 === 0) {
      return `${minutes / 60} hours`;
    }
    return `${minutes} minutes`;
  };

  const startScraping = async (username: string) => {
    setLoadingScraping(username);
    try {
      await api.get.startScraping(username);
      const updatedUsers = await api.get.orianeUsers();
      setUsers(updatedUsers);
    } catch (err) {
      console.error("Error starting scraping:", err);
    } finally {
      setLoadingScraping(null);
    }
  };

  const openProfileModal = async (username: string) => {
    try {
      const profile = await api.get.instagramUsers(username);

      if (!profile || Array.isArray(profile)) {
        setProfileError(true);
        setSelectedProfile(null);
      } else {
        setProfileError(false);
        setSelectedProfile(profile);
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
      setProfileError(true);
      setSelectedProfile(null);
    } finally {
      setIsModalOpen(true);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedProfile(null);
    setProfileError(false);
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "low":
        return (
          <span className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-sm">
            {priority}
          </span>
        );
      case "medium":
        return (
          <span className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm">
            {priority}
          </span>
        );
      case "high":
        return (
          <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-sm">
            {priority}
          </span>
        );
      default:
        return priority;
    }
  };

  const renderCreatorBadge = (isCreator: boolean) => {
    return (
      <Badge
        className={`px-2 py-1 rounded-full ${
          isCreator ? "bg-blue-100 text-blue-700" : "bg-gray-100 text-gray-700"
        }`}
      >
        {isCreator ? "True" : "False"}
      </Badge>
    );
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-semibold mb-6">Oriane Users</h1>
      <div className="flex justify-between items-center mb-4">
        <Input
          placeholder="Search users"
          className="max-w-md"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <div className="flex">
          <AddUser onUserAdded={refreshUsers} />
        </div>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader className="bg-gray-50/80">
            <TableRow className="border-b">
              <TableHead className="text-center p-4 font-medium text-gray-500">
                Username
              </TableHead>
              <TableHead className="text-center p-4 font-medium text-gray-500">
                Check Frequency
              </TableHead>
              <TableHead className="text-center p-4 font-medium text-gray-500">
                Priority
              </TableHead>
              <TableHead className="text-center p-4 font-medium text-gray-500">
                Creator
              </TableHead>
              <TableHead className="text-center p-4 font-medium text-gray-500">
                Last Checked
              </TableHead>
              <TableHead className="text-center p-4 font-medium text-gray-500">
                Next Check
              </TableHead>
              <TableHead className="text-center p-4 font-medium text-gray-500">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredUsers.map((user) => (
              <TableRow key={user.id} className="border-b hover:bg-gray-50">
                <TableCell className="p-2 text-purple-600 text-center">
                  {user.username}
                </TableCell>
                <TableCell className="p-2 text-center">
                  {formatCheckFrequency(user.check_frequency)}
                </TableCell>
                <TableCell className="p-2 text-center">
                  {getPriorityBadge(user.priority)}
                </TableCell>
                <TableCell className="p-2 text-center">
                  {renderCreatorBadge(user.is_creator || false)}
                </TableCell>
                <TableCell className="p-2 text-center">
                  {user.last_checked
                    ? new Date(user.last_checked).toLocaleString()
                    : "N/A"}
                </TableCell>
                <TableCell className="p-2 text-center">
                  {user.is_deactivated
                    ? "N/A"
                    : user.next_check_at
                    ? new Date(user.next_check_at).toLocaleString()
                    : "N/A"}
                </TableCell>
                <TableCell className="p-2 text-center">
                  <div className="flex gap-2 justify-center">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        toggleDeactivate(user.id, user.is_deactivated)
                      }
                    >
                      {user.is_deactivated ? "Activate" : "Deactivate"}
                    </Button>
                    <Button
                      onClick={() => openEditModal(user)}
                      variant="outline"
                      size="sm"
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => startScraping(user.username)}
                      disabled={loadingScraping === user.username}
                    >
                      {loadingScraping === user.username
                        ? "Scrapping..."
                        : "Start Scrapping"}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openProfileModal(user.username)}
                    >
                      View Profile
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full overflow-hidden">
            <div className="flex justify-between items-center p-4 border-b">
              <h2 className="text-xl font-semibold">
                {profileError ? "Error" : "Profile"}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-500 hover:text-gray-700"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div className="p-4">
              {profileError ? (
                <p className="text-red-500 text-center">
                  Profile data not fetched
                </p>
              ) : selectedProfile ? (
                <div>
                  <div className="flex items-center space-x-4 mb-4">
                    <img
                      src={selectedProfile.profile_pic || "/placeholder.svg"}
                      alt="Profile"
                      className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
                    />
                    <div>
                      <h3 className="text-xl font-semibold">
                        {selectedProfile.full_name}
                      </h3>
                      <p className="text-gray-500">
                        @{selectedProfile.username}
                      </p>
                    </div>
                  </div>
                  <div className="flex justify-between mb-4">
                    <div className="text-center">
                      <p className="font-semibold text-xl">
                        {selectedProfile.media_count}
                      </p>
                      <p className="text-gray-500 text-sm">Posts</p>
                    </div>
                    <div className="text-center">
                      <p className="font-semibold text-xl">
                        {selectedProfile.followers_count}
                      </p>
                      <p className="text-gray-500 text-sm">Followers</p>
                    </div>
                    <div className="text-center">
                      <p className="font-semibold text-xl">
                        {selectedProfile.following_count}
                      </p>
                      <p className="text-gray-500 text-sm">Following</p>
                    </div>
                  </div>
                  <p className="text-gray-700 mb-4">
                    {selectedProfile.biography || "No bio available"}
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
      <EditUserModal
        isOpen={isEditModalOpen}
        user={selectedUser}
        onClose={closeEditModal}
        onSave={handleSaveUser}
      />
    </div>
  );
}
