import React, { useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  AlphabetItem,
  RUSSIAN_ALPHABET,
  UZBEK_ALPHABET,
} from '../data/alphabetData';
import { playTone, speakText } from '../services/sound';

type AlphaScript = 'uz' | 'ru';
type AlphaFilter = 'all' | 'vowel' | 'consonant' | 'updated';

export const AlphabetExplorer: React.FC = () => {
  const { state } = useApp();
  const lang = state.language;

  const [script, setScript] = useState<AlphaScript>(lang === 'ru' ? 'ru' : 'uz');
  const [filter, setFilter] = useState<AlphaFilter>('all');
  const [selectedOrder, setSelectedOrder] = useState<number>(1);
  const [quizMode, setQuizMode] = useState(false);

  const fullList = script === 'uz' ? UZBEK_ALPHABET : RUSSIAN_ALPHABET;

  const filteredList = useMemo(() => {
    return fullList.filter((item) => {
      if (filter === 'vowel') return item.category === 'vowel';
      if (filter === 'consonant') return item.category === 'consonant';
      if (filter === 'updated') return Boolean(item.isUpdated);
      return true;
    });
  }, [fullList, filter]);

  const activeLetter =
    fullList.find((item) => item.order === selectedOrder) || fullList[0];

  const handleSelectLetter = (item: AlphabetItem) => {
    setSelectedOrder(item.order);
    playTone('click', state.soundEnabled);
    const speakSample = `${item.pronunciation}. ${item.words[0]?.word || ''}`;
    speakText(speakSample, script);
  };

  const stepLetter = (delta: number) => {
    const idx = fullList.findIndex((i) => i.order === activeLetter.order);
    const nextIdx = (idx + delta + fullList.length) % fullList.length;
    handleSelectLetter(fullList[nextIdx]);
  };

  if (quizMode) {
    return (
      <AlphabetMiniQuiz
        alphabet={fullList}
        script={script}
        onBack={() => setQuizMode(false)}
      />
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header & Script Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-white p-4 sm:p-5 shadow-sm ring-1 ring-slate-200">
        <div>
          <h2 className="font-kid text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <span>🔤</span>
            <span>
              {lang === 'ru' ? 'Алфавит и слова' : 'Alifbo va so‘zlar'}
            </span>
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {script === 'uz'
              ? 'Takomillashtirilgan o‘zbek alifbosi (29 ta belgi) — bosma, yozma va talaffuzi bilan!'
              : 'Русский алфавит (33 буквы) — с произношением и словами!'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex rounded-xl bg-slate-100 p-1">
            <button
              onClick={() => {
                setScript('uz');
                setFilter('all');
                setSelectedOrder(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                script === 'uz'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              🇺🇿 O‘zbek (29)
            </button>
            <button
              onClick={() => {
                setScript('ru');
                setFilter('all');
                setSelectedOrder(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                script === 'ru'
                  ? 'bg-white text-indigo-700 shadow-sm'
                  : 'text-slate-600'
              }`}
            >
              🇷🇺 Русский (33)
            </button>
          </div>

          <button
            onClick={() => {
              playTone('click', state.soundEnabled);
              setQuizMode(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border-b-4 border-emerald-700 bg-emerald-500 px-4 py-2 text-xs sm:text-sm font-extrabold text-white shadow-sm hover:bg-emerald-600 active:translate-y-0.5 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            <span>{lang === 'ru' ? 'Игра: Найди букву!' : 'Mashq: Harfni top!'}</span>
          </button>
        </div>
      </div>

      {/* Interactive Spotlight Card (Bosma + Yozma + Talaffuz + 3 Words) */}
      <div className="animate-pop rounded-3xl border-2 border-indigo-100 bg-gradient-to-br from-white via-indigo-50/30 to-purple-50/40 p-4 sm:p-6 shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-extrabold text-indigo-700">
              #{activeLetter.order}
            </span>
            <span
              className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                activeLetter.category === 'vowel'
                  ? 'bg-rose-100 text-rose-700'
                  : activeLetter.category === 'sign'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-sky-100 text-sky-700'
              }`}
            >
              {activeLetter.category === 'vowel'
                ? lang === 'ru'
                  ? 'Гласная'
                  : 'Unli harf'
                : activeLetter.category === 'sign'
                  ? 'Belgi'
                  : lang === 'ru'
                    ? 'Согласная'
                    : 'Undosh harf'}
            </span>
            {activeLetter.isUpdated && activeLetter.legacyForm && (
              <span className="rounded-full bg-rose-500 px-3 py-1 text-xs font-extrabold text-white shadow-sm">
                {activeLetter.legacyForm} → {activeLetter.upper} {activeLetter.lower}
              </span>
            )}
          </div>

          <button
            onClick={() =>
              speakText(
                `${activeLetter.pronunciation}. ${activeLetter.words.map((w) => w.word).join(', ')}`,
                script
              )
            }
            className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-4 py-2 text-xs sm:text-sm font-extrabold text-amber-800 hover:bg-amber-200 active:scale-95 cursor-pointer"
          >
            <Volume2 className="h-4 w-4" />
            <span>{lang === 'ru' ? 'Озвучить' : 'Tinglash'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Bosma & Yozma Preview */}
          <div className="md:col-span-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-slate-200">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Bosma
              </div>
              <div
                className={`font-kid text-4xl sm:text-5xl font-bold ${
                  activeLetter.isUpdated
                    ? 'text-rose-600'
                    : activeLetter.category === 'vowel'
                      ? 'text-pink-600'
                      : 'text-indigo-700'
                }`}
              >
                {activeLetter.upper === activeLetter.lower
                  ? activeLetter.upper
                  : `${activeLetter.upper} ${activeLetter.lower}`}
              </div>
              <div className="mt-2 inline-block rounded-lg bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600">
                [{activeLetter.pronunciation}]
              </div>
            </div>

            <div className="rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-slate-200">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Yozma
              </div>
              <div
                className={`font-cursive text-5xl sm:text-6xl leading-none py-1 ${
                  activeLetter.isUpdated
                    ? 'text-rose-500'
                    : activeLetter.category === 'vowel'
                      ? 'text-pink-500'
                      : 'text-indigo-600'
                }`}
              >
                {activeLetter.upper === activeLetter.lower
                  ? activeLetter.upper
                  : `${activeLetter.upper} ${activeLetter.lower}`}
              </div>
              <div className="mt-1 text-[11px] font-semibold text-slate-400">
                Qo‘lyozma ko‘rinishi
              </div>
            </div>
          </div>

          {/* Matching Kid-Friendly Words */}
          <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {activeLetter.words.map((item) => (
              <button
                key={item.word}
                onClick={() => {
                  playTone('correct', state.soundEnabled);
                  speakText(item.word, script);
                }}
                className="group flex sm:flex-col items-center sm:justify-center gap-3 sm:gap-1.5 rounded-2xl border-2 border-b-4 border-indigo-100 bg-white p-3.5 text-left sm:text-center hover:border-indigo-400 active:translate-y-0.5 transition cursor-pointer"
              >
                <span className="text-3xl sm:text-4xl group-hover:scale-110 transition-transform">
                  {item.emoji}
                </span>
                <div>
                  <div className="font-kid text-lg sm:text-xl font-bold text-slate-900">
                    <span className="text-rose-600">{item.word.slice(0, 1)}</span>
                    {item.word.slice(1)}
                  </div>
                  {(item.meaningRu || item.meaningUz) && (
                    <div className="text-[11px] font-semibold text-slate-400">
                      {item.meaningRu || item.meaningUz}
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Prev / Next Controls */}
        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            onClick={() => stepLetter(-1)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs sm:text-sm font-bold text-slate-700 shadow-sm ring-1 ring-slate-200 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            {lang === 'ru' ? 'Предыдущая' : 'Oldingi harf'}
          </button>
          <button
            onClick={() => stepLetter(1)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-indigo-700 cursor-pointer"
          >
            {lang === 'ru' ? 'Следующая' : 'Keyingi harf'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {(
          [
            { id: 'all', label: `${lang === 'ru' ? 'Все' : 'Barchasi'} (${fullList.length})` },
            { id: 'vowel', label: lang === 'ru' ? '🔴 Гласные' : '🔴 Unli harflar' },
            { id: 'consonant', label: lang === 'ru' ? '🔵 Согласные' : '🔵 Undosh harflar' },
            ...(script === 'uz'
              ? [{ id: 'updated' as const, label: '✨ Yangilangan (Ğ, Ö, Ş, Ç)' }]
              : []),
          ] as const
        ).map((pill) => (
          <button
            key={pill.id}
            onClick={() => setFilter(pill.id)}
            className={`shrink-0 rounded-2xl px-3.5 py-2 text-xs font-extrabold transition cursor-pointer ${
              filter === pill.id
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            {pill.label}
          </button>
        ))}
      </div>

      {/* Full Alphabet Touch Grid */}
      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2.5">
        {filteredList.map((item) => {
          const selected = item.order === activeLetter.order;
          const colorClass = item.isUpdated
            ? 'border-rose-200 bg-rose-50/70 text-rose-700'
            : item.category === 'vowel'
              ? 'border-pink-200 bg-pink-50/50 text-pink-700'
              : item.category === 'sign'
                ? 'border-amber-200 bg-amber-50/60 text-amber-800'
                : 'border-indigo-100 bg-white text-indigo-800';

          return (
            <button
              key={`${script}-${item.order}`}
              onClick={() => handleSelectLetter(item)}
              className={`relative flex flex-col items-center justify-center rounded-2xl border-2 border-b-4 p-2.5 transition active:translate-y-0.5 cursor-pointer ${colorClass} ${
                selected ? 'ring-2 ring-indigo-600 scale-[1.03] shadow-md' : 'hover:border-indigo-300'
              }`}
            >
              <span className="absolute left-1.5 top-1 text-[9px] font-bold opacity-50">
                {item.order}
              </span>
              <span className="font-kid text-xl sm:text-2xl font-bold leading-tight mt-1">
                {item.upper === item.lower ? item.upper : `${item.upper}${item.lower}`}
              </span>
              <span className="text-[11px] mt-0.5">
                {item.words[0]?.emoji}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

// Mini Alphabet Game: Pick the matching letter for the word/emoji!
const AlphabetMiniQuiz: React.FC<{
  alphabet: AlphabetItem[];
  script: AlphaScript;
  onBack: () => void;
}> = ({ alphabet, script, onBack }) => {
  const { state } = useApp();
  const lang = state.language;

  const playable = useMemo(
    () => alphabet.filter((a) => a.category !== 'sign' && a.words.length > 0),
    [alphabet]
  );

  const buildRound = () => {
    const target = playable[Math.floor(Math.random() * playable.length)];
    const word = target.words[Math.floor(Math.random() * target.words.length)];
    const options = new Set<AlphabetItem>([target]);
    while (options.size < 4 && options.size < playable.length) {
      options.add(playable[Math.floor(Math.random() * playable.length)]);
    }
    return {
      target,
      word,
      choices: Array.from(options).sort(() => Math.random() - 0.5),
    };
  };

  const [round, setRound] = useState(() => buildRound());
  const [score, setScore] = useState(0);
  const [pickedOrder, setPickedOrder] = useState<number | null>(null);

  const pick = (choice: AlphabetItem) => {
    if (pickedOrder !== null) return;
    setPickedOrder(choice.order);
    const ok = choice.order === round.target.order;
    if (ok) {
      playTone('correct', state.soundEnabled);
      setScore((s) => s + 10);
      confetti({ particleCount: 35, spread: 60, origin: { y: 0.7 } });
    } else {
      playTone('wrong', state.soundEnabled);
    }
    setTimeout(() => {
      setPickedOrder(null);
      setRound(buildRound());
    }, 950);
  };

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-bold text-slate-700 shadow-sm ring-1 ring-slate-200 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          {lang === 'ru' ? 'К алфавиту' : 'Alifboga qaytish'}
        </button>
        <span className="rounded-full bg-amber-100 px-3.5 py-1.5 text-sm font-extrabold text-amber-800">
          ⭐ {score}
        </span>
      </div>

      <div className="rounded-3xl border-2 border-indigo-100 bg-white p-6 text-center shadow-lg">
        <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 mb-2">
          {lang === 'ru' ? 'С какой буквы начинается слово?' : 'Bu so‘z qaysi harf bilan boshlanadi?'}
        </p>
        <div className="text-6xl mb-2 animate-float">{round.word.emoji}</div>
        <div className="font-kid text-3xl font-bold text-slate-900 mb-1">
          _ {round.word.word.slice(1)}
        </div>
        <button
          onClick={() => speakText(round.word.word, script)}
          className="mb-5 inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 cursor-pointer"
        >
          <Volume2 className="h-3.5 w-3.5" />
          {lang === 'ru' ? 'Послушать слово' : 'So‘zni tinglash'}
        </button>

        <div className="grid grid-cols-2 gap-3">
          {round.choices.map((ch) => {
            const isCorrect = ch.order === round.target.order;
            const isPicked = pickedOrder === ch.order;
            let cls = 'border-indigo-200 bg-white hover:border-indigo-500 text-slate-900';
            if (pickedOrder !== null) {
              if (isCorrect) cls = 'border-emerald-500 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-300';
              else if (isPicked) cls = 'border-amber-400 bg-amber-50 text-amber-700';
              else cls = 'border-slate-100 opacity-50';
            }

            return (
              <button
                key={ch.order}
                onClick={() => pick(ch)}
                className={`rounded-2xl border-2 border-b-4 py-5 font-kid text-3xl font-bold transition active:translate-y-0.5 cursor-pointer ${cls}`}
              >
                {ch.upper} {ch.lower}
              </button>
            );
          })}
        </div>

        {pickedOrder !== null && (
          <div className="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            {round.word.word} ({round.target.upper} {round.target.lower})!
          </div>
        )}
      </div>
    </div>
  );
};
