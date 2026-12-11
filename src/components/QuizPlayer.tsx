import React, { useEffect, useMemo, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  HelpCircle,
  RotateCcw,
  Send,
  Sparkles,
  Star,
  Trophy,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { t } from '../i18n/translations';
import { playTone, speakText } from '../services/sound';
import { Question, Quiz, StudentAnswerRecord } from '../types';
import { StudentNameGate } from './StudentNameGate';

interface QuizPlayerProps {
  quiz: Quiz;
  onExit: () => void;
}

export const QuizPlayer: React.FC<QuizPlayerProps> = ({ quiz, onExit }) => {
  const {
    state,
    subjects,
    topics,
    questions: allQuestions,
    recordQuizResult,
    setStudentIdentity,
  } = useApp();
  const lang = state.language;
  const dict = t(lang);

  const [nameConfirmed, setNameConfirmed] = useState(false);

  const questions = useMemo(() => {
    const mapped = quiz.questionIds
      .map((id) => allQuestions.find((q) => q.id === id))
      .filter((q): q is Question => Boolean(q));
    if (quiz.shuffleQuestions) {
      return [...mapped].sort(() => Math.random() - 0.5);
    }
    return mapped;
  }, [quiz, allQuestions]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [numericValue, setNumericValue] = useState('');
  const [wordOrderPicked, setWordOrderPicked] = useState<string[]>([]);
  const [matchingMap, setMatchingMap] = useState<Record<string, string>>({});
  const [activeMatchLeft, setActiveMatchLeft] = useState<string | null>(null);

  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [floatingReward, setFloatingReward] = useState<string | null>(null);
  const feedbackRef = useRef<HTMLDivElement | null>(null);

  const [feedback, setFeedback] = useState<{
    checked: boolean;
    isCorrect: boolean;
    message: string;
    explanation: string;
    pointsEarned: number;
  } | null>(null);

  const [answers, setAnswers] = useState<StudentAnswerRecord[]>([]);
  const [timeLeft, setTimeLeft] = useState(questions[0]?.timeLimitSec || 30);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  const [totalStartTime, setTotalStartTime] = useState(Date.now());
  const [finished, setFinished] = useState(false);
  const [telegramStatus, setTelegramStatus] = useState<'sending' | 'sent' | 'queued'>('sending');

  const currentQ = questions[currentIndex];
  const runningScore = answers.reduce((sum, a) => sum + a.pointsEarned, 0);

  useEffect(() => {
    if (!nameConfirmed || !currentQ || feedback?.checked || finished) return;
    setTimeLeft(currentQ.timeLimitSec || 30);
    setQuestionStartTime(Date.now());
  }, [currentIndex, nameConfirmed, currentQ, finished]);

  useEffect(() => {
    if (!nameConfirmed || !currentQ || feedback?.checked || finished) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [nameConfirmed, currentQ, feedback?.checked, finished]);

  useEffect(() => {
    if (feedback?.checked) {
      feedbackRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [feedback?.checked]);

  const shuffledWords = useMemo(() => {
    if (!currentQ || currentQ.type !== 'word_order' || !currentQ.orderedWords) return [];
    const list = currentQ.orderedWords[lang];
    return [...list].sort(() => Math.random() - 0.5);
  }, [currentQ, lang]);

  if (!nameConfirmed) {
    return (
      <div className="py-2 sm:py-6">
        <button
          onClick={onExit}
          className="mb-3 inline-flex items-center gap-2 rounded-2xl bg-white px-4 py-2.5 text-sm font-bold text-slate-700 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          {dict.common.back}
        </button>
        <StudentNameGate
          title={quiz.title[lang]}
          subtitle={
            lang === 'ru'
              ? 'Напиши своё имя, чтобы начать тест!'
              : 'Testni boshlash uchun faqat ismingni yoz!'
          }
          onComplete={() => {
            setNameConfirmed(true);
            setTotalStartTime(Date.now());
          }}
        />
      </div>
    );
  }

  if (!currentQ) {
    return (
      <div className="rounded-3xl bg-white p-8 text-center shadow-sm">
        <p className="text-slate-600">Savollar topilmadi.</p>
        <button onClick={onExit} className="mt-4 rounded-xl bg-indigo-600 px-5 py-2.5 text-white font-bold">
          {dict.common.back}
        </button>
      </div>
    );
  }

  const resetInputs = () => {
    setSelectedIds([]);
    setNumericValue('');
    setWordOrderPicked([]);
    setMatchingMap({});
    setActiveMatchLeft(null);
    setFeedback(null);
    setFloatingReward(null);
  };

  const evaluateAnswer = () => {
    if (feedback?.checked) return;

    let isCorrect = false;
    let summary = '';

    if (
      currentQ.type === 'single_choice' ||
      currentQ.type === 'true_false' ||
      currentQ.type === 'image_choice'
    ) {
      const picked = currentQ.options.find((o) => o.id === selectedIds[0]);
      isCorrect = Boolean(picked?.isCorrect);
      summary = picked ? picked.text[lang] : '-';
    } else if (currentQ.type === 'multiple_choice') {
      const correctIds = currentQ.options.filter((o) => o.isCorrect).map((o) => o.id).sort();
      const pickedIds = [...selectedIds].sort();
      isCorrect =
        correctIds.length === pickedIds.length &&
        correctIds.every((id, i) => id === pickedIds[i]);
      summary = `${pickedIds.length} ta variant`;
    } else if (currentQ.type === 'numeric') {
      const parsed = Number(numericValue.trim());
      isCorrect = numericValue.trim() !== '' && parsed === currentQ.correctNumeric;
      summary = numericValue || '-';
    } else if (currentQ.type === 'word_order' && currentQ.orderedWords) {
      const target = currentQ.orderedWords[lang].join(' ');
      const attempt = wordOrderPicked.join(' ');
      isCorrect = target.toLowerCase() === attempt.toLowerCase();
      summary = attempt || '-';
    } else if (currentQ.type === 'matching' && currentQ.matchingPairs) {
      isCorrect = currentQ.matchingPairs.every((p) => matchingMap[p.id] === p.id);
      summary = `${Object.keys(matchingMap).length} juft`;
    }

    const timeSpentSec = Math.max(1, Math.round((Date.now() - questionStartTime) / 1000));
    const pointsEarned = isCorrect ? currentQ.points : 0;

    if (isCorrect) {
      playTone('correct', state.soundEnabled);
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      setBestStreak((b) => Math.max(b, nextStreak));
      setFloatingReward(`+${pointsEarned} ⭐`);
      confetti({
        particleCount: nextStreak >= 3 ? 60 : 35,
        spread: 65,
        origin: { y: 0.7 },
      });
    } else {
      playTone('wrong', state.soundEnabled);
      setStreak(0);
    }

    const pool = isCorrect ? dict.encouragement.correct : dict.encouragement.wrong;
    const baseMsg = pool[Math.floor(Math.random() * pool.length)];
    const streakBonusMsg =
      isCorrect && streak + 1 >= 2
        ? lang === 'ru'
          ? ` (${streak + 1} подряд! 🔥)`
          : ` (${streak + 1} ta ketma-ket! 🔥)`
        : '';

    setAnswers((prev) => [
      ...prev,
      {
        questionId: currentQ.id,
        isCorrect,
        pointsEarned,
        timeSpentSec,
        answerSummary: summary,
      },
    ]);

    setFeedback({
      checked: true,
      isCorrect,
      message: `${baseMsg}${streakBonusMsg}`,
      explanation: currentQ.explanation[lang],
      pointsEarned,
    });
  };

  const handleNextOrFinish = async () => {
    if (currentIndex + 1 < questions.length) {
      setCurrentIndex((i) => i + 1);
      resetInputs();
      return;
    }

    setFinished(true);
    playTone('celebrate', state.soundEnabled);
    confetti({ particleCount: 110, spread: 85, origin: { y: 0.55 } });

    const correctCount = answers.filter((a) => a.isCorrect).length;
    const wrongCount = questions.length - correctCount;
    const score = answers.reduce((s, a) => s + a.pointsEarned, 0);
    const maxScore = questions.reduce((s, q) => s + q.points, 0);
    const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
    const durationSec = Math.max(1, Math.round((Date.now() - totalStartTime) / 1000));

    const weakTopicIds = Array.from(
      new Set(
        answers
          .filter((a) => !a.isCorrect)
          .map((a) => questions.find((q) => q.id === a.questionId)?.topicId)
          .filter(Boolean) as string[]
      )
    );
    const weakTopics = weakTopicIds
      .map((tid) => topics.find((t) => t.id === tid)?.title[lang])
      .filter(Boolean) as string[];

    const subject = subjects.find((s) => s.id === quiz.subjectId);
    const topic = topics.find((t) => t.id === quiz.topicId);

    setTelegramStatus('sending');
    const saved = await recordQuizResult({
      studentName: state.activeStudentName,
      grade: state.activeStudentGrade,
      className: `${state.activeStudentGrade}-sinf`,
      quizId: quiz.id,
      quizTitle: quiz.title[lang],
      subjectId: quiz.subjectId,
      subjectName: subject?.name[lang] || 'Umumiy',
      topicName: topic?.title[lang] || quiz.title[lang],
      correctCount,
      wrongCount,
      totalQuestions: questions.length,
      score,
      maxScore,
      percentage,
      durationSec,
      mode: 'quiz',
      answers,
      weakTopics,
    });

    setTelegramStatus(saved.telegramSent ? 'sent' : 'queued');
  };

  if (finished) {
    const correctCount = answers.filter((a) => a.isCorrect).length;
    const score = answers.reduce((s, a) => s + a.pointsEarned, 0);
    const maxScore = questions.reduce((s, q) => s + q.points, 0);
    const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;

    const medal =
      percentage >= 90
        ? { emoji: '🥇', label: lang === 'ru' ? 'Золотой знаток!' : 'Oltin Bilimdon!' }
        : percentage >= 70
          ? { emoji: '🥈', label: lang === 'ru' ? 'Серебряная звезда!' : 'Kumush Yulduz!' }
          : { emoji: '🌟', label: lang === 'ru' ? 'Молодец, так держать!' : 'Faol Bilimdon!' };

    return (
      <div className="animate-pop mx-auto max-w-xl rounded-3xl border-2 border-indigo-100 bg-white p-5 sm:p-8 text-center shadow-xl">
        <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-amber-400 to-orange-500 text-4xl text-white shadow-lg shadow-amber-200 animate-float">
          {medal.emoji}
        </div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1 text-xs font-extrabold text-amber-800 mb-2">
          <Trophy className="h-3.5 w-3.5" />
          {medal.label}
        </div>
        <h2 className="font-kid text-2xl sm:text-3xl font-bold text-slate-900">
          {percentage >= 75 ? 'Barakalla, ' : 'Ajoyib harakat, '}
          {state.activeStudentName}! {state.activeStudentAvatar}
        </h2>
        <p className="mt-1 text-xs sm:text-sm text-slate-500">{quiz.title[lang]}</p>

        {/* Star Trail Summary */}
        <div className="mt-4 flex flex-wrap justify-center gap-1.5">
          {answers.map((a, i) => (
            <span
              key={i}
              className={`flex h-9 w-9 items-center justify-center rounded-xl text-sm font-extrabold ${
                a.isCorrect
                  ? 'bg-emerald-100 text-emerald-700 ring-1 ring-emerald-300'
                  : 'bg-amber-50 text-amber-600 ring-1 ring-amber-200'
              }`}
            >
              {a.isCorrect ? '⭐' : `${i + 1}`}
            </span>
          ))}
        </div>

        <div className="my-5 grid grid-cols-3 gap-2.5 sm:gap-3">
          <div className="rounded-2xl bg-emerald-50 p-3 sm:p-4 border border-emerald-100">
            <div className="text-xl sm:text-3xl font-extrabold text-emerald-600">
              {correctCount}/{questions.length}
            </div>
            <div className="text-[11px] sm:text-xs font-bold text-emerald-700 mt-1">
              {lang === 'ru' ? 'Верно' : 'To‘g‘ri'}
            </div>
          </div>
          <div className="rounded-2xl bg-indigo-50 p-3 sm:p-4 border border-indigo-100">
            <div className="text-xl sm:text-3xl font-extrabold text-indigo-600">⭐ {score}</div>
            <div className="text-[11px] sm:text-xs font-bold text-indigo-700 mt-1">{dict.common.score}</div>
          </div>
          <div className="rounded-2xl bg-amber-50 p-3 sm:p-4 border border-amber-100">
            <div className="text-xl sm:text-3xl font-extrabold text-amber-600">{percentage}%</div>
            <div className="text-[11px] sm:text-xs font-bold text-amber-700 mt-1">{dict.common.accuracy}</div>
          </div>
        </div>

        {bestStreak >= 2 && (
          <div className="mb-4 text-xs sm:text-sm font-extrabold text-orange-600">
            🔥 Eng uzun seriya: {bestStreak} ta ketma-ket to‘g‘ri javob!
          </div>
        )}

        <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-sky-50 px-4 py-2 text-xs font-bold text-sky-700 border border-sky-200">
          <Send className="h-4 w-4" />
          {telegramStatus === 'sending'
            ? lang === 'ru'
              ? 'Отправка в Telegram...'
              : 'Telegramga yuborilmoqda...'
            : telegramStatus === 'sent'
              ? dict.common.telegramSent
              : dict.common.telegramPending}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={() => {
              setCurrentIndex(0);
              setAnswers([]);
              setStreak(0);
              setBestStreak(0);
              setFinished(false);
              resetInputs();
              setTotalStartTime(Date.now());
            }}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border-b-4 border-indigo-800 bg-indigo-600 px-6 py-3.5 font-extrabold text-white shadow-md hover:bg-indigo-700 active:border-b-0 active:translate-y-1 transition cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            {dict.common.playAgain}
          </button>
          <button
            onClick={onExit}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border-b-4 border-slate-300 bg-slate-100 px-6 py-3.5 font-extrabold text-slate-700 hover:bg-slate-200 active:border-b-0 active:translate-y-1 transition cursor-pointer"
          >
            {dict.common.back}
          </button>
        </div>
      </div>
    );
  }

  const canCheck =
    (currentQ.type === 'numeric' && numericValue.trim().length > 0) ||
    (currentQ.type === 'word_order' && wordOrderPicked.length > 0) ||
    (currentQ.type === 'matching' &&
      Object.keys(matchingMap).length === (currentQ.matchingPairs?.length || 0)) ||
    selectedIds.length > 0;

  return (
    <div className="mx-auto max-w-3xl space-y-2.5 sm:space-y-4 pb-28 sm:pb-6">
      {/* Compact Mobile-First Header Bar */}
      <div className="flex items-center justify-between gap-2 rounded-2xl bg-white px-3 py-2.5 sm:p-4 shadow-sm border border-slate-100">
        <div className="flex items-center gap-2 min-w-0">
          <button
            onClick={onExit}
            className="shrink-0 rounded-xl bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 cursor-pointer"
            title={dict.common.back}
          >
            <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className={`text-lg ${feedback?.isCorrect ? 'animate-bounce' : ''}`}>
                {state.activeStudentAvatar}
              </span>
              <span className="truncate text-sm sm:text-base font-extrabold text-slate-900">
                {state.activeStudentName}
              </span>
              <button
                onClick={() => {
                  setStudentIdentity('');
                  setNameConfirmed(false);
                }}
                className="hidden sm:inline text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
              >
                ({dict.studentEntry.changeName})
              </button>
            </div>
            <div className="truncate text-[11px] sm:text-xs text-slate-400">{quiz.title[lang]}</div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {streak >= 2 && (
            <span className="inline-flex items-center gap-0.5 rounded-xl bg-orange-100 px-2.5 py-1 text-xs font-extrabold text-orange-700 animate-pop">
              <Flame className="h-3.5 w-3.5 fill-orange-500 text-orange-500" />
              {streak}x
            </span>
          )}
          <span className="inline-flex items-center gap-1 rounded-xl bg-amber-50 px-2.5 py-1 text-xs sm:text-sm font-extrabold text-amber-700">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
            {runningScore}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs sm:text-sm font-extrabold ${
              timeLeft <= 7 ? 'bg-rose-100 text-rose-700 animate-pulse' : 'bg-indigo-50 text-indigo-700'
            }`}
          >
            <Clock className="h-3.5 w-3.5" />
            {timeLeft}s
          </span>
        </div>
      </div>

      {/* Star Milestone Journey Progress */}
      <div className="flex items-center gap-1.5 px-1">
        {questions.map((q, idx) => {
          const ans = answers[idx];
          const isCurrent = idx === currentIndex;
          return (
            <div key={q.id} className="flex-1 flex flex-col items-center gap-1">
              <div
                className={`h-2.5 w-full rounded-full transition-all duration-300 ${
                  ans
                    ? ans.isCorrect
                      ? 'bg-emerald-500'
                      : 'bg-amber-400'
                    : isCurrent
                      ? 'bg-indigo-500 animate-pulse'
                      : 'bg-slate-200'
                }`}
              />
            </div>
          );
        })}
        <span className="ml-1 shrink-0 text-xs font-extrabold text-slate-500">
          {currentIndex + 1}/{questions.length}
        </span>
      </div>

      {/* Question Card */}
      <div className="relative animate-pop rounded-3xl border-2 border-indigo-100 bg-white p-4 sm:p-7 shadow-lg">
        <div className="mb-3 sm:mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-extrabold text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" />
              +{currentQ.points} {dict.common.points}
            </span>
            {floatingReward && (
              <span className="animate-bounce rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 px-3 py-1 text-xs font-extrabold text-white shadow-sm">
                {floatingReward}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => speakText(currentQ.prompt[lang], lang)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-100 px-3.5 py-1.5 text-xs font-extrabold text-amber-800 hover:bg-amber-200 active:scale-95 cursor-pointer"
          >
            <Volume2 className="h-4 w-4" />
            {dict.common.listen}
          </button>
        </div>

        <div className="mb-5 flex items-center gap-3 sm:gap-4">
          {currentQ.visualEmoji && (
            <div className="flex h-14 w-14 sm:h-16 sm:w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-50 to-purple-50 text-3xl sm:text-4xl border border-indigo-100">
              {currentQ.visualEmoji}
            </div>
          )}
          <h3 className="font-kid text-lg sm:text-2xl font-bold text-slate-900 leading-snug break-words">
            {currentQ.prompt[lang]}
          </h3>
        </div>

        {currentQ.imageUrl && (
          <img
            src={currentQ.imageUrl}
            alt="Question visual"
            className="mb-5 max-h-48 w-full rounded-2xl object-contain bg-slate-50 border border-slate-100"
          />
        )}

        {/* Answer Area — 1 column on phones for big easy taps, 2 columns on tablet/desktop */}
        {(currentQ.type === 'single_choice' ||
          currentQ.type === 'true_false' ||
          currentQ.type === 'image_choice' ||
          currentQ.type === 'multiple_choice') && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentQ.options.map((opt, idx) => {
              const isSelected = selectedIds.includes(opt.id);
              const badgeColors = [
                'bg-blue-500 text-white',
                'bg-emerald-500 text-white',
                'bg-amber-500 text-white',
                'bg-purple-500 text-white',
              ];
              const borderColors = [
                'border-blue-200 border-b-blue-300 hover:border-blue-400',
                'border-emerald-200 border-b-emerald-300 hover:border-emerald-400',
                'border-amber-200 border-b-amber-300 hover:border-amber-400',
                'border-purple-200 border-b-purple-300 hover:border-purple-400',
              ];

              let stateClass = `${borderColors[idx % 4]} bg-white`;

              if (feedback?.checked) {
                if (opt.isCorrect) {
                  stateClass =
                    'border-emerald-500 border-b-emerald-600 bg-emerald-50 ring-2 ring-emerald-300 scale-[1.01]';
                } else if (isSelected && !opt.isCorrect) {
                  stateClass = 'border-amber-400 border-b-amber-500 bg-amber-50 animate-wiggle';
                } else {
                  stateClass = 'border-slate-200 border-b-slate-200 bg-slate-50 opacity-55';
                }
              } else if (isSelected) {
                stateClass =
                  'border-indigo-600 border-b-indigo-700 bg-indigo-50 ring-2 ring-indigo-300 -translate-y-0.5';
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  disabled={Boolean(feedback?.checked)}
                  onClick={() => {
                    playTone('click', state.soundEnabled);
                    if (currentQ.type === 'multiple_choice') {
                      setSelectedIds((prev) =>
                        prev.includes(opt.id) ? prev.filter((x) => x !== opt.id) : [...prev, opt.id]
                      );
                    } else {
                      setSelectedIds([opt.id]);
                    }
                  }}
                  className={`flex min-h-[52px] sm:min-h-[60px] items-center gap-3 rounded-2xl border-2 border-b-4 px-3.5 py-2.5 sm:p-4 text-left transition-all active:translate-y-0.5 active:border-b-2 cursor-pointer ${stateClass}`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-extrabold text-sm shadow-sm ${
                      isSelected ? 'bg-indigo-600 text-white' : badgeColors[idx % 4]
                    }`}
                  >
                    {opt.label}
                  </span>
                  <span className="text-base sm:text-lg font-bold text-slate-800 break-words">
                    {opt.text[lang]}
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {currentQ.type === 'numeric' && (
          <div className="mx-auto max-w-xs">
            <input
              type="number"
              inputMode="numeric"
              disabled={Boolean(feedback?.checked)}
              value={numericValue}
              onChange={(e) => setNumericValue(e.target.value)}
              placeholder="?"
              className="w-full rounded-2xl border-2 border-indigo-200 bg-indigo-50/40 px-5 py-4 text-center text-3xl font-extrabold text-indigo-900 focus:border-indigo-500 focus:outline-none"
            />
          </div>
        )}

        {currentQ.type === 'word_order' && currentQ.orderedWords && (
          <div className="space-y-4">
            <div className="min-h-16 rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 p-3 flex flex-wrap gap-2">
              {wordOrderPicked.length === 0 ? (
                <span className="text-sm text-slate-400 m-auto">
                  {lang === 'ru' ? 'Нажимайте на слова ниже...' : 'Pastdagi so‘zlarni tartib bilan bosing...'}
                </span>
              ) : (
                wordOrderPicked.map((w, i) => (
                  <button
                    key={`${w}-${i}`}
                    type="button"
                    disabled={Boolean(feedback?.checked)}
                    onClick={() =>
                      setWordOrderPicked((prev) => prev.filter((_, idx) => idx !== i))
                    }
                    className="rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-bold text-white shadow-sm cursor-pointer"
                  >
                    {w}
                  </button>
                ))
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {shuffledWords.map((word, idx) => {
                const usedCount = wordOrderPicked.filter((w) => w === word).length;
                const totalCount = shuffledWords.filter((w) => w === word).length;
                const disabled = usedCount >= totalCount || Boolean(feedback?.checked);
                return (
                  <button
                    key={`${word}-${idx}`}
                    type="button"
                    disabled={disabled}
                    onClick={() => {
                      playTone('click', state.soundEnabled);
                      setWordOrderPicked((prev) => [...prev, word]);
                    }}
                    className={`rounded-xl border-2 border-b-4 px-4 py-2.5 text-sm font-bold transition ${
                      disabled
                        ? 'border-slate-100 bg-slate-100 text-slate-300'
                        : 'border-slate-200 bg-white text-slate-800 hover:border-indigo-400 active:translate-y-0.5 cursor-pointer'
                    }`}
                  >
                    {word}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {currentQ.type === 'matching' && currentQ.matchingPairs && (
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              {currentQ.matchingPairs.map((pair) => (
                <button
                  key={pair.id}
                  type="button"
                  disabled={Boolean(feedback?.checked)}
                  onClick={() => setActiveMatchLeft(pair.id)}
                  className={`w-full rounded-xl border-2 p-3 text-left text-sm sm:text-base font-bold transition cursor-pointer ${
                    activeMatchLeft === pair.id
                      ? 'border-indigo-600 bg-indigo-50'
                      : matchingMap[pair.id]
                        ? 'border-emerald-400 bg-emerald-50'
                        : 'border-slate-200 bg-white'
                  }`}
                >
                  {pair.left[lang]}
                </button>
              ))}
            </div>
            <div className="space-y-2">
              {[...currentQ.matchingPairs].reverse().map((pair) => (
                <button
                  key={pair.id}
                  type="button"
                  disabled={Boolean(feedback?.checked) || !activeMatchLeft}
                  onClick={() => {
                    if (!activeMatchLeft) return;
                    setMatchingMap((prev) => ({ ...prev, [activeMatchLeft]: pair.id }));
                    setActiveMatchLeft(null);
                  }}
                  className="w-full rounded-xl border-2 border-slate-200 bg-slate-50 p-3 text-left text-sm sm:text-base font-bold hover:border-indigo-400 cursor-pointer"
                >
                  {pair.right[lang]}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Animated Mascot & Positive Feedback Banner */}
        {feedback?.checked && (
          <div
            ref={feedbackRef}
            className={`animate-pop mt-4 rounded-2xl p-3.5 sm:p-4 border-2 ${
              feedback.isCorrect
                ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                : 'bg-amber-50 border-amber-300 text-amber-950'
            }`}
          >
            <div className="flex items-start gap-3">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-2xl shadow-sm ${
                  feedback.isCorrect ? 'animate-bounce' : ''
                }`}
              >
                {state.activeStudentAvatar}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 font-extrabold text-base sm:text-lg">
                  {feedback.isCorrect ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                  ) : (
                    <HelpCircle className="h-5 w-5 text-amber-600 shrink-0" />
                  )}
                  <span>{feedback.message}</span>
                </div>
                <p className="mt-1 text-xs sm:text-sm font-semibold opacity-90">
                  {feedback.explanation}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Desktop inline footer */}
        <div className="mt-5 hidden sm:flex items-center justify-between gap-3">
          <p className="text-xs font-medium text-slate-400">{dict.common.noPenaltyNote}</p>
          {!feedback?.checked ? (
            <button
              type="button"
              disabled={!canCheck}
              onClick={evaluateAnswer}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border-b-4 border-indigo-800 bg-indigo-600 px-8 py-3.5 text-base font-extrabold text-white shadow-md hover:bg-indigo-700 disabled:opacity-40 active:border-b-0 active:translate-y-1 cursor-pointer transition"
            >
              <Sparkles className="h-4 w-4" />
              {lang === 'ru' ? 'Проверить' : 'Tekshirish'}
            </button>
          ) : (
            <button
              type="button"
              onClick={handleNextOrFinish}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border-b-4 border-emerald-700 bg-gradient-to-r from-emerald-500 to-teal-600 px-8 py-3.5 text-base font-extrabold text-white shadow-md hover:brightness-105 active:border-b-0 active:translate-y-1 cursor-pointer transition"
            >
              <span>
                {currentIndex + 1 < questions.length ? dict.common.next : dict.common.finish}
              </span>
              <ArrowRight className="h-5 w-5" />
            </button>
          )}
        </div>
      </div>

      {/* Mobile Sticky Bottom Action Bar (thumb-friendly for kids on phones!) */}
      <div className="sm:hidden fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-md shadow-[0_-4px_20px_rgba(15,23,42,0.08)]">
        {!feedback?.checked ? (
          <button
            type="button"
            disabled={!canCheck}
            onClick={evaluateAnswer}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-indigo-800 bg-indigo-600 py-3.5 text-base font-extrabold text-white shadow-md disabled:opacity-40 active:border-b-0 active:translate-y-0.5 cursor-pointer transition"
          >
            <Sparkles className="h-4 w-4" />
            {lang === 'ru' ? 'Проверить ответ' : 'Javobni tekshirish'}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNextOrFinish}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border-b-4 border-emerald-700 bg-gradient-to-r from-emerald-500 to-teal-600 py-3.5 text-base font-extrabold text-white shadow-md active:border-b-0 active:translate-y-0.5 cursor-pointer transition"
          >
            <span>
              {currentIndex + 1 < questions.length ? dict.common.next : dict.common.finish}
            </span>
            <ArrowRight className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
};
