import React from 'react';
import { ISession } from '../types';
import { formatDateToYYYYMMDD, formatTimeShort } from '../utils/time';

interface HeatmapProps {
  sessions: ISession[];
}

const ProductivityHeatmap: React.FC<HeatmapProps> = ({ sessions }) => {
    const today = new Date();
    const sessionData: Map<string, number> = new Map();
    sessions.forEach(session => {
        const dateStr = formatDateToYYYYMMDD(new Date(session.date));
        const duration = session.end.getTime() - session.start.getTime();
        sessionData.set(dateStr, (sessionData.get(dateStr) || 0) + duration);
    });

    const maxTime = Math.max(0, ...Array.from(sessionData.values()));

    const getColorClass = (value: number) => {
        if (value <= 0) return 'bg-slate-200 dark:bg-slate-700/50';
        if (!maxTime) return 'bg-slate-200 dark:bg-slate-700/50';
        const percentage = value / maxTime;
        if (percentage < 0.25) return 'bg-green-300 dark:bg-green-900';
        if (percentage < 0.5) return 'bg-green-400 dark:bg-green-700';
        if (percentage < 0.75) return 'bg-green-500 dark:bg-green-600';
        return 'bg-green-600 dark:bg-green-500';
    };

    const cells = [];
    const dayLabels = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    const monthLabels = new Array(53).fill(null);

    // Go back to the first Sunday before the start date
    const endDate = new Date();
    const daysToLookBack = 371; // roughly 53 weeks
    const startDate = new Date();
    startDate.setDate(endDate.getDate() - daysToLookBack);
    startDate.setDate(startDate.getDate() - startDate.getDay()); // Start on a Sunday

    for (let i = 0; i < daysToLookBack + 7; i++) {
        const date = new Date(startDate);
        date.setDate(date.getDate() + i);
        if (date > endDate) break;

        const dateStr = formatDateToYYYYMMDD(date);
        const time = sessionData.get(dateStr) || 0;
        
        cells.push(
            <div key={dateStr} className={`w-4 h-4 rounded-sm ${getColorClass(time)}`} title={`${date.toLocaleDateString('ru-RU')}: ${formatTimeShort(time) || 'нет активности'}`}></div>
        );

        if (date.getDate() === 1) {
            const weekIndex = Math.floor(i / 7);
            monthLabels[weekIndex] = date.toLocaleDateString('ru-RU', { month: 'short' });
        }
    }

    return (
        <div className="overflow-x-auto p-2 w-full">
            <div className="flex flex-col gap-1">
                <div className="flex gap-1 items-end" style={{ paddingLeft: '2rem'}}>
                    {monthLabels.map((label, i) => (
                        <div key={i} className="text-xs text-slate-400 w-4 text-center" style={{minWidth: '1rem'}}>
                            {label}
                        </div>
                    ))}
                </div>
                <div className="flex gap-3">
                    <div className="flex flex-col gap-1 text-xs text-slate-400">
                        <div className="h-4"></div>
                        <div>Пн</div>
                        <div className="h-4"></div>
                        <div>Ср</div>
                        <div className="h-4"></div>
                        <div>Пт</div>
                        <div className="h-4"></div>
                    </div>
                    <div className="grid grid-flow-col grid-rows-7 gap-1">
                        {cells}
                    </div>
                </div>
            </div>
            <div className="flex justify-end mt-2 px-4 text-xs text-slate-500 items-center">
                <span>Меньше</span>
                <div className="flex gap-1 mx-2">
                    <div className="w-4 h-4 rounded-sm bg-slate-200 dark:bg-slate-700/50"></div>
                    <div className="w-4 h-4 rounded-sm bg-green-300 dark:bg-green-900"></div>
                    <div className="w-4 h-4 rounded-sm bg-green-400 dark:bg-green-700"></div>
                    <div className="w-4 h-4 rounded-sm bg-green-500 dark:bg-green-600"></div>
                    <div className="w-4 h-4 rounded-sm bg-green-600 dark:bg-green-500"></div>
                </div>
                <span>Больше</span>
            </div>
        </div>
    );
};

export default ProductivityHeatmap;
