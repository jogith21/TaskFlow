export type Priority = 'High' | 'Medium' | 'Low';

export type Category = 'Personal' | 'Academic' | 'Work';

export type NavSection = 'dashboard' | 'all' | 'pending' | 'completed';

export type StatusFilter = 'all' | 'pending' | 'completed';

export type PriorityFilter = 'All' | Priority;

export type CategoryFilter = 'All' | Category;

export type SortOption =
  | 'dueDateAsc'
  | 'dueDateDesc'
  | 'priorityHigh'
  | 'priorityLow'
  | 'newest';

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string; // YYYY-MM-DD or ''
  priority: Priority;
  category: Category;
  completed: boolean;
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
}

export interface TaskFormValues {
  title: string;
  description: string;
  dueDate: string;
  priority: Priority;
  category: Category;
}

export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  completionRate: number;
  byCategory: Record<Category, { total: number; completed: number }>;
  byPriority: Record<Priority, number>;
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'info' | 'warning';
  title: string;
  message?: string;
}
