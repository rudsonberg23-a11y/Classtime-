import React, { useMemo, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  Edit3,
  Plus,
  Trash2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ActivityItem,
  DayOfWeek,
  EVENT_CATEGORIES,
  EventCategory,
  getDateStrFromDate,
  getDayOfWeekFromDateStr,
  MAX_LENGTHS,
  ScheduleSlot,
  SchoolEventItem,
} from '../types';

interface CalendarEventsViewProps {
  slots: ScheduleSlot[];
  activities: ActivityItem[];
  events: SchoolEventItem[];
  onAddEvent: (data: {
    title: string;
    dateStr: string;
    timeStr: string;
    category: EventCategory;
    description: string;
  }) => Promise<void>;
  onUpdateEvent: (
    event: SchoolEventItem,
    updates: {
      title: string;
      dateStr: string;
      timeStr: string;
      category: EventCategory;
      description: string;
    }
  ) => Promise<void>;
  onDeleteEvent: (eventId: string) => Promise<void>;
  onAddActivity: (data: {
    title: string;
    dayOfWeek: DayOfWeek;
    dateStr: string;
    subject: string;
    notes: string;
  }) => Promise<void>;
  onToggleActivity: (activity: ActivityItem) => Promise<void>;
  onDeleteActivity: (activityId: string) => Promise<void>;
  onJumpToDay: (day: DayOfWeek) => void;
}

const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

