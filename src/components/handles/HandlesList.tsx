/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Bell,
  Power,
  Clock,
  PowerOff,
  Eye,
  RotateCcw,
  Loader2,
  AlertTriangle,
  AlertCircle,
  Shield,
  CheckCircle2,
  XCircle,
  Calendar,
  CalendarClock,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import UploadModal from "./UploadModal";
import { formatNumber } from "@/lib/utils";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import axios from "axios";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import useApi from "@/hooks/useApi";
import { OrianeUser, InstagramProfile } from "@/types/database.types";
import AddUser from "@/components/handles/AddUser";
import EditUserModal from "./EditUser";
import { Pencil } from "lucide-react";
import { AxiosError } from "axios";
import ImageWithProxy from "../common/ImageWithProxy";
import { useEnvironment } from "@/hooks/useEnvironment";

const baseProxyUrl =
  import.meta.env.VITE_PROXY_URL || "Add VITE_PROXY_URL .env";

export default function HandlesList() {
  const api = useApi();
  const { currentEnvironment } = useEnvironment();
  const [users, setUsers] = useState<OrianeUser[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedProfile, setSelectedProfile] =
    useState<InstagramProfile | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loadingScraping, setLoadingScraping] = useState<string | null>(null);
  const [_isLoading, setIsLoading] = useState(true);
  const [_error, setError] = useState<string | null>(null);
  const [profileError, setProfileError] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<OrianeUser | null>(null);
  const [_validationErrors, setValidationErrors] = useState<{
    username?: string;
  }>({});
  const [_hoveredRow, setHoveredRow] = useState<string | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const LIMIT = 50;
  const [offset, setOffset] = useState(0);
  const [nextPage, setNextPage] = useState(false);
  const [prevPage, setPrevPage] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [count, setCount] = useState(0);

  const getDefaultTab = () => {
    const storedTab = localStorage.getItem("activeTab");
    return storedTab === "users" || storedTab === "watched"
      ? storedTab
      : "users";
  };

  const [activeTab, setActiveTab] = useState<"users" | "watched">(
    getDefaultTab()
  );

  const closeEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedUser(null);
  };

  const fetchUsersData = async (
    type: "users" | "watched",
    offset = 0,
    limit = LIMIT,
    searchTerm?: string
  ) => {
    setIsLoading(true);
    try {
      const response = await api.get.orianeUsers(
        currentEnvironment,
        type,
        offset,
        limit,
        searchTerm
      );

      if (!response || !response.data) {
        throw new Error("Invalid API response");
      }

      setUsers(response.data);
      setCount(response.total);

      const calculatedTotalPages = Math.ceil(response.total / LIMIT) || 1;
      setTotalPages(calculatedTotalPages);

      setNextPage(offset + LIMIT < response.total);
      setPrevPage(offset > 0);

      setError(null);
    } catch (err) {
      console.error("Error fetching users:", err);
      setError("Failed to fetch users.");
      toast.error("Error", {
        description: "Failed to fetch users. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    setPageNumber(1);
    setOffset(0);
    fetchUsersData(activeTab, 0, LIMIT, searchTerm);
  }, [searchTerm, activeTab, currentEnvironment]);

  const goToNextPage = () => {
    const newPageNumber = pageNumber + 1;
    const newOffset = offset + LIMIT;

    if (newPageNumber <= totalPages) {
      setPageNumber(newPageNumber);
      setOffset(newOffset);
      fetchUsersData(activeTab, newOffset, LIMIT, searchTerm);
    }
  };

  const goToPrevPage = () => {
    const newPageNumber = pageNumber - 1;
    const newOffset = offset - LIMIT;

    if (newPageNumber >= 1) {
      setPageNumber(newPageNumber);
      setOffset(newOffset);
      fetchUsersData(activeTab, newOffset, LIMIT, searchTerm);
    }
  };

  const handlePageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPage = parseInt(e.target.value, 10) || 1;
    setPageNumber(newPage);
  };

  const handlePageSubmit = () => {
    const validPageNumber = Math.min(Math.max(pageNumber, 1), totalPages);
    const newOffset = (validPageNumber - 1) * LIMIT;
    setPageNumber(validPageNumber);
    setOffset(newOffset);
    fetchUsersData(activeTab, newOffset, LIMIT, searchTerm);
  };

  const paginatedUsers = users;

  const openEditModal = (user: OrianeUser) => {
    closeEditModal();
    setSelectedUser(user);
    setIsEditModalOpen(true);
  };

  const handleProcessUsername = async (
    username: string
  ): Promise<{ success: boolean; message: string }> => {
    try {
      const existingUser = await api.get.orianeUser(username);
      console.log("Existing User:", existingUser);

      if (existingUser) {
        if (existingUser.is_creator && !existingUser.is_watched) {
          await api.patch.patchOrianeUser(username, {
            currentUsername: username,
            updates: { is_watched: true },
          });

          return {
            success: true,
            message: "Existing handle updated to Both roles.",
          };
        } else if (existingUser.is_watched) {
          return {
            success: false,
            message: "This handle is already being watched.",
          };
        }
      }

      await api.post.addWatchedHandle({
        username,
      });

      return {
        success: true,
        message: "Handle successfully added to the watchlist.",
      };
    } catch (error: any) {
      console.error(`Error processing username: ${username}`, error);

      if (error.response?.status === 404) {
        try {
          await api.post.addWatchedHandle({
            username,
          });

          return {
            success: true,
            message: "Handle successfully added to the watchlist.",
          };
        } catch (addError) {
          console.error(`Error adding new user: ${username}`, addError);
          return { success: false, message: "Failed to add new user." };
        }
      } else if (error.response?.status === 409) {
        return {
          success: false,
          message: "This handle is already being watched.",
        };
      } else {
        return {
          success: false,
          message: "Unexpected error while processing user.",
        };
      }
    }
  };

  const handleWatchlistSubmit = async (processedUsernames: string[]) => {
    if (processedUsernames.length > 0) {
      await fetchUsersData(activeTab, offset, LIMIT, searchTerm);

      toast.success("Success", {
        description: `${processedUsernames.length} profiles added to watchlist.`,
      });

      setIsUploadModalOpen(false);
    } else {
      toast.error("Error", {
        description: "No profiles were successfully processed.",
      });
    }
  };

  const handleAddUser = async (newUser: {
    username: string;
    priority: string;
    environment: string;
  }) => {
    try {
      console.log(newUser.username);

      let existingUser = null;
      try {
        existingUser = await api.get.orianeUser(newUser.username);
        console.log("Existing User:", existingUser);
      } catch (err) {
        console.error("Error fetching existing user:", err);
      }

      if (existingUser) {
        if (existingUser.is_watched && !existingUser.is_creator) {
          await api.patch.patchOrianeUser(newUser.username, {
            currentUsername: newUser.username,
            updates: { is_creator: true },
          });

          await fetchUsersData(activeTab, offset, LIMIT, searchTerm);

          toast.info("Updated", {
            description: "This handle was updated to Both roles.",
          });

          setIsAddModalOpen(false);
          return;
        } else {
          toast.error("Error", {
            description: "This handle already exists as a user.",
          });
          return;
        }
      }

      const userToAdd = { ...newUser };

      await api.post.addUser(userToAdd);
      await fetchUsersData(activeTab, offset, LIMIT, searchTerm);

      toast.success("Success", {
        description: "User added successfully.",
      });
      setIsAddModalOpen(false);
    } catch (error) {
      console.error("Error in handleAddUser:", error);

      if (error instanceof AxiosError && error.response) {
        const errorMessage =
          error.response?.data?.message || "Failed to add the user. Try again.";
        if (errorMessage.includes("already exists")) {
          toast.error("Error", {
            description: "This handle already exists.",
          });
        } else if (errorMessage.includes("invalid data")) {
          toast.warning("Warning", {
            description:
              "The provided data is invalid. Please check your input.",
          });
        } else {
          toast.error("Error", {
            description: errorMessage,
          });
        }
      }
    }
  };

  const handleEditUser = async (updatedUser: OrianeUser) => {
    if (!selectedUser) {
      console.error("No user selected to edit.");
      return;
    }

    const payload = {
      currentUsername: `${selectedUser.username}`,
      updates: {
        username: updatedUser.username,
        priority: updatedUser.priority,
        is_creator: updatedUser.is_creator,
        is_watched: updatedUser.is_watched,
        account_status: "Unchecked",
        state_error: false,
        error_message: "",
      },
    };

    try {
      const response = await api.patch.patchOrianeUser(
        selectedUser.username,
        payload
      );
      console.log("Backend response:", response);

      await fetchUsersData(activeTab, offset, LIMIT, searchTerm);
      toast.success("Success", {
        description: `User "${updatedUser.username}" updated successfully.`,
      });
      closeEditModal();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const errorMessage = error.response?.data?.message || "Unknown error.";
        setValidationErrors((prevErrors) => ({
          ...prevErrors,
          username: errorMessage.includes("username")
            ? errorMessage
            : undefined,
        }));
      } else {
        setValidationErrors((prevErrors) => ({
          ...prevErrors,
          username: "Failed to update the user. Please try again.",
        }));
      }
    }
  };

  const toggleDeactivate = async (userId: string) => {
    try {
      const updatedUser = (await api.patch.toggleDeactivate(
        userId
      )) as OrianeUser;

      setUsers((prevUsers) =>
        prevUsers.map((user) => (user.id === userId ? updatedUser : user))
      );

      await fetchUsersData(activeTab, offset, LIMIT, searchTerm);

      toast.success("Success", {
        description: "User has been deactivated successfully.",
      });
    } catch (err) {
      console.error("Error deactivating user:", err);
      toast.error("Error", {
        description: "Failed to deactivate user.",
      });
    }
  };

  const toggleActivate = async (userId: string) => {
    try {
      const updatedUser = (await api.patch.toggleActivate(
        userId
      )) as OrianeUser;

      setUsers((prevUsers) =>
        prevUsers.map((user) => (user.id === userId ? updatedUser : user))
      );

      await fetchUsersData(activeTab, offset, LIMIT, searchTerm);

      toast.success("Success", {
        description: "User has been activated successfully.",
      });
    } catch (err) {
      console.error("Error activating user:", err);
      toast.error("Error", {
        description: "Failed to activate user.",
      });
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

  const startProfileScraping = async (username: string) => {
    setLoadingScraping(username);

    try {
      const result = await api.get.runUserScraping(username);

      if (result.success) {
        toast.success("Success", {
          description: result.message,
        });

        setUsers((prevUsers) =>
          prevUsers.map((user) =>
            user.username === username
              ? {
                  ...user,
                  account_status: "Checked",
                  state_error: false,
                  error_message: "",
                }
              : user
          )
        );
      } else {
        toast.error("Error", {
          description: result.message,
        });

        setUsers((prevUsers) =>
          prevUsers.map((user) =>
            user.username === username
              ? {
                  ...user,
                  account_status: "Error",
                  state_error: true,
                  error_message: result.message,
                }
              : user
          )
        );
      }
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || "Unknown error occurred";
      toast.error("Error", {
        description: "An unexpected error occurred during scraping.",
      });

      setUsers((prevUsers) =>
        prevUsers.map((user) =>
          user.username === username
            ? {
                ...user,
                account_status: "error",
                state_error: true,
                error_message: errorMsg,
              }
            : user
        )
      );
    } finally {
      setLoadingScraping(null);
    }
  };

  const startContentScraping = async (username: string) => {
    setLoadingScraping(username);

    try {
      const result = await api.get.refreshWatchedContentByUser(username);

      if (result.success) {
        toast.success("Success", {
          description: result.message,
        });
      } else {
        toast.error("Error", {
          description: result.message,
        });
      }
    } catch (err: any) {
      toast.error("Error", {
        description: "An unexpected error occurred during scraping.",
      });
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
        const proxyUrl = `${baseProxyUrl}?url=${encodeURIComponent(
          profile.profile_pic || "/placeholder.svg"
        )}`;
        console.log(proxyUrl);
        setSelectedProfile({ ...profile, profile_pic: proxyUrl });
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
      setProfileError(true);
      setSelectedProfile(null);
      toast.error("Error", {
        description: "Failed to load profile.",
      });
    } finally {
      setIsModalOpen(true);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedProfile(null);
    setProfileError(false);
  };

  const renderPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
        return (
          <Badge className="bg-red-100 text-red-700 border-none px-2.5 py-1 flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" />
            High
          </Badge>
        );
      case "medium":
        return (
          <Badge className="bg-yellow-100 text-yellow-700 border-none px-2.5 py-1 flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5" />
            Medium
          </Badge>
        );
      case "low":
        return (
          <Badge className="bg-blue-100 text-blue-700 border-none px-2.5 py-1 flex items-center gap-1.5">
            <Shield className="h-3.5 w-3.5" />
            Low
          </Badge>
        );
      default:
        return null;
    }
  };

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "Checked":
        return (
          <Badge className="bg-green-100 text-green-700 border-none px-2.5 py-1 flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Checked
          </Badge>
        );
      case "Error":
        return (
          <Badge className="bg-red-100 text-red-700 border-none px-2.5 py-1 flex items-center gap-1.5">
            <XCircle className="h-3.5 w-3.5" />
            Error
          </Badge>
        );
      case "Pending":
        return (
          <Badge className="bg-yellow-100 text-yellow-700 border-none px-2.5 py-1 flex items-center gap-1.5">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Pending
          </Badge>
        );
      default:
        return null;
    }
  };

  const renderRoleBadge = (user: boolean, watched: boolean) => {
    if (!user && watched) {
      return (
        <Badge className="bg-green-100 text-green-700 border-none px-2.5 py-1 flex items-center gap-1.5">
          <Eye className="h-3.5 w-3.5" />
          Watched
        </Badge>
      );
    } else if (user && !watched) {
      return (
        <Badge className="bg-blue-100 text-blue-700 border-none px-2.5 py-1 flex items-center gap-1.5">
          <Bell className="h-3.5 w-3.5" />
          Monitored
        </Badge>
      );
    } else if (user && watched) {
      return (
        <Badge className="bg-purple-100 text-purple-700 border-none px-2.5 py-1 flex items-center gap-1.5">
          <Shield className="h-3.5 w-3.5" />
          Both
        </Badge>
      );
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) {
      return { date: "N/A", time: "N/A" };
    }
    try {
      const isoString = dateString.includes("T")
        ? dateString
        : dateString.replace(" ", "T");
      const date = new Date(isoString);

      if (isNaN(date.getTime())) {
        return { date: "N/A", time: "N/A" };
      }

      const formattedDate = date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
      const formattedTime = date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
      return { date: formattedDate, time: formattedTime };
    } catch (error) {
      console.error("Error parsing date:", dateString, error);
      return { date: "N/A", time: "N/A" };
    }
  };

  return (
    <div className="flex justify-between items-center mb-6">
      <div className="flex items-center gap-3">
        <div className="bg-purple-500 p-2 rounded-lg">
          <Eye className="h-5 w-5 text-white" />
        </div>
        <h2 className="text-2xl font-semibold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
          {activeTab === "users" ? "Users" : "Watched"}
        </h2>
      </div>
      <Tabs
        value={activeTab}
        onValueChange={(value) => {
          setActiveTab(value as "users" | "watched");
          localStorage.setItem("activeTab", value);
        }}
        className="w-full"
      >
        <TabsList className="flex gap-4 mb-4 max-w-[190px]">
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="watched">Watched</TabsTrigger>
        </TabsList>

        <div className="flex flex-wrap justify-between items-center mb-4 gap-4">
          <Input
            placeholder="Search handles"
            className="max-w-md flex-grow"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="flex flex-col gap-4">
            <Button
              className="bg-purple-500 text-white"
              onClick={() =>
                activeTab === "users"
                  ? setIsAddModalOpen(true)
                  : setIsUploadModalOpen(true)
              }
            >
              {activeTab === "users" ? "Add User" : "Add to Watchlist"}
            </Button>
            <span className="text-sm text-gray-500">
              {" "}
              {count != null ? formatNumber(count) : 0} records
            </span>
          </div>
        </div>

        <TabsContent value="users">
          <div className="border rounded-lg overflow-x-auto overflow-y-hidden w-full">
            <div className="flex-1">
              <Table className="min-w-max w-full">
                <TableHeader className="bg-gray-50/80">
                  <TableRow className="border-b">
                    <TableHead className="text-center p-4 font-medium text-gray-500">
                      Username
                    </TableHead>
                    <TableHead className="text-center p-4 font-medium text-gray-500">
                      Account Status
                    </TableHead>
                    <TableHead className="text-center p-4 font-medium text-gray-500">
                      Check Frequency
                    </TableHead>
                    <TableHead className="text-center p-4 font-medium text-gray-500">
                      Priority
                    </TableHead>
                    <TableHead className="text-center p-4 font-medium text-gray-500">
                      Role
                    </TableHead>
                    <TableHead className="text-center p-4 font-medium text-gray-500">
                      Last Time Checked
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
                  {paginatedUsers.length > 0 ? (
                    paginatedUsers.map((user, index) => (
                      <motion.tr
                        key={user.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                        className="group border-b border-gray-100 hover:bg-gray-50/50"
                        onMouseEnter={() => setHoveredRow(user.id)}
                        onMouseLeave={() => setHoveredRow(null)}
                      >
                        <TableCell className="p-2 text-purple-600 text-center">
                          {user.username}
                        </TableCell>
                        <TableCell className="p-2 text-center">
                          {renderStatusBadge(user.account_status)}
                        </TableCell>
                        <TableCell className="p-2 text-center">
                          <Badge className="bg-gray-100 text-gray-700 border-none px-2.5 py-1 flex items-center gap-1.5">
                            <CalendarClock className="h-3.5 w-3.5" />
                            {formatCheckFrequency(user.check_frequency)}
                          </Badge>
                        </TableCell>
                        <TableCell className="p-2 text-center">
                          {renderPriorityBadge(user.priority)}
                        </TableCell>
                        <TableCell className="p-2 text-center">
                          {renderRoleBadge(user.is_creator, user.is_watched)}
                        </TableCell>
                        <TableCell className="p-2 text-center">
                          <div className="flex flex-col space-y-1 mx-auto w-fit">
                            <div className="flex items-center text-sm text-gray-700">
                              <Calendar className="h-3.5 w-3.5 mr-1.5 text-gray-500" />
                              {formatDate(user.last_checked).date}
                            </div>
                            <div className="flex items-center text-sm text-gray-500">
                              <Clock className="h-3.5 w-3.5 mr-1.5 text-gray-400" />
                              {formatDate(user.last_checked).time}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="p-2 text-center">
                          <div className="flex flex-col space-y-1 mx-auto w-fit">
                            <div className="flex items-center text-sm text-gray-700">
                              <Calendar className="h-3.5 w-3.5 mr-1.5 text-gray-500" />
                              {formatDate(user.next_check_at).date}
                            </div>
                            <div className="flex items-center text-sm text-gray-500">
                              <Clock className="h-3.5 w-3.5 mr-1.5 text-gray-400" />
                              {formatDate(user.next_check_at).time}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="p-2 text-center">
                          <div className="flex flex-wrap gap-2 justify-center">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                user.is_deactivated
                                  ? toggleActivate(user.id)
                                  : toggleDeactivate(user.id)
                              }
                              className={
                                user.is_deactivated
                                  ? "text-green-600"
                                  : "text-red-600"
                              }
                            >
                              {user.is_deactivated ? (
                                <Power className="h-4 w-4" />
                              ) : (
                                <PowerOff className="h-4 w-4" />
                              )}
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
                              onClick={() =>
                                startProfileScraping(user.username)
                              }
                              disabled={loadingScraping === user.username}
                            >
                              {loadingScraping === user.username ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <RotateCcw className="h-4 w-4" />
                              )}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openProfileModal(user.username)}
                              disabled={user.account_status !== "Checked"}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </motion.tr>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className="text-center py-4 text-gray-500"
                      >
                        No users found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="watched">
          <div className="border rounded-lg overflow-x-auto w-full">
            <div className="flex-1">
              <Table className="min-w-max w-full">
                <TableHeader className="bg-gray-50/80">
                  <TableRow className="border-b">
                    <TableHead className="text-center p-4 font-medium text-gray-500">
                      Username
                    </TableHead>
                    <TableHead className="text-center p-4 font-medium text-gray-500">
                      Account Status
                    </TableHead>
                    <TableHead className="text-center p-4 font-medium text-gray-500">
                      Check Frequency
                    </TableHead>
                    <TableHead className="text-center p-4 font-medium text-gray-500">
                      Priority
                    </TableHead>
                    <TableHead className="text-center p-4 font-medium text-gray-500">
                      Role
                    </TableHead>
                    <TableHead className="text-center p-4 font-medium text-gray-500">
                      Last Time Checked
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
                  {paginatedUsers.length > 0 ? (
                    paginatedUsers.map((user, index) => (
                      <motion.tr
                        key={user.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                        className="group border-b border-gray-100 hover:bg-gray-50/50"
                        onMouseEnter={() => setHoveredRow(user.id)}
                        onMouseLeave={() => setHoveredRow(null)}
                      >
                        <TableCell className="p-2 text-purple-600 text-center">
                          {user.username}
                        </TableCell>
                        <TableCell className="p-2 text-center">
                          {renderStatusBadge(user.account_status)}
                        </TableCell>
                        <TableCell className="p-2 text-center">
                          <Badge className="bg-gray-100 text-gray-700 border-none px-2.5 py-1 flex items-center gap-1.5">
                            <CalendarClock className="h-3.5 w-3.5" />
                            {formatCheckFrequency(user.check_frequency)}
                          </Badge>
                        </TableCell>
                        <TableCell className="p-2 text-center">
                          {renderPriorityBadge(user.priority)}
                        </TableCell>
                        <TableCell className="p-2 text-center">
                          {renderRoleBadge(user.is_creator, user.is_watched)}
                        </TableCell>
                        <TableCell className="p-2 text-center">
                          <div className="flex items-center gap-1.5 text-gray-700">
                            <Clock className="h-4 w-4 text-gray-500" />
                            {user.last_checked}
                          </div>
                        </TableCell>
                        <TableCell className="p-2 text-center">
                          <div className="flex items-center gap-1.5 text-gray-700">
                            <Calendar className="h-4 w-4 text-gray-500" />
                            {user.next_check_at}
                          </div>
                        </TableCell>
                        <TableCell className="p-2 text-center">
                          <div className="flex gap-2 justify-center">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() =>
                                user.is_deactivated
                                  ? toggleActivate(user.id)
                                  : toggleDeactivate(user.id)
                              }
                              className={
                                user.is_deactivated
                                  ? "text-green-600"
                                  : "text-red-600"
                              }
                            >
                              {user.is_deactivated ? (
                                <Power className="h-4 w-4" />
                              ) : (
                                <PowerOff className="h-4 w-4" />
                              )}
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
                              onClick={() =>
                                startProfileScraping(user.username)
                              }
                              disabled={loadingScraping === user.username}
                            >
                              {loadingScraping === user.username ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <RotateCcw className="h-4 w-4" />
                              )}
                            </Button>
                            <Button
                              variant="outline"
                              className="bg-primary"
                              size="sm"
                              onClick={() =>
                                startContentScraping(user.username)
                              }
                              disabled={loadingScraping === user.username}
                            >
                              {loadingScraping === user.username ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <RotateCcw className="h-4 w-4" />
                              )}
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openProfileModal(user.username)}
                              disabled={user.account_status !== "Checked"}
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </motion.tr>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className="text-center py-4 text-gray-500"
                      >
                        No watched handles found.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <div className="flex justify-center w-full mt-4">
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={goToPrevPage}
                className={!prevPage ? "cursor-not-allowed opacity-50" : ""}
                isActive={!prevPage}
              >
                Previous
              </PaginationPrevious>
            </PaginationItem>
            <PaginationItem className="flex items-center">
              <input
                type="number"
                value={pageNumber}
                onChange={handlePageInputChange}
                onBlur={handlePageSubmit}
                min={1}
                max={totalPages}
                className="w-12 text-center border rounded-md border-gray-300"
              />
              <span className="mx-2">/</span>
              <span className="mr-2">{totalPages}</span>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={goToNextPage}
                className={!nextPage ? "cursor-not-allowed opacity-50" : ""}
                isActive={!nextPage}
              >
                Next
              </PaginationNext>
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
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
                    <div className="relative">
                      <div className="w-40 h-40 rounded-full bg-gradient-to-r p-1 from-pink-500 via-red-500 to-yellow-500">
                        <div className="w-full h-full rounded-full bg-white flex items-center justify-center">
                          <ImageWithProxy
                            imageUrl={
                              selectedProfile?.profile_pic || "/placeholder.svg"
                            }
                            altText={`Profile picture`}
                            className="w-36 h-36 rounded-full object-cover"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold">
                        {selectedProfile.full_name}
                      </h3>
                      <p className="text-gray-500">
                        @{selectedProfile.username}
                      </p>
                      <p className="text-gray-500">
                        @{selectedProfile.public_email}
                      </p>
                      {selectedProfile.username && (
                        <a
                          href={`https://www.instagram.com/${selectedProfile.username}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-blue-500 hover:underline mt-2 inline-block"
                        >
                          View Instagram Profile
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-row gap-3 mb-4">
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

      <AddUser
        isOpen={isAddModalOpen}
        user={selectedUser}
        onClose={() => setIsAddModalOpen(false)}
        onUserAdded={handleAddUser}
        existingUsers={users}
      />
      <EditUserModal
        isOpen={isEditModalOpen}
        user={selectedUser}
        onClose={closeEditModal}
        onSave={handleEditUser}
        existingUsers={users}
      />
      <UploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onSubmit={handleWatchlistSubmit}
        onProcessUsername={handleProcessUsername}
        refreshUsers={() => fetchUsersData(activeTab, 0, LIMIT, searchTerm)}
      />
    </div>
  );
}
