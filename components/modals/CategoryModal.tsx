


import React, { useState, useEffect, useRef } from 'react';
import { ICategory } from '../../types';
import { AVAILABLE_EMOJIS } from '../../constants';
import { minutesToHHMM, HHMMtoMinutes } from '../../utils/time';

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (category: Omit<ICategory, 'id'> & { id?: string }) => void;
  category: ICategory | null;
}

const CategoryModal: React.FC<CategoryModalProps> = ({ isOpen, onClose, onSave, category }) => {
  const [name, setName] = useState('');
  const [color, setColor] = useState('bg-blue-600');
  const [icon, setIcon] = useState('💡');
  const [dailyGoalTime, setDailyGoalTime] = useState(''); // Store as "HH:MM"
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
        if (category) {
          setName(category.name);
          setColor(category.color);
          setIcon(category.icon);
          setDailyGoalTime(minutesToHHMM(category.dailyGoalMinutes));
        } else {
          setName('');
          setColor('bg-blue-600');
          setIcon('💡');
          setDailyGoalTime('');
        }
        setTimeout(() => {
            inputRef.current?.focus();
        }, 100);
    }
  }, [category, isOpen]);

  const handleSubmit = () => {
    if (!name.trim()) {
      alert('Введите название категории.');
      return;
    }
    const goalMinutes = HHMMtoMinutes(dailyGoalTime);
    onSave({
      id: category?.id,
      name: name.trim(),
      color,
      icon,
      dailyGoalMinutes: goalMinutes > 0 ? goalMinutes : undefined
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal fixed inset-0 flex items-center justify-center">
      <div className="modal-content bg-slate-100 dark:bg-slate-800 rounded-xl shadow-2xl p-6 border border-green-500">
        <h3 className="text-xl font-bold mb-4 text-green-600 dark:text-green-400">{category ? '✏️ Изменить Категорию' : '➕ Добавить Категорию'}</h3>
        
        <label className="block text-sm font-medium mb-1">Название Категории</label>
        <input ref={inputRef} type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-3 mb-4 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600" placeholder="Например: Личный Проект" />
        
        <label className="block text-sm font-medium mb-1">Дневная цель (ЧЧ:ММ)</label>
        <input type="time" value={dailyGoalTime} onChange={(e) => setDailyGoalTime(e.target.value)} className="w-full p-3 mb-4 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600" placeholder="Например: 02:00 (необязательно)" />

        <label className="block text-sm font-medium mb-1">Цвет</label>
        <select value={color} onChange={(e) => setColor(e.target.value)} className="w-full p-3 mb-4 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600">
            <option value="bg-red-600" className="bg-red-600 text-white">Красный</option>
            <option value="bg-green-600" className="bg-green-600 text-white">Зеленый</option>
            <option value="bg-blue-600" className="bg-blue-600 text-white">Синий</option>
            <option value="bg-purple-600" className="bg-purple-600 text-white">Фиолетовый</option>
            <option value="bg-yellow-600" className="bg-yellow-600 text-white">Желтый</option>
            <option value="bg-pink-600" className="bg-pink-600 text-white">Розовый</option>
        </select>
        
        <label className="block text-sm font-medium mb-1">Иконка</label>
        <div className="flex flex-wrap gap-2 p-3 bg-slate-200 dark:bg-slate-700 rounded-lg mb-4 max-h-28 overflow-y-auto">
          {AVAILABLE_EMOJIS.map(emoji => (
            <button key={emoji} onClick={() => setIcon(emoji)} className={`text-2xl cursor-pointer hover:bg-slate-300 dark:hover:bg-slate-600 rounded p-1 transition ${icon === emoji ? 'ring-2 ring-blue-500' : ''}`}>
              {emoji}
            </button>
          ))}
        </div>
        
        <div className="flex justify-end space-x-3">
          <button onClick={onClose} className="px-4 py-2 bg-slate-500 hover:bg-slate-600 dark:bg-slate-600 dark:hover:bg-slate-500 text-white rounded-lg">Отмена</button>
          <button onClick={handleSubmit} className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg">Сохранить</button>
        </div>
      </div>
    </div>
  );
};

export default CategoryModal;