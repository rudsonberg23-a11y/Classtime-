import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { Check } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AuthGate } from './components/AuthGate';
import { CalendarEventsView } from './components/CalendarEventsView';
import { ClassmatesView } from './components/ClassmatesView';
import { DayAndActivitiesView } from './components/DayAndActivitiesView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SlotEditorModal } from './components/SlotEditorModal';
import { StudentAvatar } from './components/StudentAvatar';
import { WeeklyGridView } from './components/WeeklyGridView';
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import {
  ActivityItem,
  AvatarColorKey,
  buildEmptyScheduleTemplate,
  DayOfWeek,
  EventCategory,
  getTodayWeekday,
  MAX_LENGTHS,
  ScheduleSlot,
  SchoolEventItem,
  StudentProfile,
  SubjectColorKey,
  TURMA_ID,
} from './types';

type ActiveTab = 'day' | 'weekly' | 'calendar' | 'classmates';

function MainApp() {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);
  const [currentProfile, setCurrentProfile] = useState<StudentProfile | null>(null);
  const [profileRefreshTick, setProfileRefreshTick] = useState(0);

  const [activeTab, setActiveTab] = useState<ActiveTab>('day');
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(() => getTodayWeekday());

  const [dbSlots, setDbSlots] = useState<ScheduleSlot[]>([]);
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [events, setEvents] = useState<SchoolEventItem[]>([]);
  const [classmates, setClassmates] = useState<StudentProfile[]>([]);

  const [editingSlot, setEditingSlot] = useState<ScheduleSlot | null>(null);
  const [savingSlot, setSavingSlot] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const triggerSyncNotice = useCallback((message: string) => {
    setSyncNotice(message);
    if (noticeTimerRef.current) {
      window.clearTimeout(noticeTimerRef.current);
    }
    noticeTimerRef.current = window.setTimeout(() => {
      setSyncNotice(null);
    }, 2600);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      setAuthReady(true);
      if (!user) {
        setCurrentProfile(null);
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!authReady || !firebaseUser) {
      setProfileLoading(false);
      return;
    }

    let cancelled = false;
    const loadProfile = async () => {
      setProfileLoading(true);
      const path = `studentProfiles/${firebaseUser.uid}`;
      try {
        const snap = await getDoc(doc(db, 'studentProfiles', firebaseUser.uid));
        if (!cancelled) {
          if (snap.exists()) {
            setCurrentProfile(snap.data() as StudentProfile);
          } else {
            setCurrentProfile(null);
          }
        }
      } catch (err) {
        if (!cancelled) {
          handleFirestoreError(err, OperationType.GET, path);
        }
      } finally {
        if (!cancelled) {
          setProfileLoading(false);
        }
      }
    };

    void loadProfile();
    return () => {
      cancelled = true;
    };
  }, [authReady, firebaseUser, profileRefreshTick]);

  const memberUid = currentProfile?.uid;

  useEffect(() => {
    if (!authReady || !memberUid) {
      setDbSlots([]);
      setActivities([]);
      setEvents([]);
      setClassmates([]);
      return;
    }

    const slotsQuery = query(
      collection(db, 'scheduleSlots'),
      where('turma', '==', TURMA_ID),
      limit(50)
    );
    const unsubSlots = onSnapshot(
      slotsQuery,
      (snapshot) => {
        const items: ScheduleSlot[] = snapshot.docs.map((d) => ({
          ...(d.data() as Omit<ScheduleSlot, 'id' | 'existsInDb'>),
          id: d.id,
          existsInDb: true,
        }));
        setDbSlots(items);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'scheduleSlots');
      }
    );

    const activitiesQuery = query(
      collection(db, 'activities'),
      where('turma', '==', TURMA_ID),
      limit(150)
    );
    const unsubActivities = onSnapshot(
      activitiesQuery,
      (snapshot) => {
        const items: ActivityItem[] = snapshot.docs.map((d) => ({
          ...(d.data() as Omit<ActivityItem, 'id'>),
          id: d.id,
        }));
        setActivities(items);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'activities');
      }
    );

    const eventsQuery = query(
      collection(db, 'events'),
      where('turma', '==', TURMA_ID),
      limit(100)
    );
    const unsubEvents = onSnapshot(
      eventsQuery,
      (snapshot) => {
        const items: SchoolEventItem[] = snapshot.docs.map((d) => ({
          ...(d.data() as Omit<SchoolEventItem, 'id'>),
          id: d.id,
        }));
        setEvents(items);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'events');
      }
    );

    const classmatesQuery = query(
      collection(db, 'studentProfiles'),
      where('turma', '==', TURMA_ID),
      limit(100)
    );
    const unsubClassmates = onSnapshot(
      classmatesQuery,
      (snapshot) => {
        const items: StudentProfile[] = snapshot.docs
          .map((d) => d.data() as StudentProfile)
          .sort((a, b) => a.displayName.localeCompare(b.displayName, 'pt-BR'));
        setClassmates(items);
      },
      (err) => {
        handleFirestoreError(err, OperationType.LIST, 'studentProfiles');
      }
    );

    return () => {
      unsubSlots();
      unsubActivities();
      unsubEvents();
      unsubClassmates();
    };
  }, [authReady, memberUid]);

  const mergedSlots = useMemo(() => {
    const template = buildEmptyScheduleTemplate();
    const map = new Map<string, ScheduleSlot>();
    for (const t of template) {
      map.set(t.id, t);
    }
    for (const s of dbSlots) {
      map.set(s.id, s);
    }
    return Array.from(map.values());
  }, [dbSlots]);

  const handleSaveSlot = useCallback(
    async (
      slot: ScheduleSlot,
      updates: {
        subject: string;
        teacher: string;
        startTime: string;
        endTime: string;
        colorKey: SubjectColorKey;
      }
    ) => {
      if (!currentProfile) return;
      setSavingSlot(true);
      const slotRef = doc(db, 'scheduleSlots', slot.id);
      const path = `scheduleSlots/${slot.id}`;
      try {
        if (slot.existsInDb) {
          await updateDoc(slotRef, {
            startTime: updates.startTime,
            endTime: updates.endTime,
            subject: updates.subject.slice(0, MAX_LENGTHS.subject),
            teacher: updates.teacher.slice(0, MAX_LENGTHS.teacher),
            colorKey: updates.colorKey,
            updatedByUid: currentProfile.uid,
            updatedByName: currentProfile.displayName.slice(0, MAX_LENGTHS.displayName),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(slotRef, {
            turma: TURMA_ID,
            dayOfWeek: slot.dayOfWeek,
            period: slot.period,
            startTime: updates.startTime,
            endTime: updates.endTime,
            subject: updates.subject.slice(0, MAX_LENGTHS.subject),
            teacher: updates.teacher.slice(0, MAX_LENGTHS.teacher),
            colorKey: updates.colorKey,
            updatedByUid: currentProfile.uid,
            updatedByName: currentProfile.displayName.slice(0, MAX_LENGTHS.displayName),
            updatedAt: serverTimestamp(),
          });
        }
        setEditingSlot(null);
        triggerSyncNotice('Aula salva e sincronizada para a turma');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      } finally {
        setSavingSlot(false);
      }
    },
    [currentProfile, triggerSyncNotice]
  );

  const handleAddActivity = useCallback(
    async (data: {
      title: string;
      dayOfWeek: DayOfWeek;
      dateStr: string;
      subject: string;
      notes: string;
    }) => {
      if (!currentProfile) return;
      try {
        await addDoc(collection(db, 'activities'), {
          turma: TURMA_ID,
          title: data.title.slice(0, MAX_LENGTHS.activityTitle),
          dayOfWeek: data.dayOfWeek,
          dateStr: data.dateStr.slice(0, 10),
          subject: data.subject.slice(0, MAX_LENGTHS.subject),
          notes: data.notes.slice(0, MAX_LENGTHS.activityNotes),
          completed: false,
          authorUid: currentProfile.uid,
          authorName: currentProfile.displayName.slice(0, MAX_LENGTHS.displayName),
          updatedByUid: currentProfile.uid,
          updatedByName: currentProfile.displayName.slice(0, MAX_LENGTHS.displayName),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        triggerSyncNotice('Atividade salva para toda a turma');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'activities');
      }
    },
    [currentProfile, triggerSyncNotice]
  );

  const handleToggleActivity = useCallback(
    async (activity: ActivityItem) => {
      if (!currentProfile) return;
      const path = `activities/${activity.id}`;
      try {
        await updateDoc(doc(db, 'activities', activity.id), {
          completed: !activity.completed,
          updatedByUid: currentProfile.uid,
          updatedByName: currentProfile.displayName.slice(0, MAX_LENGTHS.displayName),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [currentProfile]
  );

  const handleUpdateActivity = useCallback(
    async (
      activity: ActivityItem,
      updates: {
        title: string;
        dayOfWeek: DayOfWeek;
        dateStr: string;
        subject: string;
        notes: string;
      }
    ) => {
      if (!currentProfile) return;
      const path = `activities/${activity.id}`;
      try {
        await updateDoc(doc(db, 'activities', activity.id), {
          title: updates.title.slice(0, MAX_LENGTHS.activityTitle),
          dayOfWeek: updates.dayOfWeek,
          dateStr: updates.dateStr.slice(0, 10),
          subject: updates.subject.slice(0, MAX_LENGTHS.subject),
          notes: updates.notes.slice(0, MAX_LENGTHS.activityNotes),
          updatedByUid: currentProfile.uid,
          updatedByName: currentProfile.displayName.slice(0, MAX_LENGTHS.displayName),
          updatedAt: serverTimestamp(),
        });
        triggerSyncNotice('Atividade atualizada para a turma');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [currentProfile, triggerSyncNotice]
  );

  const handleDeleteActivity = useCallback(
    async (activityId: string) => {
      const path = `activities/${activityId}`;
      try {
        await deleteDoc(doc(db, 'activities', activityId));
        triggerSyncNotice('Atividade removida');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [triggerSyncNotice]
  );

  const handleAddEvent = useCallback(
    async (data: {
      title: string;
      dateStr: string;
      timeStr: string;
      category: EventCategory;
      description: string;
    }) => {
      if (!currentProfile) return;
      try {
        await addDoc(collection(db, 'events'), {
          turma: TURMA_ID,
          title: data.title.slice(0, MAX_LENGTHS.eventTitle),
          dateStr: data.dateStr,
          timeStr: data.timeStr.slice(0, MAX_LENGTHS.eventTime),
          category: data.category,
          description: data.description.slice(0, MAX_LENGTHS.eventDescription),
          authorUid: currentProfile.uid,
          authorName: currentProfile.displayName.slice(0, MAX_LENGTHS.displayName),
          updatedByUid: currentProfile.uid,
          updatedByName: currentProfile.displayName.slice(0, MAX_LENGTHS.displayName),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        triggerSyncNotice('Evento salvo no calendário da turma');
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, 'events');
      }
    },
    [currentProfile, triggerSyncNotice]
  );

  const handleUpdateEvent = useCallback(
    async (
      event: SchoolEventItem,
      updates: {
        title: string;
        dateStr: string;
        timeStr: string;
        category: EventCategory;
        description: string;
      }
    ) => {
      if (!currentProfile) return;
      const path = `events/${event.id}`;
      try {
        await updateDoc(doc(db, 'events', event.id), {
          title: updates.title.slice(0, MAX_LENGTHS.eventTitle),
          dateStr: updates.dateStr,
          timeStr: updates.timeStr.slice(0, MAX_LENGTHS.eventTime),
          category: updates.category,
          description: updates.description.slice(0, MAX_LENGTHS.eventDescription),
          updatedByUid: currentProfile.uid,
          updatedByName: currentProfile.displayName.slice(0, MAX_LENGTHS.displayName),
          updatedAt: serverTimestamp(),
        });
        triggerSyncNotice('Evento atualizado');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [currentProfile, triggerSyncNotice]
  );

  const handleDeleteEvent = useCallback(
    async (eventId: string) => {
      const path = `events/${eventId}`;
      try {
        await deleteDoc(doc(db, 'events', eventId));
        triggerSyncNotice('Evento removido');
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [triggerSyncNotice]
  );

  const handleUpdateMyProfile = useCallback(
    async (displayName: string, avatarColor: AvatarColorKey) => {
      if (!currentProfile) return;
      const path = `studentProfiles/${currentProfile.uid}`;
      try {
        await updateDoc(doc(db, 'studentProfiles', currentProfile.uid), {
          displayName: displayName.slice(0, MAX_LENGTHS.displayName),
          avatarColor,
          updatedAt: serverTimestamp(),
        });
        setProfileRefreshTick((t) => t + 1);
        triggerSyncNotice('Avatar e perfil salvos');
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    },
    [currentProfile, triggerSyncNotice]
  );

  const handleSignOut = useCallback(async () => {
    await signOut(auth);
  }, []);

  return (
    <div className="min-h-screen bg-[#fafaf9] text-slate-900 flex flex-col">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => setActiveTab('day')}
            className="font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Agenda 2º C · Enfermagem
          </button>

          {currentProfile && (
            <nav
              className="hidden md:flex items-center gap-6 text-sm font-semibold"
              aria-label="Navegação principal"
            >
              {(
                [
                  { id: 'day', label: 'Hoje e Atividades' },
                  { id: 'weekly', label: 'Grade Semanal' },
                  { id: 'calendar', label: 'Calendário' },
                  { id: 'classmates', label: 'Turma' },
                ] as { id: ActiveTab; label: string }[]
              ).map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`relative py-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      isActive ? 'text-slate-950' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <motion.span
                        layoutId="activeTopNav"
                        transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                        className="absolute bottom-0 inset-x-0 h-0.5 rounded-full bg-[#FF5A36]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          )}

          <div className="shrink-0">
            {currentProfile ? (
              <motion.button
                type="button"
                whileHover={{ scale: 1.05, rotate: [0, -2, 2, 0] }}
                whileTap={{ scale: 0.96 }}
                transition={{ duration: 0.25 }}
                onClick={() => setActiveTab('classmates')}
                className="inline-flex items-center gap-2.5 pl-1.5 pr-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <StudentAvatar
                  name={currentProfile.displayName}
                  avatarColor={currentProfile.avatarColor}
                  size="sm"
                />
                <span className="text-xs font-semibold text-slate-800 max-w-[120px] truncate">
                  {currentProfile.displayName}
                </span>
              </motion.button>
            ) : (
              <span className="text-xs font-semibold text-[#FF5A36] whitespace-nowrap shrink-0">
                Ensino Médio
              </span>
            )}
          </div>
        </div>
      </header>

      {!authReady || profileLoading ? (
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center space-y-3">
            <div className="w-10 h-10 rounded-xl bg-[#FF5A36]/15 border border-[#FF5A36]/30 mx-auto animate-pulse" />
            <p className="text-sm font-medium text-slate-600">
              Carregando agenda da 2ª Série C...
            </p>
          </div>
        </div>
      ) : !firebaseUser || !currentProfile ? (
        <AuthGate
          firebaseUser={firebaseUser}
          needsProfileSetup={Boolean(firebaseUser && !currentProfile)}
          onProfileCreated={() => setProfileRefreshTick((t) => t + 1)}
        />
      ) : (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
          <div className="md:hidden mb-5 flex items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl overflow-x-auto">
            {(
              [
                { id: 'day', label: 'Dia e Atividades' },
                { id: 'weekly', label: 'Grade' },
                { id: 'calendar', label: 'Calendário' },
                { id: 'classmates', label: 'Turma' },
              ] as { id: ActiveTab; label: string }[]
            ).map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex-1 px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    isActive ? 'text-slate-950' : 'text-slate-700'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeMobileNav"
                      transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                      className="absolute inset-0 rounded-lg bg-white shadow-sm"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18 }}
            >
              {activeTab === 'day' && (
                <DayAndActivitiesView
                  selectedDay={selectedDay}
                  onSelectDay={setSelectedDay}
                  slots={mergedSlots}
                  activities={activities}
                  events={events}
                  onEditSlot={(slot) => setEditingSlot(slot)}
                  onAddActivity={handleAddActivity}
                  onToggleActivity={handleToggleActivity}
                  onUpdateActivity={handleUpdateActivity}
                  onDeleteActivity={handleDeleteActivity}
                  onOpenCalendar={() => setActiveTab('calendar')}
                />
              )}

              {activeTab === 'weekly' && (
                <WeeklyGridView
                  slots={mergedSlots}
                  activities={activities}
                  onEditSlot={(slot) => setEditingSlot(slot)}
                  onJumpToDay={(day) => {
                    setSelectedDay(day);
                    setActiveTab('day');
                  }}
                />
              )}

              {activeTab === 'calendar' && (
                <CalendarEventsView
                  slots={mergedSlots}
                  activities={activities}
                  events={events}
                  onAddEvent={handleAddEvent}
                  onUpdateEvent={handleUpdateEvent}
                  onDeleteEvent={handleDeleteEvent}
                  onAddActivity={handleAddActivity}
                  onToggleActivity={handleToggleActivity}
                  onDeleteActivity={handleDeleteActivity}
                  onJumpToDay={(day) => {
                    setSelectedDay(day);
                    setActiveTab('day');
                  }}
                />
              )}

              {activeTab === 'classmates' && (
                <ClassmatesView
                  currentProfile={currentProfile}
                  classmates={classmates}
                  onUpdateMyProfile={handleUpdateMyProfile}
                  onSignOut={handleSignOut}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      )}

      <AnimatePresence>
        {editingSlot && (
          <SlotEditorModal
            slot={editingSlot}
            saving={savingSlot}
            onClose={() => setEditingSlot(null)}
            onSave={handleSaveSlot}
          />
        )}
      </AnimatePresence>

      {/* Real-time save feedback toast */}
      <AnimatePresence>
        {syncNotice && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-lg"
            role="status"
          >
            <span className="w-5 h-5 rounded-lg bg-emerald-500 flex items-center justify-center shrink-0">
              <Check className="w-3.5 h-3.5 text-white" />
            </span>
            <span>{syncNotice}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MainApp />
    </ErrorBoundary>
  );
}
