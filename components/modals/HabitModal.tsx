

import React, { useState, useEffect, useRef } from 'react';
import { IHabit } from '../../types';
import { AVAILABLE_EMOJIS } from '../../constants';

interface HabitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (habit: Omit<IHabit, 'id' | 'creationDate' | 'completedDates'> & { id?: string }) => void;
  habit: IHabit | null;
}

const colors = ['bg-red-500', 'bg-green-500', 'bg-blue-500', 'bg-purple-500', 'bg-yellow-500', 'bg-pink-500', 'bg-orange-500', 'bg-teal-500'];

const HabitModal: React.FC<HabitModalProps> = ({ isOpen, onClose, onSave, habit }) => {
  const [name, setName] = useState('');
  const [color, setColor] = useState('bg-blue-500');
  const [icon, setIcon] = useState('💡');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
        if (habit) {
          setName(habit.name);
          setColor(habit.color);
          setIcon(habit.icon);
        } else {
          setName('');
          setColor('bg-blue-500');
          setIcon('💡');
        }
        setTimeout(() => {
            inputRef.current?.focus();
        }, 100);
    }
  }, [habit, isOpen]);

  const handleSubmit = () => {
    if (!name.trim()) {
      alert('Введите название привычки.');
      return;
    }
    onSave({
      id: habit?.id,
      name: name.trim(),
      color,
      icon,
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal fixed inset-0 flex items-center justify-center">
      <div className="modal-content bg-slate-100 dark:bg-slate-800 rounded-xl shadow-2xl p-6 border border-green-500">
        <h3 className="text-xl font-bold mb-4 text-green-600 dark:text-green-400">{habit ? '✏️ Изменить Привычку' : '➕ Добавить Привычку'}</h3>
        
        <label className="block text-sm font-medium mb-1">Название</label>
        <input ref={inputRef} type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-3 mb-4 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600" placeholder="Например: Делать зарядку" />
        
        <label className="block text-sm font-medium mb-2">Цвет</label>
        <div className="flex flex-wrap gap-2 mb-4">
            {colors.map(c => (
                <button key={c} onClick={() => setColor(c)} className={`w-8 h-8 rounded-full ${c} ${color === c ? 'ring-2 ring-offset-2 ring-offset-slate-100 dark:ring-offset-slate-800 ring-white' : ''}`}></button>
            ))}
        </div>
        
        <label className="block text-sm font-medium mb-1">Иконка</label>
        <div className="flex flex-wrap gap-2 p-3 bg-slate-200 dark:bg-slate-700 rounded-lg mb-4 max-h-32 overflow-y-auto">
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

export default HabitModal;