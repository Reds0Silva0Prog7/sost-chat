import React from 'react';
import { X, Save, BookOpen, User, Users } from 'lucide-react';

interface ScheduleEntryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entry: any) => void;
  entry: any;
  setEntry: (entry: any) => void;
  rooms: any[];
  classes: any[];
  subjects: any[];
  teachers: any[];
  days: string[];
  slots: any[];
}

export function ScheduleEntryModal({ 
  isOpen, 
  onClose, 
  onSave, 
  entry, 
  setEntry, 
  rooms, 
  classes, 
  subjects, 
  teachers,
  days,
  slots 
}: ScheduleEntryModalProps) {
  if (!isOpen) return null;

  const handleSave = () => {
    if (!entry.day || !entry.slot || !entry.roomId || !entry.classId || !entry.subjectId) {
      alert('Preencha todos os campos obrigatórios');
      return;
    }
    onSave(entry);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border dark:border-slate-700">
        <div className="bg-gradient-to-r from-cyan-600 to-indigo-700 p-6 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            <BookOpen size={20} />
            <h2 className="text-base font-semibold uppercase tracking-wider">
              Nova Aula
            </h2>
          </div>
          <button 
            onClick={onClose} 
            className="text-white/70 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">Dia da Semana *</label>
            <select 
              className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30"
              value={entry.day || ''}
              onChange={e => setEntry({ ...entry, day: e.target.value })}
            >
              <option value="">Selecione...</option>
              {days.map(d => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">Horário *</label>
            <select 
              className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30"
              value={entry.slot || ''}
              onChange={e => setEntry({ ...entry, slot: e.target.value })}
            >
              <option value="">Selecione...</option>
              {slots.map(s => (
                <option key={s.id} value={s.id}>{s.id}a Aula ({s.time})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">Sala *</label>
            <select 
              className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30"
              value={entry.roomId || ''}
              onChange={e => setEntry({ ...entry, roomId: e.target.value })}
            >
              <option value="">Selecione...</option>
              {rooms.map(r => (
                <option key={r.id} value={r.id}>{r.name} ({r.theme})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">Turma *</label>
            <select 
              className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30"
              value={entry.classId || ''}
              onChange={e => setEntry({ ...entry, classId: e.target.value })}
            >
              <option value="">Selecione...</option>
              {classes.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">Disciplina *</label>
            <select 
              className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30"
              value={entry.subjectId || ''}
              onChange={e => setEntry({ ...entry, subjectId: e.target.value })}
            >
              <option value="">Selecione...</option>
              {subjects.map(s => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">Professor</label>
            <select 
              className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30"
              value={entry.teacherId || ''}
              onChange={e => setEntry({ ...entry, teacherId: e.target.value })}
            >
              <option value="">Selecione...</option>
              {teachers.map(t => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>

          <button 
            onClick={handleSave}
            className="w-full bg-cyan-600 hover:bg-cyan-500 text-white py-4 rounded-2xl font-semibold text-base tracking-wide flex items-center justify-center gap-2 shadow-xl shadow-cyan-900/20 transition-all hover:scale-[1.01]"
          >
            <Save size={18} /> Salvar Aula
          </button>
        </div>
      </div>
    </div>
  );
}
