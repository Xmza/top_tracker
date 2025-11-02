import React from 'react';
import { IHabit, ITheme } from '../types';
import { formatDateToYYYYMMDD } from '../utils/time';

interface HabitTrackerPageProps {
    habits: IHabit[];
    onOpenHabitModal: (habit: IHabit | null) => void;
    onDeleteHabit: (habitId: string) => void;
    onToggleComplete: (habitId: string, date: string) => void;
    theme: ITheme;
}

const colorMap: { [key: string]: string } = {
    'bg-red-500': 'border-red-500',
    'bg-green-500': 'border-green-500',
    'bg-blue-500': 'border-blue-500',
    'bg-purple-500': 'border-purple-500',
    'bg-yellow-500': 'border-yellow-500',
    'bg-pink-500': 'border-pink-500',
    'bg-orange-500': 'border-orange-500',
    'bg-teal-500': 'border-teal-500',
};

const HabitTrackerPage: React.FC<HabitTrackerPageProps> = ({ habits, onOpenHabitModal, onDeleteHabit, onToggleComplete, theme }) => {
    
    const today = new Date();
    const todayStr = formatDateToYYYYMMDD(today);
    
    const getWeekDays = () => {
        const days: Date[] = [];
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(today.getDate() - i);
            days.push(date);
        }
        return days;
    };
    
    const weekDays = getWeekDays();

    const calculateStreak = (habit: IHabit) => {
        const completed = new Set(habit.completedDates);
        if (completed.size === 0) return 0;
        
        let streak = 0;
        const checkDate = new Date();

        // If not completed today, check from yesterday
        if (!completed.has(formatDateToYYYYMMDD(checkDate))) {
            checkDate.setDate(checkDate.getDate() - 1);
        }

        while (completed.has(formatDateToYYYYMMDD(checkDate))) {
            streak++;
            checkDate.setDate(checkDate.getDate() - 1);
        }
        
        return streak;
    };


    return (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h1 className={`text-3xl font-bold ${theme.colors.text}`}>🎯 Трекер Привычек</h1>
                <button 
                    onClick={() => onOpenHabitModal(null)}
                    className="px-4 py-2 bg-green-600 text-white font-semibold rounded-lg shadow-md hover:bg-green-700 transition"
                >
                    + Новая привычка
                </button>
            </div>
            <div className="space-y-4">
                {habits.map(habit => (
                    <div key={habit.id} className={`p-4 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-lg flex flex-col md:flex-row items-center space-y-3 md:space-y-0 md:space-x-4 border-l-4 ${colorMap[habit.color] || 'border-transparent'}`}>
                        <div className="flex-shrink-0 w-full md:w-48 text-center md:text-left">
                            <div className="flex items-center space-x-3">
                                <span className="text-4xl">{habit.icon}</span>
                                <div>
                                    <p className="font-bold text-lg">{habit.name}</p>
                                    <p className="text-sm text-yellow-500">🔥 {calculateStreak(habit)} дней</p>
                                </div>
                            </div>
                        </div>
                        <div className="flex-grow flex justify-center items-center space-x-2">
                           {weekDays.map(day => {
                               const dayStr = formatDateToYYYYMMDD(day);
                               const isCompleted = habit.completedDates.includes(dayStr);
                               const isToday = dayStr === todayStr;
                               return (
                                   <div key={dayStr} className="flex flex-col items-center">
                                       <span className="text-xs text-slate-500 dark:text-slate-400 mb-1">{day.toLocaleDateString('ru-RU', { weekday: 'short' })}</span>
                                       <button
                                           onClick={() => isToday && onToggleComplete(habit.id, dayStr)}
                                           disabled={!isToday}
                                           className={`w-10 h-10 rounded-full flex items-center justify-center text-lg transition ${
                                               isCompleted ? `${habit.color} text-white shadow-inner` : 'bg-slate-300 dark:bg-slate-700'
                                           } ${isToday ? 'cursor-pointer hover:opacity-80' : 'cursor-not-allowed opacity-60'}`}
                                       >
                                           {day.getDate()}
                                       </button>
                                   </div>
                               )
                           })}
                        </div>
                        <div className="flex-shrink-0 flex space-x-2">
                            <button onClick={() => onOpenHabitModal(habit)} className="p-2 text-sm bg-slate-300 dark:bg-slate-600 rounded-full hover:bg-slate-400 dark:hover:bg-slate-500">✏️</button>
                            <button onClick={() => onDeleteHabit(habit.id)} className="p-2 text-sm bg-red-500 text-white rounded-full hover:bg-red-600">🗑️</button>
                        </div>
                    </div>
                ))}
                {habits.length === 0 && (
                     <div className="text-center py-10 px-4 bg-slate-100 dark:bg-slate-800 rounded-xl">
                        <p className="text-slate-500 dark:text-slate-400">У вас пока нет привычек для отслеживания.</p>
                        <p className="text-slate-500 dark:text-slate-400">Нажмите "Новая привычка", чтобы начать!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default HabitTrackerPage;