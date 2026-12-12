import React from 'react';
import { motion } from 'motion/react';
import { SUBJECT_COLORS, SubjectColorKey } from '../types';

interface CreativePeriodTileProps {
  period: number;
  colorKey: SubjectColorKey;
  active: boolean;
  large?: boolean;
}

export function CreativePeriodTile({
  period,
  colorKey,
  active,
  large = false,
}: CreativePeriodTileProps) {
  const color = SUBJECT_COLORS[colorKey] || SUBJECT_COLORS.coral;
  const padded = String(period).padStart(2, '0');

  return (
    <motion.div
      whileHover={{ rotate: -6, scale: 1.08 }}
      whileTap={{ scale: 0.94 }}
      transition={{ type: 'spring', stiffness: 420, damping: 22 }}
      className={`relative shrink-0 select-none ${large ? 'w-14 h-14' : 'w-12 h-12'}`}
    >
      <div
        className="absolute inset-0 rounded-2xl translate-x-1 translate-y-1 transition-transform"
        style={{
          backgroundColor: color.accentBar,
          opacity: active ? 0.45 : 0.28,
        }}
        aria-hidden="true"
      />
      <div
        className={`relative w-full h-full rounded-2xl border-2 flex items-center justify-center transition-colors ${
          active
            ? `bg-white ${color.border} ${color.text}`
            : `bg-white/85 ${color.border} ${color.text} opacity-90`
        }`}
      >
        <span
          className={`font-display font-extrabold tracking-tight tabular-nums leading-none ${
            large ? 'text-2xl' : 'text-lg'
          }`}
        >
          {padded}
        </span>
        <span
          className={`absolute font-display font-extrabold opacity-80 ${
            large ? 'top-1.5 right-1.5 text-[10px]' : 'top-1 right-1.5 text-[9px]'
          }`}
          aria-hidden="true"
        >
          ª
        </span>
      </div>
    </motion.div>
  );
}

interface CreativeTimeDisplayProps {
  startTime: string;
  endTime: string;
  accentHex: string;
  active: boolean;
}

function splitClock(hhmm: string): { hour: string; min: string } {
  const [h = '00', m = '00'] = hhmm.split(':');
  return { hour: h, min: m };
}

function getDurationMinutes(start: string, end: string): number | null {
  const [sh, sm] = start.split(':').map(Number);
  const [eh, em] = end.split(':').map(Number);
  if ([sh, sm, eh, em].some((n) => Number.isNaN(n))) return null;
  const diff = eh * 60 + em - (sh * 60 + sm);
  return diff > 0 ? diff : null;
}

export function CreativeTimeDisplay({
  startTime,
  endTime,
  accentHex,
  active,
}: CreativeTimeDisplayProps) {
  const s = splitClock(startTime);
  const e = splitClock(endTime);
  const duration = getDurationMinutes(startTime, endTime);

  return (
    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 select-none">
      <div className="inline-flex items-baseline font-display tabular-nums leading-none">
        <span
          className="text-2xl sm:text-[26px] font-extrabold tracking-tight"
          style={{ color: active ? accentHex : '#334155' }}
        >
          {s.hour}
        </span>
        <span className="text-lg sm:text-xl font-bold text-slate-400 mx-[1px]">:</span>
        <span className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          {s.min}
        </span>
      </div>

      <span
        className="font-display text-base font-extrabold px-1"
        style={{ color: active ? accentHex : '#94A3B8' }}
        aria-hidden="true"
      >
        →
      </span>

      <div className="inline-flex items-baseline font-display tabular-nums leading-none">
        <span
          className="text-2xl sm:text-[26px] font-extrabold tracking-tight"
          style={{ color: active ? accentHex : '#334155' }}
        >
          {e.hour}
        </span>
        <span className="text-lg sm:text-xl font-bold text-slate-400 mx-[1px]">:</span>
        <span className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
          {e.min}
        </span>
      </div>

      {duration !== null && (
        <span className="font-mono text-[11px] font-semibold text-slate-500 tabular-nums ml-1">
          · {duration} min
        </span>
      )}
    </div>
  );
}

interface CreativeCounterPillProps {
  value: number;
  label: string;
  accentHex: string;
}

export function CreativeCounter({ value, label, accentHex }: CreativeCounterPillProps) {
  const padded = String(value).padStart(2, '0');
  return (
    <motion.div
      key={value}
      initial={{ scale: 0.9, opacity: 0.7 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 360, damping: 22 }}
      className="inline-flex items-baseline gap-1.5"
    >
      <span
        className="font-display text-2xl font-extrabold tracking-tight tabular-nums"
        style={{ color: accentHex }}
      >
        {padded}
      </span>
      <span className="text-xs font-medium text-slate-600">{label}</span>
    </motion.div>
  );
}
