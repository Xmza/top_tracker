


import React, { useState, useEffect, useRef } from 'react';
import { ISession } from '../../types';

interface SessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (session: ISession, index: number) => void;
  onDelete: (index: number) => void;
  sessionData: { session: ISession; index: number } | null;
}

const SessionModal: React.FC<SessionModalProps> = ({ isOpen, onClose, onSave, onDelete, sessionData }) => {
    const [name, setName] = useState('');
    const [date, setDate] = useState('');
    const [startTime, setStartTime] = useState('');
    const [endTime, setEndTime] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (sessionData) {
            const { session } = sessionData;
            setName(session.name);
            setDate(session.date);
            setStartTime(session.start.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).slice(0, 5));
            setEndTime(session.end.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).slice(0, 5));
        }
        if (isOpen) {
            setTimeout(() => {
                inputRef.current?.focus();
            }, 100);
        }
    }, [sessionData, isOpen]);

    const handleSubmit = () => {
        if (!name || !date || !startTime || !endTime || !sessionData) {
            alert("Заполните все поля.");
            return;
        }
        const start = new Date(`${date}T${startTime}`);
        const end = new Date(`${date}T${endTime}`);
        if (end <= start) {
            alert("Время окончания должно быть позже начала.");
            return;
        }
        onSave({ name, start, end, date }, sessionData.index);
        onClose();
    };

    const handleDelete = () => {
        if (sessionData && window.confirm('Удалить сессию?')) {
            onDelete(sessionData.index);
            onClose();
        }
    }

  if (!isOpen) return null;

  return (
    <div className="modal fixed inset-0 flex items-center justify-center">
      <div className="modal-content bg-slate-100 dark:bg-slate-800 rounded-xl shadow-2xl p-6 border border-blue-500">
        <h3 className="text-xl font-bold mb-4 text-blue-600 dark:text-blue-400">✏️ Изменить Сессию</h3>
        <label className="block text-sm font-medium mb-1">Название</label>
        <input ref={inputRef} type="text" value={name} onChange={e => setName(e.target.value)} className="w-full p-3 mb-4 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600" />
        <label className="block text-sm font-medium mb-1">Дата</label>
        <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full p-3 mb-4 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600" />
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium mb-1">Время начала</label>
            <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className="w-full p-3 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Время конца</label>
            <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className="w-full p-3 rounded-lg bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white border border-slate-300 dark:border-slate-600" />
          </div>
        </div>
        <div className="flex justify-between">
          <button onClick={handleDelete} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg">Удалить</button>
          <div className="flex space-x-3">
            <button onClick={onClose} className="px-4 py-2 bg-slate-500 hover:bg-slate-600 dark:bg-slate-600 dark:hover:bg-slate-500 text-white rounded-lg">Отмена</button>
            <button onClick={handleSubmit} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg">Сохранить</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SessionModal;