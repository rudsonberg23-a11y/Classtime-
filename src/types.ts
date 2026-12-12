import { Timestamp } from 'firebase/firestore';

export const TURMA_ID = '2C_ENFERMAGEM' as const;

export const MAX_LENGTHS = {
  displayName: 60,
  subject: 80,
  teacher: 80,
  activityTitle: 200,
  activityNotes: 400,
  eventTitle: 120,
  eventTime: 20,
  eventDescription: 500,
} as const;

export type DayOfWeek = 'segunda' | 'terca' | 'quarta' | 'quinta' | 'sexta';

export type SubjectColorKey =
  | 'coral'
  | 'amber'
  | 'emerald'
  | 'sky'
  | 'pink'
  | 'violet'
  | 'teal'
  | 'orange'
  | 'indigo';

export type AvatarColorKey = 'coral' | 'amber' | 'emerald' | 'sky' | 'pink' | 'violet';

export type EventCategory = 'escolar' | 'enfermagem' | 'evento' | 'aviso';

export interface StudentProfile {
  uid: string;
  displayName: string;
  turma: typeof TURMA_ID;
  avatarColor: AvatarColorKey;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface ScheduleSlot {
  id: string;
  turma: typeof TURMA_ID;
  dayOfWeek: DayOfWeek;
  period: number;
  startTime: string;
  endTime: string;
  subject: string;
  teacher: string;
  colorKey: SubjectColorKey;
  updatedByUid: string;
  updatedByName: string;
  updatedAt: Timestamp | null;
  existsInDb?: boolean;
}

export interface ActivityItem {
  id: string;
  turma: typeof TURMA_ID;
  title: string;
  dayOfWeek: DayOfWeek;
  dateStr: string;
  subject: string;
  notes: string;
  completed: boolean;
  authorUid: string;
  authorName: string;
  updatedByUid: string;
  updatedByName: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface SchoolEventItem {
  id: string;
  turma: typeof TURMA_ID;
  title: string;
  dateStr: string;
  timeStr: string;
  category: EventCategory;
  description: string;
  authorUid: string;
  authorName: string;
  updatedByUid: string;
  updatedByName: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export const DAYS_OF_WEEK: { key: DayOfWeek; label: string; short: string; accent: string }[] = [
  { key: 'segunda', label: 'Segunda-feira', short: 'Seg', accent: '#FF5A36' },
  { key: 'terca', label: 'Terça-feira', short: 'Ter', accent: '#F59E0B' },
  { key: 'quarta', label: 'Quarta-feira', short: 'Qua', accent: '#10B981' },
  { key: 'quinta', label: 'Quinta-feira', short: 'Qui', accent: '#0EA5E9' },
  { key: 'sexta', label: 'Sexta-feira', short: 'Sex', accent: '#EC4899' },
];

export const DEFAULT_PERIOD_TIMES: { period: number; startTime: string; endTime: string }[] = [
  { period: 1, startTime: '07:00', endTime: '07:45' },
  { period: 2, startTime: '07:45', endTime: '08:30' },
  { period: 3, startTime: '09:00', endTime: '09:50' },
  { period: 4, startTime: '09:50', endTime: '10:40' },
  { period: 5, startTime: '10:40', endTime: '11:30' },
  { period: 6, startTime: '13:10', endTime: '14:00' },
  { period: 7, startTime: '14:00', endTime: '14:50' },
  { period: 8, startTime: '15:20', endTime: '16:10' },
  { period: 9, startTime: '16:10', endTime: '17:00' },
];

export interface ScheduleBreak {
  afterPeriod: number;
  label: string;
  startTime: string;
  endTime: string;
  durationLabel: string;
}

export const SCHEDULE_BREAKS: ScheduleBreak[] = [
  {
    afterPeriod: 2,
    label: 'Intervalo da Manhã',
    startTime: '08:30',
    endTime: '09:00',
    durationLabel: '30 min',
  },
  {
    afterPeriod: 5,
    label: 'Intervalo do Almoço',
    startTime: '11:30',
    endTime: '13:10',
    durationLabel: '1h 40min',
  },
  {
    afterPeriod: 7,
    label: 'Intervalo da Tarde',
    startTime: '14:50',
    endTime: '15:20',
    durationLabel: '30 min',
  },
];

export const SUBJECT_COLORS: Record<
  SubjectColorKey,
  {
    label: string;
    bg: string;
    border: string;
    text: string;
    dot: string;
    accentBar: string;
  }
> = {
  coral: {
    label: 'Coral',
    bg: 'bg-orange-50',
    border: 'border-orange-200',
    text: 'text-orange-900',
    dot: 'bg-orange-500',
    accentBar: '#FF5A36',
  },
  amber: {
    label: 'Amarelo Sol',
    bg: 'bg-amber-50',
    border: 'border-amber-200',
    text: 'text-amber-900',
    dot: 'bg-amber-500',
    accentBar: '#F59E0B',
  },
  emerald: {
    label: 'Verde Menta',
    bg: 'bg-emerald-50',
    border: 'border-emerald-200',
    text: 'text-emerald-900',
    dot: 'bg-emerald-500',
    accentBar: '#10B981',
  },
  sky: {
    label: 'Azul Céu',
    bg: 'bg-sky-50',
    border: 'border-sky-200',
    text: 'text-sky-900',
    dot: 'bg-sky-500',
    accentBar: '#0EA5E9',
  },
  pink: {
    label: 'Rosa Vibrante',
    bg: 'bg-pink-50',
    border: 'border-pink-200',
    text: 'text-pink-900',
    dot: 'bg-pink-500',
    accentBar: '#EC4899',
  },
  violet: {
    label: 'Violeta',
    bg: 'bg-violet-50',
    border: 'border-violet-200',
    text: 'text-violet-900',
    dot: 'bg-violet-500',
    accentBar: '#8B5CF6',
  },
  teal: {
    label: 'Turquesa',
    bg: 'bg-teal-50',
    border: 'border-teal-200',
    text: 'text-teal-900',
    dot: 'bg-teal-500',
    accentBar: '#14B8A6',
  },
  orange: {
    label: 'Vermelho Energia',
    bg: 'bg-rose-50',
    border: 'border-rose-200',
    text: 'text-rose-900',
    dot: 'bg-rose-500',
    accentBar: '#F43F5E',
  },
  indigo: {
    label: 'Índigo',
    bg: 'bg-indigo-50',
    border: 'border-indigo-200',
    text: 'text-indigo-900',
    dot: 'bg-indigo-500',
    accentBar: '#6366F1',
  },
};

export const AVATAR_COLORS: Record<
  AvatarColorKey,
  { bg: string; text: string; ring: string; label: string; image: string }
> = {
  coral: {
    bg: 'bg-[#FF5A36]',
    text: 'text-white',
    ring: 'ring-orange-300',
    label: 'Panda',
    image: '/src/assets/images/avatar_mascot_coral_1797096032772.jpg',
  },
  emerald: {
    bg: 'bg-emerald-500',
    text: 'text-white',
    ring: 'ring-emerald-300',
    label: 'Dragão',
    image: '/src/assets/images/avatar_mascot_emerald_1797096033121.jpg',
  },
  sky: {
    bg: 'bg-sky-500',
    text: 'text-white',
    ring: 'ring-sky-300',
    label: 'Axolote',
    image: '/src/assets/images/avatar_mascot_sky_1797096033140.jpg',
  },
  amber: {
    bg: 'bg-amber-500',
    text: 'text-slate-950',
    ring: 'ring-amber-300',
    label: 'Capivara',
    image: '/src/assets/images/avatar_mascot_amber_1797096031518.jpg',
  },
  pink: {
    bg: 'bg-pink-500',
    text: 'text-white',
    ring: 'ring-pink-300',
    label: 'Raposa',
    image: '/src/assets/images/avatar_mascot_pink_1797096032352.jpg',
  },
  violet: {
    bg: 'bg-violet-600',
    text: 'text-white',
    ring: 'ring-violet-300',
    label: 'Coruja',
    image: '/src/assets/images/avatar_mascot_violet_1797096034770.jpg',
  },
};

export const EVENT_CATEGORIES: Record<
  EventCategory,
  { label: string; colorHex: string; surfaceClass: string; textClass: string }
> = {
  enfermagem: {
    label: 'Enfermagem',
    colorHex: '#10B981',
    surfaceClass: 'bg-emerald-50 border-emerald-200',
    textClass: 'text-emerald-800',
  },
  escolar: {
    label: 'Escolar',
    colorHex: '#0EA5E9',
    surfaceClass: 'bg-sky-50 border-sky-200',
    textClass: 'text-sky-800',
  },
  evento: {
    label: 'Evento da Turma',
    colorHex: '#EC4899',
    surfaceClass: 'bg-pink-50 border-pink-200',
    textClass: 'text-pink-800',
  },
  aviso: {
    label: 'Aviso',
    colorHex: '#F59E0B',
    surfaceClass: 'bg-amber-50 border-amber-200',
    textClass: 'text-amber-900',
  },
};

export function getTodayWeekday(): DayOfWeek {
  const day = new Date().getDay();
  if (day === 2) return 'terca';
  if (day === 3) return 'quarta';
  if (day === 4) return 'quinta';
  if (day === 5) return 'sexta';
  return 'segunda';
}

export function getDateStrFromDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getDayOfWeekFromDateStr(dateStr: string): DayOfWeek {
  const parts = dateStr.split('-').map(Number);
  if (parts.length !== 3) return 'segunda';
  const dt = new Date(parts[0], parts[1] - 1, parts[2]);
  const dow = dt.getDay();
  if (dow === 2) return 'terca';
  if (dow === 3) return 'quarta';
  if (dow === 4) return 'quinta';
  if (dow === 5) return 'sexta';
  return 'segunda';
}

export function buildEmptyScheduleTemplate(): ScheduleSlot[] {
  const defaultColors: SubjectColorKey[] = [
    'coral',
    'sky',
    'emerald',
    'amber',
    'pink',
    'violet',
    'teal',
    'orange',
    'indigo',
  ];
  const slots: ScheduleSlot[] = [];
  for (const day of DAYS_OF_WEEK) {
    for (const pt of DEFAULT_PERIOD_TIMES) {
      slots.push({
        id: `${day.key}_${pt.period}`,
        turma: TURMA_ID,
        dayOfWeek: day.key,
        period: pt.period,
        startTime: pt.startTime,
        endTime: pt.endTime,
        subject: '',
        teacher: '',
        colorKey: defaultColors[(pt.period - 1) % defaultColors.length],
        updatedByUid: '',
        updatedByName: '',
        updatedAt: null,
        existsInDb: false,
      });
    }
  }
  return slots;
}
