import React, { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Gamepad2,
  RotateCcw,
  Send,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t } from '../i18n/translations';
import { playTone } from '../services/sound';
import { GradeLevel } from '../types';
import { StudentNameGate } from './StudentNameGate';

type GameId =
  | 'chooseAnswer'
  | 'matchPairs'
  | 'buildWord'
  | 'logicPuzzle'
  | 'fastMath'
  | 'trueFalse';

interface GameSummary {
  gameId: GameId;
  title: string;
  subjectId: string;
  subjectName: string;
  correct: number;
  total: number;
  score: number;
  maxScore: number;
  durationSec: number;
}

export const GamesHub: React.FC<{ initialGame?: GameId | null }> = ({ initialGame = null }) => {
  const { state, recordQuizResult, setStudentIdentity } = useApp();
  const lang = state.language;
  const dict = t(lang);

  const [activeGame, setActiveGame] = useState<GameId | null>(initialGame);
  const [nameReady, setNameReady] = useState(Boolean(state.activeStudentName));
  const [summary, setSummary] = useState<GameSummary | null>(null);
  const [telegramStatus, setTelegramStatus] = useState<'sending' | 'sent' | 'queued'>('sending');

  const gameCards: Array<{
    id: GameId;
    emoji: string;
    title: string;
    desc: string;
    gradient: string;
  }> = [
    {
      id: 'chooseAnswer',
      emoji: '🎯',
      title: dict.games.chooseAnswer.title,
      desc: dict.games.chooseAnswer.desc,
      gradient: 'from-indigo-500 to-blue-600',
    },
    {
      id: 'matchPairs',
      emoji: '🧩',
      title: dict.games.matchPairs.title,
      desc: dict.games.matchPairs.desc,
      gradient: 'from-emerald-500 to-teal-600',
    },
    {
      id: 'buildWord',
      emoji: '🔤',
      title: dict.games.buildWord.title,
      desc: dict.games.buildWord.desc,
      gradient: 'from-amber-500 to-orange-600',
    },
    {
      id: 'logicPuzzle',
      emoji: '🧠',
      title: dict.games.logicPuzzle.title,
      desc: dict.games.logicPuzzle.desc,
      gradient: 'from-purple-500 to-fuchsia-600',
    },
    {
      id: 'fastMath',
      emoji: '⚡',
      title: dict.games.fastMath.title,
      desc: dict.games.fastMath.desc,
      gradient: 'from-rose-500 to-pink-600',
    },
    {
      id: 'trueFalse',
      emoji: '⚖️',
      title: dict.games.trueFalse.title,
      desc: dict.games.trueFalse.desc,
      gradient: 'from-cyan-500 to-sky-600',
    },
  ];

  const handleGameComplete = async (res: GameSummary) => {
    setSummary(res);
    playTone('celebrate', state.soundEnabled);
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.65 } });
    setTelegramStatus('sending');

    const pct = res.total > 0 ? Math.round((res.correct / res.total) * 100) : 100;
    const saved = await recordQuizResult({
      studentName: state.activeStudentName || 'O‘quvchi',
      grade: state.activeStudentGrade,
      className: `${state.activeStudentGrade}-sinf`,
      quizId: `game-${res.gameId}`,
      quizTitle: res.title,
      subjectId: res.subjectId,
      subjectName: res.subjectName,
      topicName: res.title,
      correctCount: res.correct,
      wrongCount: Math.max(0, res.total - res.correct),
      totalQuestions: res.total,
      score: res.score,
      maxScore: res.maxScore,
      percentage: pct,
      durationSec: res.durationSec,
      mode: 'game',
      gameName: res.title,
      answers: [],
      weakTopics: pct < 75 ? [res.title] : [],
    });
    setTelegramStatus(saved.telegramSent ? 'sent' : 'queued');
  };

  if (activeGame && !nameReady) {
    const meta = gameCards.find((g) => g.id === activeGame);
    return (
      <div className="space-y-4">
        <button
          onClick={() => setActiveGame(null)}
          className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm ring-1 ring-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          {dict.common.back}
        </button>
        <StudentNameGate
          title={`${meta?.emoji || '🎮'} ${meta?.title || ''}`}
          subtitle={
            lang === 'ru'
              ? 'Напиши своё имя и начинай играть!'
              : 'O‘yinni boshlash uchun faqat ismingni yoz!'
          }
          onComplete={() => setNameReady(true)}
        />
      </div>
    );
  }

  if (summary) {
    const pct = summary.total > 0 ? Math.round((summary.correct / summary.total) * 100) : 100;
    return (
      <div className="animate-pop mx-auto max-w-xl rounded-3xl border-2 border-indigo-100 bg-white p-6 sm:p-8 text-center shadow-xl">
        <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-lg">
          <Trophy className="h-10 w-10" />
        </div>
        <h2 className="font-kid text-3xl font-bold text-slate-900">
          Barakalla, {state.activeStudentName}! {state.activeStudentAvatar}
        </h2>
        <p className="mt-1 font-semibold text-indigo-600">{summary.title}</p>

        <div className="my-6 grid grid-cols-3 gap-3">
          <div className="rounded-2xl bg-emerald-50 p-4">
            <div className="text-2xl font-extrabold text-emerald-600">
              {summary.correct}/{summary.total}
            </div>
            <div className="text-xs font-bold text-emerald-700 mt-1">To‘g‘ri</div>
          </div>
          <div className="rounded-2xl bg-indigo-50 p-4">
            <div className="text-2xl font-extrabold text-indigo-600">{summary.score}</div>
            <div className="text-xs font-bold text-indigo-700 mt-1">{dict.common.score}</div>
          </div>
          <div className="rounded-2xl bg-amber-50 p-4">
            <div className="text-2xl font-extrabold text-amber-600">{pct}%</div>
            <div className="text-xs font-bold text-amber-700 mt-1">{dict.common.accuracy}</div>
          </div>
        </div>

        <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-sky-50 px-4 py-2 text-xs font-bold text-sky-700 border border-sky-200">
          <Send className="h-4 w-4" />
          {telegramStatus === 'sending'
            ? 'Telegramga yuborilmoqda...'
            : telegramStatus === 'sent'
              ? dict.common.telegramSent
              : dict.common.telegramPending}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => setSummary(null)}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-indigo-600 px-6 py-3.5 font-bold text-white shadow-md hover:bg-indigo-700 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            {dict.common.playAgain}
          </button>
          <button
            onClick={() => {
              setSummary(null);
              setActiveGame(null);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-slate-100 px-6 py-3.5 font-bold text-slate-700 hover:bg-slate-200 cursor-pointer"
          >
            {dict.common.back}
          </button>
        </div>
      </div>
    );
  }

  if (activeGame) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setActiveGame(null)}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            {dict.common.back}
          </button>
          <div className="flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 shadow-sm ring-1 ring-slate-200">
            <span>{state.activeStudentAvatar}</span>
            <span className="text-sm font-bold text-slate-800">{state.activeStudentName}</span>
            <button
              onClick={() => {
                setStudentIdentity('');
                setNameReady(false);
              }}
              className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
            >
              ({dict.studentEntry.changeName})
            </button>
          </div>
        </div>

        {activeGame === 'chooseAnswer' && (
          <ChooseAnswerGame onFinish={handleGameComplete} />
        )}
        {activeGame === 'matchPairs' && (
          <MatchPairsGame onFinish={handleGameComplete} />
        )}
        {activeGame === 'buildWord' && (
          <BuildWordGame onFinish={handleGameComplete} />
        )}
        {activeGame === 'logicPuzzle' && (
          <LogicPuzzleGame onFinish={handleGameComplete} />
        )}
        {activeGame === 'fastMath' && (
          <FastMathGame grade={state.activeStudentGrade} onFinish={handleGameComplete} />
        )}
        {activeGame === 'trueFalse' && (
          <TrueFalseGame onFinish={handleGameComplete} />
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="font-kid text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2">
            <Gamepad2 className="h-7 w-7 text-indigo-600" />
            {dict.nav.games}
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            {lang === 'ru'
              ? '6 весёлых образовательных игр для 1–4 классов'
              : '1–4-sinf o‘quvchilari uchun 6 ta qiziqarli ta’limiy o‘yin'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {gameCards.map((game) => (
          <button
            key={game.id}
            type="button"
            onClick={() => {
              playTone('click', state.soundEnabled);
              setActiveGame(game.id);
              setNameReady(Boolean(state.activeStudentName));
            }}
            className="group relative overflow-hidden rounded-3xl bg-white p-6 text-left shadow-sm ring-1 ring-slate-200 hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer"
          >
            <div
              className={`mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${game.gradient} text-3xl shadow-md group-hover:scale-110 transition-transform`}
            >
              {game.emoji}
            </div>
            <h3 className="font-kid text-xl font-bold text-slate-900">{game.title}</h3>
            <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">{game.desc}</p>
            <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-extrabold text-indigo-600">
              <span>{lang === 'ru' ? 'Играть сейчас' : 'O‘ynash'}</span>
              <Sparkles className="h-4 w-4" />
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

// 1. To'g'ri javobni top
const ChooseAnswerGame: React.FC<{ onFinish: (s: GameSummary) => void }> = ({ onFinish }) => {
  const { state, questions: allQuestions } = useApp();
  const lang = state.language;
  const dict = t(lang);

  const pool = useMemo(
    () =>
      allQuestions
        .filter((q) => q.type === 'single_choice' && q.options.length === 4)
        .sort(() => Math.random() - 0.5)
        .slice(0, 6),
    [allQuestions]
  );

  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [start] = useState(Date.now());

  const q = pool[idx];
  const optionColors = [
    'from-blue-500 to-indigo-600',
    'from-emerald-500 to-teal-600',
    'from-amber-500 to-orange-500',
    'from-pink-500 to-rose-600',
  ];

  const choose = (optId: string, isCorrect: boolean) => {
    if (picked) return;
    setPicked(optId);
    if (isCorrect) {
      playTone('correct', state.soundEnabled);
      setScore((s) => s + q.points);
      setCorrect((c) => c + 1);
    } else {
      playTone('wrong', state.soundEnabled);
    }

    setTimeout(() => {
      if (idx + 1 < pool.length) {
        setIdx((i) => i + 1);
        setPicked(null);
      } else {
        onFinish({
          gameId: 'chooseAnswer',
          title: dict.games.chooseAnswer.title,
          subjectId: 'math',
          subjectName: lang === 'ru' ? 'Смешанный' : 'Aralash fanlar',
          correct: isCorrect ? correct + 1 : correct,
          total: pool.length,
          score: isCorrect ? score + q.points : score,
          maxScore: pool.reduce((a, b) => a + b.points, 0),
          durationSec: Math.max(1, Math.round((Date.now() - start) / 1000)),
        });
      }
    }, 950);
  };

  if (!q) return null;

  return (
    <div className="mx-auto max-w-2xl rounded-3xl bg-white p-6 sm:p-8 shadow-lg border-2 border-indigo-100">
      <div className="flex items-center justify-between mb-5">
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-700">
          {idx + 1} / {pool.length}
        </span>
        <span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-extrabold text-amber-700">
          ⭐ {score}
        </span>
      </div>

      <div className="text-center mb-6">
        <div className="text-5xl mb-3">{q.visualEmoji || '🎯'}</div>
        <h3 className="font-kid text-xl sm:text-2xl font-bold text-slate-900">{q.prompt[lang]}</h3>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        {q.options.map((opt, i) => {
          const isSelected = picked === opt.id;
          let ring = '';
          if (picked) {
            if (opt.isCorrect) ring = 'ring-4 ring-emerald-400 scale-[1.02]';
            else if (isSelected) ring = 'opacity-65 ring-2 ring-amber-400';
            else ring = 'opacity-45';
          }
          return (
            <button
              key={opt.id}
              onClick={() => choose(opt.id, opt.isCorrect)}
              className={`rounded-2xl bg-gradient-to-br ${optionColors[i % 4]} p-5 text-white font-extrabold text-lg shadow-md transition-all cursor-pointer ${ring}`}
            >
              {opt.label}) {opt.text[lang]}
            </button>
          );
        })}
      </div>
    </div>
  );
};

// 2. Juftini top (Pictures+Words & Math Expressions)
const MatchPairsGame: React.FC<{ onFinish: (s: GameSummary) => void }> = ({ onFinish }) => {
  const { state } = useApp();
  const lang = state.language;
  const dict = t(lang);

  const [mode, setMode] = useState<'words' | 'math'>('words');
  const pairs = useMemo(() => {
    if (mode === 'words') {
      return [
        { id: 'p1', left: '🍎', right: lang === 'ru' ? 'Яблоко' : 'Olma' },
        { id: 'p2', left: '🐱', right: lang === 'ru' ? 'Кошка' : 'Mushuk' },
        { id: 'p3', left: '📚', right: lang === 'ru' ? 'Книга' : 'Kitob' },
        { id: 'p4', left: '🌞', right: lang === 'ru' ? 'Солнце' : 'Quyosh' },
        { id: 'p5', left: '✏️', right: lang === 'ru' ? 'Карандаш' : 'Qalam' },
      ];
    }
    return [
      { id: 'm1', left: '3 × 4', right: '12' },
      { id: 'm2', left: '5 + 8', right: '13' },
      { id: 'm3', left: '18 − 9', right: '9' },
      { id: 'm4', left: '6 × 4', right: '24' },
      { id: 'm5', left: '20 ÷ 5', right: '4' },
    ];
  }, [mode, lang]);

  const shuffledRight = useMemo(
    () => [...pairs].sort(() => Math.random() - 0.5),
    [pairs]
  );

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [start] = useState(Date.now());

  const handleRightClick = (rightId: string) => {
    if (!selectedLeft || matchedIds.includes(rightId)) return;
    if (selectedLeft === rightId) {
      playTone('correct', state.soundEnabled);
      const next = [...matchedIds, rightId];
      setMatchedIds(next);
      setSelectedLeft(null);
      if (next.length === pairs.length) {
        setTimeout(() => {
          onFinish({
            gameId: 'matchPairs',
            title: dict.games.matchPairs.title,
            subjectId: mode === 'math' ? 'math' : 'uzbek',
            subjectName: mode === 'math' ? 'Matematika' : 'Ona tili',
            correct: pairs.length,
            total: pairs.length,
            score: Math.max(30, pairs.length * 15 - mistakes * 2),
            maxScore: pairs.length * 15,
            durationSec: Math.max(1, Math.round((Date.now() - start) / 1000)),
          });
        }, 500);
      }
    } else {
      playTone('wrong', state.soundEnabled);
      setMistakes((m) => m + 1);
      setSelectedLeft(null);
    }
  };

  return (
    <div className="mx-auto max-w-2xl rounded-3xl bg-white p-6 sm:p-8 shadow-lg border-2 border-emerald-100">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
        <div className="flex gap-2">
          <button
            onClick={() => {
              setMode('words');
              setMatchedIds([]);
              setSelectedLeft(null);
            }}
            className={`rounded-xl px-3.5 py-2 text-xs font-extrabold cursor-pointer ${
              mode === 'words' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            🖼️ {lang === 'ru' ? 'Картинки и слова' : 'Rasm va so‘z'}
          </button>
          <button
            onClick={() => {
              setMode('math');
              setMatchedIds([]);
              setSelectedLeft(null);
            }}
            className={`rounded-xl px-3.5 py-2 text-xs font-extrabold cursor-pointer ${
              mode === 'math' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            🧮 {lang === 'ru' ? 'Примеры и числа' : 'Misol va son'}
          </button>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold text-emerald-700">
          {matchedIds.length} / {pairs.length}
        </span>
      </div>

      <p className="text-sm text-slate-500 mb-4">
        {lang === 'ru'
          ? 'Сначала выбери карточку слева, затем подходящую пару справа!'
          : 'Avval chap tomondagi kartochkani, so‘ng o‘ng tomondagi juftini bosing!'}
      </p>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2.5">
          {pairs.map((p) => {
            const done = matchedIds.includes(p.id);
            const active = selectedLeft === p.id;
            return (
              <button
                key={p.id}
                disabled={done}
                onClick={() => {
                  playTone('click', state.soundEnabled);
                  setSelectedLeft(p.id);
                }}
                className={`w-full rounded-2xl border-2 p-4 text-center text-2xl font-extrabold transition cursor-pointer ${
                  done
                    ? 'border-emerald-300 bg-emerald-50 opacity-50'
                    : active
                      ? 'border-indigo-600 bg-indigo-50 scale-[1.02]'
                      : 'border-slate-200 bg-white hover:border-emerald-400'
                }`}
              >
                {p.left}
              </button>
            );
          })}
        </div>
        <div className="space-y-2.5">
          {shuffledRight.map((p) => {
            const done = matchedIds.includes(p.id);
            return (
              <button
                key={p.id}
                disabled={done || !selectedLeft}
                onClick={() => handleRightClick(p.id)}
                className={`w-full rounded-2xl border-2 p-4 text-center text-lg sm:text-xl font-extrabold transition cursor-pointer ${
                  done
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-700 opacity-50'
                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-indigo-400'
                }`}
              >
                {p.right}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

// 3. So'zni yig'
const BuildWordGame: React.FC<{ onFinish: (s: GameSummary) => void }> = ({ onFinish }) => {
  const { state } = useApp();
  const lang = state.language;
  const dict = t(lang);

  const words = useMemo(
    () =>
      lang === 'ru'
        ? [
            { word: 'КНИГА', emoji: '📘', hint: 'Мы читаем её каждый день' },
            { word: 'ШКОЛА', emoji: '🏫', hint: 'Место, где мы учимся' },
            { word: 'ЯБЛОКО', emoji: '🍎', hint: 'Вкусный красный фрукт' },
            { word: 'СОЛНЦЕ', emoji: '🌞', hint: 'Светит ярко на небе' },
          ]
        : [
            { word: 'KITOB', emoji: '📘', hint: 'Bilim manbai, har kuni o‘qiymiz' },
            { word: 'MAKTAB', emoji: '🏫', hint: 'Bilim oladigan muqaddas maskan' },
            { word: 'QALAM', emoji: '✏️', hint: 'Rasm chizish va yozish uchun' },
            { word: 'QUYOSH', emoji: '🌞', hint: 'Osmonda nur sochib turadi' },
          ],
    [lang]
  );

  const [idx, setIdx] = useState(0);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [status, setStatus] = useState<'idle' | 'ok' | 'try'>('idle');
  const [start] = useState(Date.now());

  const current = words[idx];
  const letters = useMemo(() => {
    const arr = current.word.split('').map((ch, i) => ({ ch, i }));
    return [...arr].sort(() => Math.random() - 0.5);
  }, [current]);

  const built = pickedIndices.map((pi) => letters[pi]?.ch || '').join('');

  const checkWord = () => {
    if (built === current.word) {
      playTone('correct', state.soundEnabled);
      setStatus('ok');
      const nextScore = score + 15;
      const nextCorrect = correctCount + 1;
      setScore(nextScore);
      setCorrectCount(nextCorrect);
      setTimeout(() => {
        if (idx + 1 < words.length) {
          setIdx((x) => x + 1);
          setPickedIndices([]);
          setStatus('idle');
        } else {
          onFinish({
            gameId: 'buildWord',
            title: dict.games.buildWord.title,
            subjectId: 'uzbek',
            subjectName: lang === 'ru' ? 'Родной язык' : 'Ona tili',
            correct: nextCorrect,
            total: words.length,
            score: nextScore,
            maxScore: words.length * 15,
            durationSec: Math.max(1, Math.round((Date.now() - start) / 1000)),
          });
        }
      }, 900);
    } else {
      playTone('wrong', state.soundEnabled);
      setStatus('try');
      setTimeout(() => {
        setPickedIndices([]);
        setStatus('idle');
      }, 800);
    }
  };

  return (
    <div className="mx-auto max-w-xl rounded-3xl bg-white p-6 sm:p-8 text-center shadow-lg border-2 border-amber-100">
      <div className="flex justify-between items-center mb-4">
        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-extrabold text-amber-700">
          {idx + 1} / {words.length}
        </span>
        <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-extrabold text-indigo-700">
          ⭐ {score}
        </span>
      </div>

      <div className="text-6xl mb-2">{current.emoji}</div>
      <p className="text-sm font-semibold text-slate-500 mb-5">{current.hint}</p>

      <div className="min-h-16 rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50/50 p-3 flex justify-center items-center gap-2 mb-5">
        {pickedIndices.length === 0 ? (
          <span className="text-sm text-slate-400">
            {lang === 'ru' ? 'Нажимайте на буквы' : 'Harflarni ketma-ket bosing'}
          </span>
        ) : (
          pickedIndices.map((pi, slotIdx) => (
            <button
              key={`${pi}-${slotIdx}`}
              onClick={() => setPickedIndices((prev) => prev.filter((_, k) => k !== slotIdx))}
              className="h-12 w-12 rounded-xl bg-amber-500 text-white font-extrabold text-xl shadow cursor-pointer"
            >
              {letters[pi].ch}
            </button>
          ))
        )}
      </div>

      <div className="flex flex-wrap justify-center gap-2.5 mb-6">
        {letters.map((item, lIdx) => {
          const used = pickedIndices.includes(lIdx);
          return (
            <button
              key={lIdx}
              disabled={used}
              onClick={() => {
                playTone('click', state.soundEnabled);
                setPickedIndices((prev) => [...prev, lIdx]);
              }}
              className={`h-13 w-13 rounded-2xl border-2 text-xl font-extrabold transition ${
                used
                  ? 'border-slate-100 bg-slate-100 text-slate-300'
                  : 'border-indigo-200 bg-white text-slate-800 hover:border-indigo-500 cursor-pointer shadow-sm'
              }`}
            >
              {item.ch}
            </button>
          );
        })}
      </div>

      {status === 'ok' && (
        <div className="mb-4 text-emerald-600 font-extrabold text-lg">🎉 Barakalla! {current.word}!</div>
      )}
      {status === 'try' && (
        <div className="mb-4 text-amber-600 font-extrabold text-base">💪 Yana bir bor urinib ko‘ring!</div>
      )}

      <div className="flex justify-center gap-3">
        <button
          onClick={() => setPickedIndices([])}
          className="rounded-xl bg-slate-100 px-5 py-3 text-sm font-bold text-slate-700 cursor-pointer"
        >
          {lang === 'ru' ? 'Очистить' : 'Tozalash'}
        </button>
        <button
          disabled={pickedIndices.length !== current.word.length}
          onClick={checkWord}
          className="rounded-xl bg-amber-500 px-7 py-3 text-sm font-extrabold text-white shadow-md hover:bg-amber-600 disabled:opacity-40 cursor-pointer"
        >
          {lang === 'ru' ? 'Проверить' : 'Tekshirish'}
        </button>
      </div>
    </div>
  );
};

// 4. Mantiqiy fikrlash
const LogicPuzzleGame: React.FC<{ onFinish: (s: GameSummary) => void }> = ({ onFinish }) => {
  const { state } = useApp();
  const lang = state.language;
  const dict = t(lang);

  const puzzles = useMemo(
    () => [
      {
        title: lang === 'ru' ? 'Найди лишнее:' : 'Ortiqcha rasmni toping:',
        items: ['🍎', '🍐', '🥕', '🍑'],
        correctIdx: 2,
        note: lang === 'ru' ? 'Морковь — овощ, остальное фрукты!' : 'Sabzi — sabzavot, qolganlari meva!',
      },
      {
        title: lang === 'ru' ? 'Продолжи ряд: 🔺 🔵 🔺 🔵 🔺 ?' : 'Ketma-ketlikni davom ettir: 🔺 🔵 🔺 🔵 🔺 ?',
        items: ['🔺', '🔵', '🟩', '⭐'],
        correctIdx: 1,
        note: lang === 'ru' ? 'Чередуются треугольник и круг.' : 'Uchburchak va doira navbatma-navbat kelmoqda.',
      },
      {
        title: lang === 'ru' ? 'Найди лишнее среди животных:' : 'Hayvonlar orasidan ortiqchasini toping:',
        items: ['🐱', '🐶', '🐮', '🦈'],
        correctIdx: 3,
        note: lang === 'ru' ? 'Акула живёт в океане, остальные — домашние!' : 'Akula suvda yashaydi, qolganlari uy hayvonlari!',
      },
      {
        title: lang === 'ru' ? 'Продолжи: 5, 10, 15, 20, ?' : 'Ketma-ketlikni toping: 5, 10, 15, 20, ?',
        items: ['22', '24', '25', '30'],
        correctIdx: 2,
        note: lang === 'ru' ? 'Каждый раз +5!' : 'Har safar +5 qo‘shilmoqda!',
      },
    ],
    [lang]
  );

  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [start] = useState(Date.now());

  const p = puzzles[idx];

  const handlePick = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    const isOk = i === p.correctIdx;
    if (isOk) {
      playTone('correct', state.soundEnabled);
      setScore((s) => s + 15);
      setCorrect((c) => c + 1);
    } else {
      playTone('wrong', state.soundEnabled);
    }

    setTimeout(() => {
      if (idx + 1 < puzzles.length) {
        setIdx((x) => x + 1);
        setPicked(null);
      } else {
        onFinish({
          gameId: 'logicPuzzle',
          title: dict.games.logicPuzzle.title,
          subjectId: 'logic',
          subjectName: lang === 'ru' ? 'Логика' : 'Mantiqiy fikrlash',
          correct: isOk ? correct + 1 : correct,
          total: puzzles.length,
          score: isOk ? score + 15 : score,
          maxScore: puzzles.length * 15,
          durationSec: Math.max(1, Math.round((Date.now() - start) / 1000)),
        });
      }
    }, 1050);
  };

  return (
    <div className="mx-auto max-w-xl rounded-3xl bg-white p-6 sm:p-8 text-center shadow-lg border-2 border-purple-100">
      <div className="flex justify-between mb-5">
        <span className="rounded-full bg-purple-50 px-3 py-1 text-xs font-extrabold text-purple-700">
          {idx + 1} / {puzzles.length}
        </span>
        <span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-extrabold text-amber-700">
          ⭐ {score}
        </span>
      </div>
      <h3 className="font-kid text-xl sm:text-2xl font-bold text-slate-900 mb-6">{p.title}</h3>
      <div className="grid grid-cols-2 gap-3.5">
        {p.items.map((item, i) => (
          <button
            key={i}
            onClick={() => handlePick(i)}
            className={`rounded-2xl border-2 py-6 text-4xl font-extrabold transition cursor-pointer ${
              picked === null
                ? 'border-purple-200 bg-purple-50/40 hover:border-purple-500 hover:scale-[1.02]'
                : i === p.correctIdx
                  ? 'border-emerald-500 bg-emerald-50'
                  : picked === i
                    ? 'border-amber-400 bg-amber-50'
                    : 'border-slate-100 opacity-50'
            }`}
          >
            {item}
          </button>
        ))}
      </div>
      {picked !== null && (
        <p className="mt-4 text-sm font-bold text-purple-700">{p.note}</p>
      )}
    </div>
  );
};

// 5. Tezkor matematika (60s)
const FastMathGame: React.FC<{ grade: GradeLevel; onFinish: (s: GameSummary) => void }> = ({
  grade,
  onFinish,
}) => {
  const { state } = useApp();
  const lang = state.language;
  const dict = t(lang);

  const generateTask = () => {
    const ops = grade === 1 ? ['+', '-'] : ['+', '-', '×', '÷'];
    const op = ops[Math.floor(Math.random() * ops.length)];
    let a = 2;
    let b = 2;
    let ans = 4;

    if (op === '+') {
      a = Math.floor(Math.random() * (grade * 10)) + 2;
      b = Math.floor(Math.random() * (grade * 8)) + 1;
      ans = a + b;
    } else if (op === '-') {
      b = Math.floor(Math.random() * (grade * 7)) + 1;
      a = b + Math.floor(Math.random() * (grade * 8)) + 2;
      ans = a - b;
    } else if (op === '×') {
      a = Math.floor(Math.random() * 8) + 2;
      b = Math.floor(Math.random() * 9) + 2;
      ans = a * b;
    } else {
      b = Math.floor(Math.random() * 8) + 2;
      ans = Math.floor(Math.random() * 8) + 2;
      a = b * ans;
    }

    const distractors = new Set<number>([ans]);
    while (distractors.size < 4) {
      const delta = Math.floor(Math.random() * 7) - 3;
      const cand = Math.max(1, ans + (delta === 0 ? 4 : delta));
      distractors.add(cand);
    }
    return {
      text: `${a} ${op} ${b} = ?`,
      ans,
      choices: Array.from(distractors).sort(() => Math.random() - 0.5),
    };
  };

  const [task, setTask] = useState(() => generateTask());
  const [timeLeft, setTimeLeft] = useState(45);
  const [answered, setAnswered] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (finished) return;
    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [finished]);

  useEffect(() => {
    if (!finished) return;
    onFinish({
      gameId: 'fastMath',
      title: dict.games.fastMath.title,
      subjectId: 'math',
      subjectName: 'Matematika',
      correct,
      total: Math.max(1, answered),
      score,
      maxScore: Math.max(10, answered * 10),
      durationSec: 45 - timeLeft,
    });
  }, [finished]);

  const pick = (val: number) => {
    playTone(val === task.ans ? 'correct' : 'wrong', state.soundEnabled);
    setAnswered((a) => a + 1);
    if (val === task.ans) {
      setCorrect((c) => c + 1);
      setScore((s) => s + 10);
    }
    setTask(generateTask());
  };

  return (
    <div className="mx-auto max-w-xl rounded-3xl bg-white p-6 sm:p-8 text-center shadow-lg border-2 border-rose-100">
      <div className="flex items-center justify-between mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 px-3.5 py-1.5 text-sm font-extrabold text-rose-700">
          <Clock className="h-4 w-4" />
          {timeLeft}s
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3.5 py-1.5 text-sm font-extrabold text-amber-700">
          <Zap className="h-4 w-4" />
          {score} {dict.common.points}
        </span>
      </div>

      <div className="rounded-3xl bg-gradient-to-br from-rose-500 to-pink-600 p-8 text-white shadow-lg mb-6">
        <div className="font-kid text-4xl sm:text-5xl font-extrabold tracking-wide">{task.text}</div>
      </div>

      <div className="grid grid-cols-2 gap-3.5">
        {task.choices.map((c) => (
          <button
            key={c}
            onClick={() => pick(c)}
            className="rounded-2xl border-2 border-slate-200 bg-slate-50 py-5 text-2xl font-extrabold text-slate-900 hover:border-rose-400 hover:bg-rose-50 active:scale-95 transition cursor-pointer"
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
};

// 6. Haqiqat yoki yolg'on
const TrueFalseGame: React.FC<{ onFinish: (s: GameSummary) => void }> = ({ onFinish }) => {
  const { state } = useApp();
  const lang = state.language;
  const dict = t(lang);

  const facts = useMemo(
    () => [
      {
        statement:
          lang === 'ru'
            ? 'Земля — третья планета от Солнца.'
            : 'Yer Quyosh tizimidagi uchinchi sayyoradir.',
        isTrue: true,
        emoji: '🌍',
      },
      {
        statement:
          lang === 'ru'
            ? 'Вода закипает при 0 градусах и превращается в лёд.'
            : 'Suv 0 darajada muzga aylanadi.',
        isTrue: true,
        emoji: '🧊',
      },
      {
        statement:
          lang === 'ru'
            ? 'В одной неделе 10 дней.'
            : 'Bir haftada 10 kun bor.',
        isTrue: false,
        emoji: '📅',
      },
      {
        statement:
          lang === 'ru'
            ? '3 умножить на 4 равно 12.'
            : '3 × 4 = 12 ga teng.',
        isTrue: true,
        emoji: '🧮',
      },
      {
        statement:
          lang === 'ru'
            ? 'Лев — это домашнее животное.'
            : 'Sher — uy hayvoni.',
        isTrue: false,
        emoji: '🦁',
      },
    ],
    [lang]
  );

  const [idx, setIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<boolean | null>(null);
  const [start] = useState(Date.now());

  const current = facts[idx];

  const answer = (val: boolean) => {
    if (feedback !== null) return;
    const isOk = val === current.isTrue;
    setFeedback(isOk);
    playTone(isOk ? 'correct' : 'wrong', state.soundEnabled);
    if (isOk) {
      setCorrect((c) => c + 1);
      setScore((s) => s + 10);
    }

    setTimeout(() => {
      if (idx + 1 < facts.length) {
        setIdx((i) => i + 1);
        setFeedback(null);
      } else {
        onFinish({
          gameId: 'trueFalse',
          title: dict.games.trueFalse.title,
          subjectId: 'science',
          subjectName: lang === 'ru' ? 'Естествознание' : 'Tabiiy fanlar',
          correct: isOk ? correct + 1 : correct,
          total: facts.length,
          score: isOk ? score + 10 : score,
          maxScore: facts.length * 10,
          durationSec: Math.max(1, Math.round((Date.now() - start) / 1000)),
        });
      }
    }, 850);
  };

  return (
    <div className="mx-auto max-w-xl rounded-3xl bg-white p-6 sm:p-8 text-center shadow-lg border-2 border-cyan-100">
      <div className="flex justify-between mb-5">
        <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-extrabold text-cyan-700">
          {idx + 1} / {facts.length}
        </span>
        <span className="rounded-full bg-amber-50 px-3 py-1 text-sm font-extrabold text-amber-700">
          ⭐ {score}
        </span>
      </div>

      <div className="text-6xl mb-4">{current.emoji}</div>
      <h3 className="font-kid text-2xl font-bold text-slate-900 mb-6 leading-snug">
        {current.statement}
      </h3>

      {feedback !== null && (
        <div
          className={`mb-4 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-extrabold ${
            feedback ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          {feedback ? 'Barakalla!' : 'Yaxshi urinish!'}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <button
          onClick={() => answer(true)}
          className="rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 py-5 text-xl font-extrabold text-white shadow-md hover:brightness-105 cursor-pointer"
        >
          ✅ {lang === 'ru' ? 'Правда' : 'Haqiqat'}
        </button>
        <button
          onClick={() => answer(false)}
          className="rounded-2xl bg-gradient-to-br from-rose-500 to-orange-500 py-5 text-xl font-extrabold text-white shadow-md hover:brightness-105 cursor-pointer"
        >
          ❌ {lang === 'ru' ? 'Ложь' : 'Yolg‘on'}
        </button>
      </div>
    </div>
  );
};
