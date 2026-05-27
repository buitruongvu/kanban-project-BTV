import { useState, useMemo, useRef, useEffect } from "react";
import {
  X,
  MessageCircle,
  Paperclip,
  Calendar,
  Tag,
  CheckSquare,
  Users,
  Plus,
  Edit,
  MoreHorizontal,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUpdateCardMutation } from "@/store/api/boardApi";
import { toast } from "sonner";
import type { Task } from "@/types/task.type";
import type { Member } from "@/types/user.type";
import { getUserInitials } from "@/utils/formatters";

interface TaskDetailModalProps {
  members?: Member[];
  task: Task;
  columnTitle: string;
  isOpen: boolean;
  onClose: () => void;
}

export default function TaskDetailModal({
  members = [],
  task,
  columnTitle,
  isOpen,
  onClose,
}: TaskDetailModalProps) {
  const [description, setDescription] = useState(task.description || "");
  const [title, setTitle] = useState(task.title || "");
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [showMemberSearch, setShowMemberSearch] = useState(false);
  const [memberSearchTerm, setMemberSearchTerm] = useState("");
  const [selectedMembers, setSelectedMembers] = useState<Member[]>([]);
  const [updateCard] = useUpdateCardMutation();
  const memberSearchRef = useRef<HTMLDivElement>(null);

  const filteredMembers = useMemo(() => {
    if (!memberSearchTerm.trim()) return [];

    return members.filter((member) => {
      const userName = member.user?.name || "";
      const userEmail = member.user?.email || "";
      const searchLower = memberSearchTerm.toLowerCase();

      return (
        userName.toLowerCase().includes(searchLower) ||
        userEmail.toLowerCase().includes(searchLower)
      );
    });
  }, [members, memberSearchTerm]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        memberSearchRef.current &&
        !memberSearchRef.current.contains(event.target as Node)
      ) {
        setShowMemberSearch(false);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  const handleUpdateCard = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await updateCard({
      cardId: Number(task.id),
      cardData: { description, title },
    });
    toast.success("Card updated successfully");
    setIsEditingDescription(false);
    setIsEditingTitle(false);
  };

  const handleMemberSelect = (member: Member) => {
    const isAlreadySelected = selectedMembers.some(
      (selected) => selected.id === member.id
    );

    if (!isAlreadySelected) {
      setSelectedMembers((prev) => [...prev, member]);
      const userName = member.user?.name || "Unknown User";
      toast.success(`Đã thêm ${userName}`);
    } else {
      toast.info("Thành viên đã được chọn");
    }

    setShowMemberSearch(false);
  };

  const handleRemoveMember = (memberId: number) => {
    setSelectedMembers((prev) =>
      prev.filter((member) => member.id !== memberId)
    );
    toast.success("Đã xóa thành viên");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-[1000px] h-[600px] flex flex-col">
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-4 rounded-t-lg flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/20"
            >
              {columnTitle} <span className="ml-1">▼</span>
            </Button>
            <div className="flex items-center gap-2">
              <span className="text-2xl">🎨</span>
              <h1 className="text-white text-xl font-semibold">
                {columnTitle}
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/20"
            >
              <MessageCircle size={16} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/20"
            >
              <Paperclip size={16} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/20"
            >
              <MoreHorizontal size={16} />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/20"
              onClick={onClose}
            >
              <X size={16} />
            </Button>
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden">
          <div className="flex-1 p-6 overflow-y-auto">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-6 h-6 rounded-full border-2 border-gray-300"></div>
              <form onSubmit={handleUpdateCard}>
                {isEditingTitle ? (
                  <input
                    autoFocus
                    className="text-2xl font-bold text-gray-900 p-2"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                  />
                ) : (
                  <h2
                    onDoubleClick={() => setIsEditingTitle(true)}
                    className="text-2xl font-bold text-gray-900"
                  >
                    {title}
                  </h2>
                )}
              </form>
            </div>

            <div className="flex gap-2 mb-6">
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <Plus size={14} />
                Add
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <Tag size={14} />
                Labels
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <CheckSquare size={14} />
                Checklist
              </Button>
              <div className="relative" ref={memberSearchRef}>
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                  onClick={() => setShowMemberSearch(!showMemberSearch)}
                >
                  <Users size={14} />
                  Members
                </Button>

                {showMemberSearch && (
                  <div className="absolute top-full right-0 mt-2 w-80 bg-white border border-gray-200 rounded-md shadow-lg z-20">
                    <div className="p-3 border-b border-gray-200">
                      <div className="relative">
                        <Search
                          size={16}
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
                        />
                        <input
                          type="text"
                          placeholder="Tìm kiếm thành viên..."
                          value={memberSearchTerm}
                          onChange={(e) => setMemberSearchTerm(e.target.value)}
                          className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                        />
                      </div>
                    </div>

                    <div className="max-h-60 overflow-y-auto">
                      {filteredMembers.length > 0 &&
                        filteredMembers.map((member) => (
                          <div
                            key={member.id}
                            onClick={() => handleMemberSelect(member)}
                            className="flex items-center gap-3 p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                          >
                            <div className="flex-shrink-0">
                              {member.user?.avatar ? (
                                <img
                                  src={member.user.avatar}
                                  alt={member.user.name}
                                  className="w-8 h-8 rounded-full object-cover"
                                />
                              ) : (
                                <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium bg-gray-500">
                                  {member.user?.name
                                    ? getUserInitials(member.user.name)
                                    : "?"}
                                </div>
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-medium text-gray-900 truncate text-sm">
                                {member.user?.name || "Unknown User"}
                              </div>
                              <div className="text-xs text-gray-500 truncate">
                                {member.user?.email || "No email"}
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}
              </div>
              <Button
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <Paperclip size={14} />
                Attachment
              </Button>
            </div>

            {selectedMembers.length > 0 && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Members
                </label>
                <div className="flex items-center gap-2 flex-wrap">
                  {selectedMembers.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center gap-2 bg-gray-100 rounded-full px-3 py-1"
                    >
                      <div className="w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-medium bg-blue-500">
                        {member.user?.name
                          ? getUserInitials(member.user.name)
                          : "?"}
                      </div>
                      <span className="text-sm text-gray-700">
                        {member.user?.name || "Unknown User"}
                      </span>
                      <button
                        onClick={() => handleRemoveMember(member.id)}
                        className="text-gray-400 hover:text-red-500 ml-1"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Due date
              </label>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-2"
                >
                  <Calendar size={14} />
                  Sep 15, 4:49 PM
                  <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs">
                    Due soon
                  </span>
                  <span>▼</span>
                </Button>
              </div>
            </div>

            <div className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-4 h-4 flex items-center justify-center">
                  <div className="w-3 h-3 border-t border-b border-gray-400"></div>
                </div>
                <h3 className="font-medium text-gray-900">Description</h3>
              </div>
              <div className="relative">
                {isEditingDescription ? (
                  <form onSubmit={handleUpdateCard}>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full p-3 border border-gray-300 rounded-md resize-none"
                      rows={3}
                      autoFocus
                    />
                    <div className="flex gap-2 mt-2">
                      <Button size="sm" type="submit">
                        Save
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setIsEditingDescription(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="flex items-start justify-between">
                    <p className="text-gray-700">{description}</p>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsEditingDescription(true)}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <Edit size={14} />
                    </Button>
                  </div>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-3">
                <Paperclip size={16} className="text-gray-500" />
                <h3 className="font-medium text-gray-900">Attachments</h3>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Files</span>
                  <Button variant="outline" size="sm">
                    Add
                  </Button>
                </div>
                <div className="flex items-center gap-3 p-3 border border-gray-200 rounded-md">
                  <div className="w-10 h-10 bg-purple-100 rounded flex items-center justify-center">
                    <span className="text-purple-600 font-semibold text-sm">
                      D
                    </span>
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">Design.png</p>
                    <p className="text-xs text-gray-500">
                      Added Jan 3, 2019, 5:47 AM • Cover
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal size={14} />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="w-96 bg-gray-50 border-l border-gray-200 p-4">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <MessageCircle size={16} className="text-gray-500" />
                <h3 className="font-medium text-gray-900">
                  Comments and activity
                </h3>
              </div>
              <Button variant="outline" size="sm">
                Show details
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <textarea
                  placeholder="Write a comment..."
                  className="w-full p-3 border border-gray-300 rounded-md resize-none text-sm"
                  rows={3}
                />
                <div className="flex justify-end mt-2">
                  <Button size="sm">Comment</Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
