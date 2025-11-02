




import React, { useState } from 'react';
import { IGoal, ITask, Priority, IAppSettings, ITheme } from '../types';
import TaskItem from './TaskItem';
import { DAYS_OF_WEEK, DAY_COLORS, PRIORITY_GROUPS } from '../constants';
import { formatDateToYYYYMMDD } from '../utils/time';

interface TasksPageProps {
  tasks: ITask[];
  goals: IGoal[];
  settings: IAppSettings;
  onOpenTaskModal: (task: ITask | null, defaults: { day?: string, group?: Priority, weekOffset?: number }) => void;
  onOpenGoalModal: (goal: IGoal | null) => void;
  onUpdateTasks: (tasks: ITask[]) => void;
  onUpdateGoals: (goals: IGoal[]) => void;
  onToggleTaskCompletion: (taskId: number, date: string) => void;
  theme: ITheme;
}

const TasksPage: React.FC<TasksPageProps> = ({
  tasks,
  goals,
  settings,
  onOpenTaskModal,
  onOpenGoalModal,
  onUpdateTasks,
  onUpdateGoals,
  onToggleTaskCompletion,
  theme
}) => {
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);

  const getWeekRange = (offset: number) => {
    const today = new Date();
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    date.setDate(date.getDate() + (offset * 7));
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1);
    const startOfWeek = new Date(date.setDate(diff));
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    const options = { month: 'short', day: 'numeric' } as const;
    const prefix =
      offset === 0 ? 'Текущая Неделя: ' :
      offset === -1 ? 'Прошлая Неделя: ' :
      offset === 1 ? 'Будущая Неделя: ' :
      `Неделя ${offset > 0 ? '+' : ''}${offset}: `;
    return `${prefix}${startOfWeek.toLocaleDateString('ru-RU', options)} – ${endOfWeek.toLocaleDateString('ru-RU', options)}`;
  };
  
  const handleDeleteGoal = (goalId: number) => {
    if (settings.disableDeleteConfirmations || window.confirm('Удалить цель?')) {
        onUpdateGoals(goals.filter(g => g.id !== goalId));
    }
  }
  
  const handleDeleteTask = (taskId: number) => {
    if (settings.disableDeleteConfirmations || window.confirm('Удалить задачу?')) {
        onUpdateTasks(tasks.filter(t => t.id !== taskId));
    }
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetStatus: 'active' | 'archive', targetDay?: string, targetGroup?: Priority) => {
    e.preventDefault();
    setDragOverColumn(null);
    const taskId = parseInt(e.dataTransfer.getData('taskId'));
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;

    if (targetStatus === 'active' && currentWeekOffset < 0) return;

    const newTasks = tasks.map(t => {
      if (t.id === taskId) {
        if (t.recurrence) return t; // Recurring tasks are not draggable
        const updatedTask: ITask = { ...t, status: targetStatus };
        if (targetStatus === 'active') {
          updatedTask.day = targetDay;
          updatedTask.priorityGroup = undefined;
          updatedTask.weekOffset = currentWeekOffset;
        } else if (targetStatus === 'archive') {
          updatedTask.priorityGroup = targetGroup;
          updatedTask.priority = targetGroup!;
          updatedTask.day = undefined;
          updatedTask.weekOffset = undefined;
        }
        return updatedTask;
      }
      return t;
    });
    onUpdateTasks(newTasks);
  };
  
  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  }
  
  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>, columnId: string) => {
     setDragOverColumn(columnId);
  }

  const goalsForWeek = goals.filter(g => g.weekOffset === currentWeekOffset);

  const getWeekStartDate = (offset: number) => {
    const today = new Date();
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    date.setDate(date.getDate() + (offset * 7));
    const day = date.getDay(); // Sunday - 0, Monday - 1
    let diff;
    if (settings.weekStartDay === 'Sunday') {
        diff = date.getDate() - day;
    } else { // Monday
        diff = date.getDate() - day + (day === 0 ? -6 : 1);
    }
    return new Date(date.setDate(diff));
  }
  
  const weekStart = getWeekStartDate(currentWeekOffset);
  const orderedDays = settings.weekStartDay === 'Sunday' ? ['Воскресенье', ...DAYS_OF_WEEK.slice(0, 6)] : DAYS_OF_WEEK;


  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-3 p-4 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-xl h-full space-y-4">
        <h2 className="text-xl font-semibold border-b border-slate-300 dark:border-slate-700 pb-2 text-purple-600 dark:text-purple-400">🎯 Недельные Цели</h2>
        <ul className="space-y-3 text-sm min-h-[5rem]">
            {goalsForWeek.length > 0 ? goalsForWeek.map(goal => (
                <li key={goal.id} className="p-2 rounded-lg bg-slate-200 dark:bg-slate-700 flex justify-between items-center group">
                    <span className="flex-grow">{goal.name}</span>
                    <div className="flex opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => onOpenGoalModal(goal)} className="text-blue-500 hover:text-blue-400 dark:text-blue-400 dark:hover:text-blue-300 ml-2">✏️</button>
                      <button onClick={() => handleDeleteGoal(goal.id)} className="text-red-500 hover:text-red-400 dark:text-red-400 dark:hover:text-red-300 ml-2">✖</button>
                    </div>
                </li>
            )) : <li className="p-2 text-slate-500 dark:text-slate-400 text-center">На эту неделю целей нет.</li>}
        </ul>
        <button onClick={() => onOpenGoalModal(null)} className="w-full px-3 py-2 text-sm font-semibold rounded-lg transition duration-200 bg-slate-300 hover:bg-slate-400 dark:bg-slate-600 dark:hover:bg-slate-700 text-slate-800 dark:text-white active:scale-[0.98] mt-2">
          ➕ Добавить Цель
        </button>
      </div>
      <div className="lg:col-span-9 space-y-6">
        <div className="flex items-center justify-between p-3 bg-slate-200 dark:bg-slate-700 rounded-xl mb-4">
          <button onClick={() => setCurrentWeekOffset(o => o - 1)} className="text-xl p-1 rounded-full hover:bg-slate-300 dark:hover:bg-slate-600 transition disabled:opacity-50" aria-label="Предыдущая неделя">
            &lt;
          </button>
          <h2 className={`text-lg font-semibold ${theme.colors.text}`}>{getWeekRange(currentWeekOffset)}</h2>
          <button onClick={() => setCurrentWeekOffset(o => o + 1)} disabled={currentWeekOffset >= 4} className="text-xl p-1 rounded-full hover:bg-slate-300 dark:hover:bg-slate-600 transition disabled:opacity-50" aria-label="Следующая неделя">
            &gt;
          </button>
        </div>
        <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-xl overflow-x-auto">
          <div className="flex space-x-4 min-w-full pb-2">
            {orderedDays.map((day, index) => {
                const dateForColumn = new Date(weekStart);
                dateForColumn.setDate(weekStart.getDate() + index);
                const dateStr = formatDateToYYYYMMDD(dateForColumn);

                const tasksInDay = tasks.filter(task => {
                    // Non-recurring task for this specific week and day
                    if (!task.recurrence && task.status === 'active' && task.day === day && task.weekOffset === currentWeekOffset) {
                        return true;
                    }
                    // Recurring task
                    if (task.recurrence && task.status === 'active') {
                        if (task.recurrence.frequency === 'daily') {
                            return true;
                        }
                        if (task.recurrence.frequency === 'weekly' && task.recurrence.days.includes(day)) {
                            return true;
                        }
                    }
                    return false;
                });

                const isDragOver = dragOverColumn === `weekly-${day}`;
                const color = DAY_COLORS[DAYS_OF_WEEK.indexOf(day) % DAY_COLORS.length];

                return (
                    <div key={day} 
                         onDrop={(e) => handleDrop(e, 'active', day)} 
                         onDragOver={handleDragOver}
                         onDragEnter={(e) => handleDragEnter(e, `weekly-${day}`)}
                         onDragLeave={() => setDragOverColumn(null)}
                         className={`task-column flex-shrink-0 w-52 p-3 bg-slate-200 dark:bg-slate-700 rounded-xl shadow-inner h-auto min-h-[10rem] transition-colors ${isDragOver ? 'bg-slate-300 dark:bg-slate-600' : ''}`}
                    >
                        <div className={`font-bold text-${color}-500 dark:text-${color}-400 mb-2`}>{day} ({tasksInDay.length})</div>
                        {tasksInDay.map(task => {
                           const isCompleted = task.completedDates?.includes(dateStr) ?? false;
                           return (
                             <TaskItem 
                                key={task.id} 
                                task={task} 
                                isDraggable={!task.recurrence && currentWeekOffset >= 0} 
                                onEdit={() => onOpenTaskModal(task, {})} 
                                onDelete={() => handleDeleteTask(task.id)}
                                isCompleted={isCompleted}
                                isCompletable={true}
                                onToggleComplete={() => onToggleTaskCompletion(task.id, dateStr)}
                             />
                           )
                        })}
                         {currentWeekOffset >= 0 && (
                            <button onClick={() => onOpenTaskModal(null, { day, weekOffset: currentWeekOffset })} className="w-full text-center text-slate-500 dark:text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 mt-2">
                                + Новая задача
                            </button>
                         )}
                    </div>
                )
            })}
          </div>
        </div>
        <div className="p-4 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-xl">
          <h2 className="text-xl font-semibold mb-3 border-b border-slate-300 dark:border-slate-700 pb-2">📦 Архив Задач (Перетащите для планирования)</h2>
          <div className="flex space-x-4">
             {PRIORITY_GROUPS.map(group => {
                 const tasksInGroup = tasks.filter(t => t.status === 'archive' && t.priorityGroup === group);
                 const color = group === 'Высокий' ? 'red' : (group === 'Средний' ? 'yellow' : 'green');
                 const isDragOver = dragOverColumn === `archive-${group}`;
                 return (
                    <div key={group} 
                         onDrop={(e) => handleDrop(e, 'archive', undefined, group)}
                         onDragOver={handleDragOver}
                         onDragEnter={(e) => handleDragEnter(e, `archive-${group}`)}
                         onDragLeave={() => setDragOverColumn(null)}
                         className={`task-column w-1/3 p-3 bg-slate-200 dark:bg-slate-900 rounded-xl shadow-inner h-auto min-h-[10rem] transition-colors ${isDragOver ? 'bg-slate-300 dark:bg-slate-800' : ''}`}
                    >
                        <div className={`font-bold text-${color}-500 dark:text-${color}-400 mb-2`}>{group} ({tasksInGroup.length})</div>
                        {tasksInGroup.map(task => 
                            <TaskItem 
                                key={task.id} 
                                task={task} 
                                isDraggable={true} 
                                onEdit={() => onOpenTaskModal(task, {})} 
                                onDelete={() => handleDeleteTask(task.id)}
                                isCompleted={false}
                                isCompletable={false}
                                onToggleComplete={() => {}}
                            />
                        )}
                        <button onClick={() => onOpenTaskModal(null, { group })} className="w-full text-center text-slate-500 dark:text-slate-400 hover:text-blue-500 dark:hover:text-blue-400 mt-2">
                           + Добавить в {group}
                        </button>
                    </div>
                 )
             })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TasksPage;