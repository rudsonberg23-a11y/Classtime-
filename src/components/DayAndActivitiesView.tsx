import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Coffee,
  Edit3,
  GraduationCap,
  Plus,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ActivityItem,
  DAYS_OF_WEEK,
  DayOfWeek,
  EVENT_CATEGORIES,
  MAX_LENGTHS,
  SCHEDULE_BREAKS,
  ScheduleSlot,
  SchoolEventItem,
  SUBJECT_COLORS,
} from '../types';
import { ClassCoverBanner } from './ClassCoverBanner';
import { CreativeCounter, CreativePeriodTile, CreativeTimeDisplay } from './CreativeNumber';

interface DayAndActivitiesViewProps {
  selectedDay: DayOfWeek;
  onSelectDay: (day: DayOfWeek) => void;
  slots: ScheduleSlot[];
  activities: ActivityItem[];
  events: SchoolEventItem[];
  onEditSlot: (slot: ScheduleSlot) => void;
  onAddActivity: (data: {
    title: string;
    dayOfWeek: DayOfWeek;
    dateStr: string;
    subject: string;
    notes: string;
  }) => Promise<void>;
  onToggleActivity: (activity: ActivityItem) => Promise<void>;
  onUpdateActivity: (
    activity: ActivityItem,
    updates: {
      title: string;
      dayOfWeek: DayOfWeek;
      dateStr: string;
      subject: string;
      notes: string;
    }
  ) => Promise<void>;
  onDeleteActivity: (activityId: string) => Promise<void>;
  onOpenCalendar: () => void;
}

