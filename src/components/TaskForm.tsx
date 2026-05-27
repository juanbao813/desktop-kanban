import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { TASK_COLORS, type Task } from '../types/kanban';
import SubTaskList from './SubTaskList';

interface Props {
  columnId: string;
  initial?: Task;
  onSave: (data: {
    title: string;
    deadline: string | null;
    color: string;
    tags: string[];
    description: string;
  }) => void;
  onClose: () => void;
  subTasks: Task['subTasks'];
  taskId?: string;
  onToggleSubTask: (taskId: string, subTaskId: string) => void;
  onAddSubTask: (taskId: string, parentId: string | null, title: string) => void;
  onDeleteSubTask: (taskId: string, subTaskId: string) => void;
}

export default function TaskForm({
  columnId: _columnId,
  initial,
  onSave,
  onClose,
  subTasks,
  taskId,
  onToggleSubTask,
  onAddSubTask,
  onDeleteSubTask,
}: Props) {
  const [title, setTitle] = useState(initial?.title ?? '');
  const [deadline, setDeadline] = useState(initial?.deadline ?? '');
  const [color, setColor] = useState(initial?.color ?? '#6b7280');
  const [tagsText, setTagsText] = useState(initial?.tags.join(', ') ?? '');
  const [description, setDescription] = useState(initial?.description ?? '');
  const [tab, setTab] = useState<'info' | 'desc' | 'subtasks'>('info');
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  const handleSubmit = () => {
    const trimmed = title.trim();
    if (!trimmed) return;
    const tags = tagsText
      .split(/[,，]/)
      .map((t) => t.trim())
      .filter(Boolean);
    onSave({
      title: trimmed,
      deadline: deadline || null,
      color,
      tags,
      description,
    });
  };

  const tabs = [
    { key: 'info' as const, label: '详情' },
    { key: 'desc' as const, label: '备注' },
    ...(taskId ? [{ key: 'subtasks' as const, label: '子任务' }] : []),
  ];

  return (
    <div className="absolute inset-0 z-20 flex items-start justify-center pt-8">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative bg-gray-900 border border-white/10 rounded-xl shadow-2xl w-[300px] max-h-[480px] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/5 shrink-0">
          <h3 className="text-white/80 text-xs font-semibold">
            {initial ? '编辑任务' : '新建任务'}
          </h3>
          <button onClick={onClose} className="text-white/30 hover:text-white/60 text-sm">
            ×
          </button>
        </div>

        {/* Tab bar */}
        <div className="flex border-b border-white/5 shrink-0">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 text-[10px] py-1.5 transition-colors ${
                tab === t.key
                  ? 'text-white/80 border-b border-indigo-500'
                  : 'text-white/25 hover:text-white/50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {tab === 'info' && (
            <>
              {/* Title */}
              <div>
                <label className="text-white/35 text-[10px] block mb-1">标题</label>
                <input
                  ref={titleRef}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSubmit();
                    if (e.key === 'Escape') onClose();
                  }}
                  placeholder="任务标题"
                  className="w-full bg-white/10 text-white text-sm px-3 py-1.5 rounded-lg outline-none border border-white/10 focus:border-indigo-500/50 placeholder-white/20"
                />
              </div>

              {/* Deadline */}
              <div>
                <label className="text-white/35 text-[10px] block mb-1">截止日期</label>
                <input
                  type="datetime-local"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full bg-white/10 text-white text-[12px] px-3 py-1.5 rounded-lg outline-none border border-white/10 focus:border-indigo-500/50 [color-scheme:dark]"
                />
              </div>

              {/* Color */}
              <div>
                <label className="text-white/35 text-[10px] block mb-1">优先级颜色</label>
                <div className="flex flex-wrap gap-1.5">
                  {TASK_COLORS.map((c) => (
                    <button
                      key={c.value}
                      onClick={() => setColor(c.value)}
                      className={`w-6 h-6 rounded-full border-2 transition-all ${
                        color === c.value ? 'border-white scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c.value }}
                      title={c.label}
                    />
                  ))}
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="text-white/35 text-[10px] block mb-1">标签（逗号分隔）</label>
                <input
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="如：紧急, 前端, Bug"
                  className="w-full bg-white/10 text-white text-[12px] px-3 py-1.5 rounded-lg outline-none border border-white/10 focus:border-indigo-500/50 placeholder-white/20"
                />
              </div>
            </>
          )}

          {tab === 'desc' && (
            <div className="space-y-2">
              <label className="text-white/35 text-[10px] block">备注（支持 Markdown）</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="支持 **加粗**、- 列表、`代码` 等..."
                rows={6}
                className="w-full bg-white/10 text-white text-[11px] px-3 py-2 rounded-lg outline-none border border-white/10 focus:border-indigo-500/50 placeholder-white/20 resize-none font-mono"
              />
              {description && (
                <div className="bg-white/[0.03] rounded-lg p-3 border border-white/5 prose prose-invert prose-xs max-w-none">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {description}
                  </ReactMarkdown>
                </div>
              )}
            </div>
          )}

          {tab === 'subtasks' && taskId && (
            <SubTaskList
              subTasks={subTasks}
              taskId={taskId}
              onToggle={onToggleSubTask}
              onAdd={onAddSubTask}
              onDelete={onDeleteSubTask}
            />
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 justify-end px-4 py-2.5 border-t border-white/5 shrink-0">
          <button
            onClick={onClose}
            className="text-[11px] px-3 py-1 rounded-lg text-white/35 hover:text-white/60 transition-colors"
          >
            取消
          </button>
          <button
            onClick={handleSubmit}
            disabled={!title.trim()}
            className="text-[11px] px-4 py-1 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500 disabled:opacity-30 transition-colors"
          >
            {initial ? '保存' : '创建'}
          </button>
        </div>
      </div>
    </div>
  );
}
