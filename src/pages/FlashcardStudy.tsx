import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, ChevronLeft, ChevronRight, RotateCcw, X } from 'lucide-react';
import { getWordsByLevel } from '../data';
import { useProgress } from '../hooks/useProgress';
import { useAudio } from '../hooks/useAudio';
import { AudioButton } from '../components/AudioButton';
import type { Word } from '../types';

export function FlashcardStudy() {
  const { level } = useParams<{ level: string }>();
  const lvl = parseInt(level ?? '1');
  const allWords = getWordsByLevel(lvl);
  const { markWord, getWordStatus } = useProgress();
  const { speak } = useAudio();

  const [deck, setDeck] = useState<Word[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [session, setSession] = useState({ correct: 0, incorrect: 0, seen: 0 });
  const [finished, setFinished] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [showPinyin, setShowPinyin] = useState(true);

  useEffect(() => {
    const shuffled = [...allWords].sort(() => Math.random() - 0.5);
    setDeck(shuffled);
    setIndex(0);
    setFlipped(false);
    setSession({ correct: 0, incorrect: 0, seen: 0 });
    setFinished(false);
  }, [lvl]);

  const current = deck[index];

  useEffect(() => {
    if (current && autoPlay && !flipped) {
      speak(current.chinese);
    }
  }, [index, autoPlay, current, flipped, speak]);

  const handleFlip = useCallback(() => setFlipped(f => !f), []);

  const handleAnswer = useCallback((correct: boolean) => {
    if (!current) return;
    markWord(current.id, correct);
    setSession(s => ({ ...s, correct: s.correct + (correct ? 1 : 0), incorrect: s.incorrect + (correct ? 0 : 1), seen: s.seen + 1 }));
    if (index + 1 >= deck.length) {
      setFinished(true);
    } else {
      setIndex(i => i + 1);
      setFlipped(false);
    }
  }, [current, index, deck.length, markWord]);

  const handleRestart = () => {
    const shuffled = [...allWords].sort(() => Math.random() - 0.5);
    setDeck(shuffled);
    setIndex(0);
    setFlipped(false);
    setSession({ correct: 0, incorrect: 0, seen: 0 });
    setFinished(false);
  };

  const handlePrev = () => {
    if (index > 0) { setIndex(i => i - 1); setFlipped(false); }
  };
  const handleNext = () => {
    if (index < deck.length - 1) { setIndex(i => i + 1); setFlipped(false); }
    else setFinished(true);
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); handleFlip(); }
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowUp' && flipped) handleAnswer(true);
      if (e.key === 'ArrowDown' && flipped) handleAnswer(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [handleFlip, flipped, index, deck.length]);

  if (!current && !finished) return <div className="p-8 text-center text-gray-400">Loading…</div>;

  const progress = deck.length > 0 ? ((index) / deck.length) * 100 : 0;
  const statusColor = { new: 'text-gray-400', learning: 'text-yellow-500', reviewing: 'text-blue-500', mastered: 'text-emerald-500' };

  if (finished) {
    const pct = Math.round((session.correct / session.seen) * 100);
    return (
      <div className="max-w-lg mx-auto px-4 py-12 text-center animate-fade-in">
        <div className="text-6xl mb-4">{pct >= 80 ? '🎉' : pct >= 60 ? '👍' : '📚'}</div>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Session Complete!</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-6">HSK {lvl} · {session.seen} cards reviewed</p>
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Correct', value: session.correct, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' },
            { label: 'Incorrect', value: session.incorrect, color: 'text-red-500 bg-red-50 dark:bg-red-900/20' },
            { label: 'Score', value: `${pct}%`, color: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20' },
          ].map(s => (
            <div key={s.label} className={`${s.color} rounded-xl p-4`}>
              <div className="text-2xl font-bold">{s.value}</div>
              <div className="text-sm opacity-70">{s.label}</div>
            </div>
          ))}
        </div>
        <div className="flex gap-3 justify-center flex-wrap">
          <button onClick={handleRestart} className="flex items-center gap-2 px-5 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium transition-colors">
            <RotateCcw size={16} /> Study Again
          </button>
          <Link to={`/levels/${lvl}/quiz`} className="px-5 py-2.5 bg-violet-500 hover:bg-violet-600 text-white rounded-xl font-medium transition-colors">Take Quiz →</Link>
          <Link to={`/levels/${lvl}`} className="px-5 py-2.5 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">Back to Level</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Link to={`/levels/${lvl}`} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div className="text-center">
          <div className="font-semibold text-gray-900 dark:text-white">Flashcards · HSK {lvl}</div>
          <div className="text-sm text-gray-500">{index + 1} / {deck.length}</div>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setShowPinyin(p => !p)} className={`text-xs px-2.5 py-1 rounded-lg border transition-colors ${showPinyin ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 border-blue-200 dark:border-blue-700' : 'border-gray-200 dark:border-gray-600 text-gray-500'}`}>Pinyin</button>
          <button onClick={() => setAutoPlay(a => !a)} className={`text-xs px-2.5 py-1 rounded-lg border transition-colors ${autoPlay ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 border-emerald-200 dark:border-emerald-700' : 'border-gray-200 dark:border-gray-600 text-gray-500'}`}>Auto</button>
        </div>
      </div>

      {/* Progress */}
      <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full mb-6 overflow-hidden">
        <div className="h-full bg-gradient-to-r from-blue-500 to-violet-500 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>

      {/* Card */}
      <div
        onClick={handleFlip}
        className="cursor-pointer select-none bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-3xl p-8 min-h-64 flex flex-col items-center justify-center gap-4 hover:shadow-xl transition-all duration-300 hover:border-blue-300 dark:hover:border-blue-600 mb-6"
      >
        {!flipped ? (
          <div className="text-center animate-fade-in">
            <div className={`text-xs font-medium mb-3 ${statusColor[getWordStatus(current.id)]}`}>{getWordStatus(current.id).toUpperCase()}</div>
            <div className="font-chinese text-6xl sm:text-7xl font-bold text-gray-900 dark:text-white mb-3">{current.chinese}</div>
            {showPinyin && <div className="text-xl text-blue-500 font-medium">{current.pinyin}</div>}
            <div className="mt-4 text-sm text-gray-400">Tap to reveal</div>
          </div>
        ) : (
          <div className="text-center animate-fade-in w-full">
            <div className="font-chinese text-4xl font-bold text-gray-900 dark:text-white mb-2">{current.chinese}</div>
            <div className="text-lg text-blue-500 mb-1">{current.pinyin}</div>
            <div className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">{current.english}</div>
            {current.sentences[0] && (
              <div className="bg-gray-50 dark:bg-gray-700/50 rounded-xl p-3 text-left max-w-sm mx-auto">
                <div className="flex items-center gap-2 mb-1">
                  <AudioButton text={current.sentences[0].chinese} size="sm" />
                  <span className="font-chinese text-sm text-gray-700 dark:text-gray-300">{current.sentences[0].chinese}</span>
                </div>
                <div className="text-xs text-blue-400 pl-8">{current.sentences[0].pinyin}</div>
                <div className="text-xs text-gray-400 pl-8 italic mt-0.5">{current.sentences[0].english}</div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Controls */}
      {flipped ? (
        <div className="flex gap-3 justify-center">
          <button onClick={() => handleAnswer(false)} className="flex-1 max-w-40 flex items-center justify-center gap-2 py-3 bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-2xl font-semibold hover:bg-red-100 transition-colors">
            <X size={20} /> Missed
          </button>
          <AudioButton text={current.chinese} size="lg" />
          <button onClick={() => handleAnswer(true)} className="flex-1 max-w-40 flex items-center justify-center gap-2 py-3 bg-emerald-50 dark:bg-emerald-900/20 border-2 border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 rounded-2xl font-semibold hover:bg-emerald-100 transition-colors">
            <Check size={20} /> Got It
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-3">
          <button onClick={handlePrev} disabled={index === 0} className="p-3 rounded-xl border border-gray-200 dark:border-gray-600 text-gray-500 disabled:opacity-30 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            <ChevronLeft size={20} />
          </button>
          <div className="flex items-center gap-3">
            <AudioButton text={current.chinese} size="lg" />
            <button onClick={handleFlip} className="px-8 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold transition-colors">
              Reveal
            </button>
          </div>
          <button onClick={handleNext} className="p-3 rounded-xl border border-gray-200 dark:border-gray-600 text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
            <ChevronRight size={20} />
          </button>
        </div>
      )}

      <div className="mt-4 text-center text-xs text-gray-400">
        Space/Enter to flip · ← → to navigate · ↑ correct · ↓ incorrect
      </div>
    </div>
  );
}
