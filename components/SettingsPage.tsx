
import React from 'react';
import { PomodoroSettings, IAppSettings, ICharacter, ITheme } from '../types';
import { DAILY_QUEST_REROLL_COST, APP_THEMES } from '../constants';

interface SettingsPageProps {
    pomodoroSettings: PomodoroSettings;
    appSettings: IAppSettings;
    character: ICharacter;
    onPomodoroSettingsChange: (newSettings: PomodoroSettings) => void;
    onAppSettingsChange: (newSettings: IAppSettings) => void;
    onCharacterReset: () => void;
    onClearSessions: () => void;
    onRerollQuests: () => void;
    theme: ITheme;
}

const SettingsPage: React.FC<SettingsPageProps> = ({ pomodoroSettings, appSettings, character, onPomodoroSettingsChange, onAppSettingsChange, onCharacterReset, onClearSessions, onRerollQuests, theme }) => {
    
    const handleResetData = () => {
        if (window.confirm('Вы уверены, что хотите сбросить все данные? Это действие необратимо.')) {
            localStorage.clear();
            window.location.reload();
        }
    };
    
    const handlePomodoroChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { id, value } = e.target;
        onPomodoroSettingsChange({
            ...pomodoroSettings,
            [id]: parseInt(value, 10) || 0
        });
    }

    const handleAppSettingsChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
        const { id, value, type } = e.target;
        if (type === 'checkbox') {
            const { checked } = e.target as HTMLInputElement;
            onAppSettingsChange({ ...appSettings, [id]: checked });
        } else {
            onAppSettingsChange({ ...appSettings, [id]: value });
        }
    }

    const handleExport = () => {
        try {
            const data: { [key: string]: any } = {};
            for (let i = 0; i < localStorage.length; i++) {
                const key = localStorage.key(i);
                if (key) {
                    data[key] = localStorage.getItem(key);
                }
            }
            const jsonString = JSON.stringify(data, null, 2);
            const blob = new Blob([jsonString], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `personal-planner-backup-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            alert("Данные успешно экспортированы!");
        } catch (error) {
            console.error("Failed to export data:", error);
            alert("Произошла ошибка при экспорте данных.");
        }
    };

    const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const text = e.target?.result;
                if (typeof text !== 'string') throw new Error("File content is not readable");
                const data = JSON.parse(text);

                if (window.confirm("Вы уверены, что хотите импортировать данные? Все текущие данные будут перезаписаны!")) {
                    localStorage.clear();
                    Object.keys(data).forEach(key => {
                        localStorage.setItem(key, data[key]);
                    });
                    alert("Данные успешно импортированы! Приложение будет перезагружено.");
                    window.location.reload();
                }
            } catch (error) {
                console.error("Failed to import data:", error);
                alert("Ошибка при чтении файла. Убедитесь, что это корректный файл бэкапа.");
            }
        };
        reader.readAsText(file);
        event.target.value = ''; // Reset input
    };
    
    const unlockedThemes = APP_THEMES.filter(t => character.unlockedThemes.includes(t.id));

  return (
    <div>
      <h1 className={`text-3xl font-bold mb-4 ${theme.colors.text}`}>⚙️ Настройки Приложения</h1>
      <div className="p-6 bg-slate-100 dark:bg-slate-800 rounded-xl shadow-xl space-y-8">
        
        {/* UI Settings */}
        <div className="space-y-4">
            <h2 className="text-2xl font-semibold border-b border-slate-300 dark:border-slate-700 pb-2">Интерфейс</h2>
             <div className="flex items-center space-x-4">
                <label htmlFor="weekStartDay" className="text-slate-600 dark:text-slate-400 w-48">Начало недели:</label>
                <select id="weekStartDay" value={appSettings.weekStartDay} onChange={handleAppSettingsChange} className="p-2 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600">
                    <option value="Monday">Понедельник</option>
                    <option value="Sunday">Воскресенье</option>
                </select>
            </div>
             <div className="flex items-center space-x-4">
                <label htmlFor="accentColor" className="text-slate-600 dark:text-slate-400 w-48">Тема оформления:</label>
                <select id="accentColor" value={appSettings.accentColor} onChange={handleAppSettingsChange} className="p-2 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600">
                    {unlockedThemes.map(t => (
                        <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                </select>
            </div>
            <div className="flex items-center space-x-4">
                <label htmlFor="defaultPage" className="text-slate-600 dark:text-slate-400 w-48">Страница по умолчанию:</label>
                <select id="defaultPage" value={appSettings.defaultPage} onChange={handleAppSettingsChange} className="p-2 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600">
                    <option value="today">Сегодня</option>
                    <option value="tasks">Задачи</option>
                    <option value="tracker">Трекер</option>
                    <option value="calendar">Календарь</option>
                    <option value="reports">Отчеты</option>
                    {appSettings.enableGamification && <option value="progress">Прогресс</option>}
                    {appSettings.enableGamification && <option value="habits">Привычки</option>}
                </select>
            </div>
             <div className="flex items-center space-x-4">
                <label htmlFor="defaultTaskPriority" className="text-slate-600 dark:text-slate-400 w-48">Приоритет по умолчанию:</label>
                <select id="defaultTaskPriority" value={appSettings.defaultTaskPriority} onChange={handleAppSettingsChange} className="p-2 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600">
                    <option value="Высокий">Высокий</option>
                    <option value="Средний">Средний</option>
                    <option value="Низкий">Низкий</option>
                </select>
            </div>
            <div className="flex items-center justify-between">
                <label htmlFor="showSecondsInTracker" className="text-slate-600 dark:text-slate-400">Показывать секунды в трекере:</label>
                <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" id="showSecondsInTracker" checked={appSettings.showSecondsInTracker} onChange={handleAppSettingsChange} className="sr-only peer" />
                    <div className="w-11 h-6 bg-slate-300 dark:bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                </label>
            </div>
             <div className="flex items-center justify-between">
                <label htmlFor="disableDeleteConfirmations" className="text-slate-600 dark:text-slate-400">Отключить подтверждения при удалении:</label>
                <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" id="disableDeleteConfirmations" checked={appSettings.disableDeleteConfirmations} onChange={handleAppSettingsChange} className="sr-only peer" />
                    <div className="w-11 h-6 bg-slate-300 dark:bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                </label>
            </div>
        </div>

        {/* Gamification Settings */}
        <div className="space-y-4 pt-4 border-t border-slate-300 dark:border-slate-700">
            <h2 className="text-2xl font-semibold">Настройки Геймификации</h2>
             <div className="flex items-center justify-between">
                <label htmlFor="enableGamification" className="text-slate-600 dark:text-slate-400">Включить геймификацию (Герой):</label>
                <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" id="enableGamification" checked={appSettings.enableGamification} onChange={handleAppSettingsChange} className="sr-only peer" />
                    <div className="w-11 h-6 bg-slate-300 dark:bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                </label>
            </div>
            {appSettings.enableGamification && (
                <>
                 <div className="flex items-center justify-between">
                    <label htmlFor="enableWeeklyBoss" className="text-slate-600 dark:text-slate-400">Включить еженедельного босса:</label>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" id="enableWeeklyBoss" checked={appSettings.enableWeeklyBoss} onChange={handleAppSettingsChange} className="sr-only peer" />
                        <div className="w-11 h-6 bg-slate-300 dark:bg-slate-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-600"></div>
                    </label>
                 </div>
                </>
            )}
        </div>
        
        {/* Pomodoro Settings */}
        <div className="space-y-4 pt-4 border-t border-slate-300 dark:border-slate-700">
            <h2 className="text-2xl font-semibold">Настройки Pomodoro</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-4">
                    <label htmlFor="work" className="text-slate-600 dark:text-slate-400 w-36">Работа (мин):</label>
                    <input type="number" id="work" value={pomodoroSettings.work} onChange={handlePomodoroChange} min="1" className="w-24 p-2 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600" />
                </div>
                <div className="flex items-center space-x-4">
                    <label htmlFor="shortBreak" className="text-slate-600 dark:text-slate-400 w-36">Короткий перерыв (мин):</label>
                    <input type="number" id="shortBreak" value={pomodoroSettings.shortBreak} onChange={handlePomodoroChange} min="1" className="w-24 p-2 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600" />
                </div>
                <div className="flex items-center space-x-4">
                    <label htmlFor="longBreak" className="text-slate-600 dark:text-slate-400 w-36">Длинный перерыв (мин):</label>
                    <input type="number" id="longBreak" value={pomodoroSettings.longBreak} onChange={handlePomodoroChange} min="1" className="w-24 p-2 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600" />
                </div>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-500 mt-2">Длинный перерыв после каждых 4 циклов работы.</p>
        </div>

        {/* Data Management */}
        <div className="space-y-4 pt-4 border-t border-slate-300 dark:border-slate-700">
          <h2 className="text-2xl font-semibold">Управление данными</h2>
          <p className="text-slate-600 dark:text-slate-400">Ваши данные хранятся локально в браузере. Вы можете их экспортировать для создания бэкапа или импортировать для восстановления.</p>
          <div className="flex flex-wrap gap-4">
             <button onClick={handleExport} className="px-4 py-2 bg-blue-600 rounded-lg hover:bg-blue-700 transition text-white">Экспорт данных</button>
             <input type="file" id="import-file" accept=".json" className="hidden" onChange={handleImport} />
             <label htmlFor="import-file" className="px-4 py-2 bg-green-600 rounded-lg hover:bg-green-700 transition cursor-pointer text-white">
                Импорт данных
             </label>
             <button onClick={onClearSessions} className="px-4 py-2 bg-orange-600 rounded-lg hover:bg-orange-700 transition text-white">Очистить сессии</button>
             <button onClick={handleResetData} className="px-4 py-2 bg-red-600 rounded-lg hover:bg-red-700 transition text-white">Сбросить все данные</button>
          </div>
           {appSettings.enableGamification && (
            <div className="flex flex-wrap gap-4 pt-4 border-t border-slate-300 dark:border-slate-600 mt-4">
                 <button onClick={onRerollQuests} disabled={character.gold < DAILY_QUEST_REROLL_COST} className="px-4 py-2 bg-purple-600 rounded-lg hover:bg-purple-700 transition text-white disabled:bg-slate-500 disabled:cursor-not-allowed">Сменить задания ({DAILY_QUEST_REROLL_COST} G)</button>
                 <button onClick={onCharacterReset} className="px-4 py-2 bg-yellow-600 rounded-lg hover:bg-yellow-700 transition text-white">Сбросить прогресс Героя</button>
            </div>
           )}
        </div>

      </div>
    </div>
  );
};

export default SettingsPage;
