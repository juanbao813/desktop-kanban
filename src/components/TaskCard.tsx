import { useDraggable } from '@dnd-kit/core';
import type { Task } from '../types/kanban';

interface Props {
  task: Task;
  onDelete: (id: string) => void;
  onComplete: (id: string) => void;
  onEdit: () => void;
  onFocus?: () => void;
  isDragOverlay?: boolean;
}

export default function TaskCard({
  task,
  onDelete,
  onComplete,
  onEdit,
  onFocus,
  isDragOverlay,
}: Props) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({
      id: task.id,
      data: { type: 'task', task },
    });

  const isOverdue =
    task.deadline && new Date(task.deadline).getTime() < Date.now();

  const deadlineText = task.deadline
    ? new Date(task.deadline).toLocaleString('zh-CN', {
        month: 'numeric',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  const style = transform
    ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
        zIndex: isDragging ? 50 : undefined,
      }
    : undefined;

  if (isDragging && !isDragOverlay) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="h-[40px] rounded-lg border border-dashed border-indigo-500/30 bg-indigo-500/5"
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onEdit}
      className={`group bg-white/5 rounded-lg border border-white/5 hover:border-white/15 transition-colors cursor-grab active:cursor-grabbing ${
        isDragOverlay ? 'shadow-2xl border-indigo-500/30' : ''
      }`}
    >
      <div
        className="h-[3px] rounded-t-lg"
        style={{ backgroundColor: task.color }}
      />

      <div className="px-2.5 py-2">
        <div className="flex items-start justify-between gap-1">
          <span className="text-white/85 text-xs leading-snug break-words flex-1">
            {task.title}
          </span>
          <div
            className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
            onPointerDown={(e) => e.stopPropagation()}
          >
            {onFocus && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onFocus();
                }}
                className="text-[10px] text-orange-400/60 hover:text-orange-400 px-0.5"
                title="专注"
              >
                ⏱
              </button>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onComplete(task.id);
              }}
              className="text-[10px] text-green-400/60 hover:text-green-400 px-0.5"
              title="完成"
            >
              ✓
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(task.id);
              }}
              className="text-[10px] text-red-400/40 hover:text-red-400 px-0.5"
              title="删除"
            >
              ×
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
          {deadlineText && (
            <span
              className={`text-[9px] flex items-center gap-0.5 ${
                isOverdue ? 'text-red-400/70' : 'text-white/30'
              }`}
            >
              <span className="text-[10px]">{isOverdue ? '⚠' : '📅'}</span>
              {deadlineText}
            </span>
          )}
          {task.description && (
            <span className="text-[10px] text-white/20" title="有备注">
              📝
            </span>
          )}
          {task.subTasks.length > 0 && (
            <span className="text-[9px] text-white/25">
              ✓{task.subTasks.filter((s) => s.completed).length}/{task.subTasks.length}
            </span>
          )}
          {task.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {task.tags.slice(0, 3).map((tag, i) => (
                <span
                  key={i}
                  className="text-[8px] px-1.5 py-0.5 rounded-full bg-white/10 text-white/35"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
