import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Gamepad2,
  Languages,
  Play,
  Sparkles,
  Trophy,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t } from '../i18n/translations';
import { playTone, speakText } from '../services/sound';
import { GradeLevel, Quiz } from '../types';
import { AlphabetExplorer } from './AlphabetExplorer';
import { GamesHub } from './GamesHub';
import { QuizPlayer } from './QuizPlayer';
import { StudentNameGate } from './StudentNameGate';

type StudentSection = 'home' | 'alphabet' | 'quizzes' | 'games' | 'achievements';

export const StudentPortal: React.FC = () => {
  const { state, subjects, lessons, quizzes, setStudentIdentity } = useApp();
  const lang = state.language;
  const dict = t(lang);

  const [section, setSection] = useState<StudentSection>('home');
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [gradeFilter, setGradeFilter] = useState<GradeLevel | 'all'>('all');

  const myResults = useMemo(() => {
    const name = state.activeStudentName.trim().toLowerCase();
    if (!name) return [];
    return state.results.filter((r) => r.studentName.toLowerCase() === name);
  }, [state.results, state.activeStudentName]);

  const totalStars = myResults.reduce((sum, r) => sum + r.score, 0);
  const avgAccuracy =
    myResults.length > 0
      ? Math.round(myResults.reduce((s, r) => s + r.percentage, 0) / myResults.length)
      : 0;

  const filteredQuizzes = useMemo(() => {
    return quizzes.filter((q) => {
      const subOk = subjectFilter === 'all' || q.subjectId === subjectFilter;
      const grOk = gradeFilter === 'all' || q.grade === gradeFilter;
      return subOk && grOk;
    });
  }, [quizzes, subjectFilter, gradeFilter]);

  if (activeQuiz) {
    return <QuizPlayer quiz={activeQuiz} onExit={() => setActiveQuiz(null)} />;
  }

  if (section === 'games') {
    return (
      <div className="space-y-4">
        <button
          onClick={() => setSection('home')}
          className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm ring-1 ring-slate-200 cursor-pointer"
        >
          ← {dict.common.back}
        </button>
        <GamesHub />
      </div>
    );
  }

  return (
    <div className="space-y-5 pb-20 sm:pb-4">
      {/* Greeting Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 p-4 sm:p-6 text-white shadow-xl shadow-indigo-200">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0">
          <div className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-2xl sm:text-3xl backdrop-blur">
            {state.activeStudentAvatar || '🦁'}
          </div>
          <div className="min-w-0">
            <h1 className="font-kid text-xl sm:text-3xl font-bold truncate">
              {state.activeStudentName
                ? `${lang === 'ru' ? 'Привет' : 'Salom'}, ${state.activeStudentName}!`
                : dict.studentEntry.welcome}
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100 truncate">
              {state.activeStudentName
                ? `${state.activeStudentGrade}-${dict.common.grade} • ⭐ ${totalStars} ${dict.common.points}`
                : dict.studentEntry.subtitle}
            </p>
          </div>
        </div>

        {state.activeStudentName && (
          <button
            onClick={() => setStudentIdentity('')}
            className="rounded-xl bg-white/20 px-3 py-1.5 sm:px-3.5 sm:py-2 text-xs font-bold text-white hover:bg-white/30 backdrop-blur cursor-pointer"
          >
            {dict.studentEntry.changeName}
          </button>
        )}
      </div>

      {/* Tablet / Desktop Tabs */}
      <div className="hidden sm:flex gap-2">
        {(
          [
            { id: 'home', label: lang === 'ru' ? 'Главная' : 'Asosiy', icon: Sparkles },
            { id: 'alphabet', label: lang === 'ru' ? 'Алфавит' : 'Alifbo', icon: Languages },
            { id: 'quizzes', label: dict.nav.startQuiz, icon: ClipboardList },
            { id: 'games', label: dict.nav.playGames, icon: Gamepad2 },
            { id: 'achievements', label: dict.nav.myAchievements, icon: Trophy },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                playTone('click', state.soundEnabled);
                setSection(tab.id);
              }}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-extrabold transition cursor-pointer ${
                active
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200'
                  : 'bg-white text-slate-700 ring-1 ring-slate-200 hover:bg-indigo-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Mobile Sticky Bottom App Navigation (5 clean items) */}
      <nav className="sm:hidden fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-slate-200 bg-white/95 px-1 py-1.5 backdrop-blur-md shadow-[0_-4px_20px_rgba(15,23,42,0.08)]">
        {(
          [
            { id: 'home', label: lang === 'ru' ? 'Главная' : 'Asosiy', icon: Sparkles },
            { id: 'alphabet', label: lang === 'ru' ? 'Алфавит' : 'Alifbo', icon: Languages },
            { id: 'quizzes', label: lang === 'ru' ? 'Тесты' : 'Testlar', icon: ClipboardList },
            { id: 'games', label: lang === 'ru' ? 'Игры' : 'O‘yinlar', icon: Gamepad2 },
            { id: 'achievements', label: lang === 'ru' ? 'Награды' : 'Yutuq', icon: Trophy },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => {
                playTone('click', state.soundEnabled);
                setSection(tab.id);
              }}
              className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-extrabold transition cursor-pointer ${
                active ? 'text-indigo-600 bg-indigo-50/80' : 'text-slate-500'
              }`}
            >
              <Icon className={`h-5 w-5 ${active ? 'scale-110 text-indigo-600' : ''}`} />
              <span className="truncate max-w-full px-0.5">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* ALPHABET */}
      {section === 'alphabet' && <AlphabetExplorer />}

      {/* HOME */}
      {section === 'home' && (
        <div className="space-y-6">
          {!state.activeStudentName && <StudentNameGate compact onComplete={() => {}} />}

          {/* Main 3 Big Action Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <button
              onClick={() => {
                playTone('click', state.soundEnabled);
                setSection('alphabet');
              }}
              className="group rounded-3xl border-b-4 border-indigo-800 bg-gradient-to-br from-indigo-500 to-purple-600 p-6 text-left text-white shadow-lg hover:-translate-y-0.5 active:translate-y-0.5 transition cursor-pointer"
            >
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-3xl">
                🔤
              </div>
              <h3 className="font-kid text-2xl font-bold">
                {lang === 'ru' ? 'Алфавит' : 'Alifbo o‘rganish'}
              </h3>
              <p className="mt-1 text-sm text-indigo-100">
                {lang === 'ru'
                  ? 'Буквы, прописи, произношение и слова с картинками!'
                  : '29 ta harf, bosma-yozma ko‘rinishi, so‘zlar va ovozli o‘qish!'}
              </p>
            </button>

            <button
              onClick={() => {
                playTone('click', state.soundEnabled);
                setSection('quizzes');
              }}
              className="group rounded-3xl border-b-4 border-emerald-700 bg-gradient-to-br from-emerald-500 to-teal-600 p-6 text-left text-white shadow-lg hover:-translate-y-0.5 active:translate-y-0.5 transition cursor-pointer"
            >
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-3xl">
                📝
              </div>
              <h3 className="font-kid text-2xl font-bold">{dict.nav.startQuiz}</h3>
              <p className="mt-1 text-sm text-emerald-100">
                {lang === 'ru'
                  ? 'Выбери предмет, напиши имя и проверь свои знания!'
                  : 'Fanni tanla, ismingni yoz va yulduzlar yig‘!'}
              </p>
            </button>

            <button
              onClick={() => {
                playTone('click', state.soundEnabled);
                setSection('games');
              }}
              className="group rounded-3xl border-b-4 border-orange-700 bg-gradient-to-br from-amber-500 to-orange-600 p-6 text-left text-white shadow-lg hover:-translate-y-0.5 active:translate-y-0.5 transition cursor-pointer"
            >
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 text-3xl">
                🎮
              </div>
              <h3 className="font-kid text-2xl font-bold">{dict.nav.playGames}</h3>
              <p className="mt-1 text-sm text-amber-100">
                {lang === 'ru'
                  ? '6 весёлых игр: математика, слова, логика и пары!'
                  : '6 ta qiziqarli o‘yin: matematika, so‘zlar va mantiq!'}
              </p>
            </button>
          </div>

          {/* Interactive Mini-Lessons */}
          <div className="rounded-3xl bg-white p-4 sm:p-6 shadow-sm ring-1 ring-slate-200">
            <h3 className="font-kid text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2 mb-4">
              <BookOpen className="h-5 w-5 text-indigo-600" />
              {lang === 'ru' ? 'Интерактивные уроки' : 'Qiziqarli darsliklar'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {lessons.map((les) => {
                const sub = subjects.find((s) => s.id === les.subjectId);
                const linkedQuiz = quizzes.find((q) => q.id === les.quizId);
                return (
                  <div
                    key={les.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-xs font-bold text-slate-700 ring-1 ring-slate-200">
                          {sub?.icon} {sub?.name[lang]}
                        </span>
                        <button
                          onClick={() => speakText(`${les.title[lang]}. ${les.content[lang]}`, lang)}
                          className="rounded-full bg-amber-100 p-2 text-amber-700 hover:bg-amber-200 cursor-pointer"
                          title={dict.common.listen}
                        >
                          <Volume2 className="h-4 w-4" />
                        </button>
                      </div>
                      <h4 className="font-bold text-slate-900">{les.title[lang]}</h4>
                      <p className="mt-1 text-xs text-slate-600 leading-relaxed">{les.content[lang]}</p>
                    </div>
                    {linkedQuiz && (
                      <button
                        onClick={() => setActiveQuiz(linkedQuiz)}
                        className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2.5 text-xs font-extrabold text-white hover:bg-indigo-700 cursor-pointer"
                      >
                        <Play className="h-3.5 w-3.5" />
                        {dict.nav.startQuiz}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* QUIZZES */}
      {section === 'quizzes' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 rounded-2xl bg-white p-3 sm:p-4 shadow-sm ring-1 ring-slate-200">
            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs sm:text-sm font-bold text-slate-700"
            >
              <option value="all">{dict.common.all} ({dict.nav.subjects})</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.icon} {s.name[lang]}
                </option>
              ))}
            </select>
            <select
              value={gradeFilter}
              onChange={(e) =>
                setGradeFilter(e.target.value === 'all' ? 'all' : (Number(e.target.value) as GradeLevel))
              }
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs sm:text-sm font-bold text-slate-700"
            >
              <option value="all">{dict.common.all} (1–4-{dict.common.grade})</option>
              {[1, 2, 3, 4].map((g) => (
                <option key={g} value={g}>
                  {g}-{dict.common.grade}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredQuizzes.map((quiz) => {
              const sub = subjects.find((s) => s.id === quiz.subjectId);
              return (
                <div
                  key={quiz.id}
                  className="flex flex-col justify-between rounded-3xl bg-white p-5 shadow-sm ring-1 ring-slate-200 hover:shadow-lg transition"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r ${
                          sub?.color || 'from-indigo-500 to-purple-600'
                        } px-3 py-1 text-xs font-extrabold text-white`}
                      >
                        {sub?.icon} {sub?.name[lang]}
                      </span>
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-600">
                        {quiz.grade}-{dict.common.grade}
                      </span>
                    </div>
                    <h3 className="font-kid text-lg font-bold text-slate-900">{quiz.title[lang]}</h3>
                    <p className="mt-1 text-xs font-semibold text-slate-500">
                      {quiz.questionIds.length} savol • ~{quiz.totalDurationMin} {dict.common.minutes}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      playTone('click', state.soundEnabled);
                      setActiveQuiz(quiz);
                    }}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-indigo-800 bg-indigo-600 py-3.5 text-sm font-extrabold text-white shadow-md hover:bg-indigo-700 active:border-b-0 active:translate-y-0.5 transition cursor-pointer"
                  >
                    <Play className="h-4 w-4" />
                    {dict.nav.startQuiz}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* RESULTS & ACHIEVEMENTS */}
      {section === 'achievements' && (
        <div className="space-y-5">
          {!state.activeStudentName ? (
            <StudentNameGate compact onComplete={() => {}} />
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 text-center">
                  <div className="text-2xl font-extrabold text-indigo-600">{myResults.length}</div>
                  <div className="text-xs font-bold text-slate-500 mt-1">Bajarilgan</div>
                </div>
                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 text-center">
                  <div className="text-2xl font-extrabold text-amber-500">⭐ {totalStars}</div>
                  <div className="text-xs font-bold text-slate-500 mt-1">Jami ball</div>
                </div>
                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 text-center">
                  <div className="text-2xl font-extrabold text-emerald-600">{avgAccuracy}%</div>
                  <div className="text-xs font-bold text-slate-500 mt-1">{dict.common.accuracy}</div>
                </div>
                <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 text-center">
                  <div className="text-2xl font-extrabold text-purple-600">
                    {Math.floor(totalStars / 50) + 1}-daraja
                  </div>
                  <div className="text-xs font-bold text-slate-500 mt-1">Bilimdonlik</div>
                </div>
              </div>

              {/* Badges */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {[
                  {
                    title: 'Birinchi qadam',
                    desc: 'Kamida 1 ta test yoki o‘yin yakunlash',
                    unlocked: myResults.length >= 1,
                    icon: '🌟',
                  },
                  {
                    title: 'A’lochi yulduz',
                    desc: 'Testdan 90% dan yuqori natija olish',
                    unlocked: myResults.some((r) => r.percentage >= 90),
                    icon: '🏆',
                  },
                  {
                    title: 'O‘yin chempioni',
                    desc: 'Interaktiv o‘yinlarda qatnashish',
                    unlocked: myResults.some((r) => r.mode === 'game'),
                    icon: '🎮',
                  },
                  {
                    title: 'Matematika ustasi',
                    desc: 'Matematika bo‘yicha 50+ ball to‘plash',
                    unlocked:
                      myResults
                        .filter((r) => r.subjectId === 'math')
                        .reduce((s, r) => s + r.score, 0) >= 50,
                    icon: '🧮',
                  },
                  {
                    title: 'Faol bilimdon',
                    desc: 'Jami 150 ball to‘plash',
                    unlocked: totalStars >= 150,
                    icon: '🚀',
                  },
                ].map((badge) => (
                  <div
                    key={badge.title}
                    className={`flex items-center gap-3.5 rounded-2xl p-4 border-2 transition ${
                      badge.unlocked
                        ? 'border-amber-200 bg-amber-50/60'
                        : 'border-slate-200 bg-white opacity-60'
                    }`}
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm">
                      {badge.icon}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5 font-extrabold text-slate-900 text-sm">
                        <span>{badge.title}</span>
                        {badge.unlocked && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">{badge.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Recent Results List */}
              <div className="rounded-3xl bg-white p-4 sm:p-6 shadow-sm ring-1 ring-slate-200">
                <h3 className="font-kid text-lg font-bold text-slate-900 mb-3">
                  {dict.nav.myResults}
                </h3>
                {myResults.length === 0 ? (
                  <p className="text-sm text-slate-500 py-6 text-center">
                    {lang === 'ru'
                      ? 'У тебя пока нет результатов. Пройди первый тест или игру!'
                      : 'Hali natijalar yo‘q. Birinchi test yoki o‘yinni boshlang!'}
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {myResults.map((r) => (
                      <div
                        key={r.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 p-3.5"
                      >
                        <div>
                          <div className="font-bold text-slate-900 text-sm">{r.quizTitle}</div>
                          <div className="text-xs text-slate-500">
                            {r.subjectName} • {new Date(r.completedAt).toLocaleString()}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-xl bg-emerald-50 px-2.5 py-1 text-xs font-extrabold text-emerald-700">
                            {r.correctCount}/{r.totalQuestions} ({r.percentage}%)
                          </span>
                          <span className="rounded-xl bg-amber-50 px-2.5 py-1 text-xs font-extrabold text-amber-700">
                            ⭐ {r.score}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