const WEEKDAY_HEADERS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export function CalendarEventsView({
  slots,
  activities,
  events,
  onAddEvent,
  onUpdateEvent,
  onDeleteEvent,
  onAddActivity,
  onToggleActivity,
  onDeleteActivity,
  onJumpToDay,
}: CalendarEventsViewProps) {
  const today = new Date();
  const todayStr = getDateStrFromDate(today);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDateStr, setSelectedDateStr] = useState(todayStr);

  const [eventTitle, setEventTitle] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [eventCategory, setEventCategory] = useState<EventCategory>('enfermagem');
  const [eventDescription, setEventDescription] = useState('');
  const [savingEvent, setSavingEvent] = useState(false);

  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [editEventTitle, setEditEventTitle] = useState('');
  const [editEventTime, setEditEventTime] = useState('');
  const [editEventCategory, setEditEventCategory] = useState<EventCategory>('enfermagem');
  const [editEventDesc, setEditEventDesc] = useState('');
  const [confirmDeleteEventId, setConfirmDeleteEventId] = useState<string | null>(null);

  const [actTitle, setActTitle] = useState('');
  const [actSubject, setActSubject] = useState('');
  const [savingActivity, setSavingActivity] = useState(false);

  const subjectOptions = useMemo(() => {
    const unique = new Set<string>();
    slots.forEach((s) => {
      if (s.subject.trim()) unique.add(s.subject.trim());
    });
    return Array.from(unique).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [slots]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const startOffset = firstDay.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

    const cells: { dateStr: string; dayNum: number; inMonth: boolean }[] = [];
    for (let i = 0; i < startOffset; i++) {
      const prevDate = new Date(viewYear, viewMonth, -(startOffset - 1 - i));
      cells.push({
        dateStr: getDateStrFromDate(prevDate),
        dayNum: prevDate.getDate(),
        inMonth: false,
      });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const current = new Date(viewYear, viewMonth, d);
      cells.push({
        dateStr: getDateStrFromDate(current),
        dayNum: d,
        inMonth: true,
      });
    }
    while (cells.length % 7 !== 0) {
      const nextIdx = cells.length - startOffset - daysInMonth + 1;
      const nextDate = new Date(viewYear, viewMonth + 1, nextIdx);
      cells.push({
        dateStr: getDateStrFromDate(nextDate),
        dayNum: nextDate.getDate(),
        inMonth: false,
      });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, SchoolEventItem[]>();
    for (const ev of events) {
      const list = map.get(ev.dateStr) || [];
      list.push(ev);
      map.set(ev.dateStr, list);
    }
    return map;
  }, [events]);

  const activitiesByDate = useMemo(() => {
    const map = new Map<string, ActivityItem[]>();
    for (const act of activities) {
      if (!act.dateStr) continue;
      const list = map.get(act.dateStr) || [];
      list.push(act);
      map.set(act.dateStr, list);
    }
    return map;
  }, [activities]);

  const selectedDateEvents = eventsByDate.get(selectedDateStr) || [];
  const selectedDateActivities = activitiesByDate.get(selectedDateStr) || [];

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim()) return;
    setSavingEvent(true);
    try {
      await onAddEvent({
        title: eventTitle.trim().slice(0, MAX_LENGTHS.eventTitle),
        dateStr: selectedDateStr,
        timeStr: eventTime.trim().slice(0, MAX_LENGTHS.eventTime),
        category: eventCategory,
        description: eventDescription.trim().slice(0, MAX_LENGTHS.eventDescription),
      });
      setEventTitle('');
      setEventTime('');
      setEventDescription('');
    } finally {
      setSavingEvent(false);
    }
  };

  const handleSaveEditEvent = async (ev: SchoolEventItem) => {
    if (!editEventTitle.trim()) return;
    await onUpdateEvent(ev, {
      title: editEventTitle.trim().slice(0, MAX_LENGTHS.eventTitle),
      dateStr: ev.dateStr,
      timeStr: editEventTime.trim().slice(0, MAX_LENGTHS.eventTime),
      category: editEventCategory,
      description: editEventDesc.trim().slice(0, MAX_LENGTHS.eventDescription),
    });
    setEditingEventId(null);
  };

  const handleCreateDateActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!actTitle.trim()) return;
    setSavingActivity(true);
    try {
      await onAddActivity({
        title: actTitle.trim().slice(0, MAX_LENGTHS.activityTitle),
        dayOfWeek: getDayOfWeekFromDateStr(selectedDateStr),
        dateStr: selectedDateStr,
        subject: actSubject.trim().slice(0, MAX_LENGTHS.subject),
        notes: '',
      });
      setActTitle('');
      setActSubject('');
    } finally {
      setSavingActivity(false);
    }
  };

  const selectedDateFormatted = selectedDateStr.split('-').reverse().join('/');
  const [selY, selM, selD] = selectedDateStr.split('-').map(Number);
  const selectedJsDate = new Date(selY, selM - 1, selD);
  const isWeekday = selectedJsDate.getDay() >= 1 && selectedJsDate.getDay() <= 5;
  const paddedSelectedDay = String(selD).padStart(2, '0');

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Calendário & Eventos da Turma
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Clique em qualquer dia para registrar eventos escolares, avisos ou atividades com data marcada
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setViewYear(today.getFullYear());
              setViewMonth(today.getMonth());
              setSelectedDateStr(todayStr);
            }}
            className="self-start sm:self-center px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Ir para hoje
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Month Grid */}
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="font-display text-xl font-bold text-slate-900">
              {MONTH_NAMES[viewMonth]}{' '}
              <span className="text-[#FF5A36] tabular-nums">{viewYear}</span>
            </h2>
            <div className="flex items-center gap-1.5">
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={goPrevMonth}
                className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                aria-label="Mês anterior"
              >
                <ChevronLeft className="w-4 h-4" />
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={goNextMonth}
                className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
                aria-label="Próximo mês"
              >
                <ChevronRight className="w-4 h-4" />
              </motion.button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5 mb-2">
            {WEEKDAY_HEADERS.map((wd) => (
              <div
                key={wd}
                className="text-center text-xs font-bold text-slate-400 uppercase py-1"
              >
                {wd}
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${viewYear}-${viewMonth}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="grid grid-cols-7 gap-1.5"
            >
              {calendarCells.map((cell) => {
                const cellEvents = eventsByDate.get(cell.dateStr) || [];
                const cellActivities = activitiesByDate.get(cell.dateStr) || [];
                const isSelected = cell.dateStr === selectedDateStr;
                const isToday = cell.dateStr === todayStr;

                return (
                  <motion.button
                    key={cell.dateStr}
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => setSelectedDateStr(cell.dateStr)}
                    className={`min-h-[76px] sm:min-h-[88px] p-2 rounded-xl border text-left flex flex-col justify-between transition-colors cursor-pointer ${
                      isSelected
                        ? 'border-[#FF5A36] bg-orange-50/70'
                        : cell.inMonth
                        ? 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60'
                        : 'border-slate-100 bg-slate-50/50 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 w-full">
                      <span
                        className={`font-display text-sm font-extrabold tabular-nums w-7 h-7 rounded-lg flex items-center justify-center ${
                          isToday
                            ? 'bg-[#FF5A36] text-white'
                            : isSelected
                            ? 'text-[#FF5A36]'
                            : cell.inMonth
                            ? 'text-slate-800'
                            : 'text-slate-400'
                        }`}
                      >
                        {String(cell.dayNum).padStart(2, '0')}
                      </span>

                      {(cellEvents.length > 0 || cellActivities.length > 0) && (
                        <span className="flex items-center gap-1">
                          {cellEvents.slice(0, 2).map((ev) => (
                            <span
                              key={ev.id}
                              className="w-2 h-2 rounded-full"
                              style={{ backgroundColor: EVENT_CATEGORIES[ev.category].colorHex }}
                            />
                          ))}
                          {cellActivities.length > 0 && (
                            <span className="w-2 h-2 rounded-full bg-violet-500" />
                          )}
                        </span>
                      )}
                    </div>

                    <div className="space-y-0.5 mt-1 w-full overflow-hidden">
                      {cellEvents.slice(0, 2).map((ev) => (
                        <p
                          key={ev.id}
                          className="text-[10px] font-semibold text-slate-700 truncate leading-tight"
                        >
                          {ev.title}
                        </p>
                      ))}
                      {cellEvents.length === 0 && cellActivities.length > 0 && (
                        <p className="text-[10px] font-medium text-violet-700 truncate">
                          {cellActivities.length}{' '}
                          {cellActivities.length === 1 ? 'atividade' : 'atividades'}
                        </p>
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </section>

        {/* Selected Date Events & Activities */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <motion.div
                  key={selectedDateStr}
                  initial={{ scale: 0.85, rotate: -6 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                  className="w-12 h-12 rounded-2xl bg-pink-50 border-2 border-pink-200 flex items-center justify-center shrink-0"
                >
                  <span className="font-display text-2xl font-extrabold text-[#EC4899] tabular-nums">
                    {paddedSelectedDay}
                  </span>
                </motion.div>
                <div>
                  <p className="text-xs font-semibold text-slate-500 font-mono tabular-nums">
                    {selectedDateFormatted}
                  </p>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Eventos do dia
                  </h2>
                </div>
              </div>
              {isWeekday && (
                <button
                  type="button"
                  onClick={() => onJumpToDay(getDayOfWeekFromDateStr(selectedDateStr))}
                  className="text-xs font-semibold text-slate-700 hover:text-[#FF5A36] border border-slate-200 px-3 py-1.5 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Ver 9 aulas
                </button>
              )}
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-2.5 pb-5 border-b border-slate-100">
              <input
                type="text"
                required
                maxLength={MAX_LENGTHS.eventTitle}
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                placeholder="Nome do evento..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF5A36] focus:border-[#FF5A36]"
              />

              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={eventCategory}
                  onChange={(e) => setEventCategory(e.target.value as EventCategory)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-[#FF5A36]"
                >
                  {(Object.keys(EVENT_CATEGORIES) as EventCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {EVENT_CATEGORIES[cat].label}
                    </option>
                  ))}
                </select>

                <input
                  type="text"
                  maxLength={MAX_LENGTHS.eventTime}
                  value={eventTime}
                  onChange={(e) => setEventTime(e.target.value)}
                  placeholder="Horário (opcional)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF5A36]"
                />
              </div>

              <textarea
                rows={2}
                maxLength={MAX_LENGTHS.eventDescription}
                value={eventDescription}
                onChange={(e) => setEventDescription(e.target.value)}
                placeholder="Detalhes do evento (opcional)..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 resize-none focus:outline-none focus:ring-2 focus:ring-[#FF5A36]"
              />

              <motion.button
                type="submit"
                whileTap={{ scale: 0.98 }}
                disabled={savingEvent || !eventTitle.trim()}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#EC4899] hover:bg-[#db2777] disabled:opacity-50 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{savingEvent ? 'Salvando...' : 'Adicionar evento'}</span>
              </motion.button>
            </form>

            <div className="pt-4 space-y-2.5">
              {selectedDateEvents.length === 0 ? (
                <p className="text-xs text-slate-500 py-2">
                  Nenhum evento marcado para {selectedDateFormatted}.
                </p>
              ) : (
                selectedDateEvents.map((ev) => {
                  const cat = EVENT_CATEGORIES[ev.category];
                  if (editingEventId === ev.id) {
                    return (
                      <div
                        key={ev.id}
                        className="p-3.5 rounded-xl border border-slate-300 bg-slate-50 space-y-2"
                      >
                        <input
                          type="text"
                          value={editEventTitle}
                          maxLength={MAX_LENGTHS.eventTitle}
                          onChange={(e) => setEditEventTitle(e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-sm"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <select
                            value={editEventCategory}
                            onChange={(e) => setEditEventCategory(e.target.value as EventCategory)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                          >
                            {(Object.keys(EVENT_CATEGORIES) as EventCategory[]).map((c) => (
                              <option key={c} value={c}>
                                {EVENT_CATEGORIES[c].label}
                              </option>
                            ))}
                          </select>
                          <input
                            type="text"
                            value={editEventTime}
                            maxLength={MAX_LENGTHS.eventTime}
                            onChange={(e) => setEditEventTime(e.target.value)}
                            placeholder="Horário"
                            className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs"
                          />
                        </div>
                        <textarea
                          rows={2}
                          value={editEventDesc}
                          maxLength={MAX_LENGTHS.eventDescription}
                          onChange={(e) => setEditEventDesc(e.target.value)}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs resize-none"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingEventId(null)}
                            className="px-3 py-1 rounded-lg text-xs text-slate-600 hover:bg-slate-200 cursor-pointer"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveEditEvent(ev)}
                            className="px-3 py-1 rounded-lg bg-[#EC4899] text-white text-xs font-semibold cursor-pointer"
                          >
                            Salvar
                          </button>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <motion.div
                      key={ev.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-3.5 rounded-xl border ${cat.surfaceClass}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className={`text-xs font-bold ${cat.textClass}`}>
                            {cat.label}
                            {ev.timeStr ? ` · ${ev.timeStr}` : ''}
                          </p>
                          <h3 className="font-display text-sm font-bold text-slate-900 mt-0.5 break-words">
                            {ev.title}
                          </h3>
                          {ev.description && (
                            <p className="text-xs text-slate-700 mt-1 leading-relaxed break-words">
                              {ev.description}
                            </p>
                          )}
                          <p className="text-[11px] text-slate-500 mt-2">
                            Por {ev.authorName}
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingEventId(ev.id);
                              setEditEventTitle(ev.title);
                              setEditEventTime(ev.timeStr);
                              setEditEventCategory(ev.category);
                              setEditEventDesc(ev.description);
                              setConfirmDeleteEventId(null);
                            }}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-white/70 cursor-pointer"
                            aria-label="Editar evento"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          {confirmDeleteEventId === ev.id ? (
                            <button
                              type="button"
                              onClick={() => {
                                void onDeleteEvent(ev.id);
                                setConfirmDeleteEventId(null);
                              }}
                              className="px-2 py-1 rounded-lg bg-rose-600 text-white text-[11px] font-semibold cursor-pointer"
                            >
                              Confirmar
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteEventId(ev.id)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-white/70 cursor-pointer"
                              aria-label="Excluir evento"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </section>

          {/* Date-pinned activities */}
          <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
            <div className="flex items-center gap-2 mb-3">
              <CalendarDays className="w-4 h-4 text-violet-600" />
              <h2 className="font-display text-base font-bold text-slate-900">
                Atividades em {selectedDateFormatted}
              </h2>
            </div>

            <form onSubmit={handleCreateDateActivity} className="space-y-2.5 pb-4 border-b border-slate-100">
              <input
                type="text"
                required
                maxLength={MAX_LENGTHS.activityTitle}
                value={actTitle}
                onChange={(e) => setActTitle(e.target.value)}
                placeholder="Escreva a atividade para esta data..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF5A36]"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  list="calendar-subjects-list"
                  maxLength={MAX_LENGTHS.subject}
                  value={actSubject}
                  onChange={(e) => setActSubject(e.target.value)}
                  placeholder="Disciplina (opcional)"
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF5A36]"
                />
                <datalist id="calendar-subjects-list">
                  {subjectOptions.map((sub) => (
                    <option key={sub} value={sub} />
                  ))}
                </datalist>
                <button
                  type="submit"
                  disabled={savingActivity || !actTitle.trim()}
                  className="px-4 py-2 rounded-xl bg-[#FF5A36] hover:bg-[#e84b28] disabled:opacity-50 text-white text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Adicionar
                </button>
              </div>
            </form>

            <div className="pt-3 space-y-2">
              {selectedDateActivities.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Sem atividades marcadas especificamente para esta data.
                </p>
              ) : (
                selectedDateActivities.map((act) => (
                  <div
                    key={act.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl border border-slate-200 bg-white"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => onToggleActivity(act)}
                        className="text-slate-400 hover:text-emerald-600 shrink-0 cursor-pointer"
                        aria-label="Alternar conclusão"
                      >
                        {act.completed ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                        ) : (
                          <Circle className="w-4 h-4" />
                        )}
                      </button>
                      <div className="min-w-0">
                        <p
                          className={`text-xs font-semibold truncate ${
                            act.completed ? 'line-through text-slate-400' : 'text-slate-900'
                          }`}
                        >
                          {act.title}
                        </p>
                        {act.subject && (
                          <p className="text-[11px] text-slate-500 truncate">{act.subject}</p>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteActivity(act.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 cursor-pointer shrink-0"
                      aria-label="Excluir atividade"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
