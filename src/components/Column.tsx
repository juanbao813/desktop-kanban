import { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import type { Column as ColumnType, Task } from '../types/kanban';
import TaskCard from './TaskCard';
import TaskForm from './TaskForm';

interface Props {
  column: ColumnType;
  tasks: Task[];
  activeTaskId: string | null;
  onAddTask: (data: {
    title: string;
    deadline: string | null;
    color: string;
    tags: string[];
    description?: string;
  }) => void;
  onEditTask: (
    taskId: string,
    data: {
      title: string;
      deadline: string | null;
      color: string;
      tags: string[];
      description: string;
    },
  ) => void;
  onDeleteColumn: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onCompleteTask: (id: string) => void;
  onFocusTask: (taskTitle: string) => void;
  onToggleSubTask: (taskId: string, subTaskId: string) => void;
  onAddSubTask: (taskId: string, parentId: string | null, title: string) => void;
  onDeleteSubTask: (taskId: string, subTaskId: string) => void;
}

export default function Column({
  column,
  tasks,
  activeTaskId,
  onAddTask,
  onEditTask,
  onDeleteColumn,
  onDeleteTask,
  onCompleteTask,
  onFocusTask,
  onToggleSubTask,
  onAddSubTask,
  onDeleteSubTask,
}: Props) {
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: { type: 'column', column },
  });

  const sortedTasks = [...tasks].sort((a, b) => {
    if (!a.deadline && !b.deadline) return 0;
    if (!a.deadline) return 1;
    if (!b.deadline) return -1;
    return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
  });

  const handleSaveTask = (data: {
    title: string;
    deadline: string | null;
    color: string;
    tags: string[];
    description: string;
  }) => {
    if (editingTask) {
      onEditTask(editingTask.id, data);
      setEditingTask(null);
    } else {
      onAddTask(data);
      setShowForm(false);
    }
  };

  const isDragTarget = activeTaskId && !tasks.find((t) => t.id === activeTaskId);

  return (
    <div
      ref={setNodeRef}
      className={`flex flex-col shrink-0 w-[286px] max-h-full rounded-xl border transition-colors relative ${
        isOver && isDragTarget
          ? 'bg-indigo-500/10 border-indigo-500/40'
          : 'bg-white/[0.04] border-white/10'
      }`}
    >
      {/* Column header */}
      <div className="flex items-center justify-between px-3 py-2.5 border-b border-white/5">
        <span className="text-white/70 text-xs font-medium truncate">
          {column.title}
          {tasks.length > 0 && (
            <span className="text-white/20 ml-1 text-[10px]">{tasks.length}</span>
          )}
        </span>
        <button
          onClick={() => onDeleteColumn(column.id)}
          className="text-white/15 hover:text-red-400/60 text-sm transition-colors shrink-0 ml-1 leading-none"
          title="删除分栏"
        >
          ×
        </button>
      </div>

      {/* Task list */}
      <div className="flex-1 overflow-y-auto px-2 py-1.5 space-y-1.5 min-h-[50px]">
        {sortedTasks.length === 0 && (
          <p className="text-white/10 text-[10px] text-center py-5">
            {isOver && isDragTarget ? '松开以移入此列' : '暂无任务'}
          </p>
        )}
        {sortedTasks.map((task) => (
          <TaskCard
            key={task.id}
            task={task}
            onDelete={onDeleteTask}
            onComplete={onCompleteTask}
            onEdit={() => setEditingTask(task)}
            onFocus={() => onFocusTask(task.title)}
          />
        ))}
      </div>

      {/* Add task button */}
      <div className="px-2 pb-2 pt-1 border-t border-white/5">
        <button
          onClick={() => setShowForm(true)}
          className="w-full text-[10px] text-white/25 hover:text-white/50 transition-colors py-1.5 rounded-lg border border-dashed border-white/10 hover:border-white/20"
        >
          ＋ 添加任务
        </button>
      </div>

      {/* Task form overlay */}
      {showForm && (
        <TaskForm
          columnId={column.id}
          onSave={handleSaveTask}
          onClose={() => setShowForm(false)}
          subTasks={[]}
          onToggleSubTask={onToggleSubTask}
          onAddSubTask={onAddSubTask}
          onDeleteSubTask={onDeleteSubTask}
        />
      )}

      {/* Edit task overlay */}
      {editingTask && (
        <TaskForm
          columnId={column.id}
          initial={editingTask}
          onSave={handleSaveTask}
          onClose={() => setEditingTask(null)}
          subTasks={editingTask.subTasks}
          taskId={editingTask.id}
          onToggleSubTask={onToggleSubTask}
          onAddSubTask={onAddSubTask}
          onDeleteSubTask={onDeleteSubTask}
        />
      )}
    </div>
  );
}
