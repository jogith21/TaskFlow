import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Layers,
  Plus,
} from 'lucide-react';
import { Category, NavSection, Task, TaskStats } from '../types/task';
import { getWelcomeGreeting, isTaskOverdue } from '../utils/taskUtils';
import { EmptyState } from './EmptyState';
import { TaskItem } from './TaskItem';

interface DashboardViewProps {
  stats: TaskStats;
  tasks: Task[];
  onToggleComplete: (id: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onOpenAddModal: () => void;
  onNavigate: (section: NavSection) => void;
  onLoadSampleTasks: () => void;
}

const CATEGORIES: Category[] = ['Work', 'Academic', 'Personal'];

export const DashboardView: React.FC<DashboardViewProps> = ({
  stats,
  tasks,
  onToggleComplete,
  onEditTask,
  onDeleteTask,
  onOpenAddModal,
  onNavigate,
  onLoadSampleTasks,
}) => {
  const { greeting, subtitle } = getWelcomeGreeting();

  // Show up to 5 highest-attention pending tasks first (overdue or high priority, then soonest due)
  const focusTasks = [...tasks]
    .filter((t) => !t.completed)
    .sort((a, b) => {
      const aOverdue = isTaskOverdue(a) ? 1 : 0;
      const bOverdue = isTaskOverdue(b) ? 1 : 0;
      if (aOverdue !== bOverdue) return bOverdue - aOverdue;

      const weight = { High: 3, Medium: 2, Low: 1 };
      if (weight[a.priority] !== weight[b.priority]) {
        return weight[b.priority] - weight[a.priority];
      }

      if (!a.dueDate && !b.dueDate) return 0;
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return a.dueDate.localeCompare(b.dueDate);
    })
    .slice(0, 5);

  const todayFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <div className="space-y-6">
      {/* Friendly Welcome Banner */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium text-indigo-600">{todayFormatted}</p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {greeting}, welcome to TaskFlow
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 max-w-2xl leading-relaxed">
              {subtitle}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenAddModal}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:from-blue-700 hover:to-violet-700 transition-all duration-150 whitespace-nowrap"
            >
              <Plus className="h-4 w-4 shrink-0" />
              <span>Create Task</span>
            </button>
          </div>
        </div>
      </section>

      {/* 4-Column KPI Strip */}
      <section
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
        aria-label="Task summary metrics"
      >
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition-shadow hover:shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Total Tasks</span>
            <Layers className="h-4 w-4 text-blue-600" aria-hidden="true" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {stats.total}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Across Personal, Academic & Work
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition-shadow hover:shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Completed</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {stats.completed}
          </p>
          <p className="mt-1 text-xs text-emerald-700 font-medium tabular-nums">
            {stats.completionRate}% overall completion
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs transition-shadow hover:shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">Pending</span>
            <Clock className="h-4 w-4 text-violet-600" aria-hidden="true" />
          </div>
          <p className="mt-3 font-display text-3xl font-bold text-slate-900 tabular-nums">
            {stats.pending}
          </p>
          <p className="mt-1 text-xs text-slate-500 tabular-nums">
            {stats.byPriority.High} high priority remaining
          </p>
        </div>

        <div
          className={`rounded-2xl border p-5 shadow-2xs transition-shadow hover:shadow-sm ${
            stats.overdue > 0
              ? 'border-rose-200 bg-rose-50/40'
              : 'border-slate-200 bg-white'
          }`}
        >
          <div className="flex items-center justify-between">
            <span
              className={`text-sm font-medium ${
                stats.overdue > 0 ? 'text-rose-700' : 'text-slate-500'
              }`}
            >
              Overdue
            </span>
            <AlertTriangle
              className={`h-4 w-4 ${
                stats.overdue > 0 ? 'text-rose-600' : 'text-slate-400'
              }`}
              aria-hidden="true"
            />
          </div>
          <p
            className={`mt-3 font-display text-3xl font-bold tabular-nums ${
              stats.overdue > 0 ? 'text-rose-700' : 'text-slate-900'
            }`}
          >
            {stats.overdue}
          </p>
          <p
            className={`mt-1 text-xs ${
              stats.overdue > 0 ? 'text-rose-600 font-medium' : 'text-slate-500'
            }`}
          >
            {stats.overdue > 0
              ? 'Past due date and still pending'
              : 'All deadlines are on track'}
          </p>
        </div>
      </section>

      {/* Progress & Category Distribution Panel */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-baseline justify-between gap-4">
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Task Completion Progress
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {stats.completed} completed · {stats.pending} pending
                </p>
              </div>
              <span className="font-display text-2xl font-bold text-indigo-700 tabular-nums">
                {stats.completionRate}%
              </span>
            </div>

            <div
              className="h-3 w-full overflow-hidden rounded-full bg-slate-100"
              role="progressbar"
              aria-valuenow={stats.completionRate}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Overall task completion percentage"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 transition-all duration-300"
                style={{ width: `${stats.completionRate}%` }}
              />
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1 pt-1 text-xs text-slate-600">
              <span className="tabular-nums">
                High Priority Pending:{' '}
                <strong className="font-semibold text-rose-600">
                  {stats.byPriority.High}
                </strong>
              </span>
              <span aria-hidden="true" className="text-slate-300">
                /
              </span>
              <span className="tabular-nums">
                Medium:{' '}
                <strong className="font-semibold text-amber-600">
                  {stats.byPriority.Medium}
                </strong>
              </span>
              <span aria-hidden="true" className="text-slate-300">
                /
              </span>
              <span className="tabular-nums">
                Low:{' '}
                <strong className="font-semibold text-sky-600">
                  {stats.byPriority.Low}
                </strong>
              </span>
            </div>
          </div>

          <div className="lg:col-span-5 lg:border-l lg:border-slate-200 lg:pl-6 space-y-3">
            <h4 className="text-xs font-semibold text-slate-500">
              Progress by Category
            </h4>
            <div className="space-y-2.5">
              {CATEGORIES.map((category) => {
                const catStat = stats.byCategory[category];
                const pct =
                  catStat.total === 0
                    ? 0
                    : Math.round((catStat.completed / catStat.total) * 100);
                return (
                  <div key={category} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">{category}</span>
                      <span className="font-mono text-slate-500 tabular-nums">
                        {catStat.completed}/{catStat.total} ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Priority Focus List or Empty State */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-lg font-semibold text-slate-900">
              Up Next & Priority Focus
            </h3>
            <p className="text-xs text-slate-500">
              Pending tasks ordered by overdue status, priority, and due date
            </p>
          </div>

          {tasks.length > 0 && (
            <button
              type="button"
              onClick={() => onNavigate('all')}
              className="flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 transition-colors whitespace-nowrap"
            >
              <span>View All Tasks</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </button>
          )}
        </div>

        {tasks.length === 0 ? (
          <EmptyState
            variant="no-tasks"
            onOpenAddModal={onOpenAddModal}
            onLoadSampleTasks={onLoadSampleTasks}
          />
        ) : focusTasks.length === 0 ? (
          <EmptyState variant="no-pending" onOpenAddModal={onOpenAddModal} />
        ) : (
          <div className="space-y-2.5">
            {focusTasks.map((task) => (
              <TaskItem
                key={task.id}
                task={task}
                onToggleComplete={onToggleComplete}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
