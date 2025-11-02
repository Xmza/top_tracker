


import React, { useState, useEffect, useRef } from 'react';
import { ITask, Priority, IRecurrenceRule } from '../../types';
import { DAYS_OF_WEEK } from '../../constants';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (task: Omit<ITask, 'id'> & { id?: number }) => void;
  task: ITask | null;
  defaults: {
    day?: string;
    group?: Priority;
    weekOffset?: number;
  };
  defaultPrioritySetting: Priority;
}

const TaskModal: React.FC<TaskModalProps> = ({ isOpen, onClose, onSave, task, defaults, defaultPrioritySetting }) => {
  const [name, setName] = useState('');
  const [priority, setPriority] = useState<Priority>('Средний');
  const [isRecurring, setIsRecurring] = useState(false);
  const [frequency, setFrequency] = useState<'daily' | 'weekly'>('daily');
  const [selectedDays, setSelectedDays] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
        if (task) {
          setName(task.name);
          setPriority(task.priority);
          setIsRecurring(!!task.recurrence);
          setFrequency(task.recurrence?.frequency || 'daily');
          setSelectedDays(task.recurrence?.days || []);
        } else {
          setName('');
          setPriority(defaults.group || defaultPrioritySetting);
          setIsRecurring(false);
          setFrequency('daily');
          setSelectedDays(defaults.day ? [defaults.day] : []);
        }
        setTimeout(() => {
            inputRef.current?.focus();
        }, 100);
    }
  }, [task, isOpen, defaults, defaultPrioritySetting]);

  const toggleDay = (day: string) => {
    setSelectedDays(prev => 
        prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]
    );
  };

  const handleSubmit = () => {
    if (!name.trim()) {
      alert('Введите название задачи.');
      return;
    }

    let recurrenceRule: IRecurrenceRule | undefined;
    if (isRecurring) {
        if (frequency === 'weekly' && selectedDays.length === 0) {
            alert('Пожалуйста, выберите хотя бы один день для еженедельного повторения.');
            return;
        }
        recurrenceRule = {
            frequency: frequency,
            days: frequency === 'weekly' ? selectedDays : [],
        };
    }

    const savedTaskData: any = {
        id: task?.id,
        name: name.trim(),
        priority,
        recurrence: recurrenceRule,
    };
    
    if (isRecurring) {
        savedTaskData.status = 'active';
        savedTaskData.day = undefined;
        savedTaskData.weekOffset = undefined;
        savedTaskData.priorityGroup = undefined;
    } else {
        if (task) {
            if (task.recurrence) {
                savedTaskData.status = 'archive';
                savedTaskData.priorityGroup = priority;
                savedTaskData.day = undefined;
                savedTaskData.weekOffset = undefined;
            } else {
                savedTaskData.status = task.status;
                savedTaskData.day = task.day;
                savedTaskData.weekOffset = task.weekOffset;
                savedTaskData.priorityGroup = task.status === 'archive' ? priority : undefined;
            }
        } else {
            savedTaskData.status = defaults.day ? 'active' : 'archive';
            savedTaskData.day = defaults.day;
            savedTaskData.weekOffset = defaults.weekOffset;
            savedTaskData.priorityGroup = defaults.group;
            if (savedTaskData.status === 'archive') {
                savedTaskData.priorityGroup = priority;
            }
        }
    }
    
    onSave(savedTaskData);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="modal fixed inset-0 flex items-center justify-center">
      <div className="modal-content bg-slate-100 dark:bg-slate-800 rounded-xl shadow-2xl p-6 border border-blue-500">
        <h3 className="text-xl font-bold mb-4 text-blue-600 dark:text-blue-400">{task ? '✏️ Изменить Задачу' : '➕ Добавить Задачу'}</h3>
        
        <label className="block text-sm font-medium mb-1">Название задачи</label>
        <input ref={inputRef} type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full p-3 mb-4 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600" placeholder="Название задачи" />
        
        <label className="block text-sm font-medium mb-1">Приоритет</label>
        <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)} className="w-full p-3 mb-4 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600">
          <option value="Высокий">Высокий</option>
          <option value="Средний">Средний</option>
          <option value="Низкий">Низкий</option>
        </select>

        <div className="flex items-center justify-between mb-4">
            <label htmlFor="isRecurring" className="text-sm font-medium">Сделать задачу повторяющейся</label>
            <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" id="isRecurring" checked={isRecurring} onChange={(e) => setIsRecurring(e.target.checked)} disabled={!!defaults.group} className="sr-only peer" />
                <div className="w-11 h-6 bg-slate-300 dark:bg-slate-600 rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
            </label>
        </div>
        
        {isRecurring && (
          <div className="p-3 bg-slate-200 dark:bg-slate-700 rounded-lg mb-4">
            <div className="flex space-x-4 mb-3">
              <label className="flex items-center space-x-2 cursor-pointer"><input type="radio" name="frequency" value="daily" checked={frequency === 'daily'} onChange={() => setFrequency('daily')} className="form-radio text-blue-600" /> <span>Ежедневно</span></label>
              <label className="flex items-center space-x-2 cursor-pointer"><input type="radio" name="frequency" value="weekly" checked={frequency === 'weekly'} onChange={() => setFrequency('weekly')} className="form-radio text-blue-600" /> <span>Еженедельно</span></label>
            </div>
            {frequency === 'weekly' && (
              <div>
                <p className="text-sm font-medium mb-2">Дни повторения:</p>
                <div className="flex flex-wrap gap-2">
                  {DAYS_OF_WEEK.map(day => (
                    <button key={day} onClick={() => toggleDay(day)} className={`recurrence-day-btn ${selectedDays.includes(day) ? 'selected' : ''}`}>{day.slice(0,2)}</button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex justify-end space-x-3">
          <button onClick={onClose} className="px-4 py-2 bg-slate-500 hover:bg-slate-600 dark:bg-slate-600 dark:hover:bg-slate-500 text-white rounded-lg">Отмена</button>
          <button onClick={handleSubmit} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg">Сохранить</button>
        </div>
      </div>
    </div>
  );
};

export default TaskModal;