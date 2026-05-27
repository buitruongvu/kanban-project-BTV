import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  KanbanColumn,
  KanbanColumnContent,
  KanbanColumnHandle,
} from "@/components/ui/kanban";
import { GripVertical } from "lucide-react";
import { useCreateCardMutation } from "@/store/api/boardApi";
import { toast } from "sonner";
import TaskCard from "./TaskCard";
import type { Task } from "@/types/task.type";

interface TaskColumnProps
  extends Omit<React.ComponentProps<typeof KanbanColumn>, "children"> {
  tasks: Task[];
  isOverlay?: boolean;
  listId: number;
  columnTitle: string;
  onTaskEdit?: (task: Task, columnTitle: string) => void;
}

export default function TaskColumn({
  value,
  tasks,
  isOverlay,
  listId,
  columnTitle,
  onTaskEdit,
  ...props
}: TaskColumnProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [newCardTitle, setNewCardTitle] = useState("");
  const [createCard] = useCreateCardMutation();

  const handleAddCard = async () => {
    if (newCardTitle.trim()) {
      try {
        await createCard({
          title: newCardTitle,
          listId: listId,
        }).unwrap();
        setNewCardTitle("");
        setShowAddForm(false);
        toast.success("Card created successfully");
      } catch (error) {
        console.error("Error creating card:", error);
      }
    }
  };

  const handleCancel = () => {
    setNewCardTitle("");
    setShowAddForm(false);
  };

  return (
    <KanbanColumn
      value={value}
      {...props}
      className="rounded-md  shadow-x overflow-y-auto w-80 bg-transparent flex-shrink-0"
    >
      <div className="border rounded-md p-2.5 bg-card">
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center gap-2.5">
            <span className="font-semibold text-sm">{value}</span>
          </div>
          <KanbanColumnHandle asChild>
            <Button variant="default" size="sm">
              <GripVertical />
            </Button>
          </KanbanColumnHandle>
        </div>
        <KanbanColumnContent
          value={value}
          className="flex flex-col gap-2.5 p-0.5  scrollbar-thin"
        >
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              asHandle={!isOverlay}
              columnTitle={columnTitle}
              onEdit={onTaskEdit || (() => {})}
            />
          ))}
        </KanbanColumnContent>

        <div className="mt-2.5">
          {showAddForm ? (
            <div className="rounded-md border border-blue-200 bg-white p-3">
              <input
                type="text"
                placeholder="Enter a title or paste a link"
                value={newCardTitle}
                onChange={(e) => setNewCardTitle(e.target.value)}
                className="w-full p-2 border border-gray-200 rounded text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoFocus
              />
              <div className="flex items-center gap-2">
                <Button
                  onClick={handleAddCard}
                  size="sm"
                  className="bg-blue-500 hover:bg-blue-600 text-white"
                >
                  Add card
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleCancel}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </Button>
              </div>
            </div>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-muted-foreground hover:text-foreground"
              onClick={() => setShowAddForm(true)}
            >
              <span className="mr-2">+</span>
              Add a card
            </Button>
          )}
        </div>
      </div>
    </KanbanColumn>
  );
}
