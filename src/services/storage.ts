import { AppState } from '../types';

const STORAGE_KEY = 'bilimkids_student_state_v2';

export const DEFAULT_APP_STATE: AppState = {
  language: 'uz',
  activeStudentName: '',
  activeStudentAvatar: '🦁',
  activeStudentGrade: 2,
  soundEnabled: true,
  results: [],
  telegramLogs: [],
};

export function loadAppState(): AppState {
  if (typeof window === 'undefined') return DEFAULT_APP_STATE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_APP_STATE;
    return {
      ...DEFAULT_APP_STATE,
      ...(JSON.parse(raw) as Partial<AppState>),
    };
  } catch {
    return DEFAULT_APP_STATE;
  }
}

export function saveAppState(state: AppState) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage errors
  }
}
