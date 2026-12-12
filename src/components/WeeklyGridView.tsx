import React, { useMemo } from 'react';
import { Coffee, Edit3, UserCheck, UtensilsCrossed } from 'lucide-react';
import { motion } from 'motion/react';
import {
  ActivityItem,
  DAYS_OF_WEEK,
  DayOfWeek,
  SCHEDULE_BREAKS,
  ScheduleSlot,
  SUBJECT_COLORS,
} from '../types';

interface WeeklyGridViewProps {
  slots: ScheduleSlot[];
  activities: ActivityItem[];
  onEditSlot: (slot: ScheduleSlot) => void;
  onJumpToDay: (day: DayOfWeek) => void;
}

const PERIOD_ACCENTS = [
  '#FF5A36',
  '#0EA5E9',
  '#10B981',
  '#F59E0B',
  '#EC4899',
  '#8B5CF6',
  '#14B8A6',
  '#F43F5E',
  '#6366F1',
];

export function WeeklyGridView({
  slots,
  activities,
  onEditSlot,
  onJumpToDay,
}: WeeklyGridViewProps) {
  const periods = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  const slotMap = useMemo(() => {
    const map = new Map<string, ScheduleSlot>();
    for (const s of slots) {
      map.set(`${s.dayOfWeek}_${s.period}`, s);
    }
    return map;
  }, [slots]);

  const activityCountByDay = useMemo(() => {
    const counts: Record<DayOfWeek, number> = {
      segunda: 0,
      terca: 0,
      quarta: 0,
      quinta: 0,
      sexta: 0,
    };
    for (const a of activities) {
      if (!a.completed) {
        counts[a.dayOfWeek] = (counts[a.dayOfWeek] || 0) + 1;
      }
    }
    return counts;
  }, [activities]);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Grade Semanal · 2ª Série C de Enfermagem
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              9 aulas coloridas por dia de segunda a sexta · Clique em qualquer aula para editar disciplina, professor(a) ou horário
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                <th className="w-28 px-4 py-3.5 text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Aula
                </th>
                {DAYS_OF_WEEK.map((day) => {
                  const pending = activityCountByDay[day.key];
                  return (
                    <th key={day.key} className="px-3 py-3.5 align-top">
                      <button
                        type="button"
                        onClick={() => onJumpToDay(day.key)}
                        className="w-full text-left group cursor-pointer"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: day.accent }}
                          />
                          <span className="font-display text-sm font-bold text-slate-900 group-hover:text-[#FF5A36] transition-colors">
                            {day.label}
                          </span>
                        </div>
                        <p className="text-[11px] font-medium text-slate-500 mt-0.5 pl-4.5 tabular-nums">
                          {pending === 0
                            ? 'Sem atividades pendentes'
                            : `${String(pending).padStart(2, '0')} ${
                                pending === 1 ? 'atividade pendente' : 'atividades pendentes'
                              }`}
                        </p>
                      </button>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {periods.map((period, rowIdx) => {
                const refSlot = slotMap.get(`segunda_${period}`);
                const accent = PERIOD_ACCENTS[(period - 1) % PERIOD_ACCENTS.length];
                const padded = String(period).padStart(2, '0');
                const breakAfter = SCHEDULE_BREAKS.find((b) => b.afterPeriod === period);
                const isLunch = breakAfter?.afterPeriod === 5;

                return (
                  <React.Fragment key={period}>
                    <motion.tr
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22, delay: rowIdx * 0.03 }}
                      className="hover:bg-slate-50/40 transition-colors"
                    >
                      <td className="px-4 py-3.5 align-top border-r border-slate-100 bg-slate-50/40">
                        <div className="flex items-baseline gap-1">
                          <span
                            className="font-display text-3xl font-extrabold tabular-nums leading-none"
                            style={{ color: accent }}
                          >
                            {padded}
                          </span>
                          <span className="text-xs font-bold text-slate-500">ª</span>
                        </div>
                        {refSlot && (
                          <div className="font-display text-xs font-bold text-slate-700 tabular-nums mt-1.5">
                            {refSlot.startTime} → {refSlot.endTime}
                          </div>
                        )}
                      </td>

                      {DAYS_OF_WEEK.map((day) => {
                        const slot = slotMap.get(`${day.key}_${period}`);
                        if (!slot) return <td key={day.key} className="p-2.5" />;

                        const color = SUBJECT_COLORS[slot.colorKey] || SUBJECT_COLORS.coral;
                        const hasSubject = slot.subject.trim().length > 0;

                        return (
                          <td key={slot.id} className="p-2 align-top">
                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.03, y: -2 }}
                              whileTap={{ scale: 0.97 }}
                              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                              onClick={() => onEditSlot(slot)}
                              className={`relative overflow-hidden w-full text-left p-3 rounded-xl border transition-colors cursor-pointer group ${color.bg} ${color.border} ${
                                hasSubject ? 'hover:brightness-[0.98]' : 'border-dashed hover:brightness-[0.98]'
                              }`}
                            >
                              <div
                                className="absolute top-0 inset-x-0 h-1"
                                style={{ backgroundColor: color.accentBar }}
                                aria-hidden="true"
                              />
                              <div className="flex items-center justify-between gap-2 mb-1.5 pt-0.5">
                                <span
                                  className="font-display text-sm font-extrabold tabular-nums"
                                  style={{ color: color.accentBar }}
                                >
                                  {slot.startTime} <span className="text-slate-400">→</span> {slot.endTime}
                                </span>
                                <Edit3 className="w-3 h-3 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                              </div>

                              {hasSubject ? (
                                <>
                                  <p className={`font-display text-sm font-bold leading-snug truncate ${color.text}`}>
                                    {slot.subject}
                                  </p>
                                  <p className="text-xs text-slate-700 flex items-center gap-1 mt-1 truncate">
                                    <UserCheck className="w-3 h-3 text-slate-500 shrink-0" />
                                    <span className="truncate">
                                      {slot.teacher.trim() || 'Sem professor(a)'}
                                    </span>
                                  </p>
                                </>
                              ) : (
                                <p className={`text-xs font-medium py-1 opacity-75 ${color.text}`}>
                                  Adicionar aula
                                </p>
                              )}
                            </motion.button>
                          </td>
                        );
                      })}
                    </motion.tr>

                    {breakAfter && (
                      <tr className="bg-slate-100/80">
                        <td className="px-4 py-2.5 border-r border-slate-200/70">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                                isLunch
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-amber-100 text-amber-700'
                              }`}
                            >
                              {isLunch ? (
                                <UtensilsCrossed className="w-3.5 h-3.5" />
                              ) : (
                                <Coffee className="w-3.5 h-3.5" />
                              )}
                            </span>
                            <span className="font-display text-xs font-bold text-slate-800 whitespace-nowrap">
                              Intervalo
                            </span>
                          </div>
                        </td>
                        <td colSpan={DAYS_OF_WEEK.length} className="px-4 py-2.5">
                          <div className="flex items-center justify-between gap-4">
                            <span className="text-xs font-semibold text-slate-700">
                              {breakAfter.label} · {breakAfter.durationLabel}
                            </span>
                            <span className="font-display text-sm font-extrabold text-slate-900 tabular-nums">
                              {breakAfter.startTime} → {breakAfter.endTime}
                            </span>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
