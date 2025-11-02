
import React from 'react';
import { ITask } from '../types';

interface TaskItemProps {
  task: ITask;
  isDraggable: boolean;
  isCompleted: boolean;
  isCompletable: boolean;
  onEdit: (task: ITask) => void;
  onDelete: (taskId: number) => void;
  onToggleComplete: () => void;
}

const TaskItem: React.FC<TaskItemProps> = ({ task, isDraggable, onEdit, onDelete, isCompleted, isCompletable, onToggleComplete }) => {
  const priorityColor =
    task.priority === 'Высокий' ? 'bg-red-500' :
    task.priority === 'Средний' ? 'bg-yellow-500' :
    'bg-green-500';

  const opacityClass = (task.weekOffset !== undefined && task.weekOffset < 0) ? 'opacity-70' : '';

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    e.dataTransfer.setData('taskId', task.id.toString());
    e.currentTarget.classList.add('opacity-50');
  };
  
  const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
     e.currentTarget.classList.remove('opacity-50');
  }

  return (
    <div
      data-task-id={task.id}
      draggable={isDraggable}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      className={`task-item bg-slate-200 dark:bg-slate-900 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-800 transition flex justify-between items-center group ${opacityClass} ${isDraggable ? 'cursor-grab' : ''} p-2 text-sm mb-2`}
    >
      <div className="flex items-center flex-grow min-w-0">
        {task.status === 'active' && (
            <input
                type="checkbox"
                checked={isCompleted}
                onChange={onToggleComplete}
                disabled={!isCompletable}
                className="mr-2 h-4 w-4 rounded bg-slate-300 dark:bg-slate-700 border-slate-400 dark:border-slate-500 text-blue-500 focus:ring-blue-600 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            />
        )}
        <span className={`inline-block w-2 h-2 rounded-full ${priorityColor} mr-2 flex-shrink-0`}></span>
        <span className={`font-medium break-words ${isCompleted ? 'line-through text-slate-400 dark:text-slate-500' : ''}`}>{task.name}</span>
      </div>
      <div className="flex opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onEdit(task)}
          className="text-blue-500 hover:text-blue-400 dark:text-blue-400 dark:hover:text-blue-300 ml-2"
        >
          ✏️
        </button>
        <button
          onClick={() => onDelete(task.id)}
          className="text-red-500 hover:text-red-400 dark:text-red-400 dark:hover:text-red-300 ml-2"
        >
          ✖️
        </button>
      </div>
    </div>
  );
};

export default TaskItem;