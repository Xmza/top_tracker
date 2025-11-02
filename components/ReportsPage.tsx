




import React, { useState } from 'react';
import { ISession, ICategory, IAppSettings, ITheme } from '../types';
import { formatTime, formatDateToYYYYMMDD } from '../utils/time';
import { DEFAULT_CATEGORIES } from '../constants';
import CategoryPieChart from './CategoryPieChart';
import ProductivityHeatmap from './ProductivityHeatmap';

interface ReportsPageProps {
  sessions: ISession[];
  customCategories: ICategory[];
  deletedDefaultCategories: { [key: string]: boolean };
  settings: IAppSettings;
  onOpenSessionModal: (session: ISession, index: number) => void;
  onDeleteSession: (index: number) => void;
  theme: ITheme;
}

const ReportsPage: React.FC<ReportsPageProps> = ({ sessions, customCategories, deletedDefaultCategories, settings, onOpenSessionModal, onDeleteSession, theme }) => {
  const [reportViewMode, setReportViewMode] = useState<'day' | 'week'>('day');
  const [currentReportDate, setCurrentReportDate] = useState(new Date());

  const updateReportDate = (offset: number) => {
    setCurrentReportDate(prevDate => {
      const newDate = new Date(prevDate);
      if (reportViewMode === 'day') {
        newDate.setDate(newDate.getDate() + offset);
      } else {
        newDate.setDate(newDate.getDate() + offset * 7);
      }
      return newDate;
    });
  };
  
  const getReportPeriod = () => {
    const periodStart = new Date(currentReportDate);
    periodStart.setHours(0,0,0,0);

    if (reportViewMode === 'day') {
      return { start: formatDateToYYYYMMDD(periodStart), end: formatDateToYYYYMMDD(periodStart), days: 1 };
    } else {
        const day = periodStart.getDay();
        const diff = settings.weekStartDay === 'Monday' 
            ? periodStart.getDate() - day + (day === 0 ? -6 : 1)
            : periodStart.getDate() - day;
        const weekStart = new Date(periodStart.setDate(diff));
        
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekEnd.getDate() + 6);

        return { start: formatDateToYYYYMMDD(weekStart), end: formatDateToYYYYMMDD(weekEnd), days: 7 };
    }
  };

  const period = getReportPeriod();
  const sessionsForPeriod = sessions.filter(s => s.date >= period.start && s.date <= period.end);
  const totalTracked = sessionsForPeriod.reduce((sum, s) => sum + (s.end.getTime() - s.start.getTime()), 0);
  const trackedActivitiesCount = new Set(sessionsForPeriod.map(s => s.name)).size;
  
  const allCategories = [
      ...DEFAULT_CATEGORIES.filter(c => !deletedDefaultCategories[c.id]),
      ...customCategories
  ];

  const categoriesWithGoals = allCategories.filter(c => c.dailyGoalMinutes && c.dailyGoalMinutes > 0);
  let completedGoalsCount = 0;

  categoriesWithGoals.forEach(cat => {
      const totalTrackedForCat = sessionsForPeriod
          .filter(s => s.name === cat.name)
          .reduce((sum, s) => sum + (s.end.getTime() - s.start.getTime()), 0);
      
      const requiredTimeMs = (cat.dailyGoalMinutes || 0) * 60 * 1000 * period.days;

      if (totalTrackedForCat >= requiredTimeMs) {
          completedGoalsCount++;
      }
  });


  const categoriesTime: { [key: string]: number } = {};
  const categoriesSessions: { [key: string]: number } = {};
  sessionsForPeriod.forEach(s => {
      const duration = s.end.getTime() - s.start.getTime();
      categoriesTime[s.name] = (categoriesTime[s.name] || 0) + duration;
      categoriesSessions[s.name] = (categoriesSessions[s.name] || 0) + 1;
  });

  let reportPeriodDisplay: string;
  if (reportViewMode === 'day') {
      reportPeriodDisplay = currentReportDate.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
  } else {
      const { start, end } = getReportPeriod();
      const startDate = new Date(start);
      startDate.setMinutes(startDate.getMinutes() + startDate.getTimezoneOffset());
      const endDate = new Date(end);
      endDate.setMinutes(endDate.getMinutes() + endDate.getTimezoneOffset());
      reportPeriodDisplay = `${startDate.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })} - ${endDate.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}`;
  }
  
  const handleDelete = (index: number) => {
    if (settings.disableDeleteConfirmations || window.confirm('Удалить сессию?')) {
        onDeleteSession(index)
    }
  }
  
  return (
    <div>
      <h1 className={`text-3xl font-bold mb-4 ${theme.colors.text}`}>📊 Отчеты и Аналитика</h1>
      <div className="flex items-center justify-between mb-4 bg-slate-200 dark:bg-slate-700 p-2 rounded-lg">
        <button onClick={() => updateReportDate(-1)} className="text-xl p-1 rounded-full hover:bg-slate-300 dark:hover:bg-slate-600 transition" aria-label="Предыдущий">&lt;</button>
        <select value={reportViewMode} onChange={(e) => setReportViewMode(e.target.value as 'day' | 'week')} className="p-2 bg-slate-300 dark:bg-slate-600 rounded-lg text-slate-800 dark:text-white">
          <option value="day">День</option>
          <option value="week">Неделя</option>
        </select>
        <h2 className={`text-xl font-semibold ${theme.colors.text}`}>{reportPeriodDisplay}</h2>
        <button onClick={() => updateReportDate(1)} className="text-xl p-1 rounded-full hover:bg-slate-300 dark:hover:bg-slate-600 transition" aria-label="Следующий">&gt;</button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`p-6 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-xl space-y-4 border-l-4 ${theme.colors.border}`}>
          <h2 className="text-2xl font-semibold border-b border-slate-300 dark:border-slate-700 pb-2">Сводка</h2>
          <p className="text-lg">Всего отслежено времени: <span className={`font-bold ${theme.colors.text}`}>{formatTime(totalTracked)}</span></p>
          <p className="text-lg">Отслежено активностей: <span className="font-bold text-green-600 dark:text-green-400">{trackedActivitiesCount}</span></p>
          <p className="text-lg">Количество сессий: <span className="font-bold text-yellow-500 dark:text-yellow-400">{sessionsForPeriod.length}</span></p>
          <p className="text-lg">Дневные цели (категории): <span className="font-bold text-purple-600 dark:text-purple-400">{categoriesWithGoals.length}</span></p>
          <p className="text-lg">Выполнено целей: <span className="font-bold text-purple-600 dark:text-purple-400">{completedGoalsCount} из {categoriesWithGoals.length}</span></p>
        </div>
        <div className="p-6 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-xl">
            <h2 className="text-2xl font-semibold mb-4 border-b border-slate-300 dark:border-slate-700 pb-2">Диаграмма</h2>
            <CategoryPieChart data={categoriesTime} allCategories={allCategories} />
        </div>
        <div className="lg:col-span-2 p-6 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-xl">
          <h2 className="text-2xl font-semibold mb-4 border-b border-slate-300 dark:border-slate-700 pb-2">Карта продуктивности (за год)</h2>
          <ProductivityHeatmap sessions={sessions} />
        </div>
        <div className="lg:col-span-2 p-6 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-xl">
          <h2 className="text-2xl font-semibold mb-4 border-b border-slate-300 dark:border-slate-700 pb-2">Детализация сессий</h2>
          <div className="space-y-2 max-h-96 overflow-y-auto">
             {sessionsForPeriod.length > 0 ? sessionsForPeriod.slice().reverse().map((session, index) => {
                const globalIndex = sessions.findIndex(s => s === session);
                return (
                 <div key={sessions.length - index} className="p-2 rounded-lg bg-slate-200 dark:bg-slate-700 flex justify-between items-center group">
                    <div>
                        <span className="font-semibold">{session.name}</span>
                        <span className="text-sm text-slate-500 dark:text-slate-400 ml-2">{session.start.toLocaleTimeString('ru-RU', {hour: '2-digit', minute:'2-digit'})} - {session.end.toLocaleTimeString('ru-RU', {hour: '2-digit', minute:'2-digit'})}</span>
                    </div>
                    <div className="flex items-center">
                       <span className="font-bold mr-4">{formatTime(session.end.getTime() - session.start.getTime())}</span>
                       <div className="flex opacity-0 group-hover:opacity-100 transition-opacity">
                         <button onClick={() => onOpenSessionModal(session, globalIndex)} className="text-blue-500 hover:text-blue-400 dark:text-blue-400 dark:hover:text-blue-300 ml-2">✏️</button>
                         <button onClick={() => handleDelete(globalIndex)} className="text-red-500 hover:text-red-400 dark:text-red-400 dark:hover:text-red-300 ml-2">✖️</button>
                       </div>
                    </div>
                 </div>
                )
             }) : <p className="text-slate-500 dark:text-slate-400">Нет сессий за этот период.</p>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ReportsPage;