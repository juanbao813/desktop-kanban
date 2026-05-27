import { useState } from 'react';
import type { SubTask } from '../types/kanban';

interface Props {
  subTasks: SubTask[];
  taskId: string;
  onToggle: (taskId: string, subTaskId: string) => void;
  onAdd: (taskId: string, parentId: string | null, title: string) => void;
  onDelete: (taskId: string, subTaskId: string) => void;
}

function SubTaskItem({
  subTask,
  taskId,
  onToggle,
  onAdd,
  onDelete,
  depth,
}: {
  subTask: SubTask;
  taskId: string;
  onToggle: (taskId: string, subTaskId: string) => void;
  onAdd: (taskId: string, parentId: string | null, title: string) => void;
  onDelete: (taskId: string, subTaskId: string) => void;
  depth: number;
}) {
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');

  const handleAdd = () => {
    const t = title.trim();
    if (!t) { setAdding(false); return; }
    onAdd(taskId, subTask.id, t);
    setTitle('');
    setAdding(false);
  };

  return (
    <div>
      <div
        className="flex items-center gap-1.5 py-0.5 group"
        style={{ paddingLeft: depth * 14 }}
      >
        <input
          type="checkbox"
          checked={subTask.completed}
          onChange={() => onToggle(taskId, subTask.id)}
          className="w-3 h-3 rounded accent-indigo-500 shrink-0"
        />
        <span
          className={`text-[11px] flex-1 truncate ${
            subTask.completed ? 'text-white/25 line-through' : 'text-white/70'
          }`}
        >
          {subTask.title}
        </span>
        <button
          onClick={() => setAdding(true)}
          className="text-white/20 hover:text-white/50 text-[10px] opacity-0 group-hover:opacity-100 px-0.5 shrink-0"
          title="添加子任务"
        >
          ＋
        </button>
        <button
          onClick={() => onDelete(taskId, subTask.id)}
          className="text-white/15 hover:text-red-400/60 text-[10px] opacity-0 group-hover:opacity-100 px-0.5 shrink-0"
          title="删除"
        >
          ×
        </button>
      </div>

      {adding && (
        <div className="flex gap-1 my-1" style={{ paddingLeft: (depth + 1) * 14 }}>
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleAdd(); if (e.key === 'Escape') setAdding(false); }}
            onBlur={handleAdd}
            placeholder="子任务标题"
            className="flex-1 bg-white/10 text-white text-[10px] px-2 py-0.5 rounded outline-none border border-white/10 focus:border-indigo-500/50 placeholder-white/20"
          />
        </div>
      )}

      {subTask.children.map((child) => (
        <SubTaskItem
          key={child.id}
          subTask={child}
          taskId={taskId}
          onToggle={onToggle}
          onAdd={onAdd}
          onDelete={onDelete}
          depth={depth + 1}
        />
      ))}
    </div>
  );
}

export default function SubTaskList({
  subTasks,
  taskId,
  onToggle,
  onAdd,
  onDelete,
}: Props) {
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');

  const handleAdd = () => {
    const t = title.trim();
    if (!t) { setAdding(false); return; }
    onAdd(taskId, null, t);
    setTitle('');
    setAdding(false);
  };

  const total = subTasks.length;
  const done = subTasks.filter((s) => s.completed).length;

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-white/35 text-[10px]">
          子任务 {done}/{total}
        </span>
        <button
          onClick={() => setAdding(true)}
          className="text-white/30 hover:text-white/60 text-[10px]"
        >
          ＋ 添加
        </button>
      </div>

      {subTasks.map((st) => (
        <SubTaskItem
          key={st.id}
          subTask={st}
          taskId={taskId}
          onToggle={onToggle}
          onAdd={onAdd}
          onDelete={onDelete}
          depth={0}
        />
      ))}

      {adding && (
        <div className="flex gap-1 mt-1">
          <input
            autoFocus
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') handleAdd(); if (e.key === 'Escape') setAdding(false); }}
            onBlur={handleAdd}
            placeholder="子任务标题"
            className="flex-1 bg-white/10 text-white text-[10px] px-2 py-1 rounded outline-none border border-white/10 focus:border-indigo-500/50 placeholder-white/20"
          />
        </div>
      )}
    </div>
  );
}
