{/* Professores Panel */}
{activeTab === 'professores' && isAdmin && (
  <div className="space-y-6">
    <div className="flex justify-between items-center">
      <div>
        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
          Total: {state.teachers?.length || 0} professor(es) cadastrado(s)
        </p>
      </div>
      <button 
        onClick={() => { setEditingTeacher(null); setIsTeacherModalOpen(true); }} 
        className="bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-3 rounded-xl text-sm font-semibold shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
      >
        <Plus size={16} /> Novo Professor
      </button>
    </div>
    
    {(!state.teachers || state.teachers.length === 0) ? (
      <div className="bg-white dark:bg-slate-800 py-16 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-700 text-center">
        <UserCog size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
        <p className="text-sm font-medium text-slate-500">Nenhum professor cadastrado</p>
        <p className="text-xs text-slate-400 mt-1">Clique em "Novo Professor" para adicionar</p>
      </div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {state.teachers.map((teacher: Teacher) => (
          <div 
            key={teacher.id} 
            className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold text-lg">
                  {teacher.name?.charAt(0).toUpperCase() || 'P'}
                </div>
                <div>
                  <h3 className="font-semibold text-base text-slate-800 dark:text-white">{teacher.name}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{teacher.email}</p>
                </div>
              </div>
            </div>
            
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                <BookOpen size={14} className="text-cyan-500" />
                <span>{teacher.subjects?.length || 0} disciplina(s)</span>
              </div>
              {teacher.workload && (
                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <Clock size={14} className="text-cyan-500" />
                  <span>{teacher.workload} aulas/semana</span>
                </div>
              )}
              {teacher.formation && (
                <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <GraduationCap size={14} className="text-cyan-500" />
                  <span className="truncate">{teacher.formation}</span>
                </div>
              )}
            </div>
            
            <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700 flex gap-2">
              <button 
                onClick={() => { setEditingTeacher(teacher); setIsTeacherModalOpen(true); }} 
                className="flex-1 py-2 px-3 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg text-sm font-medium hover:bg-cyan-50 dark:hover:bg-cyan-900/20 transition-colors flex items-center justify-center gap-2"
              >
                <Pencil size={14} /> Editar
              </button>
              <button 
                onClick={() => {
                  if (confirm(`Excluir o professor ${teacher.name}?`)) {
                    setState(prev => ({
                      ...prev,
                      teachers: prev.teachers.filter(t => t.id !== teacher.id)
                    }));
                  }
                }} 
                className="py-2 px-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
              >
                <Trash2 size={14} />
              </button>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
)}
