import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  LayoutDashboard, Calendar, DoorOpen, Users, BookOpen, Plus, Printer,
  Trash2, AlertTriangle, Sparkles, LogOut, School, ShieldCheck, BrainCircuit,
  Moon, Sun, Download, Upload, Database, Check, FileX, Eraser, Clock,
  Bell, Info, RefreshCw, Pencil, Image, History, X, Save, Eye, EyeOff,
  UserCog, ChevronRight, ChevronLeft, Menu, X as XIcon, CheckCircle, AlertCircle, Info as InfoIcon,
  Phone
} from 'lucide-react';
import { AppState, DayOfWeek, ScheduleEntry, User, Role, AuditEntry, LessonSlot, LoginLog, SiteMedia, Teacher } from './types';
import { INITIAL_ROOMS, INITIAL_CLASSES, INITIAL_SUBJECTS, INITIAL_USERS, INITIAL_TEACHERS, INITIAL_TEACHER_ASSIGNMENTS, DAYS, LESSON_SLOTS, DEFAULT_SITE_MEDIA } from './constants';
import { getSmartSuggestions, AISuggestion } from './localAIService';
import { openPrintWindow } from './PrintSchedule';
import { ToastContainer, useToast } from './Toast';
import { EntityModal } from './EntityModal';
import { ScheduleEntryModal } from './ScheduleEntryModal';
import { TeacherModal } from './TeacherModal';

const API_URL = '/api/schedule-data';

async function fetchServerData(): Promise<AppState | null> {
  try {
    const res = await fetch(API_URL);
    if (res.ok) return await res.json();
  } catch (e) { console.error('Fetch server data:', e); }
  return null;
}

async function saveServerData(data: AppState): Promise<boolean> {
  try {
    const res = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    return res.ok;
  } catch (e) { 
    console.log('Servidor nao disponivel - dados salvos localmente');
    return true; 
  }
  return true;
}

function generateId() { return Math.random().toString(36).substring(2, 11); }

