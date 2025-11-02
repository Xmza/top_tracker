


import React, { useState, useMemo, useEffect } from 'react';
import { ITask, ISession, ICharacter, IAppSettings, IEvent, Priority, IJournalEntry, ITheme } from '../types';
import { formatTime, formatDateToYYYYMMDD } from '../utils/time';

interface CalendarPageProps {
    tasks: ITask[];
    sessions: ISession[];
    character: ICharacter;
    settings: IAppSettings;
    journalEntries: IJournalEntry[];
    onSaveJournalEntry: (date: string, text: string) => void;
    theme: ITheme;
}

interface DailySummary {
    date: Date;
    tasks: ITask[];
    sessions: ISession[];
    events: IEvent[];
    totalTime: number;
    journalText: string;
}

const CalendarPage: React.FC<CalendarPageProps> = ({ tasks, sessions, character, settings, journalEntries, onSaveJournalEntry, theme }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDay, setSelectedDay] = useState<Date | null>(null);
    const [journalText, setJournalText] = useState('');

    useEffect(() => {
        if (selectedDay) {
            const dateStr = formatDateToYYYYMMDD(selectedDay);
            const entry = journalEntries.find(e => e.date === dateStr);
            setJournalText(entry?.text || '');
        }
    }, [selectedDay, journalEntries]);

    const firstDayOfMonth = useMemo(() => new Date(currentDate.getFullYear(), currentDate.getMonth(), 1), [currentDate]);
    const lastDayOfMonth = useMemo(() => new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0), [currentDate]);

    const changeMonth = (offset: number) => {
        setCurrentDate(prev => {
            const newDate = new Date(prev);
            newDate.setMonth(newDate.getMonth() + offset);
            return newDate;
        });
    };

    const calendarGrid = useMemo(() => {
        const grid = [];
        const year = firstDayOfMonth.getFullYear();
        const month = firstDayOfMonth.getMonth();

        let startingDayOfWeek = firstDayOfMonth.getDay(); // Sunday is 0
        if (settings.weekStartDay === 'Monday') {
            startingDayOfWeek = (startingDayOfWeek === 0) ? 6 : startingDayOfWeek - 1;
        }

        const daysInMonth = lastDayOfMonth.getDate();
        const prevMonthLastDay = new Date(year, month, 0).getDate();

        // Previous month's days
        for (let i = 0; i < startingDayOfWeek; i++) {
            grid.push({ day: prevMonthLastDay - startingDayOfWeek + i + 1, isCurrentMonth: false });
        }

        // Current month's days
        for (let i = 1; i <= daysInMonth; i++) {
            grid.push({ day: i, isCurrentMonth: true, date: new Date(year, month, i) });
        }

        // Next month's days
        const gridEndFill = 42 - grid.length; // 6 rows * 7 days
        for (let i = 1; i <= gridEndFill; i++) {
            grid.push({ day: i, isCurrentMonth: false });
        }

        return grid;
    }, [firstDayOfMonth, lastDayOfMonth, settings.weekStartDay]);
    
    const dailyData = useMemo(() => {
        const dataMap: { [key: string]: { tasks: Set<ITask>, totalTime: number } } = {};
        
        tasks.forEach(task => {
            task.completedDates?.forEach(dateStr => {
                if (!dataMap[dateStr]) dataMap[dateStr] = { tasks: new Set(), totalTime: 0 };
                dataMap[dateStr].tasks.add(task);
            });
        });

        sessions.forEach(session => {
            if (!dataMap[session.date]) dataMap[session.date] = { tasks: new Set(), totalTime: 0 };
            dataMap[session.date].totalTime += session.end.getTime() - session.start.getTime();
        });

        return dataMap;

    }, [tasks, sessions]);

    const handleDayClick = (date: Date) => {
        setSelectedDay(date);
    };

    const handleCloseModal = () => {
        if (selectedDay) {
            onSaveJournalEntry(formatDateToYYYYMMDD(selectedDay), journalText);
        }
        setSelectedDay(null);
    };


    const getDailySummary = (): DailySummary | null => {
        if (!selectedDay) return null;
        const dateStr = formatDateToYYYYMMDD(selectedDay);
        return {
            date: selectedDay,
            tasks: Array.from(dailyData[dateStr]?.tasks || []),
            sessions: sessions.filter(s => s.date === dateStr),
            events: character.eventLog.filter(e => formatDateToYYYYMMDD(new Date(e.timestamp)) === dateStr),
            totalTime: dailyData[dateStr]?.totalTime || 0,
            journalText: journalEntries.find(e => e.date === dateStr)?.text || '',
        };
    };

    const dailySummary = getDailySummary();
    const orderedWeekDays = settings.weekStartDay === 'Sunday' ? ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'] : ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    const todayStr = formatDateToYYYYMMDD(new Date());
    
    const priorityColors: Record<Priority, string> = {
        'Высокий': 'bg-red-500',
        'Средний': 'bg-yellow-500',
        'Низкий': 'bg-green-500',
    };

    return (
        <div>
            <h1 className={`text-3xl font-bold mb-4 ${theme.colors.text}`}>🗓️ Календарь Продуктивности</h1>

            <div className="p-6 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-xl">
                {/* Header */}
                <div className="flex justify-between items-center mb-4">
                    <button onClick={() => changeMonth(-1)} className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600">&lt;</button>
                    <h2 className={`text-xl font-bold ${theme.colors.text}`}>{currentDate.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })}</h2>
                    <button onClick={() => changeMonth(1)} className="px-4 py-2 rounded-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600">&gt;</button>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-7 gap-1">
                    {orderedWeekDays.map(day => (
                        <div key={day} className="text-center font-semibold text-slate-500 dark:text-slate-400 text-sm py-2">{day}</div>
                    ))}
                    {calendarGrid.map((cell, index) => {
                        const dateStr = cell.date ? formatDateToYYYYMMDD(cell.date) : '';
                        const dayInfo = dailyData[dateStr];
                        const isToday = dateStr === todayStr;
                        return (
                            <div
                                key={index}
                                onClick={() => cell.date && handleDayClick(cell.date)}
                                className={`h-28 p-1.5 border border-slate-200 dark:border-slate-700 rounded-lg flex flex-col justify-between ${
                                    cell.isCurrentMonth ? 'bg-white dark:bg-slate-800/50 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700' : 'bg-slate-100 dark:bg-slate-800/20'
                                } ${isToday ? `border-2 ${theme.colors.border}` : ''}`}
                            >
                                <span className={`font-semibold ${cell.isCurrentMonth ? 'text-slate-700 dark:text-slate-200' : 'text-slate-400 dark:text-slate-600'}`}>{cell.day}</span>
                                {dayInfo && cell.isCurrentMonth && (
                                    <div className="space-y-1">
                                         {dayInfo.totalTime > 0 && (
                                            <div className={`text-xs text-center text-white ${theme.colors.bg}/80 rounded-full px-1 py-0.5 font-semibold`}>
                                                {formatTime(dayInfo.totalTime, false)}
                                            </div>
                                        )}
                                        <div className="flex justify-center space-x-1">
                                            {Array.from(dayInfo.tasks).slice(0, 4).map(task => (
                                                <div key={task.id} title={`${task.name} (${task.priority})`} className={`w-2 h-2 rounded-full ${priorityColors[task.priority]}`}></div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
            
             {/* Daily Summary Modal */}
            {dailySummary && (
                <div className="modal fixed inset-0 flex items-center justify-center" onClick={handleCloseModal}>
                    <div className="modal-content bg-slate-50 dark:bg-slate-800 rounded-xl shadow-2xl p-6 border border-purple-500" onClick={e => e.stopPropagation()}>
                        <h3 className="text-xl font-bold mb-4 text-purple-600 dark:text-purple-400">
                            Сводка за {dailySummary.date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </h3>
                        <div className="max-h-[70vh] overflow-y-auto pr-3 space-y-4">
                            {/* Time Tracked */}
                            <div>
                                <h4 className="font-semibold text-lg border-b dark:border-slate-600 pb-1 mb-2">⏱️ Отслежено: {formatTime(dailySummary.totalTime, false)}</h4>
                                {dailySummary.sessions.length > 0 ? (
                                    <ul className="space-y-1 text-sm">
                                        {dailySummary.sessions.map((s, i) => (
                                            <li key={i} className="p-2 bg-slate-200 dark:bg-slate-700 rounded-lg flex justify-between">
                                                <span>{s.name}</span>
                                                <span className="font-semibold">{formatTime(s.end.getTime() - s.start.getTime(), false)}</span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : <p className="text-sm text-slate-500 dark:text-slate-400">В этот день время не отслеживалось.</p>}
                            </div>
                            {/* Tasks Completed */}
                            <div>
                                <h4 className="font-semibold text-lg border-b dark:border-slate-600 pb-1 mb-2">✅ Выполнено задач: {dailySummary.tasks.length}</h4>
                                {dailySummary.tasks.length > 0 ? (
                                    <ul className="space-y-1 text-sm">
                                        {dailySummary.tasks.map(t => (
                                            <li key={t.id} className="p-2 bg-slate-200 dark:bg-slate-700 rounded-lg flex items-center">
                                                <span className={`w-2 h-2 rounded-full ${priorityColors[t.priority]} mr-2`}></span>
                                                <span>{t.name}</span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : <p className="text-sm text-slate-500 dark:text-slate-400">В этот день задачи не выполнялись.</p>}
                            </div>
                             {/* Events */}
                            <div>
                                <h4 className="font-semibold text-lg border-b dark:border-slate-600 pb-1 mb-2">🏆 События: {dailySummary.events.length}</h4>
                                {dailySummary.events.length > 0 ? (
                                    <ul className="space-y-1 text-sm">
                                        {dailySummary.events.map(e => (
                                            <li key={e.id} className="p-2 bg-slate-200 dark:bg-slate-700 rounded-lg flex items-center">
                                                <span className="mr-2">{e.icon}</span>
                                                <span>{e.text}</span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : <p className="text-sm text-slate-500 dark:text-slate-400">В этот день не было событий.</p>}
                            </div>
                            {/* Journal Entry */}
                            <div>
                                <h4 className="font-semibold text-lg border-b dark:border-slate-600 pb-1 mb-2">📝 Дневник</h4>
                                <textarea
                                    value={journalText}
                                    onChange={(e) => setJournalText(e.target.value)}
                                    placeholder="Что сегодня получилось хорошо? За что я благодарен(а)?"
                                    className="w-full p-2 h-24 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 focus:outline-none focus:ring-2 focus:ring-purple-500"
                                />
                            </div>
                        </div>
                        <div className="flex justify-end mt-4">
                            <button onClick={handleCloseModal} className="px-4 py-2 bg-slate-500 hover:bg-slate-600 dark:bg-slate-600 dark:hover:bg-slate-500 text-white rounded-lg">Закрыть</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default CalendarPage;