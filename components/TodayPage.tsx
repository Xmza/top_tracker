import React from 'react';
import { ITask, IHabit, IDailyQuest, ITheme, IAppSettings, Priority } from '../types';
import { formatDateToYYYYMMDD, formatTime } from '../utils/time';
import TaskItem from './TaskItem';
import { DAYS_OF_WEEK } from '../constants';

interface TodayPageProps {
  tasks: ITask[];
  habits: IHabit[];
  dailyQuests: IDailyQuest[];
  scratchpad: string;
  onScratchpadChange: (text: string) => void;
  onToggleTaskCompletion: (taskId: number, date: string) => void;
  onToggleHabitCompletion: (habitId: string, date: string) => void;
  onOpenTaskModal: (task: ITask | null, defaults: { day?: string, group?: Priority, weekOffset?: number }) => void;
  settings: IAppSettings;
  theme: ITheme;
}

const TodayPage: React.FC<TodayPageProps> = ({ 
    tasks, 
    habits, 
    dailyQuests, 
    scratchpad, 
    onScratchpadChange,
    onToggleTaskCompletion,
    onToggleHabitCompletion,
    onOpenTaskModal,
    settings,
    theme 
}) => {
    
    const today = new Date();
    const todayStr = formatDateToYYYYMMDD(today);
    const todayDayName = DAYS_OF_WEEK[today.getDay() === 0 ? 6 : today.getDay() - 1];

    const tasksForToday = tasks.filter(task => {
        if (task.status !== 'active') return false;
        // Non-recurring task for today
        if (!task.recurrence && task.day === todayDayName && task.weekOffset === 0) {
            return true;
        }
        // Recurring task
        if (task.recurrence) {
            if (task.recurrence.frequency === 'daily') {
                return true;
            }
            if (task.recurrence.frequency === 'weekly' && task.recurrence.days.includes(todayDayName)) {
                return true;
            }
        }
        return false;
    });

    return (
        <div>
            <h1 className={`text-3xl font-bold mb-4 ${theme.colors.text}`}>☀️ Сегодня, {today.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' })}</h1>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column */}
                <div className="space-y-6">
                    {/* Today's Tasks */}
                    <div className="p-6 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-xl">
                        <h2 className="text-2xl font-semibold border-b border-slate-300 dark:border-slate-700 pb-2 mb-4">Задачи на сегодня</h2>
                        <div className="space-y-2">
                            {tasksForToday.length > 0 ? tasksForToday.map(task => {
                                const isCompleted = task.completedDates?.includes(todayStr) ?? false;
                                return (
                                    <TaskItem 
                                        key={task.id}
                                        task={task}
                                        isDraggable={false}
                                        onEdit={() => onOpenTaskModal(task, {})}
                                        onDelete={() => {}} // Deleting from here might be confusing, disable for now
                                        isCompleted={isCompleted}
                                        isCompletable={true}
                                        onToggleComplete={() => onToggleTaskCompletion(task.id, todayStr)}
                                    />
                                );
                            }) : <p className="text-slate-500 dark:text-slate-400 text-center py-4">На сегодня задач нет. Отличная работа!</p>}
                        </div>
                    </div>
                     {/* Daily Quests */}
                     <div className="p-6 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-xl">
                        <h2 className="text-2xl font-semibold border-b border-slate-300 dark:border-slate-700 pb-2 mb-4">Ежедневные задания</h2>
                        <div className="space-y-4">
                        {dailyQuests.map(quest => {
                            const questProgress = quest.goal > 0 ? (quest.progress / quest.goal) * 100 : 0;
                            return (
                                <div key={quest.id} className={`p-3 rounded-lg ${quest.completed ? 'bg-green-100 dark:bg-green-900/50' : 'bg-slate-200 dark:bg-slate-700'}`}>
                                    <div className="flex justify-between items-center text-sm mb-1">
                                        <p className={quest.completed ? 'line-through text-slate-500' : ''}>{quest.description}</p>
                                        <p className="font-bold text-yellow-600 dark:text-yellow-400">+{quest.reward} XP {quest.goldReward && `+${quest.goldReward} G`}</p>
                                    </div>
                                        <div className="w-full bg-slate-300 dark:bg-slate-600 rounded-full h-2.5">
                                        <div className="bg-blue-600 h-2.5 rounded-full" style={{width: `${Math.min(questProgress, 100)}%`}}></div>
                                    </div>
                                </div>
                            )
                        })}
                        </div>
                    </div>
                </div>
                {/* Right Column */}
                <div className="space-y-6">
                    {/* Habits */}
                    <div className="p-6 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-xl">
                         <h2 className="text-2xl font-semibold border-b border-slate-300 dark:border-slate-700 pb-2 mb-4">Привычки</h2>
                         <div className="space-y-3">
                            {habits.map(habit => {
                                const isCompleted = habit.completedDates.includes(todayStr);
                                return (
                                    <div key={habit.id} className={`p-3 rounded-lg flex items-center justify-between transition ${isCompleted ? `${habit.color} text-white` : 'bg-slate-200 dark:bg-slate-700'}`}>
                                        <div className="flex items-center">
                                            <span className="text-2xl mr-3">{habit.icon}</span>
                                            <span className={`font-semibold ${isCompleted ? 'line-through' : ''}`}>{habit.name}</span>
                                        </div>
                                        <button onClick={() => onToggleHabitCompletion(habit.id, todayStr)}>
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 ${isCompleted ? 'border-white bg-white/20' : 'border-slate-400'}`}>
                                               {isCompleted && '✔️'}
                                            </div>
                                        </button>
                                    </div>
                                )
                            })}
                            {habits.length === 0 && <p className="text-slate-500 dark:text-slate-400 text-center py-4">У вас пока нет привычек для отслеживания.</p>}
                         </div>
                    </div>
                    {/* Scratchpad */}
                    <div className="p-6 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-xl">
                        <h2 className="text-2xl font-semibold border-b border-slate-300 dark:border-slate-700 pb-2 mb-4">Черновик</h2>
                        <textarea
                            value={scratchpad}
                            onChange={(e) => onScratchpadChange(e.target.value)}
                            placeholder="Место для быстрых заметок, мыслей и идей..."
                            className="w-full p-3 h-48 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default TodayPage;
