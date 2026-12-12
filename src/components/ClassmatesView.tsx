import React, { useState } from 'react';
import { Check, LogOut, Users } from 'lucide-react';
import { motion } from 'motion/react';
import {
  AVATAR_COLORS,
  AvatarColorKey,
  MAX_LENGTHS,
  StudentProfile,
} from '../types';
import { CreativeCounter } from './CreativeNumber';
import { StudentAvatar } from './StudentAvatar';

interface ClassmatesViewProps {
  currentProfile: StudentProfile;
  classmates: StudentProfile[];
  onUpdateMyProfile: (displayName: string, avatarColor: AvatarColorKey) => Promise<void>;
  onSignOut: () => Promise<void>;
}

export function ClassmatesView({
  currentProfile,
  classmates,
  onUpdateMyProfile,
  onSignOut,
}: ClassmatesViewProps) {
  const [displayName, setDisplayName] = useState(currentProfile.displayName);
  const [avatarColor, setAvatarColor] = useState<AvatarColorKey>(currentProfile.avatarColor);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = displayName.trim().slice(0, MAX_LENGTHS.displayName);
    if (clean.length < 2) return;
    setSaving(true);
    setSavedNotice(false);
    try {
      await onUpdateMyProfile(clean, avatarColor);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Turma 2ª Série C de Enfermagem
          </h1>
          <div className="mt-1.5 flex items-center gap-3">
            <CreativeCounter
              value={classmates.length}
              label={classmates.length === 1 ? 'estudante conectado' : 'estudantes conectados'}
              accentHex="#0EA5E9"
            />
            <span className="text-slate-300" aria-hidden="true">·</span>
            <span className="text-xs text-slate-500">Sincronização em tempo real</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void onSignOut()}
          className="self-start sm:self-center inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sair da conta
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
          <div className="flex items-center gap-3.5 mb-5">
            <StudentAvatar
              name={displayName.trim() || currentProfile.displayName}
              avatarColor={avatarColor}
              size="lg"
            />
            <div>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Meu perfil e avatar
              </h2>
              <p className="text-xs text-slate-500">
                Personalize como os colegas te veem na sala
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="edit-profile-name"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Nome exibido
              </label>
              <input
                id="edit-profile-name"
                type="text"
                required
                minLength={2}
                maxLength={MAX_LENGTHS.displayName}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF5A36]"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-2">
                Escolha seu avatar
              </span>
              <div className="grid grid-cols-3 gap-2.5">
                {(Object.keys(AVATAR_COLORS) as AvatarColorKey[]).map((key) => {
                  const opt = AVATAR_COLORS[key];
                  const active = avatarColor === key;
                  return (
                    <motion.button
                      key={key}
                      type="button"
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => setAvatarColor(key)}
                      className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border text-xs font-semibold cursor-pointer transition-colors ${
                        active
                          ? 'border-slate-900 bg-orange-50/70 text-slate-900'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <img
                        src={opt.image}
                        alt={opt.label}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 rounded-xl object-cover"
                      />
                      <span>{opt.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 pt-1">
              {savedNotice ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                  <Check className="w-4 h-4" />
                  Perfil salvo
                </span>
              ) : (
                <span />
              )}

              <button
                type="submit"
                disabled={saving}
                className="px-4 py-2.5 rounded-xl bg-[#FF5A36] hover:bg-[#e84b28] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
              >
                {saving ? 'Salvando...' : 'Salvar alterações'}
              </button>
            </div>
          </form>
        </section>

        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 sm:p-6">
          <div className="flex items-center gap-2 mb-4">
            <Users className="w-4 h-4 text-[#0EA5E9]" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Colegas cadastrados
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            {classmates.map((student, idx) => {
              const isMe = student.uid === currentProfile.uid;

              return (
                <motion.div
                  key={student.uid}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: idx * 0.03 }}
                  whileHover={{ y: -2 }}
                  className="p-3.5 rounded-xl border border-slate-200 bg-white flex items-center gap-3"
                >
                  <StudentAvatar
                    name={student.displayName}
                    avatarColor={student.avatarColor}
                    size="lg"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 truncate">
                      {student.displayName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {isMe ? 'Você · 2ª Série C' : '2ª Série C · Enfermagem'}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
