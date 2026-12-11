import React, { useEffect, useMemo, useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  AlphabetItem,
  RUSSIAN_ALPHABET,
  UZBEK_ALPHABET,
} from '../data/alphabetData';

type AlphaScript = 'uz' | 'ru';
type AlphaFilter = 'all' | 'vowel' | 'consonant' | 'updated';

export const AlphabetExplorer: React.FC = () => {
  const { state } = useApp();
  const lang = state.language;

  const [script, setScript] = useState<AlphaScript>(lang === 'ru' ? 'ru' : 'uz');
  const [filter, setFilter] = useState<AlphaFilter>('all');
  const [openedOrder, setOpenedOrder] = useState<number | null>(null);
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
    openedOrder !== null
      ? fullList.find((item) => item.order === openedOrder) || null
      : null;

  useEffect(() => {
    if (!activeLetter) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenedOrder(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeLetter]);

  const stepLetter = (delta: number) => {
    if (!activeLetter) return;
    const idx = fullList.findIndex((i) => i.order === activeLetter.order);
    const nextIdx = (idx + delta + fullList.length) % fullList.length;
    setOpenedOrder(fullList[nextIdx].order);
  };

  if (quizMode) {
    return (
      <AlphabetMiniQuiz
        alphabet={fullList}
        onBack={() => setQuizMode(false)}
      />
    );
  }

  return (
    <div className="space-y-4">
      {/* Compact Header & Script Switcher */}
      <div className="rounded-3xl bg-white p-4 sm:p-5 shadow-sm ring-1 ring-slate-200 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <h2 className="font-kid text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
              <span>🔤</span>
              <span>
                {lang === 'ru' ? 'Алфавит и слова' : 'Alifbo va so‘zlar'}
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {lang === 'ru'
                ? 'Нажми на любую букву, чтобы увидеть слова!'
                : 'Istalgan harfni bosing — shu harfga mos so‘zlar ochiladi!'}
            </p>
          </div>

          <button
            onClick={() => setQuizMode(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border-b-4 border-emerald-700 bg-emerald-500 px-3.5 py-2 text-xs sm:text-sm font-extrabold text-white shadow-sm hover:bg-emerald-600 active:translate-y-0.5 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            <span>{lang === 'ru' ? 'Игра: Найди букву!' : 'Mashq: Harfni top!'}</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex rounded-xl bg-slate-100 p-1">
            <button
              onClick={() => {
                setScript('uz');
                setFilter('all');
                setOpenedOrder(null);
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
                setOpenedOrder(null);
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

          <div className="flex gap-1.5 overflow-x-auto pb-0.5 max-w-full">
            {(
              [
                { id: 'all', label: `${lang === 'ru' ? 'Все' : 'Barchasi'} (${fullList.length})` },
                { id: 'vowel', label: lang === 'ru' ? '🔴 Гласные' : '🔴 Unli' },
                { id: 'consonant', label: lang === 'ru' ? '🔵 Согласные' : '🔵 Undosh' },
                ...(script === 'uz'
                  ? [{ id: 'updated' as const, label: '✨ Ğ Ö Ş Ç' }]
                  : []),
              ] as const
            ).map((pill) => (
              <button
                key={pill.id}
                onClick={() => setFilter(pill.id)}
                className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                  filter === pill.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Full Alphabet Touch Grid right at the top */}
      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2.5 sm:gap-3">
        {filteredList.map((item) => {
          const colorClass = item.isUpdated
            ? 'border-rose-200 border-b-rose-300 bg-rose-50/80 text-rose-700'
            : item.category === 'vowel'
              ? 'border-pink-200 border-b-pink-300 bg-pink-50/60 text-pink-700'
              : item.category === 'sign'
                ? 'border-amber-200 border-b-amber-300 bg-amber-50/70 text-amber-800'
                : 'border-indigo-100 border-b-indigo-200 bg-white text-indigo-800';

          return (
            <button
              key={`${script}-${item.order}`}
              onClick={() => setOpenedOrder(item.order)}
              className={`relative flex min-h-[78px] sm:min-h-[88px] flex-col items-center justify-center rounded-2xl border-2 border-b-4 p-2 transition hover:-translate-y-0.5 hover:border-indigo-400 active:translate-y-0.5 active:border-b-2 cursor-pointer shadow-sm ${colorClass}`}
            >
              <span className="absolute left-1.5 top-1 text-[9px] font-bold opacity-50">
                {item.order}
              </span>
              <span className="font-kid text-xl sm:text-2xl font-bold leading-tight mt-1">
                {item.upper === item.lower ? item.upper : `${item.upper} ${item.lower}`}
              </span>
              <span className="text-base sm:text-lg mt-0.5">
                {item.words[0]?.emoji}
              </span>
            </button>
          );
        })}
      </div>

      {/* Popup Modal when a Letter is Selected */}
      {activeLetter && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/60 p-0 sm:p-4 backdrop-blur-sm"
          onClick={() => setOpenedOrder(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="animate-pop w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white p-5 sm:p-6 shadow-2xl border-t-4 sm:border-2 border-indigo-200"
          >
            {/* Modal Top Header */}
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-extrabold text-indigo-700">
                  #{activeLetter.order}
                </span>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${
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
                  <span className="rounded-full bg-rose-500 px-2.5 py-1 text-xs font-extrabold text-white">
                    {activeLetter.legacyForm} → {activeLetter.upper} {activeLetter.lower}
                  </span>
                )}
              </div>

              <button
                onClick={() => setOpenedOrder(null)}
                aria-label="Yopish"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Bosma & Yozma Hero Cards */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="rounded-2xl bg-gradient-to-br from-indigo-50 to-white p-3.5 text-center ring-1 ring-indigo-100">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  Bosma
                </div>
                <div
                  className={`font-kid text-4xl sm:text-5xl font-bold my-1 ${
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
                <span className="inline-block rounded-lg bg-white px-2.5 py-0.5 text-xs font-extrabold text-slate-600 ring-1 ring-slate-200">
                  [{activeLetter.pronunciation}]
                </span>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-purple-50 to-white p-3.5 text-center ring-1 ring-purple-100">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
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
                <div className="text-[10px] font-semibold text-slate-400 mt-1">
                  Qo‘lyozma shakli
                </div>
              </div>
            </div>

            {/* Attached Words Section */}
            <div className="mb-4">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-2">
                {lang === 'ru' ? 'Слова на эту букву:' : 'Shu harfga mos so‘zlar:'}
              </div>
              <div className="space-y-2">
                {activeLetter.words.map((item) => (
                  <div
                    key={item.word}
                    className="flex items-center gap-3.5 rounded-2xl border-2 border-indigo-100 bg-indigo-50/40 px-4 py-3"
                  >
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-3xl shadow-sm">
                      {item.emoji}
                    </span>
                    <div className="min-w-0">
                      <div className="font-kid text-xl font-bold text-slate-900">
                        <span className="text-rose-600">{item.word.slice(0, 1)}</span>
                        {item.word.slice(1)}
                      </div>
                      {(item.meaningRu || item.meaningUz) && (
                        <div className="text-xs font-semibold text-slate-500">
                          {item.meaningRu || item.meaningUz}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Prev / Next Footer */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                onClick={() => stepLetter(-1)}
                className="flex items-center justify-center gap-1.5 rounded-2xl border-b-4 border-slate-300 bg-slate-100 py-3 text-xs sm:text-sm font-extrabold text-slate-700 hover:bg-slate-200 active:translate-y-0.5 cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                {lang === 'ru' ? 'Предыдущая' : 'Oldingi harf'}
              </button>
              <button
                onClick={() => stepLetter(1)}
                className="flex items-center justify-center gap-1.5 rounded-2xl border-b-4 border-indigo-800 bg-indigo-600 py-3 text-xs sm:text-sm font-extrabold text-white hover:bg-indigo-700 active:translate-y-0.5 cursor-pointer"
              >
                {lang === 'ru' ? 'Следующая' : 'Keyingi harf'}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Mini Alphabet Game: Pick the matching letter for the word/emoji!
const AlphabetMiniQuiz: React.FC<{
  alphabet: AlphabetItem[];
  onBack: () => void;
}> = ({ alphabet, onBack }) => {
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
      setScore((s) => s + 10);
      confetti({ particleCount: 35, spread: 60, origin: { y: 0.7 } });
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
        <div className="font-kid text-3xl font-bold text-slate-900 mb-5">
          _ {round.word.word.slice(1)}
        </div>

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
