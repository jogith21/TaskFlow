import {
  Category,
  CategoryFilter,
  Priority,
  PriorityFilter,
  SortOption,
  StatusFilter,
  Task,
  TaskFormValues,
  TaskStats,
} from '../types/task';

const PRIORITY_WEIGHT: Record<Priority, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

export function parseLocalDate(dateStr: string): Date | null {
  if (!dateStr) return null;
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
  const [year, month, day] = parts;
  return new Date(year, month - 1, day);
}

export function getTodayMidnight(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function isTaskOverdue(task: Task): boolean {
  if (task.completed || !task.dueDate) return false;
  const due = parseLocalDate(task.dueDate);
  if (!due) return false;
  return due.getTime() < getTodayMidnight().getTime();
}

export function isTaskDueToday(task: Task): boolean {
  if (!task.dueDate) return false;
  const due = parseLocalDate(task.dueDate);
  if (!due) return false;
  return due.getTime() === getTodayMidnight().getTime();
}

export function formatDueDate(dateStr: string): string {
  if (!dateStr) return 'No due date';
  const due = parseLocalDate(dateStr);
  if (!due) return 'No due date';

  const today = getTodayMidnight();
  const diffDays = Math.round(
    (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';

  return due.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getWelcomeGreeting(): { greeting: string; subtitle: string } {
  const hour = new Date().getHours();
  if (hour < 12) {
    return {
      greeting: 'Good morning',
      subtitle: 'Plan your priorities and keep momentum steady today.',
    };
  }
  if (hour < 17) {
    return {
      greeting: 'Good afternoon',
      subtitle: 'Stay focused on what matters most across your active tasks.',
    };
  }
  return {
    greeting: 'Good evening',
    subtitle: 'Review your progress and wrap up any remaining milestones.',
  };
}

export function calculateTaskStats(tasks: Task[]): TaskStats {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const pending = total - completed;
  const overdue = tasks.filter(isTaskOverdue).length;
  const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100);

  const byCategory: Record<Category, { total: number; completed: number }> = {
    Personal: { total: 0, completed: 0 },
    Academic: { total: 0, completed: 0 },
    Work: { total: 0, completed: 0 },
  };

  const byPriority: Record<Priority, number> = {
    High: 0,
    Medium: 0,
    Low: 0,
  };

  for (const task of tasks) {
    byCategory[task.category].total += 1;
    if (task.completed) {
      byCategory[task.category].completed += 1;
    }
    if (!task.completed) {
      byPriority[task.priority] += 1;
    }
  }

  return {
    total,
    completed,
    pending,
    overdue,
    completionRate,
    byCategory,
    byPriority,
  };
}

export interface FilterAndSortParams {
  tasks: Task[];
  searchQuery: string;
  statusFilter: StatusFilter;
  priorityFilter: PriorityFilter;
  categoryFilter: CategoryFilter;
  sortBy: SortOption;
}

export function filterAndSortTasks({
  tasks,
  searchQuery,
  statusFilter,
  priorityFilter,
  categoryFilter,
  sortBy,
}: FilterAndSortParams): Task[] {
  const normalizedSearch = searchQuery.trim().toLowerCase();

  const filtered = tasks.filter((task) => {
    if (normalizedSearch) {
      const titleMatch = task.title.toLowerCase().includes(normalizedSearch);
      const descMatch = task.description.toLowerCase().includes(normalizedSearch);
      if (!titleMatch && !descMatch) return false;
    }

    if (statusFilter === 'pending' && task.completed) return false;
    if (statusFilter === 'completed' && !task.completed) return false;

    if (priorityFilter !== 'All' && task.priority !== priorityFilter) {
      return false;
    }

    if (categoryFilter !== 'All' && task.category !== categoryFilter) {
      return false;
    }

    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (sortBy) {
      case 'dueDateAsc': {
        if (!a.dueDate && !b.dueDate) {
          return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        }
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        const diff = a.dueDate.localeCompare(b.dueDate);
        if (diff !== 0) return diff;
        return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      }
      case 'dueDateDesc': {
        if (!a.dueDate && !b.dueDate) {
          return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        }
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        const diff = b.dueDate.localeCompare(a.dueDate);
        if (diff !== 0) return diff;
        return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
      }
      case 'priorityHigh': {
        const diff = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
        if (diff !== 0) return diff;
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      }
      case 'priorityLow': {
        const diff = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
        if (diff !== 0) return diff;
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return a.dueDate.localeCompare(b.dueDate);
      }
      case 'newest':
      default:
        return b.createdAt.localeCompare(a.createdAt);
    }
  });
}

export interface ValidationErrors {
  title?: string;
  description?: string;
  dueDate?: string;
}

export function validateTaskForm(values: TaskFormValues): ValidationErrors {
  const errors: ValidationErrors = {};
  const trimmedTitle = values.title.trim();

  if (!trimmedTitle) {
    errors.title = 'Task title is required.';
  } else if (trimmedTitle.length < 2) {
    errors.title = 'Task title must be at least 2 characters.';
  } else if (trimmedTitle.length > 120) {
    errors.title = 'Task title cannot exceed 120 characters.';
  }

  if (values.description.trim().length > 500) {
    errors.description = 'Description cannot exceed 500 characters.';
  }

  if (values.dueDate && !parseLocalDate(values.dueDate)) {
    errors.dueDate = 'Please enter a valid due date.';
  }

  return errors;
}

export function createTaskId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function formatInputDateOffset(daysOffset: number): string {
  const date = getTodayMidnight();
  date.setDate(date.getDate() + daysOffset);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function buildSampleTasks(): Task[] {
  const now = new Date().toISOString();
  return [
    {
      id: createTaskId(),
      title: 'Finalize Q4 product roadmap presentation',
      description: 'Consolidate sprint velocity metrics and key customer milestones for Friday review.',
      dueDate: formatInputDateOffset(-1),
      priority: 'High',
      category: 'Work',
      completed: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: createTaskId(),
      title: 'Submit distributed systems lab report',
      description: 'Verify benchmark graphs and attach consensus protocol trace logs.',
      dueDate: formatInputDateOffset(0),
      priority: 'High',
      category: 'Academic',
      completed: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: createTaskId(),
      title: 'Schedule annual dental checkup',
      description: 'Confirm morning appointment availability next week.',
      dueDate: formatInputDateOffset(3),
      priority: 'Low',
      category: 'Personal',
      completed: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: createTaskId(),
      title: 'Review pull requests for design system tokens',
      description: 'Check contrast ratios and spacing scale consistency across button variants.',
      dueDate: formatInputDateOffset(1),
      priority: 'Medium',
      category: 'Work',
      completed: true,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: createTaskId(),
      title: 'Organize weekly reading notes',
      description: 'Summarize chapters 4 and 5 into study flashcards.',
      dueDate: formatInputDateOffset(5),
      priority: 'Medium',
      category: 'Academic',
      completed: false,
      createdAt: now,
      updatedAt: now,
    },
  ];
}
