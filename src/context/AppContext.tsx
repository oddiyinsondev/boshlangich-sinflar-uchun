import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  INITIAL_LESSONS,
  INITIAL_QUESTIONS,
  INITIAL_QUIZZES,
  INITIAL_SUBJECTS,
  INITIAL_TOPICS,
} from '../data/seedData';
import { loadAppState, saveAppState } from '../services/storage';
import { dispatchResultToAdmins, sendTelegramText, TELEGRAM_CONFIG } from '../services/telegram';
import { AppState, GradeLevel, Language, QuizResult } from '../types';

interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning';
  text: string;
}

interface AppContextValue {
  state: AppState;
  subjects: typeof INITIAL_SUBJECTS;
  topics: typeof INITIAL_TOPICS;
  lessons: typeof INITIAL_LESSONS;
  questions: typeof INITIAL_QUESTIONS;
  quizzes: typeof INITIAL_QUIZZES;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  setLanguage: (lang: Language) => void;
  setStudentIdentity: (name: string, avatar?: string, grade?: GradeLevel) => void;
  toggleSound: () => void;
  recordQuizResult: (
    result: Omit<QuizResult, 'id' | 'completedAt' | 'telegramSent'>
  ) => Promise<QuizResult>;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback((text: string, type: 'success' | 'info' | 'warning' = 'info') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, type, text }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Quietly retry any pending Telegram notifications when online
  useEffect(() => {
    const pending = state.telegramLogs.filter((l) => l.status === 'pending');
    if (pending.length === 0) return;

    let cancelled = false;
    (async () => {
      for (const item of pending) {
        if (cancelled) break;
        const res = await sendTelegramText(TELEGRAM_CONFIG.botToken, item.chatId, item.message);
        if (res.ok && !cancelled) {
          setState((prev) => ({
            ...prev,
            telegramLogs: prev.telegramLogs.map((l) =>
              l.id === item.id ? { ...l, status: 'sent', sentAt: new Date().toISOString() } : l
            ),
          }));
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const setLanguage = useCallback((language: Language) => {
    setState((prev) => ({ ...prev, language }));
  }, []);

  const setStudentIdentity = useCallback(
    (name: string, avatar?: string, grade?: GradeLevel) => {
      setState((prev) => ({
        ...prev,
        activeStudentName: name.trim(),
        activeStudentAvatar: avatar ?? prev.activeStudentAvatar,
        activeStudentGrade: grade ?? prev.activeStudentGrade,
      }));
    },
    []
  );

  const toggleSound = useCallback(() => {
    setState((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const recordQuizResult = useCallback(
    async (input: Omit<QuizResult, 'id' | 'completedAt' | 'telegramSent'>): Promise<QuizResult> => {
      const result: QuizResult = {
        ...input,
        id: `res-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        completedAt: new Date().toISOString(),
        telegramSent: false,
      };

      setState((prev) => ({
        ...prev,
        results: [result, ...prev.results].slice(0, 60),
      }));

      const logs = await dispatchResultToAdmins(state.telegramLogs, result);
      const anySent = logs.some((l) => l.status === 'sent');

      setState((prev) => ({
        ...prev,
        results: prev.results.map((r) => (r.id === result.id ? { ...r, telegramSent: anySent } : r)),
        telegramLogs: [...logs, ...prev.telegramLogs].slice(0, 50),
      }));

      if (anySent) {
        pushToast(
          state.language === 'ru'
            ? 'Результат отправлен в Telegram!'
            : 'Natija Telegramga yuborildi!',
          'success'
        );
      }

      return { ...result, telegramSent: anySent };
    },
    [pushToast, state.language, state.telegramLogs]
  );

  return (
    <AppContext.Provider
      value={{
        state,
        subjects: INITIAL_SUBJECTS,
        topics: INITIAL_TOPICS,
        lessons: INITIAL_LESSONS,
        questions: INITIAL_QUESTIONS,
        quizzes: INITIAL_QUIZZES,
        toasts,
        dismissToast,
        setLanguage,
        setStudentIdentity,
        toggleSound,
        recordQuizResult,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
