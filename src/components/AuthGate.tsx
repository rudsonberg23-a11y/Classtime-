import React, { useState } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
  User,
} from 'firebase/auth';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { CalendarDays, Clock, HeartPulse, LogIn, Mail, Sparkles, UserPlus, Users } from 'lucide-react';
import { motion } from 'motion/react';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import {
  AVATAR_COLORS,
  AvatarColorKey,
  MAX_LENGTHS,
  TURMA_ID,
} from '../types';
import { ClassCoverBanner } from './ClassCoverBanner';
import { StudentAvatar } from './StudentAvatar';

interface AuthGateProps {
  firebaseUser: User | null;
  needsProfileSetup: boolean;
  onProfileCreated: () => void;
}

type AuthMode = 'register' | 'login';

function translateAuthError(code: string, fallback: string): string {
  switch (code) {
    case 'auth/email-already-in-use':
      return 'Este e-mail já está cadastrado. Use a aba "Entrar" para acessar sua conta.';
    case 'auth/invalid-email':
      return 'Digite um endereço de e-mail válido.';
    case 'auth/weak-password':
      return 'A senha precisa ter pelo menos 6 caracteres.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'E-mail ou senha incorretos. Confira seus dados e tente novamente.';
    case 'auth/operation-not-allowed':
      return 'Ative o provedor "E-mail/senha" no Firebase Console (Authentication > Sign-in method) para liberar cadastros sem conta Google.';
    case 'auth/popup-closed-by-user':
      return 'A janela de login foi fechada antes de concluir.';
    default:
      return fallback;
  }
}

