import React, { useState, useEffect, useRef } from 'react';
import { IconX, IconArrowUp, IconArrowDown } from '@tabler/icons-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import useApi from '@/hooks/useApi';

interface SelectUsersProps {
  isModalOpen: boolean;
  onClose: () => void;
  type: 'users' | 'watched';
  onSelect: (videoCodes: string[]) => void;
}

type Users = { id: string; username: string; video_codes: string[] }[];

const LIMIT = 500;

export const SelectUsersModal: React.FC<SelectUsersProps> = ({
  isModalOpen,
  onClose,
  type,
  onSelect,
}) => {
  const { get } = useApi();
  const [searchTerm, setSearchTerm] = useState('');
  const [users, setUsers] = useState<Users>([]);
  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  const fetchUsers = async (newOffset: number) => {
    setLoading(true);
    const res = await get.orianeUsersWithVideoCodes(type, newOffset, LIMIT, searchTerm);
    if (res?.data) {
      if (newOffset === 0) {
        setUsers(res.data as any);
      } else {
        setUsers((prev) => [...prev, ...res.data] as Users);
      }
      setTotal(res.total);
      setOffset(newOffset + res.data.length);
    }
    setLoading(false);
  };

  useEffect(() => {
    if (isModalOpen) {
      setUsers([]);
      setOffset(0);
      setTotal(0);
      setSelectedUsers([]);
      fetchUsers(0);
    }
  }, [isModalOpen, searchTerm, type]);

  const handleScroll = () => {
    if (containerRef.current) {
      const { scrollTop, clientHeight, scrollHeight } = containerRef.current;
      if (scrollTop + clientHeight >= scrollHeight - 10 && !loading && offset < total) {
        fetchUsers(offset);
      }
    }
  };

  const toggleUserSelection = (userId: string) => {
    setSelectedUsers((prevSelected) =>
      prevSelected.includes(userId)
        ? prevSelected.filter((id) => id !== userId)
        : [...prevSelected, userId]
    );
  };

  const selectAllUsers = () => {
    setSelectedUsers(users.map((user) => user.id));
  };

  const unselectAllUsers = () => {
    setSelectedUsers([]);
  };

  const scrollToTop = () => {
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const scrollToBottom = () => {
    if (containerRef.current) {
      containerRef.current.scrollTo({ top: containerRef.current.scrollHeight, behavior: 'smooth' });
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedVideoCodes = users
      .filter((user) => selectedUsers.includes(user.id))
      .flatMap((user) => user.video_codes);

    onSelect(selectedVideoCodes);
    onClose();
  };

  const totalSelectedVideos = users
    .filter((user) => selectedUsers.includes(user.id))
    .reduce((acc, user) => acc + user.video_codes.length, 0);

  const totalVideos = users.reduce((acc, user) => acc + user.video_codes.length, 0);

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
        <h2 className="text-lg font-semibold text-center mb-4">Add {type} videos</h2>
        <form onSubmit={handleSubmit}>
          <div className="w-full flex justify-between items-end mb-4">
            <div className="w-2/3 space-y-1">
              <Label className="text-sm font-medium text-gray-700">Search username</Label>
              <Input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="w-1/3 flex flex-col items-end">
              <span className="text-sm text-gray-700 font-semibold">
                {total} usernames
              </span>
              <span className="text-sm text-gray-700">
                {selectedUsers.length > 0 && `• ${selectedUsers.length} selected`}
              </span>
              <span className="text-sm text-gray-700 font-semibold">
                {totalVideos} videos
              </span>
              <span className="text-sm text-gray-700">
                {totalSelectedVideos > 0 && `• ${totalSelectedVideos} selected`}
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between mb-2">
            <Button type="button" variant="outline" onClick={selectAllUsers}>
              Select All
            </Button>
            <Button type="button" variant="outline" onClick={unselectAllUsers}>
              Unselect All
            </Button>
          </div>
          <div className="relative">
            <div
              ref={containerRef}
              onScroll={handleScroll}
              className="border shadow-inner h-96 overflow-y-scroll rounded-xl"
            >
              {users.map((user) => {
                const isSelected = selectedUsers.includes(user.id);
                return (
                  <div
                    key={user.id}
                    onClick={() => toggleUserSelection(user.id)}
                    className={`flex items-center px-4 py-2 cursor-pointer ${
                      isSelected ? 'bg-primary/20 font-semibold' : ''
                    }`}
                  >
                    <span>{user.username}</span>
                    <span className="ml-auto text-sm text-gray-600">
                      {user.video_codes.length} videos
                    </span>
                  </div>
                );
              })}
              {loading && (
                <div className="text-center py-4 text-primary font-bold">Loading...</div>
              )}
            </div>
            <div className="absolute bottom-2 right-2 flex flex-col space-y-1">
              <Button type="button" variant="outline" onClick={scrollToTop} className="p-1">
                <IconArrowUp className="w-4 h-4" />
              </Button>
              <Button type="button" variant="outline" onClick={scrollToBottom} className="p-1">
                <IconArrowDown className="w-4 h-4" />
              </Button>
            </div>
          </div>
          <Button
            type="submit"
            className="mt-4 w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold py-2 px-4 rounded-md hover:from-purple-600 hover:to-pink-600"
          >
            Add videos
          </Button>
        </form>
      </div>
    </div>
  );
};
