

import React, { useState, useEffect, useCallback } from 'react';
import { PomodoroSettings } from '../../types';

interface PomodoroModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: PomodoroSettings;
  onCycleComplete: () => void;
}

type Mode = 'work' | 'shortBreak' | 'longBreak';

const PomodoroModal: React.FC<PomodoroModalProps> = ({ isOpen, onClose, settings, onCycleComplete }) => {
  const [mode, setMode] = useState<Mode>('work');
  const [time, setTime] = useState(settings.work * 60);
  const [isActive, setIsActive] = useState(false);
  const [cycles, setCycles] = useState(0);

  const resetTimer = useCallback((newMode: Mode, resetCycles = false) => {
    setIsActive(false);
    setMode(newMode);
    if(resetCycles) setCycles(0);
    switch (newMode) {
      case 'work':
        setTime(settings.work * 60);
        break;
      case 'shortBreak':
        setTime(settings.shortBreak * 60);
        break;
      case 'longBreak':
        setTime(settings.longBreak * 60);
        break;
    }
  }, [settings]);

  useEffect(() => {
    resetTimer('work', true);
  }, [settings, resetTimer, isOpen]);
  
  useEffect(() => {
    let interval: number | null = null;
    if (isActive && time > 0) {
      interval = window.setInterval(() => {
        setTime(t => t - 1);
      }, 1000);
    } else if (isActive && time === 0) {
        new Audio("https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg").play();
      if (mode === 'work') {
        onCycleComplete();
        const newCycles = cycles + 1;
        setCycles(newCycles);
        if (newCycles % 4 === 0) {
          resetTimer('longBreak');
        } else {
          resetTimer('shortBreak');
        }
      } else {
        resetTimer('work');
      }
    }
    return () => {
      if (interval) window.clearInterval(interval);
    };
  }, [isActive, time, mode, cycles, resetTimer, onCycleComplete]);

  if (!isOpen) return null;

  const formatDisplayTime = (seconds: number) => {
    const m = String(Math.floor(seconds / 60)).padStart(2, '0');
    const s = String(seconds % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="modal fixed inset-0 flex items-center justify-center" onClick={onClose}>
      <div className="bg-slate-100 dark:bg-slate-800 rounded-xl shadow-2xl p-6 border border-red-500 max-w-sm w-full" onClick={e => e.stopPropagation()}>
        <h3 className="text-xl font-bold mb-4 text-red-600 dark:text-red-400">🍅 Pomodoro Таймер</h3>
        <div className="text-center">
          <div className="text-5xl font-bold text-slate-800 dark:text-white mb-4">{formatDisplayTime(time)}</div>
          <div className="flex justify-center space-x-3">
            <button onClick={() => setIsActive(!isActive)} className={`px-4 py-2 rounded-lg text-white ${isActive ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'}`}>
              {isActive ? 'Пауза' : 'Старт'}
            </button>
            <button onClick={() => resetTimer('work', true)} className="px-4 py-2 bg-slate-500 hover:bg-slate-600 dark:bg-slate-600 dark:hover:bg-slate-700 text-white rounded-lg">Сброс</button>
          </div>
        </div>
        <div className="mt-4 text-xs text-slate-500 dark:text-slate-400 text-center">
            {mode === 'work' ? 'Время работать!' : 'Время отдыхать!'} (Цикл: {cycles})
        </div>
      </div>
    </div>
  );
};

export default PomodoroModal;
