import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('electronAPI', {
  // Window
  toggleAlwaysOnTop: (isOnTop: boolean): Promise<boolean> =>
    ipcRenderer.invoke('toggle-always-on-top', isOnTop),
  setOpacity: (opacity: number): Promise<number> =>
    ipcRenderer.invoke('set-opacity', opacity),
  getWindowState: (): Promise<{ isAlwaysOnTop: boolean; opacity: number }> =>
    ipcRenderer.invoke('get-window-state'),

  // Data
  getKanbanData: (): Promise<{
    columns: import('./store').Column[];
    tasks: import('./store').Task[];
    recycleBin: import('./store').Task[];
  }> => ipcRenderer.invoke('get-kanban-data'),

  // Columns
  addColumn: (title: string): Promise<import('./store').Column[]> =>
    ipcRenderer.invoke('add-column', title),
  updateColumn: (id: string, title: string): Promise<import('./store').Column[]> =>
    ipcRenderer.invoke('update-column', id, title),
  deleteColumn: (
    id: string,
  ): Promise<{ columns: import('./store').Column[]; tasks: import('./store').Task[] }> =>
    ipcRenderer.invoke('delete-column', id),

  // Tasks
  addTask: (
    columnId: string,
    data: { title: string; color: string; tags: string[]; deadline?: string | null },
  ): Promise<import('./store').Task[]> =>
    ipcRenderer.invoke('add-task', columnId, data),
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
  ): Promise<import('./store').Task[]> =>
    ipcRenderer.invoke('update-task', id, data),
  deleteTask: (id: string): Promise<import('./store').Task[]> =>
    ipcRenderer.invoke('delete-task', id),
  moveTask: (taskId: string, toColumnId: string): Promise<import('./store').Task[]> =>
    ipcRenderer.invoke('move-task', taskId, toColumnId),
  completeTask: (
    id: string,
  ): Promise<{ tasks: import('./store').Task[]; recycleBin: import('./store').Task[] }> =>
    ipcRenderer.invoke('complete-task', id),
  restoreTask: (
    id: string,
  ): Promise<{ tasks: import('./store').Task[]; recycleBin: import('./store').Task[] }> =>
    ipcRenderer.invoke('restore-task', id),

  // Sub-tasks
  addSubTask: (taskId: string, parentId: string | null, title: string): Promise<import('./store').Task[]> =>
    ipcRenderer.invoke('add-sub-task', taskId, parentId, title),
  toggleSubTask: (taskId: string, subTaskId: string): Promise<import('./store').Task[]> =>
    ipcRenderer.invoke('toggle-sub-task', taskId, subTaskId),
  deleteSubTask: (taskId: string, subTaskId: string): Promise<import('./store').Task[]> =>
    ipcRenderer.invoke('delete-sub-task', taskId, subTaskId),

  // Window
  setWindowSize: (w: number, h: number): Promise<void> =>
    ipcRenderer.invoke('set-window-size', w, h),
});
