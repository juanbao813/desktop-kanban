/// <reference types="vite/client" />

import type { Column, Task, KanbanData } from './types/kanban';

interface Window {
  electronAPI: {
    // Window
    toggleAlwaysOnTop: (isOnTop: boolean) => Promise<boolean>;
    setOpacity: (opacity: number) => Promise<number>;
    getWindowState: () => Promise<{ isAlwaysOnTop: boolean; opacity: number }>;

    // Data
    getKanbanData: () => Promise<KanbanData>;

    // Columns
    addColumn: (title: string) => Promise<Column[]>;
    updateColumn: (id: string, title: string) => Promise<Column[]>;
    deleteColumn: (id: string) => Promise<{ columns: Column[]; tasks: Task[] }>;

    // Tasks
    addTask: (
      columnId: string,
      data: { title: string; color: string; tags: string[]; deadline?: string | null },
    ) => Promise<Task[]>;
    updateTask: (
      id: string,
      data: Partial<{
        title: string;
        description: string;
        deadline: string | null;
        color: string;
        tags: string[];
        completed: boolean;
      }>,
    ) => Promise<Task[]>;
    deleteTask: (id: string) => Promise<Task[]>;
    moveTask: (taskId: string, toColumnId: string) => Promise<Task[]>;
    completeTask: (id: string) => Promise<{ tasks: Task[]; recycleBin: Task[] }>;
    restoreTask: (id: string) => Promise<{ tasks: Task[]; recycleBin: Task[] }>;

    // Sub-tasks
    addSubTask: (taskId: string, parentId: string | null, title: string) => Promise<Task[]>;
    toggleSubTask: (taskId: string, subTaskId: string) => Promise<Task[]>;
    deleteSubTask: (taskId: string, subTaskId: string) => Promise<Task[]>;

    // Window
    setWindowSize: (width: number, height: number) => Promise<void>;
  };
}
