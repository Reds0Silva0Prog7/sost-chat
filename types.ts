export enum DayOfWeek {
  SEG = 'Segunda',
  TER = 'Terça',
  QUA = 'Quarta',
  QUI = 'Quinta',
  SEX = 'Sexta'
}

export type Role = 'Admin' | 'Editor' | 'Leitor';

export interface User {
  id: string;
  username: string;
  password?: string;
  name: string;
  role: Role;
}

export interface Room {
  id: string;
  name: string;
  capacity: number;
  theme: string;
}

export interface SchoolClass {
  id: string;
  name: string;
  grade: string;
  studentCount: number;
  shift: 'Manhã' | 'Tarde' | 'Noite' | 'Integral';
}

export interface Subject {
  id: string;
  name: string;
  color: string;
}

export interface Teacher {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  subjects: string[];
  workload?: number;
  formation?: string;
  observations?: string;
}

export interface TeacherAssignment {
  id: string;
  teacherId: string;
  subjectId: string;
  classId?: string;
  shift?: 'Manhã' | 'Tarde' | 'Noite' | 'Integral';
}

export interface AuditEntry {
  userId: string;
  userName: string;
  timestamp: string;
  action: 'created' | 'updated';
}

export interface LessonSlot {
  id: number;
  time: string;
  startTime: string;
  endTime: string;
  duration: number;
  isIntervalAfter?: boolean;
}

export interface ScheduleEntry {
  id: string;
  roomId: string;
  classId: string;
  subjectId: string;
  teacherId?: string;
  day: DayOfWeek;
  slot: number;
  auditLog?: AuditEntry[];
}

export interface LoginLog {
  id: string;
  timestamp: string;
  date: string;
  time: string;
  username: string;
  userId: string;
  userName: string;
  role: string;
  success: boolean;
  failReason?: string;
}

export interface SiteMedia {
  schoolName: string;
  schoolSubtitle: string;
  logoBase64: string;
  loginBgBase64: string;
  copyright: string;
}

export interface AppState {
  rooms: Room[];
  classes: SchoolClass[];
  subjects: Subject[];
  teachers: Teacher[];
  teacherAssignments: TeacherAssignment[];
  schedule: ScheduleEntry[];
  users: User[];
  lessonSlots: LessonSlot[];
  loginLogs: LoginLog[];
  siteMedia: SiteMedia;
}
