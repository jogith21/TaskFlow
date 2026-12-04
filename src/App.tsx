import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ConfirmDialog } from './components/ConfirmDialog';
import { DashboardView } from './components/DashboardView';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { TaskFilters } from './components/TaskFilters';
import { TaskFormModal } from './components/TaskFormModal';
import { TaskList } from './components/TaskList';
import { ToastContainer } from './components/ToastContainer';
import {
  CategoryFilter,
  NavSection,
  PriorityFilter,
  SortOption,
  StatusFilter,
  Task,
  TaskFormValues,
  ToastNotification,
} from './types/task';
import { loadTasksFromStorage, saveTasksToStorage } from './utils/storage';
import {
  buildSampleTasks,
  calculateTaskStats,
  createTaskId,
  filterAndSortTasks,
} from './utils/taskUtils';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() => loadTasksFromStorage());
  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Search, Filter & Sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('All');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [sortBy, setSortBy] = useState<SortOption>('dueDateAsc');

  // Modals & Confirmation Dialog state
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [taskPendingDelete, setTaskPendingDelete] = useState<Task | null>(null);
  const [confirmClearCompletedOpen, setConfirmClearCompletedOpen] = useState(false);

  // Notifications
  const [toasts, setToasts] = useState<ToastNotification[]>([]);
  const toastTimersRef = useRef<Record<string, number>>({});

  // Sync tasks to Local Storage on every change
  useEffect(() => {
    saveTasksToStorage(tasks);
  }, [tasks]);

  // Clean up toast timers on unmount
  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      Object.values(timers).forEach((timerId) => window.clearTimeout(timerId));
    };
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
    if (toastTimersRef.current[id]) {
      window.clearTimeout(toastTimersRef.current[id]);
      delete toastTimersRef.current[id];
    }
  }, []);

  const pushToast = useCallback(
    (title: string, message?: string, type: ToastNotification['type'] = 'success') => {
      const id = createTaskId();
      setToasts((prev) => [...prev.slice(-3), { id, type, title, message }]);
      toastTimersRef.current[id] = window.setTimeout(() => {
        dismissToast(id);
      }, 3500);
    },
    [dismissToast]
  );

  const stats = useMemo(() => calculateTaskStats(tasks), [tasks]);

  const effectiveStatusFilter: StatusFilter = useMemo(() => {
    if (activeSection === 'pending') return 'pending';
    if (activeSection === 'completed') return 'completed';
    return statusFilter;
  }, [activeSection, statusFilter]);

  const filteredTasks = useMemo(
    () =>
      filterAndSortTasks({
        tasks,
        searchQuery,
        statusFilter: effectiveStatusFilter,
        priorityFilter,
        categoryFilter,
        sortBy,
      }),
    [
      tasks,
      searchQuery,
      effectiveStatusFilter,
      priorityFilter,
      categoryFilter,
      sortBy,
    ]
  );

  const hasActiveFilters = Boolean(
    searchQuery.trim() ||
      (activeSection === 'all' && statusFilter !== 'all') ||
      priorityFilter !== 'All' ||
      categoryFilter !== 'All'
  );

  const handleResetFilters = () => {
    setSearchQuery('');
    if (activeSection === 'all') {
      setStatusFilter('all');
    }
    setPriorityFilter('All');
    setCategoryFilter('All');
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value.trim() && activeSection === 'dashboard') {
      setActiveSection('all');
      setStatusFilter('all');
    }
  };

  const handleSelectSection = (section: NavSection) => {
    setActiveSection(section);
    if (section === 'all') {
      setStatusFilter('all');
    }
  };

  // CRUD Handlers
  const handleOpenAddModal = () => {
    setEditingTask(null);
    setIsFormModalOpen(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setIsFormModalOpen(true);
  };

  const handleSubmitTaskForm = (values: TaskFormValues) => {
    const now = new Date().toISOString();

    if (editingTask) {
      setTasks((prev) =>
        prev.map((item) =>
          item.id === editingTask.id
            ? {
                ...item,
                ...values,
                updatedAt: now,
              }
            : item
        )
      );
      setIsFormModalOpen(false);
      setEditingTask(null);
      pushToast('Task updated', values.title);
    } else {
      const newTask: Task = {
        id: createTaskId(),
        ...values,
        completed: false,
        createdAt: now,
        updatedAt: now,
      };
      setTasks((prev) => [newTask, ...prev]);
      setIsFormModalOpen(false);
      pushToast('Task added', newTask.title);
    }
  };

  const handleToggleComplete = (id: string) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;

    const nextCompleted = !target.completed;
    setTasks((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              completed: nextCompleted,
              updatedAt: new Date().toISOString(),
            }
          : item
      )
    );

    pushToast(
      nextCompleted ? 'Task completed' : 'Moved back to pending',
      target.title,
      nextCompleted ? 'success' : 'info'
    );
  };

  const handleConfirmDeleteTask = () => {
    if (!taskPendingDelete) return;
    const deletedTitle = taskPendingDelete.title;
    setTasks((prev) => prev.filter((t) => t.id !== taskPendingDelete.id));
    setTaskPendingDelete(null);
    pushToast('Task deleted', deletedTitle, 'info');
  };

  const handleConfirmClearCompleted = () => {
    const count = stats.completed;
    setTasks((prev) => prev.filter((t) => !t.completed));
    setConfirmClearCompletedOpen(false);
    pushToast(
      'Completed tasks cleared',
      `Removed ${count} completed ${count === 1 ? 'task' : 'tasks'}.`,
      'info'
    );
  };

  const handleLoadSampleTasks = () => {
    const samples = buildSampleTasks();
    setTasks(samples);
    pushToast('Sample tasks loaded', `${samples.length} tasks added to your list.`);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Sidebar Navigation */}
      <Sidebar
        activeSection={activeSection}
        onSelectSection={handleSelectSection}
        stats={stats}
        onOpenAddModal={handleOpenAddModal}
        onRequestClearCompleted={() => setConfirmClearCompletedOpen(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activeSection={activeSection}
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          onOpenAddModal={handleOpenAddModal}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-6xl w-full mx-auto">
          {activeSection === 'dashboard' ? (
            <DashboardView
              stats={stats}
              tasks={tasks}
              onToggleComplete={handleToggleComplete}
              onEditTask={handleOpenEditModal}
              onDeleteTask={(task) => setTaskPendingDelete(task)}
              onOpenAddModal={handleOpenAddModal}
              onNavigate={handleSelectSection}
              onLoadSampleTasks={handleLoadSampleTasks}
            />
          ) : (
            <div className="space-y-5">
              <TaskFilters
                activeSection={activeSection}
                searchQuery={searchQuery}
                onSearchChange={handleSearchChange}
                statusFilter={statusFilter}
                onStatusChange={setStatusFilter}
                priorityFilter={priorityFilter}
                onPriorityChange={setPriorityFilter}
                categoryFilter={categoryFilter}
                onCategoryChange={setCategoryFilter}
                sortBy={sortBy}
                onSortChange={setSortBy}
                completedCount={stats.completed}
                onRequestClearCompleted={() => setConfirmClearCompletedOpen(true)}
                filteredCount={filteredTasks.length}
                onResetFilters={handleResetFilters}
                hasActiveFilters={hasActiveFilters}
              />

              <TaskList
                tasks={filteredTasks}
                totalTasksCount={tasks.length}
                activeSection={activeSection}
                hasActiveFilters={hasActiveFilters}
                onToggleComplete={handleToggleComplete}
                onEditTask={handleOpenEditModal}
                onDeleteTask={(task) => setTaskPendingDelete(task)}
                onOpenAddModal={handleOpenAddModal}
                onResetFilters={handleResetFilters}
                onLoadSampleTasks={handleLoadSampleTasks}
              />
            </div>
          )}
        </main>
      </div>

      {/* Add / Edit Task Modal */}
      <TaskFormModal
        isOpen={isFormModalOpen}
        editingTask={editingTask}
        onClose={() => {
          setIsFormModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={handleSubmitTaskForm}
      />

      {/* Delete Task Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(taskPendingDelete)}
        title="Delete this task?"
        description={
          taskPendingDelete
            ? `Are you sure you want to delete "${taskPendingDelete.title}"? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Task"
        onConfirm={handleConfirmDeleteTask}
        onCancel={() => setTaskPendingDelete(null)}
      />

      {/* Clear All Completed Confirmation Dialog */}
      <ConfirmDialog
        isOpen={confirmClearCompletedOpen}
        title="Clear all completed tasks?"
        description={`This will permanently remove ${stats.completed} completed ${
          stats.completed === 1 ? 'task' : 'tasks'
        }. Your pending tasks will not be affected.`}
        confirmLabel="Clear Completed"
        onConfirm={handleConfirmClearCompleted}
        onCancel={() => setConfirmClearCompletedOpen(false)}
      />

      {/* Toast Notifications */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
