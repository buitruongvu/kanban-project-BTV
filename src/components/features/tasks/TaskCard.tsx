import { Edit } from "lucide-react";
import { KanbanItem, KanbanItemHandle } from "@/components/ui/kanban";

interface Task {
  id: string;
  title: string;
  description?: string;
  assignee?: string;
  dueDate?: string;
  listId: number;
}

interface TaskCardProps
  extends Omit<React.ComponentProps<typeof KanbanItem>, "value" | "children"> {
  task: Task;
  asHandle?: boolean;
  columnTitle: string;
  onEdit: (task: Task, columnTitle: string) => void;
}

export default function TaskCard({
  task,
  asHandle,
  columnTitle,
  onEdit,
  ...props
}: TaskCardProps) {
  const cardContent = (
    <div className="rounded-md border bg-card shadow-xs overflow-hidden">
      <div className="flex flex-col">
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 h-20 p-2 relative">
          <button
            className="text-white text-xs cursor-pointer absolute top-2 right-2 hover:bg-white/20 rounded p-1"
            onClick={() => onEdit(task, columnTitle)}
          >
            <Edit size={20} />
          </button>
        </div>
        <div className="p-3">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="line-clamp-1 font-medium text-sm">
              {task.title}
            </span>
          </div>
          <div className="flex items-center justify-between text-muted-foreground text-xs">
            {task.assignee && (
              <div className="flex items-center gap-1">
                <span className="line-clamp-1">{task.assignee}</span>
              </div>
            )}
            {task.dueDate && (
              <time className="text-[10px] tabular-nums whitespace-nowrap">
                {task.dueDate}
              </time>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <KanbanItem value={task.id} {...props}>
      {asHandle ? (
        <KanbanItemHandle>{cardContent}</KanbanItemHandle>
      ) : (
        cardContent
      )}
    </KanbanItem>
  );
}
