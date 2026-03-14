import React from 'react';
import { X, Save, Trash2, User, Mail, Phone, BookOpen, Clock, GraduationCap, FileText } from 'lucide-react';
import { Teacher, Subject } from './types';

interface TeacherModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (teacher: Teacher) => void;
  onDelete?: (id: string) => void;
  teacher?: Teacher | null;
  subjects: Subject[];
  mode: 'add' | 'edit';
}

export function TeacherModal({ isOpen, onClose, onSave, onDelete, teacher, subjects, mode }: TeacherModalProps) {
  const [formData, setFormData] = React.useState<Partial<Teacher>>({
    name: '',
    email: '',
    phone: '',
    subjects: [],
    workload: 20,
    formation: '',
    observations: '',
  });

  React.useEffect(() => {
    if (teacher && mode === 'edit') {
      setFormData(teacher);
    } else {
      setFormData({
        name: '',
        email: '',
        phone: '',
        subjects: [],
        workload: 20,
        formation: '',
        observations: '',
      });
    }
  }, [teacher, mode, isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name?.trim()) {
      alert('Nome é obrigatório');
      return;
    }
    if (formData.subjects?.length === 0) {
      alert('Selecione pelo menos uma disciplina');
      return;
    }
    onSave(formData as Teacher);
  };

  const toggleSubject = (subjectId: string) => {
    setFormData(prev => ({
      ...prev,
      subjects: prev.subjects?.includes(subjectId)
        ? prev.subjects.filter(id => id !== subjectId)
        : [...(prev.subjects || []), subjectId]
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border dark:border-slate-700 max-h-[90vh] flex flex-col">
        <div className="bg-gradient-to-r from-cyan-600 to-indigo-700 p-6 text-white flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            <User size={20} />
            <h2 className="text-base font-semibold uppercase tracking-wider">
              {mode === 'add' ? 'Novo Professor' : 'Editar Professor'}
            </h2>
          </div>
          <button 
            onClick={onClose} 
            className="text-white/70 hover:text-white transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          {/* Nome */}
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">
              Nome Completo *
            </label>
            <div className="relative">
              <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30" 
                placeholder="Ex: Prof. João Silva"
                value={formData.name || ''} 
                onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} 
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">
              E-mail
            </label>
            <div className="relative">
              <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="email" 
                className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30" 
                placeholder="Ex: joao@escola.com"
                value={formData.email || ''} 
                onChange={e => setFormData(p => ({ ...p, email: e.target.value }))} 
              />
            </div>
          </div>

          {/* Telefone */}
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">
              Telefone
            </label>
            <div className="relative">
              <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30" 
                placeholder="Ex: (11) 99999-0001"
                value={formData.phone || ''} 
                onChange={e => setFormData(p => ({ ...p, phone: e.target.value }))} 
              />
            </div>
          </div>

          {/* Formação */}
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">
              <GraduationCap size={14} className="inline mr-1" />
              Formação Acadêmica
            </label>
            <input 
              type="text" 
              className="w-full px-4 py-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30" 
              placeholder="Ex: Licenciatura em Matemática"
              value={formData.formation || ''} 
              onChange={e => setFormData(p => ({ ...p, formation: e.target.value }))} 
            />
          </div>

          {/* Carga Horária */}
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">
              <Clock size={14} className="inline mr-1" />
              Carga Horária Semanal (aulas)
            </label>
            <input 
              type="number" 
              min={1}
              max={50}
              className="w-full px-4 py-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30" 
              placeholder="Ex: 20"
              value={formData.workload || ''} 
              onChange={e => setFormData(p => ({ ...p, workload: parseInt(e.target.value) || 0 }))} 
            />
          </div>

          {/* Disciplinas */}
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">
              <BookOpen size={14} className="inline mr-1" />
              Disciplinas *
            </label>
            <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto p-2 bg-slate-50 dark:bg-slate-700 rounded-xl">
              {subjects.map(subject => (
                <button
                  key={subject.id}
                  type="button"
                  onClick={() => toggleSubject(subject.id)}
                  className={`
                    px-3 py-2 rounded-lg text-sm font-medium text-left transition-all
                    ${formData.subjects?.includes(subject.id)
                      ? 'bg-cyan-600 text-white'
                      : 'bg-white dark:bg-slate-600 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-500'}
                  `}
                >
                  {formData.subjects?.includes(subject.id) && <span className="mr-1">✓</span>}
                  {subject.name}
                </button>
              ))}
            </div>
          </div>

          {/* Observações */}
          <div>
            <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">
              <FileText size={14} className="inline mr-1" />
              Observações
            </label>
            <textarea 
              className="w-full px-4 py-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30 resize-none" 
              rows={2}
              placeholder="Observações adicionais..."
              value={formData.observations || ''} 
              onChange={e => setFormData(p => ({ ...p, observations: e.target.value }))} 
            />
          </div>

          {/* Botões */}
          <div className="flex gap-3 pt-4 shrink-0">
            {mode === 'edit' && onDelete && teacher && (
              <button 
                type="button"
                onClick={() => {
                  if (confirm('Excluir este professor?')) {
                    onDelete(teacher.id);
                  }
                }}
                className="px-4 py-4 bg-red-500 text-white rounded-xl font-semibold flex items-center gap-2 hover:bg-red-600 transition-colors"
              >
                <Trash2 size={18} /> Excluir
              </button>
            )}
            <button 
              type="submit"
              className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white py-4 rounded-xl font-semibold text-base tracking-wide flex items-center justify-center gap-2 shadow-xl shadow-cyan-900/20 transition-all hover:scale-[1.01]"
            >
              <Save size={18} /> Salvar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
