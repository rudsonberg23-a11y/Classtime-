import React, { useState } from 'react';
import { HeartPulse } from 'lucide-react';
import { motion } from 'motion/react';

export const APP_COVER_IMAGE = '/src/assets/images/capa_turma_enfermagem_1797095977026.jpg';

interface ClassCoverBannerProps {
  compact?: boolean;
  subtitle?: string;
}

export function ClassCoverBanner({
  compact = false,
  subtitle = '“Enfermagem: a arte de cuidar com ciência, empatia e coragem em cada plantão e sala de aula.”',
}: ClassCoverBannerProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <motion.section
      initial={{ opacity: 0, y: 12, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 280, damping: 24 }}
      aria-label="Capa da turma 2ª Série C de Enfermagem"
      className={`relative overflow-hidden rounded-2xl border border-slate-200 bg-white ${
        compact ? 'min-h-[176px] sm:min-h-[212px]' : 'min-h-[224px] sm:min-h-[275px]'
      }`}
    >
      {!imgFailed ? (
        <div className="absolute inset-0">
          <img
            src={APP_COVER_IMAGE}
            alt="Capa ilustrada da 2ª Série C de Enfermagem"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover object-right"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-white via-white/95 sm:via-white/90 to-white/10"
            aria-hidden="true"
          />
        </div>
      ) : (
        <div
          className="absolute inset-0 bg-gradient-to-r from-white via-emerald-50 to-orange-50"
          aria-hidden="true"
        />
      )}

      <div
        className={`relative z-10 flex flex-col justify-between h-full ${
          compact ? 'p-5 sm:p-7 max-w-xl' : 'p-6 sm:p-9 max-w-2xl'
        }`}
      >
        <div>
          <div className="inline-flex items-center gap-2.5 text-xs font-bold text-emerald-700 mb-2.5">
            <motion.span
              animate={{ scale: [1, 1.16, 1, 1.1, 1] }}
              transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 2 }}
              className="w-7 h-7 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0 shadow-sm"
            >
              <HeartPulse className="w-4 h-4" />
            </motion.span>
            <span>2ª Série C · Enfermagem · Ensino Médio</span>
          </div>

          <h2
            className={`font-display font-extrabold text-slate-900 tracking-tight leading-tight ${
              compact ? 'text-2xl sm:text-3xl' : 'text-3xl sm:text-4xl'
            }`}
          >
            Agenda Escolar da 2ª C
          </h2>

          <p className="text-sm sm:text-[15px] font-medium text-emerald-900 leading-relaxed mt-2 max-w-lg">
            {subtitle}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-200/70 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-slate-700">
          <motion.span whileHover={{ scale: 1.05 }} className="inline-flex items-baseline">
            <span className="font-display text-lg font-extrabold text-[#FF5A36] tabular-nums mr-1">
              09
            </span>
            aulas coloridas por dia
          </motion.span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <motion.span whileHover={{ scale: 1.05 }} className="inline-flex items-baseline">
            <span className="font-display text-lg font-extrabold text-emerald-600 tabular-nums mr-1">
              05
            </span>
            dias da semana
          </motion.span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span>Sincronizado para toda a turma</span>
        </div>
      </div>
    </motion.section>
  );
}
