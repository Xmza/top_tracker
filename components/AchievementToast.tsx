
import React from 'react';
import { IAchievement } from '../types';

interface AchievementToastProps {
  achievement: IAchievement;
}

const AchievementToast: React.FC<AchievementToastProps> = ({ achievement }) => {
  return (
    <div className="bg-slate-200 dark:bg-slate-800 border border-yellow-500 rounded-xl shadow-lg p-4 flex items-center space-x-4 animate-fade-in-right w-64">
      <div className="text-4xl">{achievement.icon}</div>
      <div>
        <p className="font-bold text-yellow-500 dark:text-yellow-400">Достижение получено!</p>
        <p className="text-sm text-slate-800 dark:text-white">{achievement.name}</p>
      </div>
    </div>
  );
};

export default AchievementToast;