function nowStrings() {
  const d = new Date();
  return {
    timestamp: d.toLocaleString('pt-BR'),
    date: d.toLocaleDateString('pt-BR'),
    time: d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
  };
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => resolve(e.target?.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

type TabType = 'painel' | 'horarios' | 'salas' | 'turmas' | 'disciplinas' | 'usuarios' | 'acessos' | 'config' | 'midia' | 'professores';

export default function App() {
  // Toast hook para notificações
  const { toasts, addToast, dismissToast } = useToast();

  const [isLogged, setIsLogged]       = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loginForm, setLoginForm]     = useState({ username: '', password: '' });
  const [loginError, setLoginError]   = useState('');
  const [showPwd, setShowPwd]         = useState(false);

  // Force dark mode always
  const [isDarkMode] = useState(() => true);
  const [activeTab, setActiveTab]     = useState<TabType>('painel');
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(
    (localStorage.getItem('sost_selected_day') as DayOfWeek) || DayOfWeek.SEG
  );
  const [activeLevel, setActiveLevel] = useState<'Fundamental' | 'Medio'>(
    (localStorage.getItem('sost_active_level') === 'Medio' || localStorage.getItem('sost_active_level') === 'Médio') ? 'Medio' : 'Fundamental'
  );

  const [isLoading, setIsLoading]     = useState(true);
  const [isSyncing, setIsSyncing]     = useState(false);
  const [saveStatus, setSaveStatus]   = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const getDefaultState = (): AppState => ({
    rooms: INITIAL_ROOMS,
    classes: INITIAL_CLASSES,
    subjects: INITIAL_SUBJECTS,
    users: INITIAL_USERS,
    teachers: INITIAL_TEACHERS,
    teacherAssignments: INITIAL_TEACHER_ASSIGNMENTS,
    schedule: [],
    lessonSlots: LESSON_SLOTS.map(s => ({ ...s, isIntervalAfter: s.id === 4 || s.id === 6 })),
    loginLogs: [],
    siteMedia: { ...DEFAULT_SITE_MEDIA },
  });

  const [state, setState]             = useState<AppState>(getDefaultState);

  const [isAddModalOpen, setIsAddModalOpen]         = useState(false);
  const [isEntityModalOpen, setIsEntityModalOpen]   = useState<{ type: 'room' | 'class' | 'subject' | 'user' | null }>({ type: null });
  const [isEditUserModalOpen, setIsEditUserModalOpen] = useState(false);
  const [editingUser, setEditingUser]               = useState<User | null>(null);
  const [newEntry, setNewEntry]                     = useState<Partial<ScheduleEntry>>({});
  const [entityForm, setEntityForm]                 = useState<any>({ role: 'Leitor' });
  const [editUserForm, setEditUserForm]             = useState<Partial<User & { newPassword: string }>>({});

  const [isAIModalOpen, setIsAIModalOpen]   = useState(false);
  const [aiLessonsCount, setAiLessonsCount] = useState(2);
  const [aiSuggestions, setAiSuggestions]   = useState<AISuggestion[]>([]);
  const [isAiLoading, setIsAiLoading]       = useState(false);

const [mediaForm, setMediaForm] = useState<SiteMedia>({ ...DEFAULT_SITE_MEDIA });
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Teacher modal state
  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);

  const fileInputRef      = useRef<HTMLInputElement>(null);
  const logoInputRef      = useRef<HTMLInputElement>(null);
  const bgInputRef        = useRef<HTMLInputElement>(null);
  const isInitialLoad     = useRef(true);

  useEffect(() => {
    (async () => {
      setIsLoading(true);
      const serverData = await fetchServerData();
      if (serverData) {
        if (!serverData.loginLogs)  serverData.loginLogs = [];
        if (!serverData.siteMedia)  serverData.siteMedia = { ...DEFAULT_SITE_MEDIA };
        setState(serverData);
        setMediaForm(serverData.siteMedia);
      } else {
        const raw = localStorage.getItem('sost_v20_data');
        if (raw) {
          const parsed: AppState = JSON.parse(raw);
          if (!parsed.loginLogs) parsed.loginLogs = [];
          if (!parsed.siteMedia) parsed.siteMedia = { ...DEFAULT_SITE_MEDIA };
          setState(parsed);
          setMediaForm(parsed.siteMedia);
          await saveServerData(parsed);
        }
      }
      setIsLoading(false);
      isInitialLoad.current = false;
    })();
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('sost_session');
    if (saved) {
      setCurrentUser(JSON.parse(saved));
      setIsLogged(true);
    }
  }, []);

  useEffect(() => {
    if (isDarkMode) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
    localStorage.setItem('sost_dark_mode', isDarkMode.toString());
  }, [isDarkMode]);

  useEffect(() => {
    if (isInitialLoad.current) return;
    localStorage.setItem('sost_v20_data', JSON.stringify(state));
    localStorage.setItem('sost_selected_day', selectedDay);
    localStorage.setItem('sost_active_level', activeLevel);
    setSaveStatus('saving');
    const syncToServer = async () => {
      setIsSyncing(true);
      const ok = await saveServerData(state);
      setIsSyncing(false);

      setSaveStatus('saved');

      setTimeout(() => setSaveStatus('idle'), 2500);
    };
    const timer = setTimeout(syncToServer, 600);
    return () => clearTimeout(timer);
  }, [state, selectedDay, activeLevel]);

  const isAdmin  = currentUser?.role === 'Admin';
  const canEdit  = currentUser?.role === 'Admin' || currentUser?.role === 'Editor';

  const visibleSlots = useMemo<LessonSlot[]>(() => {
    const slots = (state.lessonSlots || LESSON_SLOTS) as LessonSlot[];
    return activeLevel === 'Fundamental' ? slots : slots.slice(0, 6);
  }, [activeLevel, state.lessonSlots]);

  const systemAlerts = useMemo(() => {
    const alerts: { type: 'error' | 'warning' | 'info'; msg: string; desc: string }[] = [];
    state.schedule.forEach((s1, idx) => {
      state.schedule.slice(idx + 1).forEach(s2 => {
        if (s1.day === s2.day && s1.slot === s2.slot && s1.classId === s2.classId) {
          const className = state.classes.find(c => c.id === s1.classId)?.name;
          alerts.push({ type: 'error', msg: `Conflito de Turma: ${className}`, desc: `A turma esta em duas salas ao mesmo tempo - ${s1.day}, ${s1.slot}a aula.` });
        }
      });
    });
    state.schedule.forEach(s => {
      const room = state.rooms.find(r => r.id === s.roomId);
      const cls  = state.classes.find(c => c.id === s.classId);
      if (room && cls && room.capacity < cls.studentCount)
        alerts.push({ type: 'warning', msg: `Lotacao: ${room.name}`, desc: `Cap. ${room.capacity} para ${cls.studentCount} alunos de ${cls.name}.` });
    });
    if (state.schedule.length === 0)
      alerts.push({ type: 'info', msg: 'Cronograma Vazio', desc: 'Nenhuma aula vinculada para esta semana.' });
    return alerts;
  }, [state]);

  const getConflictInfo = (entry: ScheduleEntry) => {
    const conflicts: string[] = [];
    if (state.schedule.find(s => s.id !== entry.id && s.day === entry.day && s.slot === entry.slot && s.classId === entry.classId))
      conflicts.push('Turma Ocupada');
    const room = state.rooms.find(r => r.id === entry.roomId);
    const cls  = state.classes.find(c => c.id === entry.classId);
    if (room && cls && room.capacity < cls.studentCount) conflicts.push('Lotacao Excedida');
    return conflicts;
  };

  const recordLogin = useCallback((user: User | null, success: boolean, username: string) => {
    const { timestamp, date, time } = nowStrings();
    const log: LoginLog = {
      id: generateId(),
      userId:   user?.id   || '',
      userName: user?.name || username,
      username,
      role:     user?.role || '',
      timestamp, date, time, success,
      failReason: success ? undefined : 'Usuario ou senha invalidos',
    };
    setState(prev => ({ ...prev, loginLogs: [log, ...prev.loginLogs].slice(0, 500) }));
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = state.users.find(u => u.username === loginForm.username && u.password === loginForm.password);
    if (user) {
      const sessionUser: User = { id: user.id, username: user.username, name: user.name, role: user.role };
      setCurrentUser(sessionUser);
      setIsLogged(true);
      localStorage.setItem('sost_session', JSON.stringify(sessionUser));
      recordLogin(user, true, loginForm.username);
      setLoginError('');
    } else {
      setLoginError('Usuario ou senha invalidos.');
      recordLogin(null, false, loginForm.username);
    }
  };

  const handleLogout = () => {
    setIsLogged(false);
    setCurrentUser(null);
    localStorage.removeItem('sost_session');
  };

  const updateSlotTime = (id: number, time: string) =>
    setState(prev => ({ ...prev, lessonSlots: prev.lessonSlots.map(s => s.id === id ? { ...s, time } : s) }));

  const toggleSlotInterval = (id: number) =>
    setState(prev => ({ ...prev, lessonSlots: prev.lessonSlots.map(s => s.id === id ? { ...s, isIntervalAfter: !s.isIntervalAfter } : s) }));

  const addLessonSlot = () => {
    const newId = Math.max(...state.lessonSlots.map(s => s.id), 0) + 1;
    setState(prev => ({
      ...prev,
      lessonSlots: [...prev.lessonSlots, { id: newId, time: '00:00 - 00:00', isIntervalAfter: false }]
    }));
  };

  const removeLessonSlot = (id: number) => {
    if (!confirm(`Remover o ${id}º horário do cronograma?`)) return;
    setState(prev => ({
      ...prev,
      lessonSlots: prev.lessonSlots.filter(s => s.id !== id)
    }));
  };

  const checkInformaticaLimit = (classId: string, subjectId: string, roomId: string): { allowed: boolean; message: string } => {
    const restrictedSubjects = ['1', '2', '8', '7'];
    const restrictedSubjectNames = ['Matematica', 'Portugues', 'Redacao', 'Ingles'];
    const informaticaRoomThemes = ['Informatica', 'Tecnologia', 'Computacao', 'Digital'];
    
    const subject = state.subjects.find(s => s.id === subjectId);
    if (!subject) return { allowed: true, message: '' };
    
    const isRestrictedSubject = restrictedSubjects.includes(subjectId) || 
      restrictedSubjectNames.some(name => subject.name.toLowerCase().includes(name.toLowerCase()));
    
    if (!isRestrictedSubject) return { allowed: true, message: '' };
    
    const room = state.rooms.find(r => r.id === roomId);
    if (!room) return { allowed: true, message: '' };
    
    const isInformaticaRoom = informaticaRoomThemes.some(theme => 
      room.theme.toLowerCase().includes(theme.toLowerCase())
    );
    
    if (!isInformaticaRoom) return { allowed: true, message: '' };
    
    const existingEntries = state.schedule.filter(entry => {
      if (entry.classId !== classId || entry.subjectId !== subjectId) return false;
      const entryRoom = state.rooms.find(r => r.id === entry.roomId);
      if (!entryRoom) return false;
      return informaticaRoomThemes.some(theme => entryRoom.theme.toLowerCase().includes(theme.toLowerCase()));
    });
    
    if (existingEntries.length >= 1) {
      return { allowed: false, message: `Limite atingido! ${subject.name} ja teve 1 aula na sala de informatica esta semana.` };
    }
    
    return { allowed: true, message: '' };
  };

  const saveScheduleEntry = (entry: Partial<ScheduleEntry>) => {
    if (entry.classId && entry.subjectId && entry.roomId) {
      const limitCheck = checkInformaticaLimit(entry.classId, entry.subjectId, entry.roomId);
      if (!limitCheck.allowed) {
        alert(limitCheck.message);
        return;
      }
    }
    
    const audit: AuditEntry = {
      userId: currentUser?.id || 'sys', userName: currentUser?.name || 'Sistema',
      timestamp: nowStrings().timestamp, action: 'created',
    };
    setState(prev => ({ ...prev, schedule: [...prev.schedule, { ...entry, id: generateId(), auditLog: [audit] } as ScheduleEntry] }));
    setIsAddModalOpen(false);
    setNewEntry({});
  };

  const removeEntry = (id: string) => {
    if (!confirm('Remover esta aula do cronograma?')) return;
    setState(prev => ({ ...prev, schedule: prev.schedule.filter(s => s.id !== id) }));
  };

  const clearSchedule = () => {
    if (!confirm('Apagar TODAS as aulas do cronograma?')) return;
    setState(prev => ({ ...prev, schedule: [] }));
  };

  const addEntity = () => {
    const type = isEntityModalOpen.type;
    if (!type) return;
    const keyMap = { room: 'rooms', class: 'classes', subject: 'subjects', user: 'users' } as const;
    const key = keyMap[type];
    const data = { ...entityForm, id: generateId() };
    setState(prev => ({ ...prev, [key]: [...(prev[key] as any[]), data] }));
    setIsEntityModalOpen({ type: null });
    setEntityForm({ role: 'Leitor' });
  };

  const deleteEntity = (type: 'salas' | 'turmas' | 'disciplinas' | 'usuarios', id: string) => {
    if (!confirm('Excluir permanentemente?')) return;
    const keyMap = { salas: 'rooms', turmas: 'classes', disciplinas: 'subjects', usuarios: 'users' } as const;
    setState(prev => ({ ...prev, [keyMap[type]]: (prev[keyMap[type]] as any[]).filter((i: any) => i.id !== id) }));
  };

  const openEditUser = (user: User) => {
    setEditingUser(user);
    setEditUserForm({ name: user.name, username: user.username, role: user.role, newPassword: '' });
    setIsEditUserModalOpen(true);
  };

  const saveEditUser = () => {
    if (!editingUser) return;
    setState(prev => ({
      ...prev,
      users: prev.users.map(u => u.id !== editingUser.id ? u : {
        ...u,
        name:     editUserForm.name     || u.name,
        username: editUserForm.username || u.username,
        role:     (editUserForm.role as Role) || u.role,
        password: editUserForm.newPassword ? editUserForm.newPassword : u.password,
      }),
    }));
    setIsEditUserModalOpen(false);
    setEditingUser(null);
  };

  const handleAISuggest = async () => {
    if (!state.rooms.length)    return alert('Cadastre pelo menos uma sala antes de usar a IA.');
    if (!state.classes.length)  return alert('Cadastre pelo menos uma turma antes de usar a IA.');
    if (!state.subjects.length) return alert('Cadastre pelo menos uma disciplina antes de usar a IA.');
    if (!entityForm.classId || !entityForm.subjectId) return alert('Selecione Turma e Disciplina.');
    setIsAiLoading(true);
    setAiSuggestions([]);
    try {
      const suggestions = await getSmartSuggestions(state, entityForm.classId, entityForm.subjectId, aiLessonsCount);
      if (!suggestions.length) alert('A IA nao encontrou horarios disponiveis que atendam todos os criterios.');
      setAiSuggestions(suggestions);
    } catch (e) {
      alert(`Erro na Consultoria IA: ${(e as Error).message}`);
    } finally { setIsAiLoading(false); }
  };

  const applyAISuggestions = () => {
    const entries: ScheduleEntry[] = aiSuggestions.map(s => ({
      id: generateId(), classId: entityForm.classId, subjectId: entityForm.subjectId,
      day: s.day as DayOfWeek, slot: s.slot, roomId: s.roomId,
    }));
    setState(prev => ({ ...prev, schedule: [...prev.schedule, ...entries] }));
    setIsAIModalOpen(false);
    setAiSuggestions([]);
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const base64 = await readFileAsBase64(file);
    setMediaForm(p => ({ ...p, logoBase64: base64 }));
  };

  const handleBgUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const base64 = await readFileAsBase64(file);
    setMediaForm(p => ({ ...p, loginBgBase64: base64 }));
  };

  const saveMedia = () => {
    setState(prev => ({ ...prev, siteMedia: { ...mediaForm } }));
    alert('Identidade visual salva com sucesso!');
  };

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href = url; a.download = `backup_sost_${Date.now()}.json`; a.click();
  };

  const importBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const data: AppState = JSON.parse(ev.target?.result as string);
        if (!data.loginLogs) data.loginLogs = [];
        if (!data.siteMedia) data.siteMedia = { ...DEFAULT_SITE_MEDIA };
        if (confirm('Substituir todos os dados pelo backup?')) {
          setState(data);
          setMediaForm(data.siteMedia);
          alert('Backup restaurado com sucesso!');
        }
      } catch { alert('Arquivo de backup invalido.'); }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const resetSystem = () => {
    if (!confirm('ATENCAO: Isso apagara TODOS os dados. Confirmar?')) return;
    const fresh = getDefaultState();
    setState(fresh);
    setMediaForm(fresh.siteMedia);
  };

  const refreshFromServer = useCallback(async () => {
    setIsSyncing(true);
    const data = await fetchServerData();
    if (data) {
      if (!data.loginLogs) data.loginLogs = [];
      if (!data.siteMedia) data.siteMedia = { ...DEFAULT_SITE_MEDIA };
      setState(data);
      setMediaForm(data.siteMedia);
      localStorage.setItem('sost_v20_data', JSON.stringify(data));
    }
    setIsSyncing(false);
  }, []);

  const toggleSidebar = () => {
    setSidebarCollapsed(!sidebarCollapsed);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 dark:bg-slate-950">
        <School size={48} className="mx-auto mb-4 text-cyan-500 animate-pulse" />
        <h1 className="text-xl font-bold uppercase tracking-widest text-white mb-2">{state.siteMedia?.schoolName || 'SOST'}</h1>
        <p className="text-xs font-medium uppercase tracking-widest text-slate-500">Carregando dados...</p>
        <div className="mt-6 w-48 h-1.5 bg-slate-800 rounded-full overflow-hidden mx-auto">
          <div className="h-full bg-cyan-500 animate-pulse w-3/5"></div>
        </div>
      </div>
    );
  }

  const media = state.siteMedia || DEFAULT_SITE_MEDIA;

  if (!isLogged) {
    return (
      <div className="min-h-screen relative flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8 bg-slate-900">
        <div className="absolute inset-0 z-0">
          {media.loginBgBase64 ? (
            <img src={media.loginBgBase64} className="w-full h-full object-cover opacity-30" alt="Fundo" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-900 via-slate-800 to-cyan-900"></div>
          )}
          <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-900/60 to-cyan-900/30"></div>
        </div>

        <div className="relative z-10 bg-white/10 backdrop-blur-2xl rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-white/20">
          <div className="bg-gradient-to-br from-cyan-600 to-indigo-700 p-8 text-white text-center">
            {media.logoBase64 ? (
              <img src={media.logoBase64} alt="Logo" className="w-20 h-20 object-contain mx-auto mb-4 rounded-xl" />
            ) : (
              <School size={48} className="mx-auto mb-4" />
            )}
            <h1 className="text-2xl font-bold uppercase tracking-wider">{media.schoolName}</h1>
            <p className="text-xs font-medium uppercase tracking-widest mt-2 opacity-80">{media.schoolSubtitle}</p>
          </div>
          <form onSubmit={handleLogin} className="p-8 space-y-5">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">Usuario</label>
              <input 
                type="text" 
                autoComplete="username" 
                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all" 
                placeholder="Digite seu usuario" 
                value={loginForm.username} 
                onChange={e => setLoginForm(p => ({ ...p, username: e.target.value }))} 
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-2">Senha</label>
              <div className="relative">
                <input 
                  type={showPwd ? 'text' : 'password'} 
                  autoComplete="current-password" 
                  className="w-full px-4 py-3 pr-12 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white rounded-xl border border-slate-200 dark:border-slate-700 outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all" 
                  placeholder="Digite sua senha" 
                  value={loginForm.password} 
                  onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))} 
                />
                <button type="button" onClick={() => setShowPwd(v => !v)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
                  {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            {loginError && <p className="text-red-400 text-sm font-medium text-center">{loginError}</p>}
            <button type="submit" className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-semibold py-3.5 rounded-xl uppercase text-sm tracking-wider shadow-lg hover:shadow-xl active:scale-[0.98] transition-all">Acessar Sistema</button>
          </form>
        </div>
        <footer className="relative z-10 mt-8 text-center">
          <p className="text-white/40 text-xs font-medium uppercase tracking-wider max-w-md">{media.copyright}</p>
        </footer>
      </div>
    );
  }

  const navItems: { id: TabType; label: string; icon: React.ElementType; adminOnly?: boolean }[] = [
{ id: 'painel',      label: 'Dashboard',     icon: LayoutDashboard },
    { id: 'horarios',    label: 'Cronograma',     icon: Calendar },
    { id: 'salas',       label: 'Salas',          icon: DoorOpen },
    { id: 'turmas',      label: 'Turmas',         icon: Users },
    { id: 'disciplinas', label: 'Materias',       icon: BookOpen },
    { id: 'professores', label: 'Professores',    icon: UserCog,      adminOnly: true },
    { id: 'config',      label: 'Configuracoes',  icon: Clock,       adminOnly: true },
    { id: 'usuarios',    label: 'Usuarios',       icon: ShieldCheck, adminOnly: true },
    { id: 'acessos',     label: 'Log de Acessos', icon: History,     adminOnly: true },
    { id: 'midia',       label: 'Identidade',     icon: Image,       adminOnly: true },
  ];

  const getPageTitle = () => {
    switch (activeTab) {
      case 'painel': return 'Centro de Comando';
      case 'horarios': return 'Quadro de Horarios';
      case 'acessos': return 'Log de Acessos';
      case 'midia': return 'Identidade Visual';
      case 'config': return 'Configuracoes';
      case 'usuarios': return 'Gestao de Usuarios';
      default: return activeTab.charAt(0).toUpperCase() + activeTab.slice(1);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-100 dark:bg-slate-900 transition-colors overflow-hidden">
      <input type="file" accept=".json" ref={fileInputRef} onChange={importBackup} className="hidden" />
      <input type="file" accept="image/*" ref={logoInputRef} onChange={handleLogoUpload} className="hidden" />
      <input type="file" accept="image/*" ref={bgInputRef}  onChange={handleBgUpload}   className="hidden" />

      {/* Mobile menu button */}
      <button 
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-slate-800 text-white rounded-lg shadow-lg"
      >
        {sidebarOpen ? <XIcon size={20} /> : <Menu size={20} />}
      </button>

      {/* Sidebar Toggle Button - Desktop only */}
      <button 
        onClick={toggleSidebar}
        className="hidden lg:flex absolute left-0 top-1/2 -translate-y-1/2 z-50 p-1 bg-slate-800/80 hover:bg-cyan-600 text-white/70 hover:text-white rounded-r-md transition-all group"
        style={{ left: sidebarCollapsed ? '60px' : '256px' }}
        title={sidebarCollapsed ? 'Expandir menu' : 'Recolher menu'}
      >
        {sidebarCollapsed ? (
          <ChevronRight size={14} className="group-hover:scale-110 transition-transform" />
        ) : (
          <ChevronLeft size={14} className="group-hover:scale-110 transition-transform" />
        )}
      </button>

      {/* Sidebar */}
      <aside className={`
        ${sidebarCollapsed ? 'w-20' : 'w-64'}
        bg-slate-900 text-slate-300 shrink-0 flex flex-col no-print border-r border-slate-800/50
        transition-all duration-300 fixed lg:relative z-40 h-screen
      `}>
        <div className="p-3 lg:p-3 flex flex-col h-full overflow-y-auto">
          <div className="flex items-center gap-3 mb-6 px-2">
            {media.logoBase64 ? (
              <img src={media.logoBase64} alt="Logo" className="w-10 h-10 object-contain rounded-lg shrink-0" />
            ) : (
              <div className="p-2 bg-cyan-600 rounded-lg shrink-0"><School size={20} className="text-white" /></div>
            )}
            {!sidebarCollapsed && (
              <span className="font-bold text-white text-sm truncate">{media.schoolName}</span>
            )}
          </div>

          <nav className="space-y-1 flex-1">
            {navItems.map(item => (isAdmin || !item.adminOnly) && (
              <button 
                key={item.id} 
                onClick={() => { setActiveTab(item.id); setSidebarOpen(false); }} 
                className={`
                  w-full flex items-center gap-3 px-3 lg:px-2 py-2.5 rounded-xl text-sm font-medium transition-all
                  ${activeTab === item.id 
                    ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-900/30' 
                    : 'hover:bg-slate-800 hover:text-white'}
                  ${sidebarCollapsed ? 'justify-center' : ''}
                `}
              >
                <item.icon size={18} /> 
                {!sidebarCollapsed && <span>{item.label}</span>}
              </button>
            ))}
          </nav>

          <div className="mt-auto space-y-2 pt-4 border-t border-slate-800/50">
            {/* Save status */}
            <div className="px-2 py-2 mb-2">
              <div className="flex items-center gap-2">
                {saveStatus === 'saving' && (
                  <>
                    <div className="w-2.5 h-2.5 bg-amber-500 rounded-full animate-pulse"></div>
                    {!sidebarCollapsed && <span className="text-xs font-medium text-amber-500">Salvando...</span>}
                  </>
                )}
                {saveStatus === 'saved' && (
                  <>
                    <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></div>
                    {!sidebarCollapsed && <span className="text-xs font-medium text-emerald-500">Salvo</span>}
                  </>
                )}
                {saveStatus === 'error' && (
                  <>
                    <div className="w-2.5 h-2.5 bg-red-500 rounded-full"></div>
                    {!sidebarCollapsed && <span className="text-xs font-medium text-red-500">Erro ao salvar</span>}
                  </>
                )}
                {saveStatus === 'idle' && (
                  <>
                    <div className="w-2.5 h-2.5 bg-slate-600 rounded-full"></div>
                    {!sidebarCollapsed && <span className="text-xs font-medium text-slate-500">Auto-save</span>}
                  </>
                )}
              </div>
            </div>

            <button 
              onClick={() => setIsAIModalOpen(true)} 
              className={`
                bg-gradient-to-r from-cyan-600 to-indigo-700 text-white px-3 py-2.5 rounded-xl text-sm font-semibold 
                flex items-center justify-center gap-2 hover:opacity-90 transition-opacity
                ${sidebarCollapsed ? 'px-2' : ''}
              `}
            >
              <Sparkles size={16} /> 
              {!sidebarCollapsed && <span>Consultoria IA</span>}
            </button>
            
            <button 
              onClick={handleLogout}
              className={`
                w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-red-400 
                hover:bg-red-400/10 rounded-lg transition-colors
                ${sidebarCollapsed ? 'justify-center px-2' : ''}
              `}
            >
              <LogOut size={18} />
              {!sidebarCollapsed && <span>Sair</span>}
            </button>
            
            {!sidebarCollapsed && (
              <div className="px-2 pt-2">
                <p className="text-slate-600 text-xs leading-relaxed">{media.copyright}</p>
              </div>
            )}
          </div>
        </div>
      </aside>

{/* Main content */}
<main className="flex-1 overflow-y-auto">
        {/* Cabecalho de impressao */}
        <div className="print-only print-header">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {media.logoBase64 ? (
                <img src={media.logoBase64} alt="Logo" className="print-logo" />
              ) : (
                <div className="print-logo">
                  <School size={24} className="text-white" />
                </div>
              )}
              <div>
                <h1 className="text-xl font-bold text-slate-800">{media.schoolName}</h1>
                <p className="text-sm text-slate-500">{media.schoolSubtitle}</p>
              </div>
            </div>
            <div className="print-info">
              <p className="text-sm"><strong>Horario:</strong> {activeLevel === 'Fundamental' ? 'Ensino Fundamental' : 'Ensino Medio'} | <strong>Dia:</strong> {selectedDay}</p>
              <p className="text-xs text-slate-400 text-right">Impresso em: {new Date().toLocaleDateString('pt-BR')}</p>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">

          <header className="flex justify-between items-end mb-6 sm:mb-8">
            <div className="pl-12 lg:pl-0">
              <h1 className="text-2xl sm:text-3xl font-bold uppercase tracking-tight text-slate-800 dark:text-white">
                {getPageTitle()}
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 font-medium mt-1">
                {currentUser?.name} - {currentUser?.role}
              </p>
            </div>
            <div className="flex gap-2 sm:gap-3 h-10 sm:h-11">
              {activeTab === 'horarios' && (
                <>
                  <div className="bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-xl flex p-1 shadow-sm">
                    <button 
                      onClick={() => setActiveLevel('Fundamental')} 
                      className={`px-3 sm:px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${activeLevel === 'Fundamental' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
                    >
                      EF
                    </button>
                    <button 
                      onClick={() => setActiveLevel('Medio')} 
                      className={`px-3 sm:px-4 py-1.5 text-xs font-semibold rounded-lg transition-all ${activeLevel === 'Medio' ? 'bg-slate-800 text-white' : 'text-slate-500 hover:bg-slate-100'}`}
                    >
                      EM
                    </button>
                  </div>
                  <button 
                    onClick={() => openPrintWindow({ state, selectedDay, activeLevel, media })}
                    className="bg-slate-800 text-white px-4 rounded-xl text-sm font-medium flex items-center gap-2 hover:bg-slate-700 transition-colors"
                  >
                    <Printer size={16} /> <span className="hidden sm:inline">Imprimir</span>
                  </button>
                  {canEdit && (
                    <button 
                      onClick={() => { setNewEntry({}); setIsAddModalOpen(true); }} 
                      className="bg-cyan-600 text-white px-4 rounded-xl text-sm font-medium flex items-center gap-2 shadow-lg hover:bg-cyan-500 transition-all"
                    >
                      <Plus size={16} /> <span className="hidden sm:inline">Nova Aula</span>
                    </button>
                  )}
                </>
              )}
            </div>
          </header>

          {/* Dashboard */}
          {activeTab === 'painel' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Salas Ativas',        val: state.rooms.length,    color: 'text-cyan-600',    icon: DoorOpen    },
                  { label: 'Turmas',               val: state.classes.length,  color: 'text-blue-600',    icon: Users       },
                  { label: 'Materias',             val: state.subjects.length, color: 'text-indigo-600',  icon: BookOpen    },
                  { label: 'Aulas Agendadas',      val: state.schedule.length, color: 'text-emerald-600', icon: Calendar    },
                ].map((c, i) => (
                  <div key={i} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-4 hover:-translate-y-1 transition-transform">
                    <div className={`p-3.5 rounded-xl bg-slate-100 dark:bg-slate-700 ${c.color}`}><c.icon size={22} /></div>
                    <div>
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide">{c.label}</p>
                      <h3 className={`text-3xl font-bold ${c.color}`}>{c.val}</h3>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                      <Bell size={18} className="text-cyan-600" /> Central de Notificacoes
                    </h2>
                    <span className="bg-cyan-100 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400 text-xs font-semibold px-3 py-1 rounded-full">{systemAlerts.length} alertas</span>
                  </div>
                  {systemAlerts.length > 0 ? (
                    <div className="space-y-3">
                      {systemAlerts.map((alert, i) => (
                        <div key={i} className={`p-4 rounded-2xl border flex items-start gap-4 ${
                          alert.type === 'error' 
                            ? 'bg-red-50 border-red-100 dark:bg-red-900/20 dark:border-red-800' 
                            : alert.type === 'warning' 
                              ? 'bg-amber-50 border-amber-100 dark:bg-amber-900/20 dark:border-amber-800' 
                              : 'bg-cyan-50 border-cyan-100 dark:bg-cyan-900/20 dark:border-cyan-800'
                        }`}>
                          <div className={`p-2.5 rounded-xl mt-0.5 ${
                            alert.type === 'error' 
                              ? 'text-red-600 bg-red-100 dark:bg-red-800/30' 
                              : alert.type === 'warning' 
                                ? 'text-amber-600 bg-amber-100 dark:bg-amber-800/30' 
                                : 'text-cyan-600 bg-cyan-100 dark:bg-cyan-800/30'
                          }`}>
                            {alert.type === 'info' ? <Info size={18} /> : <AlertTriangle size={18} />}
                          </div>
                          <div>
                            <h4 className={`text-sm font-semibold ${
                              alert.type === 'error' 
                                ? 'text-red-800 dark:text-red-300' 
                                : alert.type === 'warning' 
                                  ? 'text-amber-800 dark:text-amber-300' 
                                  : 'text-cyan-800 dark:text-cyan-300'
                            }`}>{alert.msg}</h4>
                            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{alert.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="bg-white dark:bg-slate-800 p-12 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-700 text-center">
                      <Check size={40} className="mx-auto text-emerald-500 mb-4 opacity-50" />
                      <p className="text-sm font-semibold text-slate-500">Sistema em Conformidade</p>
                      <p className="text-sm text-slate-400 mt-1">Nenhum conflito ou erro critico detectado.</p>
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <h2 className="text-base font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                    <RefreshCw size={18} className={`text-emerald-600 ${isSyncing ? 'animate-spin' : ''}`} /> Sincronizacao
                  </h2>
                  <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border dark:border-slate-700 shadow-sm">
                    <button 
                      onClick={refreshFromServer} 
                      disabled={isSyncing} 
                      className="w-full flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors group disabled:opacity-50"
                    >
                      <div className="flex items-center gap-3">
                        <RefreshCw size={18} className={`text-emerald-600 ${isSyncing ? 'animate-spin' : ''}`} />
                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">{isSyncing ? 'Sincronizando...' : 'Atualizar Dados'}</span>
                      </div>
                      {!isSyncing && <Check size={16} className="opacity-0 group-hover:opacity-100 text-emerald-500" />}
                    </button>
                    <p className="text-xs text-slate-500 text-center mt-3">Dados sincronizados automaticamente entre usuarios.</p>
                  </div>

                  {isAdmin && (
                    <>
                      <h2 className="text-base font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                        <Database size={18} className="text-indigo-600" /> Manutencao
                      </h2>
                      <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border dark:border-slate-700 shadow-sm space-y-2">
                        <button 
                          onClick={exportBackup} 
                          className="w-full flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl hover:bg-cyan-50 dark:hover:bg-cyan-900/20 transition-colors group"
                        >
                          <div className="flex items-center gap-3">
                            <Download size={18} className="text-cyan-600" />
                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Backup JSON</span>
                          </div>
                          <Check size={16} className="opacity-0 group-hover:opacity-100 text-cyan-500" />
                        </button>
                        <button 
                          onClick={() => fileInputRef.current?.click()} 
                          className="w-full flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-700/50 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors group"
                        >
                          <div className="flex items-center gap-3">
                            <Upload size={18} className="text-indigo-600" />
                            <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Restaurar</span>
                          </div>
                        </button>
                        <div className="pt-3 mt-2 border-t dark:border-slate-700 space-y-2">
                          <button 
                            onClick={clearSchedule} 
                            className="w-full text-sm font-medium text-amber-600 py-2.5 rounded-xl border border-amber-200 dark:border-amber-800 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors flex items-center justify-center gap-2"
                          >
                            <Eraser size={14} />Limpar Aulas
                          </button>
                          <button 
                            onClick={resetSystem}   
                            className="w-full text-sm font-medium text-red-500 py-2.5 rounded-xl border border-red-200 dark:border-red-800 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors flex items-center justify-center gap-2"
                          >
                            <Trash2 size={14} />Reset de Fabrica
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Schedule */}
          {activeTab === 'horarios' && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 overflow-hidden">
              <div className="flex gap-2 p-2 sm:p-3 bg-slate-50 dark:bg-slate-900/50 border-b dark:border-slate-700 overflow-x-auto">
                {DAYS.map(day => (
                  <button 
                    key={day} 
                    onClick={() => setSelectedDay(day)} 
                    className={`
                      px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg sm:rounded-xl text-xs sm:text-sm font-semibold tracking-wide transition-all whitespace-nowrap
                      ${selectedDay === day 
                        ? 'bg-cyan-600 text-white shadow-lg' 
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'}
                    `}
                  >
                    {day}
                  </button>
                ))}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead className="bg-slate-50 dark:bg-slate-900 text-slate-500 dark:text-slate-400 font-semibold text-xs sm:text-sm border-b dark:border-slate-700">
                    <tr>
                      <th className="p-2 sm:p-4 text-left w-20 sm:w-28 border-r dark:border-slate-700">AULA</th>
                      {state.rooms.map(room => <th key={room.id} className="p-2 sm:p-4 text-left min-w-[90px] sm:min-w-[140px] border-r dark:border-slate-700 truncate">{room.name}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {visibleSlots.map(slot => (
                      <React.Fragment key={slot.id}>
                        <tr className="border-b dark:border-slate-700 hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                          <td className="p-2 sm:p-3 border-r dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/30 text-center">
                            <span className="text-lg sm:text-2xl font-bold text-slate-800 dark:text-white">{slot.id}</span>
                            <p className="text-[10px] sm:text-xs text-slate-500 font-medium mt-0.5 sm:mt-1">{slot.time}</p>
                          </td>
                          {state.rooms.map(room => {
                            const entry = state.schedule.find(s => s.day === selectedDay && s.slot === slot.id && s.roomId === room.id);
                            const conflicts = entry ? getConflictInfo(entry) : [];
                            return (
                              <td key={room.id} className="p-1 sm:p-2 align-top border-r dark:border-slate-700 h-16 sm:h-28">
                                {entry ? (
                                  <div className={`
                                    p-3 bg-white dark:bg-slate-700 rounded-xl border-l-4 
                                    ${conflicts.length > 0 ? 'border-amber-500 shadow-amber-500/10 shadow-lg' : 'border-cyan-500'} 
                                    shadow-sm relative group border dark:border-slate-600 h-full flex flex-col justify-between hover:scale-[1.02] transition-all
                                  `}>
                                    <div className="flex justify-between items-start">
                                      <p className="font-semibold text-sm text-slate-800 dark:text-white">{state.classes.find(c => c.id === entry.classId)?.name}</p>
                                      {conflicts.length > 0 && <AlertTriangle size={14} className="text-amber-500 animate-pulse shrink-0" />}
                                    </div>
                                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-1 truncate">{state.subjects.find(s => s.id === entry.subjectId)?.name}</p>
                                    {canEdit && (
                                      <button 
                                        onClick={() => removeEntry(entry.id)} 
                                        className="absolute -top-2 -right-2 p-2 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity shadow-md hover:bg-red-600"
                                      >
                                        <Trash2 size={12} />
                                      </button>
                                    )}
                                  </div>
                                ) : canEdit && (
                                  <button 
                                    onClick={() => { setNewEntry({ day: selectedDay, slot: slot.id, roomId: room.id }); setIsAddModalOpen(true); }} 
                                    className="w-full h-full border-2 border-dashed border-slate-200 dark:border-slate-600 rounded-xl text-slate-400 hover:text-cyan-500 hover:border-cyan-500/50 transition-all flex items-center justify-center"
                                  >
                                    <Plus size={20} />
                                  </button>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                        {slot.isIntervalAfter && (
                          <tr className="bg-slate-100/60 dark:bg-slate-800/60 border-b dark:border-slate-700">
                            <td colSpan={state.rooms.length + 1} className="py-3 px-6">
                              <div className="flex items-center gap-4">
                                <span className="text-xs font-semibold uppercase tracking-widest text-slate-500 dark:text-slate-600 whitespace-nowrap">INTERVALO</span>
                                <div className="h-px bg-slate-300 dark:bg-slate-600 flex-1"></div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Entity lists (rooms, classes, subjects, users) */}
          {['salas', 'turmas', 'disciplinas', 'usuarios'].includes(activeTab) && (
            <div className="space-y-6">
              <div className="flex justify-end">
                {canEdit && (
                  <button 
                    onClick={() => { setEntityForm({ role: 'Leitor' }); const m: any = { salas: 'room', turmas: 'class', disciplinas: 'subject', usuarios: 'user' }; setIsEntityModalOpen({ type: m[activeTab] }); }} 
                    className="bg-slate-800 dark:bg-slate-700 text-white px-6 py-3 rounded-xl text-sm font-semibold shadow-xl hover:scale-105 transition-all flex items-center gap-2"
                  >
                    <Plus size={16} /> Novo Registro
                  </button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(() => {
                  const key = activeTab === 'salas' ? 'rooms' : activeTab === 'turmas' ? 'classes' : activeTab === 'disciplinas' ? 'subjects' : 'users';
                  const items = state[key] as any[];
                  if (!items?.length) return (
                    <div className="col-span-full py-20 bg-white dark:bg-slate-800 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-700 text-center">
                      <FileX size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
                      <p className="text-sm font-medium text-slate-500">Nenhum registro encontrado</p>
                    </div>
                  );
                  return items.map((item: any) => (
                    <div key={item.id} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm relative group hover:shadow-md transition-all">
                      <div className="flex items-start justify-between">
                        <div className="pr-16 min-w-0">
                          <h3 className="font-semibold text-base text-slate-800 dark:text-white truncate">{item.name || item.username}</h3>
                          <p className="text-sm font-medium text-slate-500 mt-2">
                            {activeTab === 'salas'       && item.theme}
                            {activeTab === 'turmas'      && item.grade}
                            {activeTab === 'disciplinas' && 'Disciplina'}
                            {activeTab === 'usuarios'    && (
                              <span className={`
                                px-2.5 py-1 rounded-full text-xs font-semibold
                                ${item.role === 'Admin' 
                                  ? 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400' 
                                  : item.role === 'Editor' 
                                    ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400' 
                                    : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400'}
                              `}>
                                {item.role}
                              </span>
                            )}
                          </p>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          {activeTab === 'usuarios' && isAdmin && (
                            <button 
                              onClick={() => openEditUser(item)} 
                              className="p-2 text-slate-400 hover:text-cyan-500 hover:bg-cyan-50 dark:hover:bg-cyan-900/20 rounded-lg transition-all" 
                              title="Editar usuario"
                            >
                              <Pencil size={16} />
                            </button>
                          )}
                          {((activeTab === 'usuarios' && isAdmin) || (activeTab !== 'usuarios' && canEdit)) && (
                            <button 
                              onClick={() => deleteEntity(activeTab as any, item.id)} 
                              className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all" 
                              title="Excluir"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                        </div>
                      </div>
                      {activeTab === 'salas'  && <p className="text-sm font-medium text-cyan-600 mt-4">Capacidade: {item.capacity} alunos</p>}
                      {activeTab === 'turmas' && <p className="text-sm font-medium text-indigo-600 mt-4">Efetivo: {item.studentCount} alunos</p>}
                      {activeTab === 'usuarios' && <p className="text-sm font-medium text-slate-400 mt-3 truncate">@{item.username}</p>}
                    </div>
                  ));
                })()}
              </div>
            </div>
          )}

          {/* Access logs */}
          {activeTab === 'acessos' && (
            <div className="space-y-6">
              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: 'Total de Logins', val: state.loginLogs.filter(l => l.success).length, color: 'text-emerald-600' },
                  { label: 'Tentativas Falhas', val: state.loginLogs.filter(l => !l.success).length, color: 'text-red-500' },
                  { label: 'Registros Totais', val: state.loginLogs.length, color: 'text-cyan-600' },
                ].map((c, i) => (
                  <div key={i} className="bg-white dark:bg-slate-800 p-5 rounded-2xl border dark:border-slate-700 shadow-sm">
                    <p className="text-xs font-medium uppercase text-slate-500 tracking-wide">{c.label}</p>
                    <h3 className={`text-3xl font-bold ${c.color} mt-1`}>{c.val}</h3>
                  </div>
                ))}
              </div>

              <div className="bg-white dark:bg-slate-800 rounded-2xl border dark:border-slate-700 shadow-sm overflow-hidden">
                <div className="p-5 border-b dark:border-slate-700 flex items-center justify-between">
                  <h2 className="text-base font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                    <History size={18} className="text-cyan-500" /> Historico de Acessos
                  </h2>
                  {state.loginLogs.length > 0 && isAdmin && (
                    <button 
                      onClick={() => { if (confirm('Limpar todos os registros de login?')) setState(prev => ({ ...prev, loginLogs: [] })); }} 
                      className="text-sm font-medium text-red-400 hover:text-red-500 px-4 py-2 border border-red-200 dark:border-red-800 rounded-lg transition-colors"
                    >
                      <Eraser size={14} className="inline mr-1" /> Limpar Log
                    </button>
                  )}
                </div>
                {state.loginLogs.length === 0 ? (
                  <div className="py-16 text-center">
                    <History size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
                    <p className="text-sm font-medium text-slate-500">Nenhum acesso registrado</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-slate-50 dark:bg-slate-900 text-sm font-semibold text-slate-500 dark:text-slate-400 border-b dark:border-slate-700">
                        <tr>
                          <th className="p-4 text-left">Data / Hora</th>
                          <th className="p-4 text-left">Usuario</th>
                          <th className="p-4 text-left">Login</th>
                          <th className="p-4 text-left">Perfil</th>
                          <th className="p-4 text-left">Status</th>
                          <th className="p-4 text-left">Motivo</th>
                        </tr>
                      </thead>
                      <tbody>
                        {state.loginLogs.map((log, i) => (
                          <tr 
                            key={log.id} 
                            className={`
                              border-b dark:border-slate-700 hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors 
                              ${i % 2 === 0 ? '' : 'bg-slate-50/30 dark:bg-slate-800/10'}
                            `}
                          >
                            <td className="p-4">
                              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{log.date}</p>
                              <p className="text-xs text-slate-500 mt-0.5">{log.time}</p>
                            </td>
                            <td className="p-4 text-sm font-medium text-slate-700 dark:text-slate-300">{log.userName || '-'}</td>
                            <td className="p-4 text-sm font-mono text-slate-500">@{log.username}</td>
                            <td className="p-4">
                              {log.role ? (
                                <span className={`
                                  text-xs font-semibold uppercase px-2.5 py-1 rounded-full
                                  ${log.role === 'Admin' 
                                    ? 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400' 
                                    : log.role === 'Editor' 
                                      ? 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-400' 
                                      : 'bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400'}
                                `}>
                                  {log.role}
                                </span>
                              ) : <span className="text-slate-400 text-sm">-</span>}
                            </td>
                            <td className="p-4">
                              <span className={`
                                inline-flex items-center gap-1 text-xs font-semibold uppercase px-2.5 py-1 rounded-full
                                ${log.success 
                                  ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400' 
                                  : 'bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400'}
                              `}>
                                {log.success ? <><Check size={12}/> Sucesso</> : <><X size={12}/> Falhou</>}
                              </span>
                            </td>
                            <td className="p-4 text-sm text-slate-500">{log.failReason || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Media settings */}
          {activeTab === 'midia' && (
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 border dark:border-slate-700 shadow-xl space-y-6">
                <div className="flex items-center gap-4 pb-5 border-b dark:border-slate-700">
                  <div className="p-3 bg-indigo-100 dark:bg-indigo-900/30 rounded-2xl">
                    <Image size={24} className="text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-slate-800 dark:text-white">Identidade Visual</h2>
                    <p className="text-sm font-medium text-slate-500 mt-1">Personalize logos, fotos e textos institucionais</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">Informacoes da Instituicao</h3>
                  <div>
                    <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">Nome da Escola / Sistema</label>
                    <input 
                      type="text" 
                      className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30" 
                      value={mediaForm.schoolName} 
                      onChange={e => setMediaForm(p => ({ ...p, schoolName: e.target.value }))} 
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">Subtitulo / Slogan</label>
                    <input 
                      type="text" 
                      className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-xl font-medium text-base text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30" 
                      value={mediaForm.schoolSubtitle} 
                      onChange={e => setMediaForm(p => ({ ...p, schoolSubtitle: e.target.value }))} 
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">Rodape de Copyright</label>
                    <input 
                      type="text" 
                      className="w-full p-4 bg-slate-50 dark:bg-slate-700 rounded-xl text-sm text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-cyan-500/30" 
                      value={mediaForm.copyright} 
                      onChange={e => setMediaForm(p => ({ ...p, copyright: e.target.value }))} 
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">Logo Principal</h3>
                  <div className="flex items-center gap-4">
                    <div className="w-24 h-24 bg-slate-100 dark:bg-slate-700 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-600 flex items-center justify-center overflow-hidden shrink-0">
                      {mediaForm.logoBase64 ? (
                        <img src={mediaForm.logoBase64} alt="Logo preview" className="w-full h-full object-contain" />
                      ) : (
                        <School size={32} className="text-slate-400 dark:text-slate-500" />
                      )}
                    </div>
                    <div className="space-y-2 flex-1">
                      <button 
                        onClick={() => logoInputRef.current?.click()} 
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-500 transition-colors"
                      >
                        <Upload size={16} /> Carregar Logo
                      </button>
                      {mediaForm.logoBase64 && (
                        <button 
                          onClick={() => setMediaForm(p => ({ ...p, logoBase64: '' }))} 
                          className="w-full text-sm font-medium text-red-500 py-2 border border-red-200 dark:border-red-800 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                        >
                          <X size={12} className="inline mr-1" /> Remover
                        </button>
                      )}
                      <p className="text-xs text-slate-500">PNG, JPG ou SVG. Recomendado: fundo transparente.</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">Foto de Fundo - Tela de Login</h3>
                  <div className="relative w-full h-40 bg-slate-100 dark:bg-slate-700 rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-600 overflow-hidden">
                    {mediaForm.loginBgBase64 ? (
                      <>
                        <img src={mediaForm.loginBgBase64} alt="BG preview" className="w-full h-full object-cover opacity-60" />
                        <button 
                          onClick={() => setMediaForm(p => ({ ...p, loginBgBase64: '' }))} 
                          className="absolute top-3 right-3 p-2 bg-red-500 text-white rounded-lg shadow-md hover:bg-red-600 transition-colors"
                        >
                          <X size={14} />
                        </button>
                      </>
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-400">
                        <Image size={32} className="opacity-40" />
                        <p className="text-xs font-medium uppercase tracking-widest opacity-50">Sem imagem</p>
                      </div>
                    )}
                  </div>
                  <button 
                    onClick={() => bgInputRef.current?.click()} 
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-slate-700 text-white rounded-xl text-sm font-medium hover:bg-slate-600 transition-colors"
                  >
                    <Upload size={16} /> Carregar Foto de Fundo
                  </button>
                  <p className="text-xs text-slate-500">JPG ou PNG. Resolucao minima recomendada: 1920x1080.</p>
                </div>

                <button 
                  onClick={saveMedia} 
                  className="w-full bg-cyan-600 hover:bg-cyan-500 text-white py-4 rounded-2xl font-semibold text-base tracking-wide flex items-center justify-center gap-2 shadow-xl shadow-cyan-900/20 transition-all hover:scale-[1.01]"
                >
                  <Save size={18} /> Salvar Identidade Visual
                </button>
              </div>
            </div>
          )}

          {/* Configuration */}
          {activeTab === 'config' && (
            <div className="bg-white dark:bg-slate-800 rounded-3xl p-8 border dark:border-slate-700 max-w-3xl mx-auto shadow-2xl">
              <div className="flex items-center gap-4 mb-8 pb-6 border-b dark:border-slate-700">
                <div className="p-3 bg-cyan-100 dark:bg-cyan-900/30 rounded-2xl">
                  <Clock size={26} className="text-cyan-600 dark:text-cyan-400" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-slate-800 dark:text-white">Horarios dos Tempos</h2>
                  <p className="text-sm font-medium text-slate-500 mt-1">Sincronize o cronograma com as batidas de sinal.</p>
                </div>
              </div>
              <div className="mb-6">
                <button 
                  onClick={addLessonSlot}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-colors"
                >
                  <Plus size={16} /> Adicionar Horario
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {state.lessonSlots.map(slot => (
                  <div key={slot.id} className="p-5 bg-slate-50 dark:bg-slate-700/50 rounded-2xl border dark:border-slate-600 hover:border-cyan-500/30 transition-colors space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="bg-slate-800 text-white text-sm font-semibold px-3 py-1.5 rounded-lg">{slot.id} HORARIO</span>
                      <div className="flex gap-2">
                        <button 
                          onClick={() => toggleSlotInterval(slot.id)} 
                          className={`
                            flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all 
                            ${slot.isIntervalAfter ? 'bg-cyan-600 text-white' : 'bg-slate-200 dark:bg-slate-600 text-slate-600 dark:text-slate-300'}
                          `}
                        >
                          {slot.isIntervalAfter ? 'Intervalo' : '+ Intervalo'}
                        </button>
                        <button 
                          onClick={() => removeLessonSlot(slot.id)} 
                          className="p-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors"
                          title="Remover este horario"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <input 
                      type="text" 
                      className="w-full bg-white dark:bg-slate-800 px-4 py-3 rounded-xl text-sm font-medium text-slate-700 dark:text-white shadow-sm outline-none focus:ring-2 focus:ring-cyan-500/30" 
                      value={slot.time} 
                      onChange={e => updateSlotTime(slot.id, e.target.value)} 
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Professores */}
          {activeTab === 'professores' && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-semibold text-slate-800 dark:text-white flex items-center gap-2">
                    <UserCog size={20} className="text-cyan-600" /> Gestao de Professores
                  </h2>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                    Gerencie os professores cadastrados no sistema
                  </p>
                </div>
                {canEdit && (
                  <button 
                    onClick={() => { setEditingTeacher(null); setIsTeacherModalOpen(true); }} 
                    className="bg-cyan-600 hover:bg-cyan-500 text-white px-6 py-3 rounded-xl text-sm font-semibold shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
                  >
                    <Plus size={18} /> Novo Professor
                  </button>
                )}
              </div>

              {/* Teacher Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                  <p className="text-xs font-medium uppercase text-slate-500 tracking-wide">Total de Professores</p>
                  <h3 className="text-3xl font-bold text-cyan-600 mt-1">{(state.teachers ?? []).length}</h3>
                </div>
                <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                  <p className="text-xs font-medium uppercase text-slate-500 tracking-wide">Disciplinas Lecionadas</p>
                  <h3 className="text-3xl font-bold text-indigo-600 mt-1">
                    {new Set((state.teachers ?? []).flatMap(t => t.subjects ?? [])).size}
                  </h3>
                </div>
                <div className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm">
                  <p className="text-xs font-medium uppercase text-slate-500 tracking-wide">Carga Horaria Total</p>
                  <h3 className="text-3xl font-bold text-emerald-600 mt-1">
                    {(state.teachers ?? []).reduce((acc, t) => acc + (t.workload ?? 0), 0)}h
                  </h3>
                </div>
              </div>

              {/* Teachers List */}
              {(state.teachers ?? []).length === 0 ? (
                <div className="py-20 bg-white dark:bg-slate-800 rounded-3xl border-2 border-dashed border-slate-200 dark:border-slate-700 text-center">
                  <UserCog size={48} className="mx-auto text-slate-300 dark:text-slate-600 mb-4" />
                  <p className="text-sm font-medium text-slate-500">Nenhum professor cadastrado</p>
                  <p className="text-sm text-slate-400 mt-1">Clique em "Novo Professor" para adicionar o primeiro.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {(state.teachers ?? []).map((teacher) => {
                    const teacherSubjects = (teacher.subjects ?? [])
                      .map(sid => state.subjects.find(s => s.id === sid)?.name)
                      .filter(Boolean);
                    
                    return (
                      <div 
                        key={teacher.id} 
                        className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md transition-all group"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg">
                              {(teacher.name ?? 'P').charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <h3 className="font-semibold text-base text-slate-800 dark:text-white">{teacher.name}</h3>
                              {teacher.email && (
                                <p className="text-xs text-slate-500 dark:text-slate-400">{teacher.email}</p>
                              )}
                            </div>
                          </div>
                          {canEdit && (
                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button 
                                onClick={() => { setEditingTeacher(teacher); setIsTeacherModalOpen(true); }} 
                                className="p-2 text-slate-400 hover:text-cyan-500 hover:bg-cyan-50 dark:hover:bg-cyan-900/20 rounded-lg transition-all" 
                                title="Editar professor"
                              >
                                <Pencil size={16} />
                              </button>
                              <button 
                                onClick={() => {
                                  if (confirm(`Excluir o professor "${teacher.name}"?`)) {
                                    setState(prev => ({
                                      ...prev,
                                      teachers: (prev.teachers ?? []).filter(t => t.id !== teacher.id)
                                    }));
                                  }
                                }} 
                                className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-all" 
                                title="Excluir professor"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="space-y-3">
                          {teacher.phone && (
                            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                              <Phone size={14} className="text-slate-400" />
                              <span>{teacher.phone}</span>
                            </div>
                          )}
                          
                          {teacher.formation && (
                            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                              <BookOpen size={14} className="text-slate-400" />
                              <span className="truncate">{teacher.formation}</span>
                            </div>
                          )}

                          <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                            <Clock size={14} className="text-slate-400" />
                            <span>{teacher.workload ?? 0}h/a semanais</span>
                          </div>

                          {teacherSubjects.length > 0 && (
                            <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
                              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Disciplinas:</p>
                              <div className="flex flex-wrap gap-1.5">
                                {teacherSubjects.slice(0, 4).map((subj, idx) => (
                                  <span 
                                    key={idx} 
                                    className="px-2.5 py-1 bg-cyan-50 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300 text-xs font-medium rounded-lg"
                                  >
                                    {subj}
                                  </span>
                                ))}
                                {teacherSubjects.length > 4 && (
                                  <span className="px-2.5 py-1 bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-medium rounded-lg">
                                    +{teacherSubjects.length - 4}
                                  </span>
                                )}
                              </div>
                            </div>
                          )}

                          {teacher.observations && (
                            <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
                              <p className="text-xs text-slate-500 dark:text-slate-400 italic line-clamp-2">
                                {teacher.observations}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

        </div>
      </main>

      {/* AI Modal */}
      {isAIModalOpen && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border dark:border-slate-700">
            <div className="bg-slate-900 p-6 text-white flex justify-between items-center">
              <div className="flex items-center gap-3">
                <Sparkles size={20} className="text-cyan-400 animate-pulse" />
                <h2 className="text-base font-semibold uppercase tracking-wider">Consultoria IA Smart Scheduler</h2>
              </div>
              <button 
                onClick={() => { setIsAIModalOpen(false); setAiSuggestions([]); }} 
                className="text-white/50 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-5">
              {!aiSuggestions.length ? (
                <div className="space-y-5">
                  <div className="p-4 bg-cyan-50 dark:bg-cyan-900/20 rounded-2xl border border-cyan-100 dark:border-cyan-800">
                    <p className="text-sm font-semibold text-cyan-700 dark:text-cyan-400 mb-1">Como funciona</p>
                    <p className="text-sm text-slate-600 dark:text-slate-400">A IA analizaafinidade tematica, distribuicao semanal, carga diaria e preferencias pedagogicas para sugerir o melhor horario. Prioriza salas com tema relacionado a materia e distribui as aulas nos melhores horarios.</p>
                  </div>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-slate-600 dark:text-slate-400 ml-1 block mb-2">Quantidade de aulas</label>
                      <input 
                        type="number" 
                        min={1} 
                        max={10} 
                        className="w-full bg-slate-50 dark:bg-slate-700 p-4 rounded-xl font-medium text-base outline-none focus:ring-2 focus:ring-cyan-500/30" 
                        value={aiLessonsCount} 
                        onChange={e => setAiLessonsCount(Math.max(1, parseInt(e.target.value) || 1))} 
                      />
                    </div>
                    <select 
                      className="w-full bg-slate-50 dark:bg-slate-700 p-4 rounded-xl font-medium text-base outline-none" 
                      onChange={e => setEntityForm((p: any) => ({ ...p, classId: e.target.value }))}
                    >
                      <option value="">Selecione a Turma...</option>
                      {state.classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                    <select 
                      className="w-full bg-slate-50 dark:bg-slate-700 p-4 rounded-xl font-medium text-base outline-none" 
                      onChange={e => setEntityForm((p: any) => ({ ...p, subjectId: e.target.value }))}
                    >
                      <option value="">Selecione a Disciplina...</option>
                      {state.subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <button 
                    onClick={handleAISuggest} 
                    disabled={isAiLoading} 
                    className="w-full bg-gradient-to-r from-cyan-600 to-indigo-700 text-white font-semibold py-4 rounded-2xl uppercase text-sm flex items-center justify-center gap-3 shadow-xl active:scale-95 transition-all disabled:opacity-60"
                  >
                    {isAiLoading ? (
                      <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                      <><BrainCircuit size={20} /> Analisar e Sugerir</>
                    )}
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-500">{aiSuggestions.length} sugestao(oes) gerada(s)</p>
                    <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 px-3 py-1 rounded-full">IA Pronta</span>
                  </div>
                  <div className="max-h-72 overflow-y-auto space-y-3 pr-1">
{aiSuggestions.map((s, i) => (
                      <div key={i} className="p-4 bg-gradient-to-r from-emerald-50 to-cyan-50 dark:from-emerald-900/20 dark:to-cyan-900/20 rounded-2xl border border-emerald-200 dark:border-emerald-800 shadow-sm hover:shadow-md transition-all">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <span className="font-bold text-slate-800 dark:text-white">{s.day} - {s.slot}ª</span>
                            <p className="text-sm font-semibold text-cyan-600 dark:text-cyan-400">{state.rooms.find(r => r.id === s.roomId)?.name}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-bold bg-emerald-500 text-white px-2 py-1 rounded-full">Score {Math.round(s.score)}</span>
                          </div>
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-300 italic bg-white/50 dark:bg-slate-800/50 p-2 rounded-lg">
                          "{s.pedagogicalReason}"
                          {s.warnings?.length ? (
                            <span className="block text-xs mt-1 text-amber-600">⚠️ {s.warnings.join(', ')}</span>
                          ) : null}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-3 pt-4">
                    <button 
                      onClick={() => setAiSuggestions([])} 
                      className="flex-1 py-3 px-4 bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl font-medium hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
                    >
                      Gerar Novamente
                    </button>
                    <button 
                      onClick={applyAISuggestions} 
                      className="flex-1 py-3 px-4 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-500 transition-colors flex items-center justify-center gap-2"
                    >
                      <Check size={18} /> Aplicar Sugestões
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Entity Modal */}
      <EntityModal
        isOpen={!!isEntityModalOpen.type}
        onClose={() => { setIsEntityModalOpen({ type: null }); setEntityForm({ role: 'Leitor' }); }}
        onSave={addEntity}
        entityType={isEntityModalOpen.type}
        formData={entityForm}
        setFormData={setEntityForm}
      />

      {/* Schedule Entry Modal - Adicionar Aula */}
      <ScheduleEntryModal
        isOpen={isAddModalOpen}
        onClose={() => { setIsAddModalOpen(false); setNewEntry({}); }}
        onSave={saveScheduleEntry}
        entry={newEntry}
        setEntry={setNewEntry}
        rooms={state.rooms}
        classes={state.classes}
        subjects={state.subjects}
        teachers={state.teachers}
        days={DAYS}
        slots={state.lessonSlots}
      />
      
      {/* Toast Container para notificacoes */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Teacher Modal */}
      <TeacherModal
        isOpen={isTeacherModalOpen}
        onClose={() => { setIsTeacherModalOpen(false); setEditingTeacher(null); }}
        teacher={editingTeacher}
        subjects={state.subjects}
        mode={editingTeacher ? 'edit' : 'add'}
        onSave={(teacher) => {
          if (editingTeacher) {
            // Update existing teacher
            setState(prev => ({
              ...prev,
              teachers: prev.teachers.map(t => t.id === teacher.id ? teacher : t)
            }));
          } else {
            // Add new teacher
            setState(prev => ({
              ...prev,
              teachers: [...prev.teachers, { ...teacher, id: generateId() }]
            }));
          }
          setIsTeacherModalOpen(false);
          setEditingTeacher(null);
        }}
      />
    </div>
  );
}

