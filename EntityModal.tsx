import React from 'react';
import { X, Save } from 'lucide-react';
import { DoorOpen, Users, BookOpen, ShieldCheck } from 'lucide-react';

interface EntityModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  entityType: 'room' | 'class' | 'subject' | 'user' | null;
  formData: any;
  setFormData: (data: any) => void;
}

export function EntityModal({ isOpen, onClose, onSave, entityType, formData, setFormData }: EntityModalProps) {
  if (!isOpen || !entityType) return null;

  const getTitle = () => {
    switch (entityType) {
      case 'room': return 'Nova Sala';
      case 'class': return 'Nova Turma';
      case 'subject': return 'Nova Disciplina';
      case 'user': return 'Novo Usuario';
      default: return 'Novo Registro';
    }
  };

  const getIcon = () => {
    switch (entityType) {
      case 'room': return <DoorOpen size={20} />;
      case 'class': return <Users size={20} />;
      case 'subject': return <BookOpen size={20} />;
      case 'user': return <ShieldCheck size={20} />;
      default: return null;
    }
  };

  const handleSave = () => {
    if (!formData.name && !formData.username) {
      alert('Preencha o campo obrigatorio');
      return;
    }
    onSave();
    alert('Registro adicionado com sucesso');
  };

  return (
    <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 z-50">
      <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border dark:border-slate-700">
        <div className="bg-gradient-to-r from-cyan-600 to-indigo-700 p-6 text-white flex justify-between items-center">
          <div className="flex items-center gap-3">
            {getIcon()}
            <h2 className="text-base font-semibold uppercase tracking-wider">
              {getTitle()}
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
          {entityType === 'room' && (
            <>
              <div>
                <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">Nome da Sala</label>
                <input 
                  type="text" 
                  className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30" 
                  placeholder="Ex: Sala 101"
                  value={formData.name || ''} 
                  onChange={e => setFormData({ ...formData, name: e.target.value })} 
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">Tema / Tipo</label>
                <input 
                  type="text" 
                  className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30" 
                  placeholder="Ex: Informatica"
                  value={formData.theme || ''} 
                  onChange={e => setFormData({ ...formData, theme: e.target.value })} 
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">Capacidade</label>
                <input 
                  type="number" 
                  className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30" 
                  placeholder="Ex: 30"
                  value={formData.capacity || ''} 
                  onChange={e => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })} 
                />
              </div>
            </>
          )}

          {entityType === 'class' && (
            <>
              <div>
                <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">Nome da Turma</label>
                <input 
                  type="text" 
                  className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30" 
                  placeholder="Ex: 6 Ano A"
                  value={formData.name || ''} 
                  onChange={e => setFormData({ ...formData, name: e.target.value })} 
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">Serie / Ano</label>
                <input 
                  type="text" 
                  className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30" 
                  placeholder="Ex: 6 Ano"
                  value={formData.grade || ''} 
                  onChange={e => setFormData({ ...formData, grade: e.target.value })} 
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">Quantidade de Alunos</label>
                <input 
                  type="number" 
                  className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30" 
                  placeholder="Ex: 25"
                  value={formData.studentCount || ''} 
                  onChange={e => setFormData({ ...formData, studentCount: parseInt(e.target.value) || 0 })} 
                />
              </div>
            </>
          )}

          {entityType === 'subject' && (
            <>
              <div>
                <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">Nome da Disciplina</label>
                <input 
                  type="text" 
                  className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30" 
                  placeholder="Ex: Matematica"
                  value={formData.name || ''} 
                  onChange={e => setFormData({ ...formData, name: e.target.value })} 
                />
              </div>
            </>
          )}

          {entityType === 'user' && (
            <>
              <div>
                <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">Nome</label>
                <input 
                  type="text" 
                  className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30" 
                  placeholder="Ex: Joao Silva"
                  value={formData.name || ''} 
                  onChange={e => setFormData({ ...formData, name: e.target.value })} 
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">Usuario</label>
                <input 
                  type="text" 
                  className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30" 
                  placeholder="Ex: joao.silva"
                  value={formData.username || ''} 
                  onChange={e => setFormData({ ...formData, username: e.target.value })} 
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">Senha</label>
                <input 
                  type="password" 
                  className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30" 
                  placeholder="********"
                  value={formData.password || ''} 
                  onChange={e => setFormData({ ...formData, password: e.target.value })} 
                />
              </div>
              <div>
                <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">Perfil</label>
                <select 
                  className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30"
                  value={formData.role || 'Leitor'}
                  onChange={e => setFormData({ ...formData, role: e.target.value })}
                >
                  <option value="Leitor">Leitor</option>
                  <option value="Editor">Editor</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
            </>
          )}

          <button 
            onClick={handleSave}
            className="w-full bg-cyan-600 hover:bg-cyan-500 text-white py-4 rounded-2xl font-semibold text-base tracking-wide flex items-center justify-center gap-2 shadow-xl shadow-cyan-900/20 transition-all hover:scale-[1.01]"
          >
            <Save size={18} /> Salvar
          </button>
        </div>
      </div>
    </div>
  );
}
