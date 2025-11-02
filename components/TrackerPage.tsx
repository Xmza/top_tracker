
import React from 'react';
import { ICategory, ICurrentTask, ISession, IAppSettings, ITheme } from '../types';
import { minutesToHHMM } from '../utils/time';
import { DEFAULT_CATEGORIES } from '../constants';

interface TrackerPageProps {
  currentTask: ICurrentTask;
  isRunning: boolean;
  stopTimer: () => void;
  startTask: (task: { id: number; name: string }) => void;
  onOpenCategoryModal: (category: ICategory | null) => void;
  customCategories: ICategory[];
  sessions: ISession[];
  deletedDefaultCategories: { [key: string]: boolean };
  onDeleteCategory: (id: string) => void;
  settings: IAppSettings;
  onOpenPomodoro: () => void;
  theme: ITheme;
}

const TrackerPage: React.FC<TrackerPageProps> = ({
  isRunning,
  stopTimer,
  startTask,
  onOpenCategoryModal,
  customCategories,
  sessions,
  deletedDefaultCategories,
  onDeleteCategory,
  settings,
  onOpenPomodoro,
  theme,
}) => {
  const getTodayTrackedForCategory = (name: string): number => {
    const today = new Date().toISOString().split('T')[0];
    return sessions
      .filter(s => s.name === name && s.date === today)
      .reduce((sum, s) => sum + (s.end.getTime() - s.start.getTime()), 0);
  };

  const filteredDefault = DEFAULT_CATEGORIES.filter(cat => !deletedDefaultCategories[cat.id]);
  const allCategories = [...filteredDefault, ...customCategories];

  const handleDelete = (cat: ICategory) => {
    if (settings.disableDeleteConfirmations || window.confirm(`Вы уверены, что хотите удалить категорию "${cat.name}"?`)) {
        onDeleteCategory(cat.id);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className={`text-3xl font-bold mb-4 ${theme.colors.text}`}>⏱️ Панель Управления Трекером</h1>
      <div className={`p-4 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-xl border ${theme.colors.border} mb-6 space-y-4`}>
        <div className="flex justify-center space-x-4">
          <button
            id="stop-btn"
            onClick={stopTimer}
            className="px-8 py-3 text-lg font-semibold rounded-xl transition duration-200 shadow-lg bg-red-600 hover:bg-red-700 text-white disabled:opacity-50"
            disabled={!isRunning}
          >
            ⏹️ Стоп и Сохранить
          </button>
           <button
                onClick={onOpenPomodoro}
                className="px-6 py-3 bg-gradient-to-r from-orange-500 to-pink-500 text-white font-bold rounded-xl shadow-lg hover:from-orange-600 hover:to-pink-600 transition active:scale-95 flex items-center space-x-2"
            >
                <span>🍅</span>
                <span>Запустить Pomodoro</span>
            </button>
        </div>
      </div>
      <h2 className="text-2xl font-semibold mb-3">Категории Быстрого Трекинга</h2>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {allCategories.map(cat => {
          const trackedTodayMs = getTodayTrackedForCategory(cat.name);
          const goalMs = (cat.dailyGoalMinutes || 0) * 60 * 1000;
          const progress = goalMs > 0 ? (trackedTodayMs / goalMs) * 100 : 0;
          const trackedMinutes = trackedTodayMs / 60000;

          return (
            <div key={cat.id} className="relative group">
              <button
                onClick={() => startTask({ id: Date.now(), name: cat.name })}
                className={`w-full h-32 flex flex-col justify-between p-4 rounded-xl shadow-lg ${cat.color} hover:opacity-90 transition active:scale-[0.95] text-white text-left`}
              >
                <div>
                  <span className="text-2xl mb-1 block">{cat.icon}</span>
                  <span className="text-sm font-bold">{cat.name}</span>
                </div>
                 {cat.dailyGoalMinutes && cat.dailyGoalMinutes > 0 && (
                    <div className="w-full">
                        <div className="text-xs text-white/80 mb-1 flex justify-between">
                            <span>{minutesToHHMM(trackedMinutes)}</span>
                            <span>{minutesToHHMM(cat.dailyGoalMinutes)}</span>
                        </div>
                        <div className="w-full bg-black/20 rounded-full h-2">
                            <div className="bg-white/90 h-2 rounded-full" style={{ width: `${Math.min(progress, 100)}%` }}></div>
                        </div>
                    </div>
                )}
              </button>
              <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity flex space-x-1">
                <button
                    onClick={() => onOpenCategoryModal(cat)}
                    className="p-1 text-xs bg-black/30 rounded-full text-white hover:bg-black/50"
                    title="Изменить"
                >
                    ✏️
                </button>
                <button
                  onClick={() => handleDelete(cat)}
                  className="p-1 text-xs bg-black/30 rounded-full text-white hover:bg-black/50"
                  title="Удалить"
                >
                  ✖️
                </button>
              </div>
            </div>
          );
        })}
        <button
          onClick={() => onOpenCategoryModal(null)}
          className="h-32 p-4 rounded-xl shadow-lg bg-slate-200 dark:bg-slate-700 hover:bg-slate-300 dark:hover:bg-slate-600 transition active:scale-[0.95] text-slate-600 dark:text-slate-300 flex flex-col items-center justify-center"
        >
          <span className="text-2xl mb-1 block">➕</span>
          <span className="text-sm font-medium">Добавить</span>
        </button>
      </div>
    </div>
  );
};

export default TrackerPage;