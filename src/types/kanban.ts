export interface SubTask {
  id: string;
  title: string;
  completed: boolean;
  children: SubTask[];
}

export interface Task {
  id: string;
  columnId: string;
  title: string;
  description: string;
  deadline: string | null;
  color: string;
  tags: string[];
  completed: boolean;
  subTasks: SubTask[];
  createdAt: string;
}

export interface Column {
  id: string;
  title: string;
}

export interface KanbanData {
  columns: Column[];
  tasks: Task[];
  recycleBin: Task[];
}

export const TASK_COLORS = [
  { value: '#ef4444', label: '红色' },
  { value: '#f97316', label: '橙色' },
  { value: '#eab308', label: '黄色' },
  { value: '#22c55e', label: '绿色' },
  { value: '#3b82f6', label: '蓝色' },
  { value: '#8b5cf6', label: '紫色' },
  { value: '#6b7280', label: '灰色' },
];
