import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, RotateCcw, Volume2, X } from 'lucide-react';
import { getDistractors, getWordsByLevel } from '../data';
import { useProgress } from '../hooks/useProgress';
import { useAudio } from '../hooks/useAudio';
import type { Word } from '../types';

type Mode = 'quiz' | 'listening' | 'writing';
type QType = 'meaning' | 'chinese' | 'listening' | 'writing_pinyin';

interface Question {
  word: Word;
  type: QType;
  options: string[];
  correct: number;
}

function buildQuestions(words: Word[], mode: Mode, count = 20): Question[] {
  const shuffled = [...words].sort(() => Math.random() - 0.5).slice(0, count);
  return shuffled.map(word => {
    const distractors = getDistractors(word, 3);
    if (mode === 'listening') {
      const opts = [word.english, ...distractors.map(d => d.english)].sort(() => Math.random() - 0.5);
      return { word, type: 'listening', options: opts, correct: opts.indexOf(word.english) };
    }
    if (mode === 'writing') {
      return { word, type: 'writing_pinyin', options: [], correct: 0 };
    }
    // quiz: alternate between meaning→chinese and chinese→meaning
    const askChinese = Math.random() > 0.5;
    if (askChinese) {
      const opts = [word.chinese, ...distractors.map(d => d.chinese)].sort(() => Math.random() - 0.5);
      return { word, type: 'meaning', options: opts, correct: opts.indexOf(word.chinese) };
    } else {
      const opts = [word.english, ...distractors.map(d => d.english)].sort(() => Math.random() - 0.5);
      return { word, type: 'chinese', options: opts, correct: opts.indexOf(word.english) };
    }
  });
}

