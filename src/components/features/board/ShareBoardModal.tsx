import { useState, useRef } from "react";
import { X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSearchUserQuery } from "@/store/api/baseApi";
import { useShareBoardMutation } from "@/store/api/boardApi";
import type { User } from "@/types/user.type";
import { toast } from "sonner";
import { getUserInitials } from "@/utils/formatters";
import { useDebounce } from "@/hooks/useDebounce";

interface ShareBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
  boardId: number;
}

export default function ShareBoardModal({
  isOpen,
  onClose,
  boardId,
}: ShareBoardModalProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [selectedRole, setSelectedRole] = useState("Member");
  const [showDropdown, setShowDropdown] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const PER_PAGE = 10;

  const {
    data: searchData,
    isLoading,
    error,
  } = useSearchUserQuery({
    search: debouncedSearchTerm.trim(),
    page: 1,
    limit: PER_PAGE,
  });

  const [shareBoard, { isLoading: isShareLoading }] = useShareBoardMutation();

  // const searchUsers = useMemo(() => {
  //   return searchData?.data?.users || [];
  // }, [searchData]);

  const searchUsers = searchData?.data?.users || [];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
    setShowDropdown(e.target.value.trim().length > 0);
  };

  const handleUserSelect = (user: User) => {
    setSearchTerm(user.name);
    setSelectedUser(user);
    setShowDropdown(false);
  };

  const handleShare = async () => {
    try {
      setIsSharing(true);
      await shareBoard({
        boardId,
        memberData: { userId: selectedUser?.id || 0 },
      }).unwrap();

      setSearchTerm("");
      setSelectedUser(null);
      onClose();
      toast.success("Chia sẻ board thành công");
    } catch (error) {
      toast.error("Người dùng đã tồn tại trong board");
    } finally {
      setIsSharing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-start justify-center pt-20 z-50">
      <div className="bg-white rounded-lg shadow-xl w-[500px] p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-gray-900">Share board</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="flex-1 relative" ref={dropdownRef}>
              <input
                type="text"
                placeholder="Email address or name"
                value={searchTerm}
                onChange={handleInputChange}
                onFocus={() => setShowDropdown(searchTerm.trim().length > 0)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />

              {showDropdown && searchTerm.trim() && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-10 max-h-60 overflow-y-auto">
                  {isLoading ? (
                    <div className="p-3 text-center text-gray-500">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto"></div>
                      <div className="mt-2 text-sm">Searching...</div>
                    </div>
                  ) : error ? (
                    <div className="p-3 text-center text-red-500 text-sm">
                      Error loading users
                    </div>
                  ) : searchUsers.length > 0 ? (
                    searchUsers.map((user) => (
                      <div
                        key={user.id}
                        onClick={() => handleUserSelect(user)}
                        className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                      >
                        <div className="flex-shrink-0">
                          {user.avatar ? (
                            <img
                              src={user.avatar}
                              alt={user.name}
                              className="w-8 h-8 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium bg-gray-500">
                              {getUserInitials(user.name)}
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="font-medium text-gray-900 truncate">
                            {user.name}
                          </div>
                          <div className="text-sm text-gray-500 truncate">
                            {user.email}
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-3 text-center text-gray-500 text-sm">
                      No users found
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="relative">
              <button
                onClick={() => {
                  setSelectedRole(
                    selectedRole === "Member" ? "Viewer" : "Member"
                  );
                }}
                className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent min-w-[100px]"
              >
                <span className="text-sm text-gray-700">{selectedRole}</span>
                <ChevronDown size={16} className="text-gray-500" />
              </button>
            </div>

            <Button
              onClick={handleShare}
              disabled={!selectedUser || isSharing || isShareLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed"
            >
              {isSharing || isShareLoading ? "Sharing..." : "Share"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
