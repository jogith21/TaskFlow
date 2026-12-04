import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { Category, Priority, Task, TaskFormValues } from '../types/task';
import { ValidationErrors, validateTaskForm } from '../utils/taskUtils';

interface TaskFormModalProps {
  isOpen: boolean;
  editingTask: Task | null;
  onClose: () => void;
  onSubmit: (values: TaskFormValues) => void;
}

const PRIORITIES: Priority[] = ['High', 'Medium', 'Low'];
const CATEGORIES: Category[] = ['Personal', 'Academic', 'Work'];

const DEFAULT_FORM_VALUES: TaskFormValues = {
  title: '',
  description: '',
  dueDate: '',
  priority: 'Medium',
  category: 'Personal',
};

export const TaskFormModal: React.FC<TaskFormModalProps> = ({
  isOpen,
  editingTask,
  onClose,
  onSubmit,
}) => {
  const [values, setValues] = useState<TaskFormValues>(DEFAULT_FORM_VALUES);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    if (editingTask) {
      setValues({
        title: editingTask.title,
        description: editingTask.description,
        dueDate: editingTask.dueDate,
        priority: editingTask.priority,
        category: editingTask.category,
      });
    } else {
      setValues(DEFAULT_FORM_VALUES);
    }
    setErrors({});

    const timer = window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 30);

    return () => window.clearTimeout(timer);
  }, [isOpen, editingTask]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateTaskForm(values);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      if (validation.title) {
        titleInputRef.current?.focus();
      }
      return;
    }

    onSubmit({
      ...values,
      title: values.title.trim(),
      description: values.description.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="task-form-modal-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Panel */}
      <div className="relative z-10 w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2
            id="task-form-modal-title"
            className="font-display text-lg font-bold text-slate-900"
          >
            {editingTask ? 'Edit Task' : 'Add New Task'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          {/* Task Title (Required) */}
          <div>
            <label
              htmlFor="task-title"
              className="block text-sm font-semibold text-slate-700"
            >
              Task Title <span className="text-rose-600">*</span>
            </label>
            <input
              ref={titleInputRef}
              id="task-title"
              type="text"
              required
              maxLength={120}
              value={values.title}
              onChange={(e) => {
                const nextTitle = e.target.value;
                setValues((prev) => ({ ...prev, title: nextTitle }));
                if (errors.title) {
                  setErrors((prev) => ({ ...prev, title: undefined }));
                }
              }}
              placeholder="e.g., Prepare sprint review slides"
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'task-title-error' : undefined}
              className={`mt-1.5 w-full rounded-xl border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${
                errors.title
                  ? 'border-rose-400 bg-rose-50/40 focus:border-rose-500 focus:ring-rose-500/20'
                  : 'border-slate-200 bg-white focus:border-indigo-500 focus:ring-indigo-500/20'
              }`}
            />
            {errors.title && (
              <p
                id="task-title-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-600"
              >
                {errors.title}
              </p>
            )}
          </div>

          {/* Description */}
          <div>
            <div className="flex items-center justify-between">
              <label
                htmlFor="task-description"
                className="block text-sm font-semibold text-slate-700"
              >
                Description
              </label>
              <span className="text-xs text-slate-400 tabular-nums">
                {values.description.length}/500
              </span>
            </div>
            <textarea
              id="task-description"
              rows={3}
              maxLength={500}
              value={values.description}
              onChange={(e) => {
                setValues((prev) => ({ ...prev, description: e.target.value }));
                if (errors.description) {
                  setErrors((prev) => ({ ...prev, description: undefined }));
                }
              }}
              placeholder="Optional notes, deliverables, or links..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-colors resize-none"
            />
            {errors.description && (
              <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
                {errors.description}
              </p>
            )}
          </div>

          {/* Due Date & Category */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="task-due-date"
                className="block text-sm font-semibold text-slate-700"
              >
                Due Date
              </label>
              <input
                id="task-due-date"
                type="date"
                value={values.dueDate}
                onChange={(e) =>
                  setValues((prev) => ({ ...prev, dueDate: e.target.value }))
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-colors"
              />
              {errors.dueDate && (
                <p role="alert" className="mt-1.5 text-xs font-medium text-rose-600">
                  {errors.dueDate}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="task-category"
                className="block text-sm font-semibold text-slate-700"
              >
                Category
              </label>
              <select
                id="task-category"
                value={values.category}
                onChange={(e) =>
                  setValues((prev) => ({
                    ...prev,
                    category: e.target.value as Category,
                  }))
                }
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-colors"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Priority Selector */}
          <div>
            <span className="block text-sm font-semibold text-slate-700">
              Priority
            </span>
            <div
              className="mt-1.5 grid grid-cols-3 gap-2"
              role="radiogroup"
              aria-label="Task priority"
            >
              {PRIORITIES.map((p) => {
                const selected = values.priority === p;
                const activeStyles = {
                  High: 'border-rose-500 bg-rose-50 text-rose-700 ring-1 ring-rose-500',
                  Medium:
                    'border-amber-500 bg-amber-50 text-amber-700 ring-1 ring-amber-500',
                  Low: 'border-sky-500 bg-sky-50 text-sky-700 ring-1 ring-sky-500',
                }[p];

                return (
                  <button
                    key={p}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setValues((prev) => ({ ...prev, priority: p }))}
                    className={`rounded-xl border px-3 py-2 text-sm font-semibold transition-all duration-150 ${
                      selected
                        ? activeStyles
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-blue-700 hover:to-violet-700 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 whitespace-nowrap"
            >
              {editingTask ? 'Save Changes' : 'Add Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
