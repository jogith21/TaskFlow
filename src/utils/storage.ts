import { Task } from '../types/task';

const STORAGE_KEY = 'taskflow_tasks_v1';

const isValidPriority = (value: unknown): value is Task['priority'] =>
  value === 'High' || value === 'Medium' || value === 'Low';

const isValidCategory = (value: unknown): value is Task['category'] =>
  value === 'Personal' || value === 'Academic' || value === 'Work';

const sanitizeTask = (raw: unknown): Task | null => {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Record<string, unknown>;

  if (typeof item.id !== 'string' || typeof item.title !== 'string') {
    return null;
  }

  const trimmedTitle = item.title.trim();
  if (!trimmedTitle) return null;

  return {
    id: item.id,
    title: trimmedTitle,
    description: typeof item.description === 'string' ? item.description : '',
    dueDate: typeof item.dueDate === 'string' ? item.dueDate : '',
    priority: isValidPriority(item.priority) ? item.priority : 'Medium',
    category: isValidCategory(item.category) ? item.category : 'Personal',
    completed: Boolean(item.completed),
    createdAt:
      typeof item.createdAt === 'string'
        ? item.createdAt
        : new Date().toISOString(),
    updatedAt:
      typeof item.updatedAt === 'string'
        ? item.updatedAt
        : new Date().toISOString(),
  };
};

export function loadTasksFromStorage(): Task[] {
  try {
    const serialized = window.localStorage.getItem(STORAGE_KEY);
    if (!serialized) return [];
    const parsed: unknown = JSON.parse(serialized);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(sanitizeTask)
      .filter((task): task is Task => task !== null);
  } catch {
    return [];
  }
}

export function saveTasksToStorage(tasks: Task[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Storage quota exceeded or unavailable; ignore gracefully without throwing
  }
}
