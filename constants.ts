import { DayOfWeek, Subject, Room, SchoolClass, User, LessonSlot, Teacher, TeacherAssignment, SiteMedia } from './types';

export const LESSON_SLOTS: LessonSlot[] = [
  { id: 1,  time: '07:20 - 08:10', startTime: '07:20', endTime: '08:10', duration: 50 },
  { id: 2,  time: '08:10 - 09:00', startTime: '08:10', endTime: '09:00', duration: 50 },
  { id: 3,  time: '09:00 - 09:50', startTime: '09:00', endTime: '09:50', duration: 50 },
  { id: 4,  time: '09:50 - 10:30', startTime: '09:50', endTime: '10:30', duration: 40, isIntervalAfter: true },
  { id: 5,  time: '10:50 - 11:40', startTime: '10:50', endTime: '11:40', duration: 50 },
  { id: 6,  time: '11:40 - 12:30', startTime: '11:40', endTime: '12:30', duration: 50, isIntervalAfter: true },
  { id: 7,  time: '13:00 - 13:50', startTime: '13:00', endTime: '13:50', duration: 50 },
  { id: 8,  time: '13:50 - 14:40', startTime: '13:50', endTime: '14:40', duration: 50 },
  { id: 9,  time: '14:40 - 15:30', startTime: '14:40', endTime: '15:30', duration: 50 },
  { id: 10, time: '15:30 - 16:20', startTime: '15:30', endTime: '16:20', duration: 50 },
  { id: 11, time: '16:20 - 17:10', startTime: '16:20', endTime: '17:10', duration: 50 },
  { id: 12, time: '17:10 - 17:30', startTime: '17:10', endTime: '17:30', duration: 20 },
];
                            
export const DAYS = Object.values(DayOfWeek);

export const INITIAL_USERS: User[] = [
  { id: 'u1', username: 'admin', password: 'admin', name: 'Administrador Geral', role: 'Admin' }
];

export const INITIAL_SUBJECTS: Subject[] = [
  { id: '1',  name: 'Matemática',       color: 'bg-blue-500'     },
  { id: '2',  name: 'Português',        color: 'bg-red-500'      },
  { id: '3',  name: 'Ciências',          color: 'bg-emerald-500'  },
  { id: '4',  name: 'Artes',            color: 'bg-orange-500'   },
  { id: '5',  name: 'História',         color: 'bg-amber-500'    },
  { id: '6',  name: 'Geografia',         color: 'bg-purple-500'   },
  { id: '7',  name: 'Inglês',            color: 'bg-indigo-500'   },
  { id: '8',  name: 'Redação',           color: 'bg-pink-500'     },
  { id: '9',  name: 'Informática',       color: 'bg-cyan-500'     },
  { id: '10', name: 'Ed. Digital',       color: 'bg-teal-500'     },
  { id: '11', name: 'Programação',        color: 'bg-slate-500'    },
  { id: '12', name: 'Robótica',           color: 'bg-rose-500'     },
  { id: '13', name: 'Literatura',         color: 'bg-amber-600'    },
  { id: '14', name: 'Ed. Financeira',    color: 'bg-green-500'    },
  { id: '15', name: 'Projeto de Vida',   color: 'bg-violet-500'   },
  { id: '16', name: 'Sociologia',         color: 'bg-zinc-500'     },
  { id: '17', name: 'Filosofia',         color: 'bg-stone-500'    },
  { id: '18', name: 'Física',             color: 'bg-sky-500'      },
  { id: '19', name: 'Química',            color: 'bg-lime-500'     },
  { id: '20', name: 'Biologia',           color: 'bg-emerald-600'  },
  { id: '21', name: 'Educação Física',    color: 'bg-red-600'      },
  { id: '22', name: 'PE',                 color: 'bg-orange-400'    },
  { id: '23', name: 'Matemática Aplicada', color: 'bg-blue-600'     },
  { id: '24', name: 'Leitura Dirigida',    color: 'bg-amber-700'    },
];