export function QuizMode() {
  const { level, mode: modeParam } = useParams<{ level: string; mode: string }>();
  const lvl = parseInt(level ?? '1');
  const mode = (modeParam ?? 'quiz') as Mode;
  const words = getWordsByLevel(lvl);
  const { markWord } = useProgress();
  const { speak } = useAudio();

  const questions = useMemo(() => buildQuestions(words, mode, Math.min(words.length, 20)), [words, mode]);

  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [writingInput, setWritingInput] = useState('');
  const [writingResult, setWritingResult] = useState<boolean | null>(null);
  const [results, setResults] = useState<boolean[]>([]);
  const [finished, setFinished] = useState(false);

  const q = questions[index];

  useEffect(() => {
    if (q && mode === 'listening') {
      setTimeout(() => speak(q.word.chinese), 300);
    }
  }, [index, mode, q, speak]);

  const handleSelect = (optIndex: number) => {
    if (selected !== null) return;
    const correct = optIndex === q.correct;
    setSelected(optIndex);
    markWord(q.word.id, correct);
    setResults(r => [...r, correct]);
  };

  const handleWritingSubmit = () => {
    if (writingResult !== null) return;
    const answer = writingInput.trim().toLowerCase();
    const correct = answer === q.word.pinyin.toLowerCase() ||
      answer === q.word.chinese ||
      answer === q.word.english.toLowerCase();
    setWritingResult(correct);
    markWord(q.word.id, correct);
    setResults(r => [...r, correct]);
  };

  const handleNext = () => {
    if (index + 1 >= questions.length) {
      setFinished(true);
    } else {
      setIndex(i => i + 1);
      setSelected(null);
      setWritingInput('');
      setWritingResult(null);
    }
  };

  const handleRestart = () => {
    setIndex(0);
    setSelected(null);
    setWritingInput('');
    setWritingResult(null);
    setResults([]);
    setFinished(false);
  };

  if (!q) return null;

  if (finished) {
    const correct = results.filter(Boolean).length;
    const pct = Math.round((correct / results.length) * 100);
    return (
      <div className="max-w-lg mx-auto px-4 py-12 text-center animate-fade-in">
        <div className="text-6xl mb-4">{pct >= 80 ? '🏆' : pct >= 60 ? '😊' : '📖'}</div>
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Quiz Complete!</h2>
        <p className="text-gray-500 mb-6 capitalize">{mode} Mode · HSK {lvl} · {results.length} questions</p>
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Correct', value: correct, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' },
            { label: 'Incorrect', value: results.length - correct, color: 'text-red-500 bg-red-50 dark:bg-red-900/20' },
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
            <RotateCcw size={16} /> Try Again
          </button>
          <Link to={`/levels/${lvl}/exam`} className="px-5 py-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-xl font-medium transition-colors">Practice Exam →</Link>
          <Link to={`/levels/${lvl}`} className="px-5 py-2.5 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">Back to Level</Link>
        </div>
      </div>
    );
  }

  const progress = ((index) / questions.length) * 100;
  const modeLabel = { quiz: 'Multiple Choice', listening: 'Listening', writing: 'Writing' }[mode];

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3 mb-5">
        <Link to={`/levels/${lvl}`} className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div className="flex-1">
          <div className="flex justify-between items-center mb-1">
            <span className="font-semibold text-gray-900 dark:text-white">{modeLabel} · HSK {lvl}</span>
            <span className="text-sm text-gray-500">{index + 1}/{questions.length}</span>
          </div>
          <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-violet-500 to-blue-500 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
        </div>
      </div>

      {/* Question */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-5 shadow-sm">
        {q.type === 'listening' && (
          <div className="text-center">
            <p className="text-gray-500 dark:text-gray-400 mb-4">Listen and choose the correct meaning:</p>
            <button
              onClick={() => speak(q.word.chinese)}
              className="w-20 h-20 rounded-full bg-blue-50 dark:bg-blue-900/30 border-2 border-blue-200 dark:border-blue-700 flex items-center justify-center mx-auto hover:bg-blue-100 transition-colors group"
            >
              <Volume2 size={32} className="text-blue-500 group-hover:scale-110 transition-transform" />
            </button>
            <p className="text-xs text-gray-400 mt-2">Click to hear again</p>
          </div>
        )}
        {q.type === 'meaning' && (
          <div className="text-center">
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-3">What is the correct Chinese character?</p>
            <p className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-1">{q.word.english}</p>
            <p className="text-blue-500">{q.word.pinyin}</p>
          </div>
        )}
        {q.type === 'chinese' && (
          <div className="text-center">
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-3">What does this mean?</p>
            <div className="flex items-center justify-center gap-3 mb-2">
              <span className="font-chinese text-5xl font-bold text-gray-900 dark:text-white">{q.word.chinese}</span>
              <button onClick={() => speak(q.word.chinese)} className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-500 hover:bg-blue-100 transition-colors">
                <Volume2 size={18} />
              </button>
            </div>
            <p className="text-blue-500">{q.word.pinyin}</p>
          </div>
        )}
        {q.type === 'writing_pinyin' && (
          <div className="text-center">
            <p className="text-gray-500 dark:text-gray-400 text-sm mb-4">Type the pinyin (or meaning or character):</p>
            <div className="flex items-center justify-center gap-3 mb-2">
              <span className="font-chinese text-5xl font-bold text-gray-900 dark:text-white">{q.word.chinese}</span>
              <button onClick={() => speak(q.word.chinese)} className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/30 text-blue-500 hover:bg-blue-100 transition-colors">
                <Volume2 size={18} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Options / Writing Input */}
      {q.type !== 'writing_pinyin' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          {q.options.map((opt, i) => {
            let cls = 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 hover:border-blue-300 hover:bg-blue-50 dark:hover:bg-blue-900/20';
            if (selected !== null) {
              if (i === q.correct) cls = 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300';
              else if (i === selected && selected !== q.correct) cls = 'border-red-400 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300';
              else cls = 'border-gray-100 dark:border-gray-700 opacity-50 text-gray-500';
            }
            return (
              <button
                key={i}
                onClick={() => handleSelect(i)}
                className={`p-4 rounded-xl border-2 text-left font-medium transition-all duration-200 ${cls} ${q.type === 'meaning' ? 'font-chinese text-2xl text-center' : ''}`}
              >
                <span className="flex items-center justify-between">
                  <span>{opt}</span>
                  {selected !== null && i === q.correct && <Check size={18} className="text-emerald-500 flex-shrink-0" />}
                  {selected !== null && i === selected && selected !== q.correct && <X size={18} className="text-red-500 flex-shrink-0" />}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="mb-5">
          <div className="flex gap-2">
            <input
              type="text"
              value={writingInput}
              onChange={e => setWritingInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && writingResult === null && handleWritingSubmit()}
              placeholder="Type pinyin, meaning, or character…"
              disabled={writingResult !== null}
              className={`flex-1 px-4 py-3 rounded-xl border-2 text-gray-900 dark:text-white bg-white dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${
                writingResult === true ? 'border-emerald-400' : writingResult === false ? 'border-red-400' : 'border-gray-200 dark:border-gray-600'
              }`}
            />
            <button
              onClick={handleWritingSubmit}
              disabled={!writingInput || writingResult !== null}
              className="px-5 py-3 bg-blue-500 hover:bg-blue-600 disabled:opacity-40 text-white rounded-xl font-medium transition-colors"
            >Check</button>
          </div>
          {writingResult !== null && (
            <div className={`mt-3 p-3 rounded-xl text-sm font-medium ${writingResult ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300' : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300'}`}>
              {writingResult ? '✓ Correct!' : `✗ The answer is: ${q.word.pinyin} (${q.word.english})`}
            </div>
          )}
        </div>
      )}

      {/* Feedback & Next */}
      {selected !== null && (
        <div className={`mb-4 p-4 rounded-xl text-sm ${selected === q.correct ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300' : 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300'}`}>
          <div className="font-semibold mb-1">{selected === q.correct ? '✓ Correct!' : `✗ Answer: ${q.type === 'meaning' ? q.word.chinese : q.word.english}`}</div>
          <div className="text-xs opacity-80">
            <span className="font-chinese">{q.word.chinese}</span> · {q.word.pinyin} · {q.word.english}
          </div>
          {q.word.sentences[0] && (
            <div className="mt-2 text-xs border-t border-current/20 pt-2">
              <span className="font-chinese">{q.word.sentences[0].chinese}</span>
              <span className="ml-2 opacity-70">{q.word.sentences[0].english}</span>
            </div>
          )}
        </div>
      )}

      {(selected !== null || writingResult !== null) && (
        <button onClick={handleNext} className="w-full py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-semibold transition-colors">
          {index + 1 >= questions.length ? 'See Results' : 'Next Question →'}
        </button>
      )}
    </div>
  );
}
