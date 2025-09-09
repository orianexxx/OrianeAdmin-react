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
  MoreHorizontal,
  BarChart3,
  RefreshCw,
  Plus,
  Activity,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import UploadModal from "./UploadModal";
// import { formatNumber } from "@/lib/utils";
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
import { CommonTabs, TabContent } from "@/components/common/Tabs";
import axios from "axios";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import useApi from "@/hooks/useApi";
import { OrianeUser, InstagramProfile } from "@/types/database.types";
import AddUser from "@/components/handles/AddUser";
import EditUserModal from "./EditUser";
import ProcessingModal from "./ProcessingModal";
import { Pencil } from "lucide-react";
import { AxiosError } from "axios";
import ImageWithProxy from "../common/ImageWithProxy";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Progress } from "@/components/ui/progress";
import { useHandlesRefresh } from "@/hooks/useHandlesRefresh";

const baseProxyUrl =
  import.meta.env.VITE_PROXY_URL || "Add VITE_PROXY_URL .env";

export default function HandlesTable() {
  const api = useApi();
  const { refreshStatus, refreshProgress, handleRefreshAll, resetRefresh } =
    useHandlesRefresh({
      onRefreshComplete: () =>
        fetchUsersData(activeTab, offset, LIMIT, searchTerm),
    });
  const [users, setUsers] = useState<OrianeUser[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedProfile, setSelectedProfile] =
    useState<InstagramProfile | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loadingScraping, setLoadingScraping] = useState<string | null>(null);
  const [contentRefreshStates, setContentRefreshStates] = useState<{
    [key: string]: boolean;
  }>({});
  const [isLoading, setIsLoading] = useState(true);
  const [_error, setError] = useState<string | null>(null);
  const [profileError, setProfileError] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<OrianeUser | null>(null);
  const [_validationErrors, setValidationErrors] = useState<{
    username?: string;
  }>({});
  const [_hoveredRow, setHoveredRow] = useState<string | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isProcessingModalOpen, setIsProcessingModalOpen] = useState(false);
  const [ongoingProcessingList, setOngoingProcessingList] = useState<{
    username: string;
    status: "pending" | "success" | "error";
    error?: string;
    message?: string;
  }[]>([]);
  const [isProcessingPaused, setIsProcessingPaused] = useState(false);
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

  const [displayedTabData, setDisplayedTabData] = useState<"users" | "watched">(
    getDefaultTab()
  );
  const [activeTab, setActiveTab] = useState<"users" | "watched">(
    getDefaultTab()
  );

  const tabs = [
    { value: "users", label: "Users" },
    { value: "watched", label: "Watched" },
  ];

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
      setDisplayedTabData(type);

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
    setIsLoading(true);
    setCount(0);
    fetchUsersData(activeTab, 0, LIMIT, searchTerm);
  }, [searchTerm, activeTab]);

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
      // First, try to get existing user
      let existingUser = null;
      try {
        existingUser = await api.get.orianeUser(username);
      } catch (getError: any) {
        // 404 is expected for new users, so we continue with adding them
        if (getError.response?.status !== 404) {
          throw getError; // Re-throw if it's not a 404
        }
      }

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

      // Add new watched handle
      try {
        await api.post.addWatchedHandle({
          username,
        });

        return {
          success: true,
          message: "Handle successfully added to the watchlist.",
        };
      } catch (addError: any) {
        console.error(`Error adding watched handle ${username}:`, addError);
        throw addError; // Re-throw to be handled by outer catch
      }
    } catch (error: any) {
      console.error(`Error processing username: ${username}`, error);

      if (error.response?.status === 409) {
        return {
          success: false,
          message: "This handle is already being watched.",
        };
      } else if (error.response?.status === 400) {
        return {
          success: false,
          message: "Invalid handle or handle not found on Instagram.",
        };
      } else {
        return {
          success: false,
          message: error.response?.data?.message || "Failed to add handle to watchlist.",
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

  const handleProcessingUpdate = (processingList: {
    username: string;
    status: "pending" | "success" | "error";
    error?: string;
    message?: string;
  }[]) => {
    setOngoingProcessingList(processingList);
    
    // Check if all processing is complete
    const allProcessed = processingList.every(
      (item) => item.status === "success" || item.status === "error"
    );
    
    if (allProcessed) {
      // All jobs are complete, auto-close after a delay
      setTimeout(() => {
        setOngoingProcessingList([]);
        setIsProcessingModalOpen(false);
        setIsProcessingPaused(false);
        
        const successCount = processingList.filter(item => item.status === "success").length;
        const errorCount = processingList.filter(item => item.status === "error").length;
        
        if (successCount > 0) {
          toast.success(`Processing complete! ${successCount} handles added successfully.`);
        }
        if (errorCount > 0) {
          toast.warning(`${errorCount} handles failed to process.`);
        }
      }, 2000);
    }
  };

  const handleProcessingPause = () => {
    setIsProcessingPaused(true);
    setIsProcessingModalOpen(false);
    toast.info("Processing paused. You can resume anytime using the 'Resume Job' button.");
  };

  const handleProcessingResume = () => {
    setIsProcessingPaused(false);
    setIsProcessingModalOpen(true);
  };

  const handleAddUser = async (newUser: {
    username: string;
    priority: string;
  }) => {
    try {
      let existingUser = null;
      try {
        existingUser = await api.get.orianeUser(newUser.username);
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
        isCreator: updatedUser.isCreator,
        isWatched: updatedUser.isWatched,
        accountStatus: "Unchecked",
        stateError: false,
        errorMessage: "",
      },
    };

    try {
      await api.patch.patchOrianeUser(selectedUser.username, payload);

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
      const result = await api.post.runUserScraping(username);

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
    try {
      // Set loading state for this specific user's content refresh
      setContentRefreshStates((prev) => ({ ...prev, [username]: true }));

      const result = await api.post.runAcquisitionByUsername(username);

      if (result.success) {
        toast.info("Success", {
          description: result.message,
        });
      } else {
        toast.error("Error", {
          description: result.message,
        });
      }
    } catch {
      toast.error("Error", {
        description: "An unexpected error occurred during content refresh.",
      });
    } finally {
      // Clear loading state for this specific user
      setContentRefreshStates((prev) => ({ ...prev, [username]: false }));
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
          <Badge className="bg-rose-50 text-rose-600 border-rose-200 px-2.5 py-1 flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" />
            High
          </Badge>
        );
      case "medium":
        return (
          <Badge className="bg-amber-50 text-amber-600 border-amber-200 px-2.5 py-1 flex items-center gap-1.5">
            <AlertCircle className="h-3.5 w-3.5" />
            Medium
          </Badge>
        );
      case "low":
        return (
          <Badge className="bg-sky-50 text-sky-600 border-sky-200 px-2.5 py-1 flex items-center gap-1.5">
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
          <Badge className="bg-emerald-50 text-emerald-600 border-emerald-200 px-2.5 py-1 flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Checked
          </Badge>
        );
      case "Error":
        return (
          <Badge className="bg-rose-50 text-rose-600 border-rose-200 px-2.5 py-1 flex items-center gap-1.5">
            <XCircle className="h-3.5 w-3.5" />
            Error
          </Badge>
        );
      case "Pending":
        return (
          <Badge className="bg-amber-50 text-amber-600 border-amber-200 px-2.5 py-1 flex items-center gap-1.5">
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
        <Badge className="bg-emerald-50 text-emerald-600 border-emerald-200 px-2.5 py-1 flex items-center gap-1.5">
          <Eye className="h-3.5 w-3.5" />
          Watched
        </Badge>
      );
    } else if (user && !watched) {
      return (
        <Badge className="bg-sky-50 text-sky-600 border-sky-200 px-2.5 py-1 flex items-center gap-1.5">
          <Bell className="h-3.5 w-3.5" />
          Monitored
        </Badge>
      );
    } else if (user && watched) {
      return (
        <Badge className="bg-violet-50 text-violet-600 border-violet-200 px-2.5 py-1 flex items-center gap-1.5">
          <Shield className="h-3.5 w-3.5" />
          Both
        </Badge>
      );
    }
  };

  return (
    <div className="p-6 w-full h-full overflow-x-auto">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3 ml-1">
          <div className="bg-gradient-to-br from-violet-500 to-fuchsia-600 p-2.5 rounded-xl shadow-md">
            <Eye className="h-5 w-5 text-white" />
          </div>
          <h2 className="text-2xl font-semibold bg-gradient-to-r from-violet-600 via-fuchsia-600 to-violet-600 bg-clip-text text-transparent">
            {activeTab === "users" ? "Users" : "Watched"}
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={`
                    relative overflow-hidden border-2 px-4 py-2 flex items-center gap-2
                    ${
                      refreshStatus === "ongoing"
                        ? "border-yellow-500 text-yellow-600"
                        : refreshStatus === "completed"
                        ? "border-green-500 text-green-600"
                        : "border-gray-300 text-gray-600"
                    }
                  `}
                >
                  <div
                    className={`w-2.5 h-2.5 rounded-full ${
                      refreshStatus === "ongoing"
                        ? "bg-yellow-500 animate-pulse"
                        : refreshStatus === "completed"
                        ? "bg-green-500"
                        : "bg-gray-400"
                    }`}
                  ></div>
                  <span className="font-medium">
                    {refreshStatus === "ongoing"
                      ? "Running"
                      : refreshStatus === "completed"
                      ? "Completed"
                      : "Standing by"}
                  </span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80">
                <div className="space-y-4">
                  <h4 className="font-medium">Refresh Status</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span className="font-medium">
                        {refreshProgress.toFixed(2)}%
                      </span>
                    </div>
                    <Progress
                      value={refreshProgress}
                      className={`w-full h-2.5 ${
                        refreshStatus === "completed"
                          ? "bg-green-500"
                          : "bg-gray-300"
                      }`}
                    />
                    <p className="text-xs text-gray-500 mt-2">
                      {refreshStatus === "ongoing"
                        ? "Refresh is currently in progress. Please wait until it completes."
                        : refreshStatus === "completed"
                        ? "Refresh has been completed successfully."
                        : "System is ready to start a new refresh."}
                    </p>
                  </div>
                </div>
              </PopoverContent>
            </Popover>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={handleRefreshAll}
            disabled={refreshStatus === "ongoing"}
            className="border-gray-200 bg-white hover:bg-gray-50 shadow-sm"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                refreshStatus === "ongoing" ? "animate-spin" : ""
              }`}
            />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={resetRefresh}
            disabled={refreshStatus === "ongoing"}
            className="border-gray-200 bg-white hover:bg-gray-50 shadow-sm"
            title="Reset refresh status"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div className="w-full">
        <div className="flex justify-between items-center mb-4 mt-8">
          <CommonTabs
            tabs={tabs}
            value={activeTab}
            onValueChange={(value) => {
              setActiveTab(value as "users" | "watched");
            }}
            className="w-64"
            storeValueInLocalStorage={true}
            localStorageKey="activeTab"
          />
          <div className="flex gap-2 ml-4">
            <Button
              className="bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-700 hover:to-fuchsia-700 text-white shadow-md"
              disabled={activeTab === "watched" && ongoingProcessingList.length > 0}
              onClick={() =>
                activeTab === "users"
                  ? setIsAddModalOpen(true)
                  : setIsUploadModalOpen(true)
              }
            >
              <Plus className="h-4 w-4 mr-2" />
              {activeTab === "users" ? "Add User" : "Add Watched Handle"}
            </Button>
            {activeTab === "watched" && ongoingProcessingList.length > 0 && (
              <Button
                variant="outline"
                className="border-orange-300 text-orange-600 hover:bg-orange-50"
                onClick={() => {
                  if (isProcessingPaused) {
                    handleProcessingResume();
                  } else {
                    setIsProcessingModalOpen(true);
                  }
                }}
              >
                <Activity className="h-4 w-4 mr-2" />
                {isProcessingPaused ? "Resume Job" : "Processing"} ({ongoingProcessingList.length})
              </Button>
            )}
          </div>
        </div>
        <div className="flex flex-wrap justify-between items-center mb-4 gap-4">
          <Input
            placeholder="Search handles"
            className="max-w-md flex-grow"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="flex items-center gap-2 align-bottom">
            <Badge
              variant="outline"
              className="bg-blue-50 text-blue-600 border-blue-200 px-2.5 py-1"
            >
              {isLoading ? (
                <span className="inline-flex items-center">
                  <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                  <span>Loading records...</span>
                </span>
              ) : (
                `${count.toLocaleString()} ${
                  displayedTabData === "users" ? "users" : "watched users"
                }`
              )}
            </Badge>
            <Button
              variant="outline"
              size="icon"
              onClick={() => {
                setIsLoading(true);
                fetchUsersData(activeTab, offset, LIMIT, searchTerm);
              }}
              className="border-gray-200 bg-white hover:bg-gray-50 shadow-sm h-7 w-7"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
        <TabContent value="users" activeValue={activeTab}>
          <div className="border rounded-lg overflow-x-auto w-full">
            <Table className="w-full">
              <TableHeader className="bg-gray-50/80">
                <TableRow className="border-b">
                  <TableHead className="text-center p-4 font-medium text-gray-500 min-w-40">
                    Username
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500 min-w-40">
                    Account Status
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500 min-w-40">
                    Check Frequency
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500 min-w-40">
                    Priority
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500 min-w-40">
                    Role
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500 min-w-40">
                    Last Time Checked
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500 min-w-40">
                    Next Check
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500 min-w-28">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedUsers.length > 0 ? (
                  paginatedUsers.map((user, _) => (
                    <motion.tr
                      key={user.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2 }}
                      className="group border-b border-gray-100 hover:bg-gray-50/50"
                      onMouseEnter={() => setHoveredRow(user.id)}
                      onMouseLeave={() => setHoveredRow(null)}
                    >
                      <TableCell className="p-2 text-purple-600 text-center">
                        <div className="mx-auto w-fit">
                          <Badge className="bg-[#405de6] text-white border-none px-3 py-1 hover:opacity-90 transition-opacity">
                            <a
                              href={`https://www.instagram.com/${user.username}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              @{user.username}
                            </a>
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="p-2 text-center">
                        {renderStatusBadge(user.accountStatus)}
                      </TableCell>
                      <TableCell className="p-2 text-center">
                        <Badge className="bg-gray-100 text-gray-700 border-none px-2.5 py-1 flex items-center gap-1.5">
                          <CalendarClock className="h-3.5 w-3.5" />
                          {formatCheckFrequency(user.checkFrequency)}
                        </Badge>
                      </TableCell>
                      <TableCell className="p-2 text-center">
                        {renderPriorityBadge(user.priority)}
                      </TableCell>
                      <TableCell className="p-2 text-center">
                        {renderRoleBadge(user.isCreator, user.isWatched)}
                      </TableCell>
                      <TableCell className="p-2 text-center">
                        <div className="flex flex-col space-y-1 mx-auto w-fit">
                          <div className="flex items-center text-sm text-gray-700">
                            <Calendar className="h-3.5 w-3.5 mr-1.5 text-gray-500" />
                            {new Date(user.lastChecked).toLocaleDateString()}
                          </div>
                          <div className="flex items-center text-sm text-gray-500">
                            <Clock className="h-3.5 w-3.5 mr-1.5 text-gray-400" />
                            {new Date(user.lastChecked).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="p-2 text-center">
                        <div className="flex flex-col space-y-1 mx-auto w-fit">
                          <div className="flex items-center text-sm text-gray-700">
                            <Calendar className="h-3.5 w-3.5 mr-1.5 text-gray-500" />
                            {new Date(user.nextCheckAt).toLocaleDateString()}
                          </div>
                          <div className="flex items-center text-sm text-gray-500">
                            <Clock className="h-3.5 w-3.5 mr-1.5 text-gray-400" />
                            {new Date(user.nextCheckAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex justify-center">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-full"
                              >
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56">
                              <DropdownMenuItem
                                onClick={() =>
                                  user.isDeactivated
                                    ? toggleActivate(user.id)
                                    : toggleDeactivate(user.id)
                                }
                                className="flex items-center gap-2"
                              >
                                {user.isDeactivated ? (
                                  <>
                                    <Power className="h-4 w-4 text-emerald-600" />
                                    <span>Activate</span>
                                  </>
                                ) : (
                                  <>
                                    <PowerOff className="h-4 w-4 text-rose-600" />
                                    <span>Deactivate</span>
                                  </>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => openEditModal(user)}
                                className="flex items-center gap-2"
                              >
                                <Pencil className="h-4 w-4 text-sky-600" />
                                <span>Edit</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() =>
                                  startProfileScraping(user.username)
                                }
                                disabled={loadingScraping === user.username}
                                className="flex items-center gap-2"
                              >
                                {loadingScraping === user.username ? (
                                  <Loader2 className="h-4 w-4 animate-spin text-amber-600" />
                                ) : (
                                  <RotateCcw className="h-4 w-4 text-amber-600" />
                                )}
                                <span>Refresh Profile</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => openProfileModal(user.username)}
                                disabled={user.accountStatus !== "Checked"}
                                className="flex items-center gap-2"
                              >
                                <Eye className="h-4 w-4 text-emerald-600" />
                                <span>View Profile</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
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
        </TabContent>

        <TabContent value="watched" activeValue={activeTab}>
          <div className="border rounded-lg overflow-x-auto w-full">
            <Table className="w-full">
              <TableHeader className="bg-gray-50/80">
                <TableRow className="border">
                  <TableHead className="text-center p-4 font-medium text-gray-500 min-w-40">
                    Username
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500 min-w-40">
                    Account Status
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500 min-w-40">
                    Check Frequency
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500 min-w-40">
                    Priority
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500 min-w-40">
                    Role
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500 min-w-40">
                    Last Time Checked
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500 min-w-40">
                    Next Check
                  </TableHead>
                  <TableHead className="text-center p-4 font-medium text-gray-500 min-w-28">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedUsers.length > 0 ? (
                  paginatedUsers.map((user, _) => (
                    <motion.tr
                      key={user.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.2 }}
                      className="group border-b border-gray-100 hover:bg-gray-50/50"
                      onMouseEnter={() => setHoveredRow(user.id)}
                      onMouseLeave={() => setHoveredRow(null)}
                    >
                      <TableCell className="p-2 text-purple-600 text-center">
                        <div className="mx-auto w-fit">
                          <Badge className="bg-[#405de6] text-white border-none px-3 py-1 hover:opacity-90 transition-opacity">
                            <a
                              href={`https://www.instagram.com/${user.username}`}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              @{user.username}
                            </a>
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell className="p-2 text-center">
                        {renderStatusBadge(user.accountStatus)}
                      </TableCell>
                      <TableCell className="p-2 text-center">
                        <Badge className="bg-gray-100 text-gray-700 border-none px-2.5 py-1 flex items-center gap-1.5">
                          <CalendarClock className="h-3.5 w-3.5" />
                          {formatCheckFrequency(user.checkFrequency)}
                        </Badge>
                      </TableCell>
                      <TableCell className="p-2 text-center">
                        {renderPriorityBadge(user.priority)}
                      </TableCell>
                      <TableCell className="p-2 text-center">
                        {renderRoleBadge(user.isCreator, user.isWatched)}
                      </TableCell>
                      <TableCell className="p-2 text-center">
                        <div className="flex flex-col space-y-1 mx-auto w-fit">
                          <div className="flex items-center text-sm text-gray-700">
                            <Calendar className="h-3.5 w-3.5 mr-1.5 text-gray-500" />
                            {new Date(user.lastChecked).toLocaleDateString()}
                          </div>
                          <div className="flex items-center text-sm text-gray-500">
                            <Clock className="h-3.5 w-3.5 mr-1.5 text-gray-400" />
                            {new Date(user.lastChecked).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="p-2 text-center">
                        <div className="flex flex-col space-y-1 mx-auto w-fit">
                          <div className="flex items-center text-sm text-gray-700">
                            <Calendar className="h-3.5 w-3.5 mr-1.5 text-gray-500" />
                            {new Date(user.nextCheckAt).toLocaleDateString()}
                          </div>
                          <div className="flex items-center text-sm text-gray-500">
                            <Clock className="h-3.5 w-3.5 mr-1.5 text-gray-400" />
                            {new Date(user.nextCheckAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex justify-center">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-full"
                              >
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-56">
                              <DropdownMenuItem
                                onClick={() =>
                                  user.isDeactivated
                                    ? toggleActivate(user.id)
                                    : toggleDeactivate(user.id)
                                }
                                className="flex items-center gap-2"
                              >
                                {user.isDeactivated ? (
                                  <>
                                    <Power className="h-4 w-4 text-emerald-600" />
                                    <span>Activate</span>
                                  </>
                                ) : (
                                  <>
                                    <PowerOff className="h-4 w-4 text-rose-600" />
                                    <span>Deactivate</span>
                                  </>
                                )}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => openEditModal(user)}
                                className="flex items-center gap-2"
                              >
                                <Pencil className="h-4 w-4 text-sky-600" />
                                <span>Edit</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() =>
                                  startProfileScraping(user.username)
                                }
                                disabled={loadingScraping === user.username}
                                className="flex items-center gap-2"
                              >
                                {loadingScraping === user.username ? (
                                  <Loader2 className="h-4 w-4 animate-spin text-amber-600" />
                                ) : (
                                  <RotateCcw className="h-4 w-4 text-amber-600" />
                                )}
                                <span>Refresh Profile</span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() =>
                                  startContentScraping(user.username)
                                }
                                disabled={
                                  contentRefreshStates[user.username] ||
                                  loadingScraping === user.username ||
                                  user.accountStatus !== "Checked"
                                }
                                className="flex items-center gap-2"
                              >
                                {contentRefreshStates[user.username] ? (
                                  <Loader2 className="h-4 w-4 animate-spin text-violet-600" />
                                ) : (
                                  <BarChart3 className="h-4 w-4 text-violet-600" />
                                )}
                                <span>
                                  {contentRefreshStates[user.username]
                                    ? "Refreshing..."
                                    : "Refresh Content"}
                                </span>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => openProfileModal(user.username)}
                                disabled={user.accountStatus !== "Checked"}
                                className="flex items-center gap-2"
                              >
                                <Eye className="h-4 w-4 text-emerald-600" />
                                <span>View Profile</span>
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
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
        </TabContent>
      </div>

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
                              selectedProfile?.profilePic || "/placeholder.svg"
                            }
                            altText={`Profile picture`}
                            className="w-36 h-36 rounded-full object-cover"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="text-xl font-semibold">
                        {selectedProfile.fullName}
                      </h3>
                      <p className="text-gray-500">
                        @{selectedProfile.username}
                      </p>
                      <p className="text-gray-500">
                        @{selectedProfile.publicEmail}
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
                        {selectedProfile.mediaCount}
                      </p>
                      <p className="text-gray-500 text-sm">Posts</p>
                    </div>
                    <div className="text-center">
                      <p className="font-semibold text-xl">
                        {selectedProfile.followersCount}
                      </p>
                      <p className="text-gray-500 text-sm">Followers</p>
                    </div>
                    <div className="text-center">
                      <p className="font-semibold text-xl">
                        {selectedProfile.followingCount}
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
        onProcessingUpdate={handleProcessingUpdate}
      />
      <ProcessingModal
        isOpen={isProcessingModalOpen}
        onClose={handleProcessingPause}
        processingList={ongoingProcessingList}
        isPaused={isProcessingPaused}
      />
    </div>
  );
}