export function DayAndActivitiesView({
  selectedDay,
  onSelectDay,
  slots,
  activities,
  events,
  onEditSlot,
  onAddActivity,
  onToggleActivity,
  onUpdateActivity,
  onDeleteActivity,
  onOpenCalendar,
}: DayAndActivitiesViewProps) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [dateStr, setDateStr] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editSubject, setEditSubject] = useState('');
  const [editDateStr, setEditDateStr] = useState('');
  const [editNotes, setEditNotes] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const dayMeta = DAYS_OF_WEEK.find((d) => d.key === selectedDay) || DAYS_OF_WEEK[0];

  const daySlots = useMemo(
    () =>
      slots
        .filter((s) => s.dayOfWeek === selectedDay)
        .sort((a, b) => a.period - b.period),
    [slots, selectedDay]
  );

  const subjectOptions = useMemo(() => {
    const unique = new Set<string>();
    slots.forEach((s) => {
      if (s.subject.trim()) unique.add(s.subject.trim());
    });
    return Array.from(unique).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [slots]);

  const dayActivities = useMemo(
    () =>
      activities
        .filter((a) => a.dayOfWeek === selectedDay)
        .sort((a, b) => {
          if (a.completed !== b.completed) return a.completed ? 1 : -1;
          const tA = a.createdAt?.toMillis() ?? 0;
          const tB = b.createdAt?.toMillis() ?? 0;
          return tB - tA;
        }),
    [activities, selectedDay]
  );

  const upcomingEvents = useMemo(() => {
    return [...events].sort((a, b) => a.dateStr.localeCompare(b.dateStr)).slice(0, 4);
  }, [events]);

  const handleCreateActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    setSubmitting(true);
    try {
      await onAddActivity({
        title: cleanTitle.slice(0, MAX_LENGTHS.activityTitle),
        dayOfWeek: selectedDay,
        dateStr: dateStr.trim(),
        subject: subject.trim().slice(0, MAX_LENGTHS.subject),
        notes: notes.trim().slice(0, MAX_LENGTHS.activityNotes),
      });
      setTitle('');
      setSubject('');
      setDateStr('');
      setNotes('');
    } finally {
      setSubmitting(false);
    }
  };

  const startEditActivity = (act: ActivityItem) => {
    setEditingId(act.id);
    setEditTitle(act.title);
    setEditSubject(act.subject);
    setEditDateStr(act.dateStr);
    setEditNotes(act.notes);
    setConfirmDeleteId(null);
  };

  const saveEditActivity = async (act: ActivityItem) => {
    if (!editTitle.trim()) return;
    await onUpdateActivity(act, {
      title: editTitle.trim().slice(0, MAX_LENGTHS.activityTitle),
      dayOfWeek: act.dayOfWeek,
      dateStr: editDateStr.trim(),
      subject: editSubject.trim().slice(0, MAX_LENGTHS.subject),
      notes: editNotes.trim().slice(0, MAX_LENGTHS.activityNotes),
    });
    setEditingId(null);
  };

  const filledCount = daySlots.filter((s) => s.subject.trim().length > 0).length;
  const pendingCount = dayActivities.filter((a) => !a.completed).length;

  return (
    <div className="space-y-6">
      <ClassCoverBanner compact />

      {/* Weekday selector bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Horário e Atividades do Dia
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
              <span className="text-sm font-semibold text-slate-800">{dayMeta.label}</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <CreativeCounter
                value={filledCount}
                label="de 09 aulas preenchidas"
                accentHex={dayMeta.accent}
              />
              <span aria-hidden="true" className="text-slate-300">·</span>
              <CreativeCounter
                value={pendingCount}
                label={pendingCount === 1 ? 'atividade pendente' : 'atividades pendentes'}
                accentHex="#10B981"
              />
            </div>
          </div>

          <div
            className="flex items-center gap-1.5 p-1.5 bg-slate-100 rounded-xl overflow-x-auto"
            role="tablist"
            aria-label="Selecionar dia da semana"
          >
            {DAYS_OF_WEEK.map((day) => {
              const isActive = day.key === selectedDay;
              return (
                <motion.button
                  key={day.key}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => onSelectDay(day.key)}
                  className={`relative px-3.5 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-white'
                      : 'text-slate-700 hover:text-slate-950 hover:bg-white/70'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeDayTab"
                      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                      style={{ backgroundColor: day.accent }}
                      className="absolute inset-0 rounded-lg shadow-sm"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10 hidden sm:inline">
                    {day.label.split('-')[0]}
                  </span>
                  <span className="relative z-10 sm:hidden">{day.short}</span>
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Split: 9 Lessons (left) + Daily Activities & Events (right) */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* 9 Lesson Plan Cards */}
        <section className="lg:col-span-7 space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                style={{ backgroundColor: dayMeta.accent }}
              >
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  9 Aulas de {dayMeta.label}
                </h2>
                <p className="text-xs text-slate-500">
                  Qualquer aluno pode editar disciplina, professor(a) ou horário
                </p>
              </div>
            </div>
            <span className="font-mono text-xs font-semibold text-slate-500 tabular-nums hidden sm:inline">
              {daySlots[0]?.startTime} – {daySlots[daySlots.length - 1]?.endTime}
            </span>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={selectedDay}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
              className="space-y-4"
            >
              {daySlots.map((slot, idx) => {
                const color = SUBJECT_COLORS[slot.colorKey] || SUBJECT_COLORS.coral;
                const hasSubject = slot.subject.trim().length > 0;
                const breakAfter = SCHEDULE_BREAKS.find((b) => b.afterPeriod === slot.period);
                const isLunch = breakAfter?.afterPeriod === 5;

                return (
                  <React.Fragment key={slot.id}>
                    <motion.article
                      initial={{ opacity: 0, y: 14, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        type: 'spring',
                        stiffness: 340,
                        damping: 24,
                        delay: idx * 0.035,
                      }}
                      whileHover={{ y: -3, scale: 1.008 }}
                      className={`relative overflow-hidden rounded-2xl border transition-colors ${color.bg} ${color.border}`}
                    >
                      {/* Vibrant Top Accent Bar — always colored per lesson */}
                      <div
                        className="h-2 w-full"
                        style={{ backgroundColor: color.accentBar }}
                      />

                      <div className="p-5 sm:p-6">
                        {/* Header Row: Creative Period Tile + Big Creative Schedule Numbers + Edit Action */}
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-4 min-w-0">
                            <CreativePeriodTile
                              period={slot.period}
                              colorKey={slot.colorKey}
                              active={hasSubject}
                              large
                            />

                            <div className="min-w-0">
                              <span className={`block text-[11px] font-bold mb-1 ${color.text} opacity-80`}>
                                {slot.period}ª Aula · Horário
                              </span>
                              <CreativeTimeDisplay
                                startTime={slot.startTime}
                                endTime={slot.endTime}
                                accentHex={color.accentBar}
                                active
                              />
                            </div>
                          </div>

                          <motion.button
                            type="button"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.94 }}
                            onClick={() => onEditSlot(slot)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border ${color.border} bg-white/90 hover:bg-white text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0 transition-colors cursor-pointer`}
                            aria-label={`Editar ${slot.period}ª aula`}
                          >
                            <Edit3 className="w-3.5 h-3.5" style={{ color: color.accentBar }} />
                            <span>{hasSubject ? 'Editar' : 'Preencher'}</span>
                          </motion.button>
                        </div>

                        {/* Subject & Teacher Details */}
                        <div className="mt-5 pt-4 border-t border-slate-900/10 grid sm:grid-cols-2 gap-4 items-center">
                          <div>
                            <span className={`block text-[11px] font-semibold ${color.text} opacity-75`}>
                              Disciplina
                            </span>
                            {hasSubject ? (
                              <h3 className="font-display text-xl font-extrabold text-slate-900 mt-0.5 break-words">
                                {slot.subject}
                              </h3>
                            ) : (
                              <p className="text-sm text-slate-600 italic mt-0.5">
                                Sem disciplina cadastrada
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-3">
                            <div
                              className="w-10 h-10 rounded-xl bg-white/90 flex items-center justify-center shrink-0"
                              style={{ color: color.accentBar }}
                            >
                              <GraduationCap className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <span className={`block text-[11px] font-semibold ${color.text} opacity-75`}>
                                Professor(a)
                              </span>
                              <p className="text-sm font-bold text-slate-900 truncate mt-0.5">
                                {slot.teacher.trim()
                                  ? slot.teacher
                                  : hasSubject
                                  ? 'Não informado'
                                  : 'A definir'}
                              </p>
                            </div>
                          </div>
                        </div>

                        {/* Footer Metadata */}
                        <div className="mt-4 pt-3 border-t border-slate-900/10 flex items-center justify-between gap-3 text-xs text-slate-600">
                          <span className="truncate">
                            {slot.updatedByName
                              ? `Alterado por ${slot.updatedByName}`
                              : 'Disponível para edição da turma'}
                          </span>
                          <span className={`font-semibold shrink-0 ${color.text}`}>
                            2ª Série C
                          </span>
                        </div>
                      </div>
                    </motion.article>

                    {breakAfter && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.22, delay: idx * 0.035 }}
                        className="rounded-2xl border border-dashed border-slate-300 bg-slate-100/85 px-5 py-3.5 flex flex-wrap items-center justify-between gap-3"
                        role="note"
                        aria-label={`${breakAfter.label} de ${breakAfter.startTime} às ${breakAfter.endTime}`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                              isLunch
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-amber-100 text-amber-700'
                            }`}
                          >
                            {isLunch ? (
                              <UtensilsCrossed className="w-5 h-5" />
                            ) : (
                              <Coffee className="w-5 h-5" />
                            )}
                          </div>
                          <div>
                            <p className="font-display text-sm font-extrabold text-slate-900">
                              {breakAfter.label}
                            </p>
                            <p className="text-xs text-slate-600">
                              Pausa para descanso e lanche · {breakAfter.durationLabel}
                            </p>
                          </div>
                        </div>

                        <div className="font-display text-lg font-extrabold text-slate-900 tabular-nums shrink-0">
                          {breakAfter.startTime} <span className="text-slate-400 mx-1">→</span>{' '}
                          {breakAfter.endTime}
                        </div>
                      </motion.div>
                    )}
                  </React.Fragment>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </section>

        {/* Right column: Activities of the Day + Quick Events */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
            <div className="mb-4">
              <h2 className="font-display text-lg font-bold text-slate-900">
                Atividades de {dayMeta.label.split('-')[0]}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Espaço livre para os estudantes registrarem as atividades do dia e por disciplina
              </p>
            </div>

            <form onSubmit={handleCreateActivity} className="space-y-3 pb-5 border-b border-slate-100">
              <div>
                <label htmlFor="activity-title-input" className="sr-only">
                  Atividade do dia
                </label>
                <input
                  id="activity-title-input"
                  type="text"
                  required
                  maxLength={MAX_LENGTHS.activityTitle}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Escreva a atividade do dia..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF5A36] focus:border-[#FF5A36]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label htmlFor="activity-subject-input" className="sr-only">
                    Disciplina
                  </label>
                  <input
                    id="activity-subject-input"
                    list="class-subjects-datalist"
                    type="text"
                    maxLength={MAX_LENGTHS.subject}
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Disciplina (opcional)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF5A36] focus:border-[#FF5A36]"
                  />
                  <datalist id="class-subjects-datalist">
                    {subjectOptions.map((sub) => (
                      <option key={sub} value={sub} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label htmlFor="activity-date-input" className="sr-only">
                    Data específica
                  </label>
                  <input
                    id="activity-date-input"
                    type="date"
                    value={dateStr}
                    onChange={(e) => setDateStr(e.target.value)}
                    aria-label="Data específica (opcional)"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF5A36] focus:border-[#FF5A36]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="activity-notes-input" className="sr-only">
                  Detalhes adicionais
                </label>
                <textarea
                  id="activity-notes-input"
                  rows={2}
                  maxLength={MAX_LENGTHS.activityNotes}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Observações (opcional)..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 resize-none focus:outline-none focus:ring-2 focus:ring-[#FF5A36] focus:border-[#FF5A36]"
                />
              </div>

              <motion.button
                type="submit"
                whileTap={{ scale: 0.98 }}
                disabled={submitting || !title.trim()}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#FF5A36] hover:bg-[#e84b28] disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{submitting ? 'Salvando...' : 'Adicionar atividade'}</span>
              </motion.button>
            </form>

            {/* Activity list */}
            <div className="pt-4 space-y-2.5">
              {dayActivities.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm font-medium text-slate-600">
                    Nenhuma atividade registrada para {dayMeta.label.split('-')[0]}.
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Use o espaço acima para adicionar a primeira atividade da turma.
                  </p>
                </div>
              ) : (
                <AnimatePresence initial={false}>
                  {dayActivities.map((act) => {
                    const isEditing = editingId === act.id;
                    const isConfirmingDelete = confirmDeleteId === act.id;

                    if (isEditing) {
                      return (
                        <motion.div
                          key={act.id}
                          layout
                          initial={{ opacity: 0, scale: 0.98 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          className="p-3.5 rounded-xl border border-slate-300 bg-slate-50 space-y-2.5"
                        >
                          <input
                            type="text"
                            value={editTitle}
                            maxLength={MAX_LENGTHS.activityTitle}
                            onChange={(e) => setEditTitle(e.target.value)}
                            className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm text-slate-900"
                          />
                          <div className="grid grid-cols-2 gap-2">
                            <input
                              type="text"
                              value={editSubject}
                              maxLength={MAX_LENGTHS.subject}
                              onChange={(e) => setEditSubject(e.target.value)}
                              placeholder="Disciplina"
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-900"
                            />
                            <input
                              type="date"
                              value={editDateStr}
                              onChange={(e) => setEditDateStr(e.target.value)}
                              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-mono text-slate-900"
                            />
                          </div>
                          <textarea
                            rows={2}
                            value={editNotes}
                            maxLength={MAX_LENGTHS.activityNotes}
                            onChange={(e) => setEditNotes(e.target.value)}
                            placeholder="Observações"
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs text-slate-900 resize-none"
                          />
                          <div className="flex items-center justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-200 cursor-pointer"
                            >
                              Cancelar
                            </button>
                            <button
                              type="button"
                              onClick={() => saveEditActivity(act)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FF5A36] text-white text-xs font-semibold hover:bg-[#e84b28] cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                              Salvar
                            </button>
                          </div>
                        </motion.div>
                      );
                    }

                    return (
                      <motion.div
                        key={act.id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.18 }}
                        className={`p-3.5 rounded-xl border transition-colors ${
                          act.completed
                            ? 'border-slate-100 bg-slate-50/70'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.82 }}
                            onClick={() => onToggleActivity(act)}
                            aria-label={
                              act.completed ? 'Marcar como pendente' : 'Marcar como concluída'
                            }
                            className="mt-0.5 text-slate-400 hover:text-emerald-600 transition-colors shrink-0 cursor-pointer"
                          >
                            {act.completed ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                            ) : (
                              <Circle className="w-5 h-5" />
                            )}
                          </motion.button>

                          <div className="min-w-0 flex-1">
                            <p
                              className={`text-sm font-semibold leading-snug break-words ${
                                act.completed ? 'line-through text-slate-400' : 'text-slate-900'
                              }`}
                            >
                              {act.title}
                            </p>

                            {(act.subject || act.dateStr) && (
                              <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-1.5">
                                {act.subject && (
                                  <span className="font-medium text-slate-700">{act.subject}</span>
                                )}
                                {act.subject && act.dateStr && <span aria-hidden="true">·</span>}
                                {act.dateStr && (
                                  <span className="font-mono tabular-nums">
                                    {act.dateStr.split('-').reverse().join('/')}
                                  </span>
                                )}
                              </p>
                            )}

                            {act.notes && (
                              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed break-words">
                                {act.notes}
                              </p>
                            )}

                            <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-slate-100">
                              <span className="text-[11px] text-slate-400 truncate">
                                Por {act.authorName}
                                {act.updatedByName && act.updatedByName !== act.authorName
                                  ? ` · Editado por ${act.updatedByName}`
                                  : ''}
                              </span>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => startEditActivity(act)}
                                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                                  aria-label="Editar atividade"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>

                                {isConfirmingDelete ? (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      void onDeleteActivity(act.id);
                                      setConfirmDeleteId(null);
                                    }}
                                    className="px-2 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-semibold hover:bg-rose-700 cursor-pointer"
                                  >
                                    Confirmar
                                  </button>
                                ) : (
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(act.id)}
                                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                    aria-label="Excluir atividade"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              )}
            </div>
          </section>

          {/* Compact Upcoming Events Card */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-[#EC4899]" />
                <h2 className="font-display text-base font-bold text-slate-900">
                  Próximos eventos
                </h2>
              </div>
              <button
                type="button"
                onClick={onOpenCalendar}
                className="text-xs font-semibold text-[#FF5A36] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Abrir calendário
              </button>
            </div>

            {upcomingEvents.length === 0 ? (
              <p className="text-xs text-slate-500">
                Nenhum evento cadastrado ainda. Abra o calendário para adicionar eventos da turma.
              </p>
            ) : (
              <div className="space-y-2.5">
                {upcomingEvents.map((ev) => {
                  const cat = EVENT_CATEGORIES[ev.category];
                  return (
                    <motion.div
                      key={ev.id}
                      whileHover={{ x: 2 }}
                      className={`p-3 rounded-xl border ${cat.surfaceClass} flex items-start justify-between gap-3`}
                    >
                      <div className="min-w-0">
                        <p className={`text-xs font-semibold ${cat.textClass}`}>
                          {cat.label} ·{' '}
                          <span className="font-mono tabular-nums">
                            {ev.dateStr.split('-').reverse().join('/')}
                          </span>
                          {ev.timeStr ? ` · ${ev.timeStr}` : ''}
                        </p>
                        <p className="text-sm font-bold text-slate-900 mt-0.5 truncate">
                          {ev.title}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
