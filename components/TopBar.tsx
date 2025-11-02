





import React from 'react';
import { ICurrentTask, Page, IAppSettings, ITheme } from '../types';

interface TopBarProps {
  currentPage: Page;
  currentTask: ICurrentTask;
  timerDisplay: string;
  onNavigate: (page: Page) => void;
  settings: IAppSettings;
  theme: ITheme;
}

const TABS: { id: Page; label: string; icon: string }[] = [
  { id: 'today', label: 'Сегодня', icon: '☀️' },
  { id: 'tasks', label: 'Задачи', icon: '📋' },
  { id: 'tracker', label: 'Трекер', icon: '⏱️' },
  { id: 'calendar', label: 'Календарь', icon: '🗓️' },
  { id: 'habits', label: 'Привычки', icon: '🎯' },
  { id: 'reports', label: 'Отчеты', icon: '📊' },
  { id: 'progress', label: 'Прогресс', icon: '🏆' },
  { id: 'settings', label: 'Настройки', icon: '⚙️' },
];

const TopBar: React.FC<TopBarProps> = ({ currentPage, currentTask, timerDisplay, onNavigate, settings, theme }) => {
  
  const accentBorder = theme.colors.border;
  const activeTabBg = theme.colors.bg;
  const accentText = theme.colors.text;
  
  const visibleTabs = TABS.filter(tab => (tab.id !== 'progress' && tab.id !== 'habits' && tab.id !== 'today') || settings.enableGamification);

  return (
    <div className={`bg-white dark:bg-slate-800 p-3 rounded-xl top-bar-shadow mb-6 flex flex-col md:flex-row justify-between items-center sticky top-4 z-30 border-b-2 ${accentBorder}`}>
      <div className="flex items-center space-x-6 mb-4 md:mb-0 bg-slate-100 dark:bg-slate-700 p-3 rounded-lg flex-grow max-w-lg">
        <div className="flex-grow min-w-0">
          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Активная Задача:</div>
          <div className="text-slate-800 dark:text-white text-base font-semibold truncate">
            <span className={accentText}>{currentTask.name}</span>
          </div>
        </div>
        <div className={`text-2xl font-extrabold ${accentText}`}>
          <span>{timerDisplay}</span>
        </div>
      </div>
      <div className="flex space-x-1 bg-slate-200 dark:bg-slate-700 p-1 rounded-xl">
        {visibleTabs.map(({ id, label, icon }) => (
          <button
            key={id}
            onClick={() => onNavigate(id)}
            className={`tab-button px-3 py-2 text-sm font-medium rounded-lg transition duration-150 ${
              currentPage === id ? `${activeTabBg} text-white` : 'text-slate-600 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600'
            }`}
          >
            {icon} {label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default TopBar;