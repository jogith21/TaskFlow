import React from 'react';
import { ArrowUpDown, Search, Trash2, X } from 'lucide-react';
import {
  CategoryFilter,
  NavSection,
  PriorityFilter,
  SortOption,
  StatusFilter,
} from '../types/task';

interface TaskFiltersProps {
  activeSection: NavSection;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  statusFilter: StatusFilter;
  onStatusChange: (status: StatusFilter) => void;
  priorityFilter: PriorityFilter;
  onPriorityChange: (priority: PriorityFilter) => void;
  categoryFilter: CategoryFilter;
  onCategoryChange: (category: CategoryFilter) => void;
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
  completedCount: number;
  onRequestClearCompleted: () => void;
  filteredCount: number;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
}

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All Tasks' },
  { value: 'pending', label: 'Pending' },
  { value: 'completed', label: 'Completed' },
];

const PRIORITY_OPTIONS: PriorityFilter[] = ['All', 'High', 'Medium', 'Low'];
const CATEGORY_OPTIONS: CategoryFilter[] = ['All', 'Personal', 'Academic', 'Work'];

export const TaskFilters: React.FC<TaskFiltersProps> = ({
  activeSection,
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusChange,
  priorityFilter,
  onPriorityChange,
  categoryFilter,
  onCategoryChange,
  sortBy,
  onSortChange,
  completedCount,
  onRequestClearCompleted,
  filteredCount,
  onResetFilters,
  hasActiveFilters,
}) => {
  return (
    <section
      className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-4"
      aria-label="Search, filter, and sort tasks"
    >
      {/* Mobile Search Input (since Header search hides on narrow viewports) */}
      <div className="relative sm:hidden">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search tasks by title..."
          aria-label="Search tasks by title"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-8 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-700"
            aria-label="Clear search"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Top Row: Status Tabs + Sort + Clear Completed */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          {activeSection === 'all' && (
            <div
              className="inline-flex items-center gap-1 rounded-xl bg-slate-100 p-1"
              role="group"
              aria-label="Filter by completion status"
            >
              {STATUS_OPTIONS.map((opt) => {
                const active = statusFilter === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => onStatusChange(opt.value)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}

          <span className="text-xs font-medium text-slate-500 tabular-nums">
            Showing {filteredCount} {filteredCount === 1 ? 'task' : 'tasks'}
          </span>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors whitespace-nowrap"
            >
              Reset filters
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex items-center">
            <ArrowUpDown
              className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-400"
              aria-hidden="true"
            />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value as SortOption)}
              aria-label="Sort tasks"
              className="rounded-xl border border-slate-200 bg-white pl-8 pr-8 py-2 text-xs font-medium text-slate-700 hover:border-slate-300 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-colors"
            >
              <option value="dueDateAsc">Sort: Due Date (Earliest)</option>
              <option value="dueDateDesc">Sort: Due Date (Latest)</option>
              <option value="priorityHigh">Sort: Priority (High to Low)</option>
              <option value="priorityLow">Sort: Priority (Low to High)</option>
              <option value="newest">Sort: Recently Created</option>
            </select>
          </div>

          {completedCount > 0 && (
            <button
              type="button"
              onClick={onRequestClearCompleted}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 transition-colors whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5 shrink-0" />
              <span>Clear Completed ({completedCount})</span>
            </button>
          )}
        </div>
      </div>

      {/* Bottom Row: Priority & Category Segmented Filters */}
      <div className="flex flex-col gap-3 pt-3 border-t border-slate-100 lg:flex-row lg:items-center lg:justify-between">
        {/* Priority Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 mr-1">Priority:</span>
          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1"
            role="group"
            aria-label="Filter by priority"
          >
            {PRIORITY_OPTIONS.map((p) => {
              const active = priorityFilter === p;
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => onPriorityChange(p)}
                  className={`rounded-lg px-3 py-1 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {p}
                </button>
              );
            })}
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 mr-1">Category:</span>
          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 p-1"
            role="group"
            aria-label="Filter by category"
          >
            {CATEGORY_OPTIONS.map((cat) => {
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => onCategoryChange(cat)}
                  className={`rounded-lg px-3 py-1 text-xs font-medium transition-all duration-150 whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-white text-slate-900 shadow-xs font-semibold'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
