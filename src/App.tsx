import React from 'react';
import { Bell, Globe, Volume2, VolumeX, X } from 'lucide-react';
import { AppProvider, useApp } from './context/AppContext';
import { t } from './i18n/translations';
import { StudentPortal } from './components/StudentPortal';

const MainShell: React.FC = () => {
  const { state, setLanguage, toggleSound, toasts, dismissToast } = useApp();
  const lang = state.language;
  const dict = t(lang);

  return (
    <div className="min-h-screen overflow-x-hidden flex flex-col bg-gradient-to-b from-indigo-50/70 via-slate-50 to-white">
      {/* Clean Top Navbar (No Teacher / Parent / Super Admin tabs) */}
      <header className="sticky top-0 z-40 border-b border-indigo-100/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-3.5 py-2.5 sm:px-6 sm:py-3">
          {/* Brand */}
          <div className="flex items-center gap-2.5 min-w-0">
            <img src="/icon.svg" alt="BilimKids" className="h-9 w-9 sm:h-10 sm:w-10 rounded-xl shadow-sm shrink-0" />
            <div className="min-w-0">
              <span className="font-kid text-xl sm:text-2xl font-bold bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500 bg-clip-text text-transparent">
                {dict.appName}
              </span>
              <span className="block text-[10px] sm:text-[11px] font-semibold text-slate-400 -mt-1 truncate">
                {dict.tagline}
              </span>
            </div>
          </div>

          {/* Sound & Language */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              onClick={toggleSound}
              className="rounded-xl bg-slate-100 p-2.5 text-slate-600 hover:bg-slate-200 cursor-pointer"
              title={state.soundEnabled ? 'Ovoz yoniq' : 'Ovoz o‘chiq'}
            >
              {state.soundEnabled ? (
                <Volume2 className="h-4 w-4 text-indigo-600" />
              ) : (
                <VolumeX className="h-4 w-4 text-slate-400" />
              )}
            </button>
            <button
              onClick={() => setLanguage(lang === 'uz' ? 'ru' : 'uz')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 px-3 py-2 text-xs font-extrabold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>{lang === 'uz' ? 'O‘Z' : 'RU'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Student Content */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-3.5 py-4 sm:px-6 sm:py-6">
        <StudentPortal />
      </main>

      {/* Footer */}
      <footer className="hidden sm:block border-t border-slate-100 bg-white py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} BilimKids — 1–4-sinf o‘quvchilari uchun interaktiv ta’lim platformasi
      </footer>

      {/* Toast Notifications */}
      <div className="fixed bottom-20 sm:bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto animate-pop flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs sm:text-sm font-bold shadow-lg border ${
              toast.type === 'success'
                ? 'bg-emerald-600 text-white border-emerald-500'
                : toast.type === 'warning'
                  ? 'bg-amber-500 text-white border-amber-400'
                  : 'bg-slate-900 text-white border-slate-800'
            }`}
          >
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 shrink-0" />
              <span>{toast.text}</span>
            </div>
            <button onClick={() => dismissToast(toast.id)} className="opacity-80 hover:opacity-100 cursor-pointer">
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <MainShell />
    </AppProvider>
  );
}

export default App;