export function AuthGate({
  firebaseUser,
  needsProfileSetup,
  onProfileCreated,
}: AuthGateProps) {
  const [authMode, setAuthMode] = useState<AuthMode>('register');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState(
    firebaseUser?.displayName?.slice(0, MAX_LENGTHS.displayName) || ''
  );
  const [avatarColor, setAvatarColor] = useState<AvatarColorKey>('coral');
  const [savingProfile, setSavingProfile] = useState(false);

  const saveStudentProfileDocs = async (user: User, cleanName: string, chosenAvatar: AvatarColorKey) => {
    const batch = writeBatch(db);
    const profileRef = doc(db, 'studentProfiles', user.uid);
    const privateRef = doc(db, 'studentPrivate', user.uid);

    batch.set(profileRef, {
      uid: user.uid,
      displayName: cleanName,
      turma: TURMA_ID,
      avatarColor: chosenAvatar,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(privateRef, {
      uid: user.uid,
      email: (user.email || '').slice(0, 160),
      createdAt: serverTimestamp(),
    });

    await batch.commit();
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (authMode === 'register') {
      const cleanName = displayName.trim().slice(0, MAX_LENGTHS.displayName);
      if (cleanName.length < 2) {
        setAuthError('Digite seu nome com pelo menos 2 caracteres.');
        return;
      }
      if (password.length < 6) {
        setAuthError('Escolha uma senha com pelo menos 6 caracteres.');
        return;
      }

      setAuthLoading(true);
      try {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(cred.user, { displayName: cleanName });
        try {
          await saveStudentProfileDocs(cred.user, cleanName, avatarColor);
          onProfileCreated();
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `studentProfiles/${cred.user.uid}`);
        }
      } catch (err: unknown) {
        const code = (err as { code?: string })?.code || '';
        setAuthError(translateAuthError(code, 'Não foi possível criar a conta. Tente novamente.'));
      } finally {
        setAuthLoading(false);
      }
      return;
    }

    setAuthLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      setAuthError(translateAuthError(code, 'Não foi possível entrar. Verifique seus dados.'));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      setAuthError(translateAuthError(code, 'Não foi possível entrar com o Google.'));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleCompleteProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;

    const cleanName = displayName.trim().slice(0, MAX_LENGTHS.displayName);
    if (cleanName.length < 2) {
      setAuthError('Digite seu nome com pelo menos 2 caracteres.');
      return;
    }

    setAuthError(null);
    setSavingProfile(true);
    try {
      await saveStudentProfileDocs(firebaseUser, cleanName, avatarColor);
      onProfileCreated();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `studentProfiles/${firebaseUser.uid}`);
    } finally {
      setSavingProfile(false);
    }
  };

  if (firebaseUser && needsProfileSetup) {
    return (
      <div className="min-h-[calc(100vh-73px)] bg-[#fafaf9] flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="max-w-lg w-full bg-white border border-slate-200 rounded-2xl p-8 shadow-sm"
        >
          <div className="flex items-center gap-4 mb-6">
            <StudentAvatar
              name={displayName.trim() || firebaseUser.displayName || '2C'}
              avatarColor={avatarColor}
              size="xl"
            />
            <div>
              <h1 className="font-display text-2xl font-bold text-slate-900">
                Escolha seu avatar na turma
              </h1>
              <p className="text-sm text-slate-600 mt-0.5">
                2ª Série C de Enfermagem · Ensino Médio
              </p>
            </div>
          </div>

          <form onSubmit={handleCompleteProfile} className="space-y-5">
            <div>
              <label
                htmlFor="student-display-name"
                className="block text-sm font-semibold text-slate-800 mb-1.5"
              >
                Seu nome na turma
              </label>
              <input
                id="student-display-name"
                type="text"
                required
                minLength={2}
                maxLength={MAX_LENGTHS.displayName}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Como a turma te conhece"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#FF5A36] focus:border-[#FF5A36]"
              />
            </div>

            <div>
              <span className="block text-sm font-semibold text-slate-800 mb-2">
                Seu avatar de perfil
              </span>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                {(Object.keys(AVATAR_COLORS) as AvatarColorKey[]).map((key) => {
                  const opt = AVATAR_COLORS[key];
                  const active = avatarColor === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setAvatarColor(key)}
                      className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border transition-all cursor-pointer ${
                        active
                          ? 'border-slate-900 bg-orange-50/60 scale-[1.03]'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <img
                        src={opt.image}
                        alt={opt.label}
                        referrerPolicy="no-referrer"
                        className="w-11 h-11 rounded-xl object-cover"
                      />
                      <span className="text-[11px] font-semibold text-slate-700">{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {authError && (
              <p className="text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={savingProfile}
              className="w-full py-3 px-5 rounded-xl bg-[#FF5A36] hover:bg-[#e84b28] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              {savingProfile ? 'Criando sua conta...' : 'Entrar no calendário da 2ª C'}
            </button>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-73px)] bg-[#fafaf9] flex items-center justify-center px-6 py-8">
      <div className="max-w-6xl w-full space-y-6">
        <ClassCoverBanner />

        <div className="grid lg:grid-cols-12 gap-8 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-8 sm:p-10 flex flex-col justify-between"
          >
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#FF5A36] mb-4">
              <HeartPulse className="w-4 h-4" />
              <span>2ª Série C de Enfermagem · Ensino Médio</span>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight mb-4">
              Horário, atividades e eventos da turma sincronizados em tempo real.
            </h1>

            <p className="text-base text-slate-600 leading-relaxed mb-8 max-w-xl">
              Organize as 9 aulas diárias de segunda a sexta com os nomes dos professores, registre as atividades de cada dia e acompanhe os eventos da 2ª C com toda a sala conectada.
            </p>

            <div className="grid sm:grid-cols-3 gap-4 mb-8">
              <motion.div
                whileHover={{ y: -3 }}
                transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                className="p-4 rounded-xl bg-orange-50 border border-orange-200"
              >
                <div className="flex items-center justify-between mb-2">
                  <Clock className="w-5 h-5 text-[#FF5A36]" />
                  <span className="font-display text-2xl font-extrabold text-[#FF5A36] tabular-nums">
                    09
                  </span>
                </div>
                <h2 className="font-display font-bold text-slate-900 text-sm mb-1">
                  Aulas por dia
                </h2>
                <p className="text-xs text-slate-700 leading-relaxed">
                  De segunda a sexta, com horários, disciplinas e professores editáveis.
                </p>
              </motion.div>

              <motion.div
                whileHover={{ y: -3 }}
                transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                className="p-4 rounded-xl bg-emerald-50 border border-emerald-200"
              >
                <div className="flex items-center justify-between mb-2">
                  <Sparkles className="w-5 h-5 text-emerald-600" />
                  <span className="font-display text-2xl font-extrabold text-emerald-600 tabular-nums">
                    05
                  </span>
                </div>
                <h2 className="font-display font-bold text-slate-900 text-sm mb-1">
                  Dias da semana
                </h2>
                <p className="text-xs text-slate-700 leading-relaxed">
                  Espaço livre para os alunos anotarem as atividades de cada dia e matéria.
                </p>
              </motion.div>

              <motion.div
                whileHover={{ y: -3 }}
                transition={{ type: 'spring', stiffness: 360, damping: 22 }}
                className="p-4 rounded-xl bg-sky-50 border border-sky-200"
              >
                <div className="flex items-center justify-between mb-2">
                  <CalendarDays className="w-5 h-5 text-sky-600" />
                  <span className="font-display text-2xl font-extrabold text-sky-600 tabular-nums">
                    2C
                  </span>
                </div>
                <h2 className="font-display font-bold text-slate-900 text-sm mb-1">
                  Calendário vivo
                </h2>
                <p className="text-xs text-slate-700 leading-relaxed">
                  Eventos e atualizações compartilhadas na hora com toda a turma.
                </p>
              </motion.div>
            </div>
          </div>

          <div className="pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
            <div className="flex -space-x-2">
              {(Object.keys(AVATAR_COLORS) as AvatarColorKey[]).map((key) => (
                <img
                  key={key}
                  src={AVATAR_COLORS[key].image}
                  alt={`Avatar ${AVATAR_COLORS[key].label}`}
                  referrerPolicy="no-referrer"
                  className="w-9 h-9 rounded-xl object-cover ring-2 ring-white"
                />
              ))}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-500 flex-1 min-w-[200px]">
              <Users className="w-4 h-4 text-slate-400 shrink-0" />
              <span>
                Todos os alunos podem criar conta com e-mail ou Google, escolher um avatar e salvar alterações em tempo real.
              </span>
            </div>
          </div>
        </motion.div>

        {/* Auth Form Card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, delay: 0.05 }}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-7 sm:p-8 flex flex-col justify-center"
        >
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl mb-5">
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setAuthError(null);
              }}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                authMode === 'register'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              Criar conta
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setAuthError(null);
              }}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                authMode === 'login'
                  ? 'bg-white text-slate-950 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LogIn className="w-3.5 h-3.5" />
              Já tenho conta
            </button>
          </div>

          <h2 className="font-display text-2xl font-bold text-slate-900 mb-1">
            {authMode === 'register' ? 'Criar conta de estudante' : 'Entrar na turma'}
          </h2>
          <p className="text-xs text-slate-600 mb-5">
            {authMode === 'register'
              ? 'Crie seu acesso direto com e-mail e senha sem precisar de conta Google.'
              : 'Acesse com seu e-mail e senha cadastrados na 2ª Série C.'}
          </p>

          <form onSubmit={handleEmailAuth} className="space-y-3.5">
            {authMode === 'register' && (
              <>
                <div>
                  <label
                    htmlFor="register-name"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Seu nome
                  </label>
                  <input
                    id="register-name"
                    type="text"
                    required
                    minLength={2}
                    maxLength={MAX_LENGTHS.displayName}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Nome ou apelido na sala"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF5A36]"
                  />
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Escolha seu avatar
                  </span>
                  <div className="grid grid-cols-6 gap-1.5">
                    {(Object.keys(AVATAR_COLORS) as AvatarColorKey[]).map((key) => {
                      const opt = AVATAR_COLORS[key];
                      const active = avatarColor === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setAvatarColor(key)}
                          title={opt.label}
                          className={`p-1 rounded-xl border transition-all cursor-pointer ${
                            active
                              ? 'border-slate-900 bg-orange-50 scale-105'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <img
                            src={opt.image}
                            alt={opt.label}
                            referrerPolicy="no-referrer"
                            className="w-full aspect-square rounded-lg object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                E-mail
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seuemail@exemplo.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF5A36]"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Senha
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#FF5A36]"
              />
            </div>

            {authError && (
              <div className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2.5 leading-relaxed">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#FF5A36] hover:bg-[#e84b28] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              <Mail className="w-4 h-4" />
              <span>
                {authLoading
                  ? 'Conectando...'
                  : authMode === 'register'
                  ? 'Criar conta e entrar'
                  : 'Entrar com e-mail'}
              </span>
            </button>
          </form>

          <div className="relative my-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-2.5 text-slate-400 font-medium">ou</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={authLoading}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-60 text-slate-800 font-semibold text-sm transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4 text-slate-600" />
            <span>Continuar com Google</span>
          </button>
        </motion.div>
        </div>
      </div>
    </div>
  );
}
