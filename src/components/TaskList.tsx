import React from 'react';
import { NavSection, Task } from '../types/task';
import { EmptyState } from './EmptyState';
import { TaskItem } from './TaskItem';

interface TaskListProps {
  tasks: Task[];
  totalTasksCount: number;
  activeSection: NavSection;
  hasActiveFilters: boolean;
  onToggleComplete: (id: string) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onOpenAddModal: () => void;
  onResetFilters: () => void;
  onLoadSampleTasks: () => void;
}

export const TaskList: React.FC<TaskListProps> = ({
  tasks,
  totalTasksCount,
  activeSection,
  hasActiveFilters,
  onToggleComplete,
  onEditTask,
  onDeleteTask,
  onOpenAddModal,
  onResetFilters,
  onLoadSampleTasks,
}) => {
  if (tasks.length === 0) {
    if (totalTasksCount === 0) {
      return (
        <EmptyState
          variant="no-tasks"
          onOpenAddModal={onOpenAddModal}
          onLoadSampleTasks={onLoadSampleTasks}
        />
      );
    }
    if (hasActiveFilters) {
      return (
        <EmptyState
          variant="no-matches"
          onOpenAddModal={onOpenAddModal}
          onResetFilters={onResetFilters}
        />
      );
    }
    if (activeSection === 'pending') {
      return <EmptyState variant="no-pending" onOpenAddModal={onOpenAddModal} />;
    }
    if (activeSection === 'completed') {
      return (
        <EmptyState variant="no-completed" onOpenAddModal={onOpenAddModal} />
      );
    }
    return (
      <EmptyState
        variant="no-matches"
        onOpenAddModal={onOpenAddModal}
        onResetFilters={onResetFilters}
      />
    );
  }

  return (
    <div className="space-y-2.5" role="list" aria-label="Task items">
      {tasks.map((task) => (
        <div key={task.id} role="listitem">
          <TaskItem
            task={task}
            onToggleComplete={onToggleComplete}
            onEdit={onEditTask}
            onDelete={onDeleteTask}
          />
        </div>
      ))}
    </div>
  );
};
