import { useEffect, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Kanban, KanbanBoard, KanbanOverlay } from "@/components/ui/kanban";
import {
  useCreateColumnMutation,
  useGetBoardByIdQuery,
  useReOrderColumnMutation,
  useUpdateCardPositionMutation,
} from "@/store/api/boardApi";
import { toast } from "sonner";
import TaskDetailModal from "@/components/features/tasks/TaskDetailModal";
import type { Task } from "@/types/task.type";
import TaskColumn from "@/components/features/tasks/TaskColumn";
import LoadingScreen from "@/components/shared/LoadingScreen";

export default function BoarDetailPage() {
  const { id: boardId } = useParams<{ id: string }>();
  const { data: boardResponse, isLoading } = useGetBoardByIdQuery(boardId || "");
  const [columns, setColumns] = useState<Record<string, Task[]>>({});
  const [showAddListForm, setShowAddListForm] = useState(false);
  const [newListTitle, setNewListTitle] = useState("");
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [selectedColumnTitle, setSelectedColumnTitle] = useState<string>("");
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [createColumn] = useCreateColumnMutation();
  const [reOrderColumn] = useReOrderColumnMutation();
  const [updateCardPosition] = useUpdateCardPositionMutation();

  const handleTaskEdit = (task: Task, columnTitle: string) => {
    setSelectedTask(task);
    setSelectedColumnTitle(columnTitle);
    setIsTaskModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsTaskModalOpen(false);
    setSelectedTask(null);
    setSelectedColumnTitle("");
  };

  const debouncedUpdateCardPosition = useCallback(() => {
    let timeoutId: any;

    return (
      oldColumns: Record<string, Task[]>,
      newColumns: Record<string, Task[]>
    ) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(async () => {
        // Duyệt qua từng cột trong dữ liệu mới để kiểm tra thay đổi
        for (const [columnTitle, newTasks] of Object.entries(newColumns)) {
          
          const oldTasks = oldColumns[columnTitle] || [];

          // So sánh danh sách ID task cũ và mới để phát hiện thay đổi vị trí
          if (
            JSON.stringify(oldTasks.map((t) => t.id)) !==
            JSON.stringify(newTasks.map((t) => t.id))
          ) {
            // Tìm task đã được di chuyển bằng cách so sánh vị trí cũ và mới
            const movedTask = newTasks.find((task, index) => {
              // tìm task cũ trong danh sách cũ
              const oldIndex = oldTasks.findIndex((t) => t.id === task.id);
              // nếu vị trí cũ khác vị trí mới thì task đã được di chuyển
              return oldIndex !== index;
            });

            if (movedTask) {
              // Tìm list tương ứng với cột hiện tại
              const list = boardResponse?.data?.lists?.find(
                (l) => l.title === columnTitle
              );
              const listId = list?.id;
              // Tính vị trí mới của task
              const newPosition = newTasks.findIndex(
                (t) => t.id === movedTask.id
              );

              // Kiểm tra xem task có được di chuyển trong cùng một list hay không
              const isSameList = movedTask.listId === listId;

              try {
                await updateCardPosition({
                  cardId: parseInt(movedTask.id),
                  data: {
                    position: newPosition,
                    ...(isSameList ? {} : { listId }),
                  },
                });
              } catch (error) {
                console.error("Error updating card position:", error);
              }
            }
          }
        }
      }, 200);
    };
  }, [updateCardPosition, boardResponse])();

  const handleColumnsChange = async (newColumns: Record<string, Task[]>) => {
    const oldColumns = columns;

    setColumns(newColumns);
    debouncedUpdateCardPosition(oldColumns, newColumns);

    const oldColumnOrder = Object.keys(oldColumns);
    const newColumnOrder = Object.keys(newColumns);

    const isColumnReorder = JSON.stringify(oldColumnOrder) !== JSON.stringify(newColumnOrder);


    if (isColumnReorder) {
      const columnsData = Object.keys(newColumns).map((columnTitle, index) => {

        const list = boardResponse?.data?.lists?.find(
          (l) => l.title === columnTitle
        );

        return {
          // title: columnTitle,
          id: list?.id || 0,
          position: index,
        };
      });

      const transformedData = {
        columns: columnsData,
      };

      reOrderColumn(transformedData);
    }
  };

  const handleAddList = async () => {
    if (newListTitle.trim()) {
      try {
        await createColumn({ title: newListTitle, boardId: Number(boardId) });
        setNewListTitle("");
        setShowAddListForm(false);
        toast.success("List created successfully");
      } catch (error) {
        toast.error("Failed to create list");
      }
    }
  };

  const handleCancelList = () => {
    setNewListTitle("");
    setShowAddListForm(false);
  };

  useEffect(() => {
    if (boardResponse?.data?.lists) {
      const columnsData: Record<string, Task[]> =
        boardResponse.data.lists.reduce(
          (acc, list) => ({
            ...acc,
            [list.title]: list.cards.map((card) => ({
              id: card.id,
              listId: list.id,
              title: card.title,
              assignee: "John Doe",
              description: card.description,
              dueDate: "Jan 10, 2025",
            })),
          }),
          {}
        );

      setColumns(columnsData);
    }
  }, [boardResponse]);

  if(isLoading) return <LoadingScreen />

  return (
    <div className="overflow-hidden  bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      <Kanban
        value={columns}
        onValueChange={handleColumnsChange}
        getItemValue={(item) => item.id}
        className="overflow-x-auto h-[calc(100vh-130px)] custom-scrollbar"
      >
        <KanbanBoard className="flex gap-4 min-w-max overflow-x-auto p-4 ">
          {Object.entries(columns).map(([columnValue, tasks]) => {
            const list = boardResponse?.data?.lists?.find(
              (l) => l.title === columnValue
            );
            return (
              <TaskColumn
                key={columnValue}
                value={columnValue}
                tasks={tasks}
                listId={list?.id || 0}
                columnTitle={columnValue}
                onTaskEdit={handleTaskEdit}
              />
            );
          })}

          <div className="w-80 flex-shrink-0">
            {showAddListForm ? (
              <div className="rounded-md border border-blue-200 bg-white p-3">
                <input
                  type="text"
                  placeholder="Enter list title"
                  value={newListTitle}
                  onChange={(e) => setNewListTitle(e.target.value)}
                  className="w-full p-2 border border-gray-200 rounded text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  autoFocus
                />
                <div className="flex items-center gap-2">
                  <Button
                    onClick={handleAddList}
                    size="sm"
                    className="bg-blue-500 hover:bg-blue-600 text-white"
                  >
                    Add list
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCancelList}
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
                className="w-full justify-start text-muted-foreground hover:text-foreground bg-blue-50/50 border-2 border-dashed border-blue-200 hover:border-blue-300 hover:bg-blue-50"
                onClick={() => setShowAddListForm(true)}
              >
                <span className="mr-2">+</span>
                Add another list
              </Button>
            )}
          </div>
        </KanbanBoard>
        <KanbanOverlay>
          <div className="rounded-md bg-muted/60 size-full" />
        </KanbanOverlay>
      </Kanban>

      {/* Task Detail Modal */}
      {selectedTask && (
        <TaskDetailModal
          members={boardResponse?.data?.members}
          task={selectedTask}
          columnTitle={selectedColumnTitle}
          isOpen={isTaskModalOpen}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
}
