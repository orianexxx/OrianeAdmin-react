import React, { useState, useEffect, useRef } from "react";
import { IconX, IconArrowUp, IconArrowDown } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import useApi from "@/hooks/useApi";

interface SelectVideosProps {
  isModalOpen: boolean;
  onClose: () => void;
  type: "users" | "watched";
  onSelect: (videoCodes: string[]) => void;
  initialSelectedVideoCodes?: string[];
}

type User = { id: string; username: string; video_codes: string[] };
type Users = User[];

const LIMIT = 1000;

export const SelectVideosModal: React.FC<SelectVideosProps> = ({
  isModalOpen,
  onClose,
  type,
  onSelect,
  initialSelectedVideoCodes = [],
}) => {
  const { get } = useApi();
  const [searchTerm, setSearchTerm] = useState("");
  const [users, setUsers] = useState<Users>([]);
  const [offset, setOffset] = useState(0);
  const [totalVideos, setTotalVideos] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedVideoCodes, setSelectedVideoCodes] = useState<string[]>(
    initialSelectedVideoCodes
  );
  const containerRef = useRef<HTMLDivElement>(null);

  const fetchUsers = async (newOffset: number) => {
    setLoading(true);
    const res = await get.monitoredVideosByUsernamesOrCodes(
      newOffset,
      LIMIT,
      searchTerm
    );
    if (res?.data) {
      if (newOffset === 0) {
        setUsers(res.data as unknown as Users);
      } else {
        setUsers((prev) => [...prev, ...res.data] as Users);
      }
      setTotalVideos(res.total);
      setOffset(newOffset + res.data.length);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (isModalOpen) {
      setUsers([]);
      setOffset(0);
      setTotalVideos(0);
      setSelectedVideoCodes(initialSelectedVideoCodes || []);
      fetchUsers(0);
    }
  }, [isModalOpen, searchTerm, type, initialSelectedVideoCodes]);

  const handleScroll = () => {
    if (containerRef.current) {
      const { scrollTop, clientHeight, scrollHeight } = containerRef.current;
      if (
        scrollTop + clientHeight >= scrollHeight - 10 &&
        !loading &&
        offset < totalVideos
      ) {
        fetchUsers(offset);
      }
    }
  };

  const toggleVideoSelection = (videoCode: string) => {
    setSelectedVideoCodes((prev) =>
      prev.includes(videoCode)
        ? prev.filter((code) => code !== videoCode)
        : [...prev, videoCode]
    );
  };

  const toggleUserSelection = (user: User) => {
    const allSelected = user.video_codes.every((code) =>
      selectedVideoCodes.includes(code)
    );
    if (allSelected) {
      setSelectedVideoCodes((prev) =>
        prev.filter((code) => !user.video_codes.includes(code))
      );
    } else {
      setSelectedVideoCodes((prev) => {
        const newSelection = [...prev];
        user.video_codes.forEach((code) => {
          if (!newSelection.includes(code)) {
            newSelection.push(code);
          }
        });
        return newSelection;
      });
    }
  };

  const selectLoadedVideos = () => {
    setSelectedVideoCodes(users.flatMap((user) => user.video_codes));
  };

  const selectAllVideos = async () => {
    const res = await get.allVideoCodes(type);
    if (res) {
      setSelectedVideoCodes(res);
    }
  };

  const unselectAllVideos = () => {
    setSelectedVideoCodes([]);
  };

  const scrollToTop = () => {
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const scrollToBottom = () => {
    if (containerRef.current) {
      containerRef.current.scrollTo({
        top: containerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onSelect(selectedVideoCodes);
    onClose();
  };

  const totalVideoLoaded = users.reduce(
    (acc, user) => acc + user.video_codes.length,
    0
  );

  if (!isModalOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-auto p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
        >
          <IconX className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-semibold text-center mb-4">
          Add {type} videos
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="w-full flex justify-between items-end mb-4">
            <div className="w-2/3 space-y-1">
              <Label className="text-sm font-medium text-gray-700">
                Search username
              </Label>
              <Input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="w-1/3 flex flex-col items-end">
              <span className="text-sm text-gray-700">
                {totalVideos} videos
              </span>
              <span className="text-sm text-gray-700">
                {totalVideoLoaded} loaded
              </span>
              <span className="text-sm text-gray-700">
                {selectedVideoCodes.length} selected
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between mb-2">
            <Button
              type="button"
              variant="outline"
              onClick={selectLoadedVideos}
            >
              Select Loaded
            </Button>
            <Button type="button" variant="outline" onClick={selectAllVideos}>
              Select All
            </Button>
            <Button type="button" variant="outline" onClick={unselectAllVideos}>
              Unselect All
            </Button>
          </div>
          <div className="relative">
            <div
              ref={containerRef}
              onScroll={handleScroll}
              className="border shadow-inner h-96 overflow-y-scroll rounded-xl"
            >
              {users.map((user) => (
                <div key={user.id} className="border-b py-2 px-4">
                  <h3
                    className="font-semibold cursor-pointer"
                    onClick={() => toggleUserSelection(user)}
                  >
                    {user.username}
                  </h3>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {user.video_codes.map((code) => {
                      const isSelected = selectedVideoCodes.includes(code);
                      return (
                        <span
                          key={code}
                          onClick={() => toggleVideoSelection(code)}
                          className={`px-3 py-1 cursor-pointer text-sm rounded-lg border ${
                            isSelected ? "bg-primary text-white" : "bg-gray-200"
                          }`}
                        >
                          {code}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="text-center py-4 text-primary font-bold">
                  Loading...
                </div>
              )}
            </div>
            <div className="absolute bottom-2 right-2 flex flex-col space-y-1">
              <Button
                type="button"
                variant="outline"
                onClick={scrollToTop}
                className="p-1"
              >
                <IconArrowUp className="w-4 h-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={scrollToBottom}
                className="p-1"
              >
                <IconArrowDown className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <Button
            type="submit"
            className="mt-4 w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white
              font-semibold py-2 px-4 rounded-md hover:from-purple-600 hover:to-pink-600"
          >
            Add {selectedVideoCodes.length} videos
          </Button>
        </form>
      </div>
    </div>
  );
};