export const INITIAL_TEACHERS: Teacher[] = [
  { id: 't1', name: 'Prof. João Silva', email: 'joao@escola.com', phone: '(11) 99999-0001', subjects: ['1', '23'], workload: 20, formation: 'Licenciatura em Matemática' },
  { id: 't2', name: 'Profa. Maria Santos', email: 'maria@escola.com', phone: '(11) 99999-0002', subjects: ['2', '8'], workload: 22, formation: 'Licenciatura em Letras' },
  { id: 't3', name: 'Prof. Pedro Oliveira', email: 'pedro@escola.com', phone: '(11) 99999-0003', subjects: ['3', '18', '19', '20'], workload: 24, formation: 'Licenciatura em Ciências Biológicas' },
  { id: 't4', name: 'Profa. Ana Costa', email: 'ana@escola.com', phone: '(11) 99999-0004', subjects: ['4', '12'], workload: 18, formation: 'Licenciatura em Artes' },
  { id: 't5', name: 'Prof. Carlos Lima', email: 'carlos@escola.com', phone: '(11) 99999-0005', subjects: ['5', '16', '17'], workload: 20, formation: 'Licenciatura em História' },
  { id: 't6', name: 'Profa. Beatriz Alves', email: 'beatriz@escola.com', phone: '(11) 99999-0006', subjects: ['6', '14', '15'], workload: 22, formation: 'Licenciatura em Geografia' },
];

export const INITIAL_TEACHER_ASSIGNMENTS: TeacherAssignment[] = [
  { id: 'ta1', teacherId: 't1', subjectId: '1', shift: 'Manhã' },
  { id: 'ta2', teacherId: 't2', subjectId: '2', shift: 'Manhã' },
  { id: 'ta3', teacherId: 't3', subjectId: '3', shift: 'Tarde' },
  { id: 'ta4', teacherId: 't4', subjectId: '4', shift: 'Tarde' },
  { id: 'ta5', teacherId: 't5', subjectId: '5', shift: 'Manhã' },
  { id: 'ta6', teacherId: 't6', subjectId: '6', shift: 'Tarde' },
];

export const INITIAL_ROOMS: Room[] = [
  { id: 'r1',  name: 'LAB 1 - Tecnologia',           capacity: 35, theme: 'Tecnologia e Educação Digital' },
  { id: 'r2',  name: 'SALA 2 - Linguagens',        capacity: 30, theme: 'Linguagens' },
  { id: 'r3',  name: 'SALA 3 - Matemática',        capacity: 30, theme: 'Matemática e Exatas' },
  { id: 'r4',  name: 'SALA 4 - Geografia',          capacity: 30, theme: 'Geografia e Humanas' },
  { id: 'r5',  name: 'SALA 5 - Ciências',           capacity: 30, theme: 'Ciências' },
  { id: 'r6',  name: 'SALA 6 - Linguagens',         capacity: 30, theme: 'Linguagens' },
  { id: 'r7',  name: 'SALA 7 - Humanas',            capacity: 30, theme: 'Humanas' },
  { id: 'r8',  name: 'SALA 8 - Exatas',            capacity: 30, theme: 'Exatas' },
  { id: 'r9',  name: 'SALA 9 - Artes',             capacity: 25, theme: 'Artes e Complementares' },
  { id: 'r10', name: 'SALA 10 - Ed. Financeira',    capacity: 30, theme: 'Educação Financeira' },
  { id: 'r11', name: 'QUADRA',                      capacity: 50, theme: 'Educação Física' },
  { id: 'r12', name: 'SALA 11 (2A)',                capacity: 35, theme: 'Sala base 2A' },
  { id: 'r13', name: 'SALA 12 (2B)',                capacity: 35, theme: 'Sala base 2B' },
  { id: 'r14', name: 'SALA 13 (3A)',                capacity: 35, theme: 'Sala base 3A' },
  { id: 'r15', name: 'BIBLIOTECA',                  capacity: 25, theme: 'Leitura e Produção Textual' },
  { id: 'r16', name: 'LAB CIÊNCIAS',                capacity: 30, theme: 'Ciências Práticas' },
];

export const INITIAL_CLASSES: SchoolClass[] = [
  { id: 'c1', name: '7º Ano A',  grade: 'Fundamental', studentCount: 32, shift: 'Manhã' },
  { id: 'c2', name: '6º Ano A',  grade: 'Fundamental', studentCount: 28, shift: 'Manhã' },
  { id: 'c3', name: '1º Ano EM', grade: 'Médio',       studentCount: 40, shift: 'Tarde' },
];

export const DEFAULT_SITE_MEDIA: SiteMedia = {
  schoolName:      'SOST',
  schoolSubtitle:  'Gestão Inteligente de Salas Temáticas',
  logoBase64:      '',
  loginBgBase64:   '',
  copyright:       '©2026, Ruan Mateus M. da Silva. Todos os direitos reservados.',
};
