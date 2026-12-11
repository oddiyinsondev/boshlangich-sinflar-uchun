import React, { useState } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { STUDENT_AVATARS } from '../data/seedData';
import { t } from '../i18n/translations';
import { GradeLevel } from '../types';
import { playTone } from '../services/sound';

interface StudentNameGateProps {
  title?: string;
  subtitle?: string;
  onComplete: (name: string) => void;
  compact?: boolean;
}

export const StudentNameGate: React.FC<StudentNameGateProps> = ({
  title,
  subtitle,
  onComplete,
  compact = false,
}) => {
  const { state, setStudentIdentity } = useApp();
  const dict = t(state.language);
  const [name, setName] = useState(state.activeStudentName || '');
  const [avatar, setAvatar] = useState(state.activeStudentAvatar || '🦁');
  const [grade, setGrade] = useState<GradeLevel>(state.activeStudentGrade || 2);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError(dict.studentEntry.enterNameAlert);
      return;
    }
    playTone('correct', state.soundEnabled);
    setStudentIdentity(trimmed, avatar, grade);
    onComplete(trimmed);
  };

  return (
    <div
      className={`animate-pop mx-auto w-full max-w-lg rounded-3xl border-2 border-indigo-100 bg-white shadow-xl shadow-indigo-100/60 ${
        compact ? 'p-5 sm:p-6' : 'p-6 sm:p-8'
      }`}
    >
      <div className="mb-5 text-center">
        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 text-3xl shadow-lg shadow-indigo-200 animate-float">
          {avatar}
        </div>
        <h2 className="font-kid text-2xl sm:text-3xl font-bold text-slate-900">
          {title || dict.studentEntry.welcome}
        </h2>
        <p className="mt-1.5 text-sm sm:text-base text-slate-500">
          {subtitle || dict.studentEntry.subtitle}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-sm font-bold text-slate-700">
            {dict.studentEntry.nameLabel} <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            autoFocus
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError('');
            }}
            placeholder={dict.studentEntry.namePlaceholder}
            className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3.5 text-lg font-semibold text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none transition"
          />
          {error && <p className="mt-1.5 text-sm font-semibold text-rose-600">{error}</p>}
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
            {dict.studentEntry.gradeLabel}
          </label>
          <div className="grid grid-cols-4 gap-2">
            {([1, 2, 3, 4] as GradeLevel[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGrade(g)}
                className={`rounded-xl py-2.5 text-sm font-bold transition ${
                  grade === g
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {g}-{dict.common.grade}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
            {dict.studentEntry.avatarLabel}
          </label>
          <div className="flex flex-wrap justify-center gap-2">
            {STUDENT_AVATARS.map((av) => (
              <button
                key={av}
                type="button"
                onClick={() => {
                  setAvatar(av);
                  playTone('click', state.soundEnabled);
                }}
                className={`flex h-11 w-11 items-center justify-center rounded-xl text-2xl transition ${
                  avatar === av
                    ? 'bg-amber-100 ring-2 ring-amber-400 scale-110 shadow-sm'
                    : 'bg-slate-50 hover:bg-slate-100'
                }`}
              >
                {av}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 py-4 text-lg font-extrabold text-white shadow-lg shadow-indigo-200 hover:brightness-105 active:scale-[0.99] transition cursor-pointer"
        >
          <Sparkles className="h-5 w-5" />
          <span>{dict.studentEntry.startNow}</span>
          <ArrowRight className="h-5 w-5" />
        </button>
      </form>
    </div>
  );
};
