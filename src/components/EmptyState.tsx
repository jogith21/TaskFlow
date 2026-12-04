import React from 'react';
import { Plus, RotateCcw, Sparkles } from 'lucide-react';

interface EmptyStateProps {
  variant: 'no-tasks' | 'no-pending' | 'no-completed' | 'no-matches';
  onOpenAddModal: () => void;
  onResetFilters?: () => void;
  onLoadSampleTasks?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  variant,
  onOpenAddModal,
  onResetFilters,
  onLoadSampleTasks,
}) => {
  const copy = {
    'no-tasks': {
      title: 'Your workspace is clear',
      description:
        'Add your first task to start organizing priorities, deadlines, and daily progress.',
    },
    'no-pending': {
      title: 'All caught up',
      description:
        'You have zero pending tasks right now. Add a new task or review completed milestones.',
    },
    'no-completed': {
      title: 'No completed tasks yet',
      description:
        'Check off a task when you finish it to track your progress and completion rate here.',
    },
    'no-matches': {
      title: 'No tasks match your filters',
      description:
        'Try adjusting your search query, priority, or category filter to see more tasks.',
    },
  }[variant];

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center shadow-2xs">
      {/* Custom Bespoke Vector Illustration */}
      <div className="mb-6 flex items-center justify-center" aria-hidden="true">
        <svg
          width="160"
          height="120"
          viewBox="0 0 160 120"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="drop-shadow-xs"
        >
          <rect
            x="16"
            y="18"
            width="128"
            height="88"
            rx="14"
            fill="#F8FAFC"
            stroke="#E2E8F0"
            strokeWidth="1.5"
          />
          <rect x="28" y="34" width="16" height="16" rx="5" fill="#EEF2FF" stroke="#6366F1" strokeWidth="1.5" />
          <path d="M32.5 42L35.2 44.7L40.5 39.2" stroke="#4F46E5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="52" y="37" width="64" height="4" rx="2" fill="#CBD5E1" />
          <rect x="52" y="45" width="42" height="3" rx="1.5" fill="#E2E8F0" />

          <rect x="28" y="60" width="16" height="16" rx="5" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="52" y="63" width="76" height="4" rx="2" fill="#94A3B8" />
          <rect x="52" y="71" width="50" height="3" rx="1.5" fill="#CBD5E1" />

          <rect x="28" y="84" width="16" height="10" rx="4" fill="#F1F5F9" />
          <rect x="52" y="87" width="58" height="4" rx="2" fill="#E2E8F0" />

          <circle cx="132" cy="24" r="14" fill="url(#taskflowEmptyGrad)" />
          <path
            d="M127 24L130.5 27.5L137.5 20.5"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <defs>
            <linearGradient
              id="taskflowEmptyGrad"
              x1="118"
              y1="10"
              x2="146"
              y2="38"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#2563EB" />
              <stop offset="1" stopColor="#7C3AED" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      <h3 className="font-display text-lg font-semibold text-slate-900">
        {copy.title}
      </h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-500 leading-relaxed">
        {copy.description}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {variant === 'no-matches' && onResetFilters ? (
          <button
            type="button"
            onClick={onResetFilters}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 whitespace-nowrap"
          >
            <RotateCcw className="h-4 w-4 shrink-0" />
            <span>Reset Filters</span>
          </button>
        ) : null}

        <button
          type="button"
          onClick={onOpenAddModal}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-blue-700 hover:to-violet-700 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 whitespace-nowrap"
        >
          <Plus className="h-4 w-4 shrink-0" />
          <span>{variant === 'no-tasks' ? 'Add Your First Task' : 'Add New Task'}</span>
        </button>

        {variant === 'no-tasks' && onLoadSampleTasks && (
          <button
            type="button"
            onClick={onLoadSampleTasks}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 whitespace-nowrap"
          >
            <Sparkles className="h-4 w-4 shrink-0 text-indigo-500" />
            <span>Load Sample Tasks</span>
          </button>
        )}
      </div>
    </div>
  );
};
