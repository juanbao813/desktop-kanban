import { useState, useEffect, useCallback } from 'react';
import { DndContext, DragOverlay, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import type { DragStartEvent, DragEndEvent } from '@dnd-kit/core';
import type { KanbanData, Task } from '../types/kanban';
import ColumnComponent from './Column';
import TaskCard from './TaskCard';
import RecycleBin from './RecycleBin';
import AddItemForm from './AddItemForm';

const FALLBACK_DATA: KanbanData = {
  columns: [
    { id: 'col-to-do', title: '待办' },
    { id: 'col-progress', title: '进行中' },
    { id: 'col-done', title: '已完成' },
  ],
  tasks: [],
  recycleBin: [],
};

const api = () => {
  if (typeof window !== 'undefined' && window.electronAPI) {
    return window.electronAPI;
  }
  return createFallbackAPI();
};

function createFallbackAPI() {
  let data = JSON.parse(JSON.stringify(FALLBACK_DATA));
  let nextId = 1;
  const save = () => {
    try { localStorage.setItem('kanban-dev-data', JSON.stringify(data)); } catch { /* noop */ }
  };
  const load = () => {
    try { const saved = localStorage.getItem('kanban-dev-data'); if (saved) data = JSON.parse(saved); } catch { /* noop */ }
  };
  load();

  return {
    getKanbanData: async () => ({ ...data }),
    addColumn: async (title: string) => { data.columns = [...data.columns, { id: `col-${nextId++}`, title }]; save(); return data.columns; },
    updateColumn: async (id: string, title: string) => { data.columns = data.columns.map((c: { id: string }) => c.id === id ? { ...c, title } : c); save(); return data.columns; },
    deleteColumn: async (id: string) => { data.columns = data.columns.filter((c: { id: string }) => c.id !== id); data.tasks = data.tasks.filter((t: Task) => t.columnId !== id); save(); return { columns: data.columns, tasks: data.tasks }; },
    addTask: async (columnId: string, taskData: { title: string; color: string; tags: string[]; deadline?: string | null }) => { const task: Task = { id: `task-${nextId++}`, columnId, title: taskData.title, description: '', deadline: taskData.deadline ?? null, color: taskData.color, tags: taskData.tags, completed: false, subTasks: [], createdAt: new Date().toISOString() }; data.tasks = [...data.tasks, task]; save(); return data.tasks; },
    updateTask: async (id: string, updates: Partial<Task>) => { data.tasks = data.tasks.map((t: Task) => t.id === id ? { ...t, ...updates } : t); save(); return data.tasks; },
    deleteTask: async (id: string) => { data.tasks = data.tasks.filter((t: Task) => t.id !== id); save(); return data.tasks; },
    moveTask: async (taskId: string, toColumnId: string) => { data.tasks = data.tasks.map((t: Task) => t.id === taskId ? { ...t, columnId: toColumnId } : t); save(); return data.tasks; },
    completeTask: async (id: string) => { const idx = data.tasks.findIndex((t: Task) => t.id === id); if (idx !== -1) { const [task] = data.tasks.splice(idx, 1); data.recycleBin = [{ ...task, completed: true }, ...data.recycleBin]; save(); } return { tasks: data.tasks, recycleBin: data.recycleBin }; },
    restoreTask: async (id: string) => { const idx = data.recycleBin.findIndex((t: Task) => t.id === id); if (idx !== -1) { const [restored] = data.recycleBin.splice(idx, 1); data.tasks = [...data.tasks, { ...restored, completed: false }]; save(); } return { tasks: data.tasks, recycleBin: data.recycleBin }; },
    addSubTask: async (taskId: string, parentId: string | null, title: string) => { const addTo = (list: typeof data.tasks[0]['subTasks']): typeof data.tasks[0]['subTasks'] => { if (!parentId) return [...list, { id: `sub-${nextId++}`, title, completed: false, children: [] }]; return list.map((st) => st.id === parentId ? { ...st, children: [...st.children, { id: `sub-${nextId++}`, title, completed: false, children: [] }] } : { ...st, children: addTo(st.children) }); }; data.tasks = data.tasks.map((t: Task) => t.id === taskId ? { ...t, subTasks: addTo(t.subTasks) } : t); save(); return data.tasks; },
    toggleSubTask: async (taskId: string, subTaskId: string) => { const toggle = (list: typeof data.tasks[0]['subTasks']): typeof data.tasks[0]['subTasks'] => list.map((st) => st.id === subTaskId ? { ...st, completed: !st.completed } : { ...st, children: toggle(st.children) }); data.tasks = data.tasks.map((t: Task) => t.id === taskId ? { ...t, subTasks: toggle(t.subTasks) } : t); save(); return data.tasks; },
    deleteSubTask: async (taskId: string, subTaskId: string) => { const remove = (list: typeof data.tasks[0]['subTasks']): typeof data.tasks[0]['subTasks'] => list.filter((st) => st.id !== subTaskId).map((st) => ({ ...st, children: remove(st.children) })); data.tasks = data.tasks.map((t: Task) => t.id === taskId ? { ...t, subTasks: remove(t.subTasks) } : t); save(); return data.tasks; },
  };
}

interface Props {
  onStartPomodoro: (taskTitle: string) => void;
}

export default function KanbanBoard({ onStartPomodoro }: Props) {
  const a = api();
  const [data, setData] = useState<KanbanData>(FALLBACK_DATA);
  const [activeTask, setActiveTask] = useState<{
    id: string; title: string; deadline: string | null; color: string; tags: string[];
  } | null>(null);
  const [ready, setReady] = useState(false);
  const [showRecycleBin, setShowRecycleBin] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
  );

  useEffect(() => {
    a.getKanbanData().then((d: KanbanData) => {
      if (d && d.columns) setData(d);
      setReady(true);
    });
  }, []);

  const handleAddColumn = useCallback(async (title: string) => {
    const columns = await a.addColumn(title);
    setData((prev) => ({ ...prev, columns }));
  }, []);

  const handleDeleteColumn = useCallback(async (id: string) => {
    const result = await a.deleteColumn(id);
    setData((prev) => ({ ...prev, ...result }));
  }, []);

  const handleAddTask = useCallback(async (
    columnId: string,
    taskData: { title: string; deadline: string | null; color: string; tags: string[]; description?: string },
  ) => {
    const tasks = await a.addTask(columnId, {
      title: taskData.title, color: taskData.color, tags: taskData.tags, deadline: taskData.deadline,
    });
    if (taskData.description) {
      const newTask = [...tasks].reverse().find((t: Task) => t.columnId === columnId);
      if (newTask) {
        const updated = await a.updateTask(newTask.id, { description: taskData.description } as Partial<Task>);
        setData((prev) => ({ ...prev, tasks: updated }));
        return;
      }
    }
    setData((prev) => ({ ...prev, tasks }));
  }, []);

  const handleEditTask = useCallback(async (
    taskId: string,
    taskData: { title: string; deadline: string | null; color: string; tags: string[]; description: string },
  ) => {
    const tasks = await a.updateTask(taskId, {
      title: taskData.title, deadline: taskData.deadline, color: taskData.color,
      tags: taskData.tags, description: taskData.description,
    } as Partial<Task>);
    setData((prev) => ({ ...prev, tasks }));
  }, []);

  const handleDeleteTask = useCallback(async (id: string) => {
    const tasks = await a.deleteTask(id);
    setData((prev) => ({ ...prev, tasks }));
  }, []);

  const handleCompleteTask = useCallback(async (id: string) => {
    const result = await a.completeTask(id);
    setData((prev) => ({ ...prev, ...result }));
  }, []);

  const handleRestoreTask = useCallback(async (id: string) => {
    const result = await a.restoreTask(id);
    setData((prev) => ({ ...prev, ...result }));
  }, []);

  const handleToggleSubTask = useCallback(async (taskId: string, subTaskId: string) => {
    const tasks = await a.toggleSubTask(taskId, subTaskId);
    setData((prev) => ({ ...prev, tasks }));
  }, []);

  const handleAddSubTask = useCallback(async (taskId: string, parentId: string | null, title: string) => {
    const tasks = await a.addSubTask(taskId, parentId, title);
    setData((prev) => ({ ...prev, tasks }));
  }, []);

  const handleDeleteSubTask = useCallback(async (taskId: string, subTaskId: string) => {
    const tasks = await a.deleteSubTask(taskId, subTaskId);
    setData((prev) => ({ ...prev, tasks }));
  }, []);

  const handleDragStart = useCallback((event: DragStartEvent) => {
    const task = data.tasks.find((t) => t.id === event.active.id);
    if (task) setActiveTask({ id: task.id, title: task.title, deadline: task.deadline, color: task.color, tags: task.tags });
  }, [data.tasks]);

  const handleDragEnd = useCallback(async (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;
    const taskId = active.id as string;
    const task = data.tasks.find((t) => t.id === taskId);
    if (!task) return;
    let targetColumnId: string | null = null;
    if (over.data.current?.type === 'column') targetColumnId = over.id as string;
    else if (over.data.current?.type === 'task') {
      const overTask = data.tasks.find((t) => t.id === over.id);
      if (overTask) targetColumnId = overTask.columnId;
    }
    if (targetColumnId && targetColumnId !== task.columnId) {
      const tasks = await a.moveTask(taskId, targetColumnId);
      setData((prev) => ({ ...prev, tasks }));
    }
  }, [data.tasks]);

  if (!ready) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <span className="text-white/20 text-xs">加载中...</span>
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex items-center gap-2 px-3 py-2 border-b border-white/5 shrink-0">
          <div className="flex-1">
            <AddItemForm placeholder="新建分栏" onSubmit={handleAddColumn} />
          </div>
          <button
            onClick={() => setShowRecycleBin(true)}
            className="text-[10px] text-white/25 hover:text-white/50 shrink-0 px-1.5 py-1"
            title="已完成回收站"
          >
            🗑️
          </button>
        </div>

        <div className="flex-1 overflow-x-auto overflow-y-hidden">
          <div className="flex gap-3 p-3 h-full items-start min-w-min">
            {data.columns.map((col) => (
              <ColumnComponent
                key={col.id}
                column={col}
                tasks={data.tasks.filter((t) => t.columnId === col.id)}
                activeTaskId={activeTask?.id ?? null}
                onAddTask={(taskData) => handleAddTask(col.id, taskData)}
                onEditTask={handleEditTask}
                onDeleteColumn={handleDeleteColumn}
                onDeleteTask={handleDeleteTask}
                onCompleteTask={handleCompleteTask}
                onFocusTask={onStartPomodoro}
                onToggleSubTask={handleToggleSubTask}
                onAddSubTask={handleAddSubTask}
                onDeleteSubTask={handleDeleteSubTask}
              />
            ))}
          </div>
        </div>

        {showRecycleBin && (
          <RecycleBin
            tasks={data.recycleBin}
            onRestore={handleRestoreTask}
            onClose={() => setShowRecycleBin(false)}
          />
        )}
      </div>

      <DragOverlay dropAnimation={null}>
        {activeTask ? (
          <div className="w-[270px] rotate-2 opacity-90 scale-105">
            <TaskCard
              task={{ id: activeTask.id, columnId: '', title: activeTask.title, description: '', deadline: activeTask.deadline, color: activeTask.color, tags: activeTask.tags, completed: false, subTasks: [], createdAt: '' }}
              onDelete={() => {}}
              onComplete={() => {}}
              onEdit={() => {}}
              isDragOverlay
            />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}
