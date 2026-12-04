import React from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  Flag,
  Pencil,
  Trash2,
} from 'lucide-react';
import { Priority, Task } from '../types/task';
import { formatDueDate, isTaskDueToday, isTaskOverdue } from '../utils/taskUtils';

interface TaskItemProps {
  task: Task;
  onToggleComplete: (id: string) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

const PRIORITY_STYLES: Record<
  Priority,
  { text: string; icon: string; label: string }
> = {
  High: {
    text: 'text-rose-600 font-semibold',
    icon: 'text-rose-600',
    label: 'High Priority',
  },
  Medium: {
    text: 'text-amber-600 font-medium',
    icon: 'text-amber-500',
    label: 'Medium Priority',
  },
  Low: {
    text: 'text-sky-600 font-medium',
    icon: 'text-sky-500',
    label: 'Low Priority',
  },
};

export const TaskItem: React.FC<TaskItemProps> = ({
  task,
  onToggleComplete,
  onEdit,
  onDelete,
}) => {
  const overdue = isTaskOverdue(task);
  const dueToday = isTaskDueToday(task) && !task.completed;
  const priorityStyle = PRIORITY_STYLES[task.priority];

  return (
    <article
      className={`group rounded-2xl border p-4 sm:px-5 sm:py-4 transition-all duration-150 ${
        task.completed
          ? 'border-slate-200 bg-slate-50/70'
          : overdue
            ? 'border-rose-200 bg-rose-50/40 hover:border-rose-300 shadow-2xs'
            : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-sm shadow-2xs'
      }`}
    >
      <div className="flex items-start gap-3.5">
        {/* Completion Checkbox */}
        <button
          type="button"
          role="checkbox"
          aria-checked={task.completed}
          aria-label={
            task.completed
              ? `Mark "${task.title}" as pending`
              : `Mark "${task.title}" as completed`
          }
          onClick={() => onToggleComplete(task.id)}
          className="mt-0.5 flex h-10 w-10 -ml-2 -my-2 shrink-0 items-center justify-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <span
            className={`flex h-5 w-5 items-center justify-center rounded-md border transition-all duration-150 ${
              task.completed
                ? 'border-transparent bg-gradient-to-br from-blue-600 to-violet-600 text-white shadow-2xs'
                : overdue
                  ? 'border-rose-400 bg-white group-hover:border-indigo-500'
                  : 'border-slate-300 bg-white group-hover:border-indigo-500'
            }`}
          >
            {task.completed && <Check className="h-3.5 w-3.5 stroke-[2.5]" />}
          </span>
        </button>

        {/* Task Content */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
            <h4
              className={`font-display text-base font-semibold leading-snug break-words ${
                task.completed ? 'line-through text-slate-400' : 'text-slate-900'
              }`}
            >
              {task.title}
            </h4>

            {/* Action Controls */}
            <div className="flex items-center gap-1 shrink-0 self-end sm:self-start -mr-1.5">
              <button
                type="button"
                onClick={() => onEdit(task)}
                aria-label={`Edit "${task.title}"`}
                className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 whitespace-nowrap"
              >
                <Pencil className="h-3.5 w-3.5 shrink-0" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => onDelete(task)}
                aria-label={`Delete "${task.title}"`}
                className="flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5 shrink-0" />
                <span>Delete</span>
              </button>
            </div>
          </div>

          {task.description && (
            <p
              className={`mt-1 text-sm leading-relaxed break-words ${
                task.completed ? 'text-slate-400' : 'text-slate-600'
              }`}
            >
              {task.description}
            </p>
          )}

          {/* Clean Unboxed Metadata Row */}
          <div className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
            <span
              className={`inline-flex items-center gap-1 ${
                task.completed ? 'text-slate-400 font-normal' : priorityStyle.text
              }`}
            >
              <Flag
                className={`h-3.5 w-3.5 shrink-0 ${
                  task.completed ? 'text-slate-400' : priorityStyle.icon
                }`}
                aria-hidden="true"
              />
              <span>{priorityStyle.label}</span>
            </span>

            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>

            <span className={task.completed ? 'text-slate-400' : 'text-slate-600 font-medium'}>
              {task.category}
            </span>

            <span aria-hidden="true" className="text-slate-300">
              ·
            </span>

            {overdue ? (
              <span className="inline-flex items-center gap-1 font-semibold text-rose-600 tabular-nums">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Overdue · {formatDueDate(task.dueDate)}</span>
              </span>
            ) : (
              <span
                className={`inline-flex items-center gap-1 tabular-nums ${
                  dueToday
                    ? 'font-semibold text-indigo-600'
                    : task.completed
                      ? 'text-slate-400'
                      : 'text-slate-500'
                }`}
              >
                <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{formatDueDate(task.dueDate)}</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
};
