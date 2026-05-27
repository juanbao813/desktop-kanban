import type { Task } from '../types/kanban';

interface Props {
  tasks: Task[];
  onRestore: (id: string) => void;
  onClose: () => void;
}

export default function RecycleBin({ tasks, onRestore, onClose }: Props) {
  return (
    <div className="absolute inset-0 z-20 flex items-start justify-center pt-12">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative bg-gray-900 border border-white/10 rounded-xl shadow-2xl w-[300px] max-h-[400px] flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 shrink-0">
          <h3 className="text-white/80 text-xs font-semibold">
            已完成回收站
            {tasks.length > 0 && (
              <span className="text-white/25 ml-1 text-[10px]">{tasks.length}</span>
            )}
          </h3>
          <button
            onClick={onClose}
            className="text-white/30 hover:text-white/60 text-sm"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {tasks.length === 0 && (
            <p className="text-white/15 text-[10px] text-center py-6">暂无已完成任务</p>
          )}
          {tasks.map((task) => (
            <div
              key={task.id}
              className="flex items-center justify-between px-2.5 py-2 bg-white/[0.03] rounded-lg border border-white/5"
            >
              <div className="flex-1 min-w-0">
                <span className="text-white/50 text-[11px] line-through truncate block">
                  {task.title}
                </span>
                <span className="text-white/15 text-[9px]">
                  {new Date(task.createdAt).toLocaleDateString('zh-CN')}
                </span>
              </div>
              <button
                onClick={() => onRestore(task.id)}
                className="text-[10px] text-indigo-400/60 hover:text-indigo-400 px-2 py-0.5 shrink-0 ml-2"
              >
                恢复
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
