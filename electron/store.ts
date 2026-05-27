import Store from 'electron-store';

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

export interface KanbanSchema {
  columns: Column[];
  tasks: Task[];
  recycleBin: Task[];
}

const defaults: KanbanSchema = {
  columns: [
    { id: 'col-to-do', title: '待办' },
    { id: 'col-progress', title: '进行中' },
    { id: 'col-done', title: '已完成' },
  ],
  tasks: [],
  recycleBin: [],
};

const store = new Store<KanbanSchema>({ defaults });

export function getAllData(): KanbanSchema {
  return {
    columns: store.get('columns'),
    tasks: store.get('tasks'),
    recycleBin: store.get('recycleBin'),
  };
}

// ── Column operations ──

export function addColumn(title: string): Column[] {
  const columns = store.get('columns');
  const col: Column = { id: `col-${Date.now()}`, title };
  const updated = [...columns, col];
  store.set('columns', updated);
  return updated;
}

export function updateColumn(id: string, title: string): Column[] {
  const columns = store.get('columns').map((c) =>
    c.id === id ? { ...c, title } : c,
  );
  store.set('columns', columns);
  return columns;
}

export function deleteColumn(id: string): { columns: Column[]; tasks: Task[] } {
  const columns = store.get('columns').filter((c) => c.id !== id);
  const tasks = store.get('tasks').filter((t) => t.columnId !== id);
  store.set('columns', columns);
  store.set('tasks', tasks);
  return { columns, tasks };
}

// ── Task operations ──

export function addTask(
  columnId: string,
  data: { title: string; color: string; tags: string[]; deadline?: string | null },
): Task[] {
  const task: Task = {
    id: `task-${Date.now()}`,
    columnId,
    title: data.title,
    description: '',
    deadline: data.deadline ?? null,
    color: data.color || '#6b7280',
    tags: data.tags || [],
    completed: false,
    subTasks: [],
    createdAt: new Date().toISOString(),
  };
  const tasks = [...store.get('tasks'), task];
  store.set('tasks', tasks);
  return tasks;
}

export function updateTask(
  id: string,
  data: Partial<Pick<Task, 'title' | 'description' | 'deadline' | 'color' | 'tags' | 'completed'>>,
): Task[] {
  const tasks = store.get('tasks').map((t) =>
    t.id === id ? { ...t, ...data } : t,
  );
  store.set('tasks', tasks);
  return tasks;
}

export function deleteTask(id: string): Task[] {
  const tasks = store.get('tasks').filter((t) => t.id !== id);
  store.set('tasks', tasks);
  return tasks;
}

export function moveTask(taskId: string, toColumnId: string): Task[] {
  const tasks = store.get('tasks').map((t) =>
    t.id === taskId ? { ...t, columnId: toColumnId } : t,
  );
  store.set('tasks', tasks);
  return tasks;
}

export function completeTask(id: string): { tasks: Task[]; recycleBin: Task[] } {
  const task = store.get('tasks').find((t) => t.id === id);
  if (!task) return { tasks: store.get('tasks'), recycleBin: store.get('recycleBin') };
  const completed = { ...task, completed: true };
  const tasks = store.get('tasks').filter((t) => t.id !== id);
  const recycleBin = [completed, ...store.get('recycleBin')];
  store.set('tasks', tasks);
  store.set('recycleBin', recycleBin);
  return { tasks, recycleBin };
}

export function restoreTask(id: string): { tasks: Task[]; recycleBin: Task[] } {
  const task = store.get('recycleBin').find((t) => t.id === id);
  if (!task) return { tasks: store.get('tasks'), recycleBin: store.get('recycleBin') };
  const restored = { ...task, completed: false };
  const recycleBin = store.get('recycleBin').filter((t) => t.id !== id);
  const tasks = [...store.get('tasks'), restored];
  store.set('tasks', tasks);
  store.set('recycleBin', recycleBin);
  return { tasks, recycleBin };
}

// ── Sub-task helpers ──

function findSubTask(
  list: SubTask[],
  id: string,
): SubTask | null {
  for (const st of list) {
    if (st.id === id) return st;
    const found = findSubTask(st.children, id);
    if (found) return found;
  }
  return null;
}

function mapSubTasks(
  list: SubTask[],
  fn: (st: SubTask) => SubTask,
): SubTask[] {
  return list.map((st) => ({
    ...fn(st),
    children: mapSubTasks(st.children, fn),
  }));
}

// ── Sub-task operations ──

export function addSubTask(
  taskId: string,
  parentSubTaskId: string | null,
  title: string,
): Task[] {
  const tasks = store.get('tasks').map((t) => {
    if (t.id !== taskId) return t;
    const newSub: SubTask = {
      id: `sub-${Date.now()}`,
      title,
      completed: false,
      children: [],
    };
    if (!parentSubTaskId) {
      return { ...t, subTasks: [...t.subTasks, newSub] };
    }
    return {
      ...t,
      subTasks: mapSubTasksRecursive(t.subTasks, parentSubTaskId, newSub),
    };
  });
  store.set('tasks', tasks);
  return tasks;
}

function mapSubTasksRecursive(
  list: SubTask[],
  parentId: string,
  newSub: SubTask,
): SubTask[] {
  return list.map((st) => {
    if (st.id === parentId) {
      return { ...st, children: [...st.children, newSub] };
    }
    return { ...st, children: mapSubTasksRecursive(st.children, parentId, newSub) };
  });
}

export function toggleSubTask(
  taskId: string,
  subTaskId: string,
): Task[] {
  const tasks = store.get('tasks').map((t) => {
    if (t.id !== taskId) return t;
    return { ...t, subTasks: toggleRecursive(t.subTasks, subTaskId) };
  });
  store.set('tasks', tasks);
  return tasks;
}

function toggleRecursive(list: SubTask[], id: string): SubTask[] {
  return list.map((st) => {
    if (st.id === id) return { ...st, completed: !st.completed };
    return { ...st, children: toggleRecursive(st.children, id) };
  });
}

export function deleteSubTask(
  taskId: string,
  subTaskId: string,
): Task[] {
  const tasks = store.get('tasks').map((t) => {
    if (t.id !== taskId) return t;
    return { ...t, subTasks: removeRecursive(t.subTasks, subTaskId) };
  });
  store.set('tasks', tasks);
  return tasks;
}

function removeRecursive(list: SubTask[], id: string): SubTask[] {
  return list
    .filter((st) => st.id !== id)
    .map((st) => ({ ...st, children: removeRecursive(st.children, id) }));
}
