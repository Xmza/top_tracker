


import React, { useState, useEffect, useRef } from 'react';
import { IGoal } from '../../types';

interface GoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (goal: Omit<IGoal, 'id'> & { id?: number }) => void;
  goal: IGoal | null;
}

const GoalModal: React.FC<GoalModalProps> = ({ isOpen, onClose, onSave, goal }) => {
  const [name, setName] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
        if (goal) {
          setName(goal.name);
        } else {
          setName('');
        }
        setTimeout(() => {
            inputRef.current?.focus();
        }, 100);
    }
  }, [goal, isOpen]);

  const handleSubmit = () => {
    if (!name.trim()) {
      alert('Введите название цели.');
      return;
    }
    onSave({
      id: goal?.id,
      name: name.trim(),
      weekOffset: goal?.weekOffset ?? 0, // Should be updated by parent
    });
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal fixed inset-0 flex items-center justify-center">
      <div className="modal-content bg-slate-100 dark:bg-slate-800 rounded-xl shadow-2xl p-6 border border-purple-500">
        <h3 className="text-xl font-bold mb-4 text-purple-600 dark:text-purple-400">{goal ? '✏️ Изменить Цель' : '➕ Добавить Цель'}</h3>
        <input
          ref={inputRef}
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Введите цель"
          className="w-full p-3 mb-4 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600 focus:border-purple-500 focus:ring-purple-500"
        />
        <div className="flex justify-end space-x-3">
          <button onClick={onClose} className="px-4 py-2 bg-slate-500 hover:bg-slate-600 dark:bg-slate-600 dark:hover:bg-slate-500 text-white rounded-lg">Отмена</button>
          <button onClick={handleSubmit} className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg">Сохранить</button>
        </div>
      </div>
    </div>
  );
};

export default GoalModal;