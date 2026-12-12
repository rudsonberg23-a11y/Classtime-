import React, { useState } from 'react';
import { Trash2, X } from 'lucide-react';
import { motion } from 'motion/react';
import {
  DAYS_OF_WEEK,
  MAX_LENGTHS,
  ScheduleSlot,
  SUBJECT_COLORS,
  SubjectColorKey,
} from '../types';

interface SlotEditorModalProps {
  slot: ScheduleSlot;
  saving: boolean;
  onClose: () => void;
  onSave: (
    slot: ScheduleSlot,
    updates: {
      subject: string;
      teacher: string;
      startTime: string;
      endTime: string;
      colorKey: SubjectColorKey;
    }
  ) => Promise<void>;
}

export function SlotEditorModal({ slot, saving, onClose, onSave }: SlotEditorModalProps) {
  const [subject, setSubject] = useState(slot.subject);
  const [teacher, setTeacher] = useState(slot.teacher);
  const [startTime, setStartTime] = useState(slot.startTime);
  const [endTime, setEndTime] = useState(slot.endTime);
  const [colorKey, setColorKey] = useState<SubjectColorKey>(slot.colorKey);
  const [error, setError] = useState<string | null>(null);

  const dayMeta = DAYS_OF_WEEK.find((d) => d.key === slot.dayOfWeek);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const timePattern = /^[0-9]{2}:[0-9]{2}$/;
    if (!timePattern.test(startTime) || !timePattern.test(endTime)) {
      setError('Use o formato HH:MM nos horários (ex: 07:00).');
      return;
    }
    setError(null);
    await onSave(slot, {
      subject: subject.trim().slice(0, MAX_LENGTHS.subject),
      teacher: teacher.trim().slice(0, MAX_LENGTHS.teacher),
      startTime,
      endTime,
      colorKey,
    });
  };

  const handleClear = async () => {
    setError(null);
    await onSave(slot, {
      subject: '',
      teacher: '',
      startTime,
      endTime,
      colorKey,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="slot-modal-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 8 }}
        transition={{ duration: 0.18 }}
        className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-lg"
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <p className="text-xs font-semibold text-slate-500">
              {dayMeta?.label} · {String(slot.period).padStart(2, '0')}ª Aula
            </p>
            <h2 id="slot-modal-title" className="font-display text-xl font-bold text-slate-900 mt-0.5">
              Editar aula e professor
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Fechar janela"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="slot-start-time"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Início
              </label>
              <input
                id="slot-start-time"
                type="time"
                required
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-sm tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF5A36] focus:border-[#FF5A36]"
              />
            </div>
            <div>
              <label
                htmlFor="slot-end-time"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Término
              </label>
              <input
                id="slot-end-time"
                type="time"
                required
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono text-sm tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF5A36] focus:border-[#FF5A36]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="slot-subject"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Disciplina
            </label>
            <input
              id="slot-subject"
              type="text"
              maxLength={MAX_LENGTHS.subject}
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Nome da disciplina"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF5A36] focus:border-[#FF5A36]"
            />
          </div>

          <div>
            <label
              htmlFor="slot-teacher"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Professor(a)
            </label>
            <input
              id="slot-teacher"
              type="text"
              maxLength={MAX_LENGTHS.teacher}
              value={teacher}
              onChange={(e) => setTeacher(e.target.value)}
              placeholder="Nome do(a) professor(a)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF5A36] focus:border-[#FF5A36]"
            />
          </div>

          <div>
            <span className="block text-xs font-semibold text-slate-700 mb-2">
              Cor da aula
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(SUBJECT_COLORS) as SubjectColorKey[]).map((key) => {
                const c = SUBJECT_COLORS[key];
                const isSelected = colorKey === key;
                return (
                  <motion.button
                    key={key}
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setColorKey(key)}
                    className={`flex items-center gap-2 px-2.5 py-2 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? `${c.bg} border-slate-900 ${c.text} shadow-sm`
                        : `${c.bg} ${c.border} ${c.text} opacity-80 hover:opacity-100`
                    }`}
                  >
                    <span className={`w-3 h-3 rounded-full shrink-0 ${c.dot}`} />
                    <span className="truncate">{c.label.split(' ')[0]}</span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {error && (
            <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              {error}
            </p>
          )}

          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={handleClear}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Limpar aula
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-medium transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2 rounded-xl bg-[#FF5A36] hover:bg-[#e84b28] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {saving ? 'Salvando...' : 'Salvar'}
              </button>
            </div>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
