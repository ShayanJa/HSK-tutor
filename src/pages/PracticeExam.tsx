import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Check, Clock, RotateCcw, X } from 'lucide-react';
import { getDistractors, getWordsByLevel, levelInfo } from '../data';
import { useProgress } from '../hooks/useProgress';
import { useAudio } from '../hooks/useAudio';
import type { ExamResult, Word } from '../types';

interface ExamQ {
  word: Word;
  section: 'listening' | 'reading' | 'vocabulary';
  prompt: string;
  options: string[];
  correct: number;
}

function buildExam(words: Word[]): ExamQ[] {
  const shuffled = [...words].sort(() => Math.random() - 0.5);
  const total = Math.min(shuffled.length, 30);
  const third = Math.floor(total / 3);
  const questions: ExamQ[] = [];

  // Listening section
  shuffled.slice(0, third).forEach(word => {
    const distractors = getDistractors(word, 3);
    const opts = [word.english, ...distractors.map(d => d.english)].sort(() => Math.random() - 0.5);
    questions.push({ word, section: 'listening', prompt: '🔊 Listen and choose the meaning', options: opts, correct: opts.indexOf(word.english) });
  });

  // Reading section (character → meaning)
  shuffled.slice(third, third * 2).forEach(word => {
    const distractors = getDistractors(word, 3);
    const opts = [word.english, ...distractors.map(d => d.english)].sort(() => Math.random() - 0.5);
    questions.push({ word, section: 'reading', prompt: `What does "${word.chinese}" mean?`, options: opts, correct: opts.indexOf(word.english) });
  });

  // Vocabulary section (meaning → character)
  shuffled.slice(third * 2, total).forEach(word => {
    const distractors = getDistractors(word, 3);
    const opts = [word.chinese, ...distractors.map(d => d.chinese)].sort(() => Math.random() - 0.5);
    questions.push({ word, section: 'vocabulary', prompt: `Which character means "${word.english}"?`, options: opts, correct: opts.indexOf(word.chinese) });
  });

  return questions;
}

const EXAM_TIME = 30 * 60; // 30 minutes

export function PracticeExam() {
  const { level } = useParams<{ level: string }>();
  const lvl = parseInt(level ?? '1');
  const words = getWordsByLevel(lvl);
  const info = levelInfo.find(l => l.level === lvl);
  const { saveExamResult } = useProgress();
  const { speak } = useAudio();

  const questions = useMemo(() => buildExam(words), [words]);
  const [phase, setPhase] = useState<'intro' | 'exam' | 'results'>('intro');
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [timeLeft, setTimeLeft] = useState(EXAM_TIME);
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (phase === 'exam') {
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) { clearInterval(timerRef.current!); handleSubmit(); return 0; }
          return t - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [phase]);

  const handleStart = () => {
    setAnswers(new Array(questions.length).fill(null));
    setTimeLeft(EXAM_TIME);
    setFlagged(new Set());
    setPhase('exam');
  };

  const handleAnswer = (qIdx: number, optIdx: number) => {
    setAnswers(prev => { const a = [...prev]; a[qIdx] = optIdx; return a; });
  };

  const handleFlag = (qIdx: number) => {
    setFlagged(prev => { const s = new Set(prev); s.has(qIdx) ? s.delete(qIdx) : s.add(qIdx); return s; });
  };

  const handleSubmit = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    const correct = questions.filter((q, i) => answers[i] === q.correct).length;
    const total = questions.length;
    const score = Math.round((correct / total) * 200);
    const pct = Math.round((correct / total) * 100);
    const passed = score >= (info?.passingScore ?? 120);

    const result: ExamResult = {
      level: lvl,
      date: new Date().toISOString(),
      score: pct,
      correct,
      total,
      passed,
      timeUsed: EXAM_TIME - timeLeft,
    };
    saveExamResult(result);
    setPhase('results');
  };

  const formatTime = (s: number) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  const answered = answers.filter(a => a !== null).length;
  const correct = questions.filter((q, i) => answers[i] === q.correct).length;

  if (phase === 'intro') {
    const sectionCounts = {
      listening: questions.filter(q => q.section === 'listening').length,
      reading: questions.filter(q => q.section === 'reading').length,
      vocabulary: questions.filter(q => q.section === 'vocabulary').length,
    };
    return (
      <div className="max-w-lg mx-auto px-4 py-12 animate-fade-in">
        <Link to={`/levels/${lvl}`} className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 mb-6 transition-colors">
          <ArrowLeft size={18} /> Back to Level
        </Link>
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 text-center shadow-sm">
          <div className="w-16 h-16 bg-rose-100 dark:bg-rose-900/30 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">📋</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">HSK {lvl} Practice Exam</h1>
          <p className="text-gray-500 dark:text-gray-400 mb-6">{info?.description}</p>

          <div className="grid grid-cols-3 gap-3 mb-6 text-sm">
            {[
              { label: 'Listening', count: sectionCounts.listening, icon: '🔊' },
              { label: 'Reading', count: sectionCounts.reading, icon: '📖' },
              { label: 'Vocabulary', count: sectionCounts.vocabulary, icon: '📝' },
            ].map(s => (
              <div key={s.label} className="bg-gray-50 dark:bg-gray-700 rounded-xl p-3">
                <div className="text-2xl mb-1">{s.icon}</div>
                <div className="font-semibold text-gray-900 dark:text-white">{s.count}</div>
                <div className="text-gray-500 text-xs">{s.label}</div>
              </div>
            ))}
          </div>

          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-3 mb-6 flex items-start gap-2 text-left">
            <Clock size={16} className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <div className="text-sm text-amber-700 dark:text-amber-300">
              <strong>30 minutes</strong> · {questions.length} questions · Passing: {info?.passingScore}/200 points
            </div>
          </div>

          <button onClick={handleStart} className="w-full py-3 bg-rose-500 hover:bg-rose-600 text-white rounded-xl font-bold text-lg transition-colors shadow-md hover:shadow-lg">
            Start Exam
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'results') {
    const pct = questions.length > 0 ? Math.round((correct / questions.length) * 100) : 0;
    const score = Math.round((correct / questions.length) * 200);
    const passed = score >= (info?.passingScore ?? 120);
    const sections = ['listening', 'reading', 'vocabulary'] as const;

    return (
      <div className="max-w-2xl mx-auto px-4 py-8 animate-fade-in">
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 shadow-sm mb-6 text-center">
          <div className="text-5xl mb-3">{passed ? '🎓' : '📚'}</div>
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{passed ? 'Passed!' : 'Keep Studying'}</h2>
          <p className="text-gray-500 mb-4">HSK {lvl} Practice Exam · {formatTime(EXAM_TIME - timeLeft)} used</p>
          <div className="text-5xl font-bold mb-1 text-gray-900 dark:text-white">{score}</div>
          <div className="text-gray-400 text-sm mb-6">out of 200 · Passing score: {info?.passingScore}</div>

          <div className="grid grid-cols-3 gap-4 mb-6">
            {[
              { label: 'Correct', value: correct, color: 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' },
              { label: 'Incorrect', value: questions.length - correct, color: 'text-red-500 bg-red-50 dark:bg-red-900/20' },
              { label: 'Accuracy', value: `${pct}%`, color: 'text-blue-500 bg-blue-50 dark:bg-blue-900/20' },
            ].map(s => (
              <div key={s.label} className={`${s.color} rounded-xl p-4`}>
                <div className="text-2xl font-bold">{s.value}</div>
                <div className="text-sm opacity-70">{s.label}</div>
              </div>
            ))}
          </div>

          {/* Section breakdown */}
          <div className="space-y-2 mb-6">
            {sections.map(sec => {
              const secQs = questions.map((q, i) => ({ q, i })).filter(({ q }) => q.section === sec);
              const secCorrect = secQs.filter(({ i }) => answers[i] === questions[i]?.correct).length;
              const pct = secQs.length > 0 ? Math.round((secCorrect / secQs.length) * 100) : 0;
              return (
                <div key={sec} className="flex items-center gap-3">
                  <span className="text-sm text-gray-600 dark:text-gray-400 capitalize w-24 text-right">{sec}</span>
                  <div className="flex-1 h-3 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${pct >= 60 ? 'bg-emerald-500' : 'bg-red-400'} transition-all`} style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 w-14 text-left">{secCorrect}/{secQs.length}</span>
                </div>
              );
            })}
          </div>

          <div className="flex gap-3 justify-center flex-wrap">
            <button onClick={handleStart} className="flex items-center gap-2 px-5 py-2.5 bg-rose-500 hover:bg-rose-600 text-white rounded-xl font-medium transition-colors">
              <RotateCcw size={16} /> Retake Exam
            </button>
            <Link to={`/levels/${lvl}/flashcard`} className="px-5 py-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium transition-colors">Study Flashcards</Link>
            <Link to="/" className="px-5 py-2.5 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">Home</Link>
          </div>
        </div>

        {/* Review wrong answers */}
        {questions.filter((_, i) => answers[i] !== questions[i]?.correct).length > 0 && (
          <div>
            <h3 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <X size={18} className="text-red-500" /> Review Mistakes
            </h3>
            <div className="space-y-2">
              {questions.map((q, i) => answers[i] !== q.correct ? (
                <div key={i} className="bg-white dark:bg-gray-800 rounded-xl border border-red-200 dark:border-red-800 p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-chinese text-xl font-bold text-gray-900 dark:text-white">{q.word.chinese}</span>
                    <span className="text-blue-500 text-sm">{q.word.pinyin}</span>
                  </div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">{q.word.english}</div>
                  <div className="text-xs mt-1">
                    <span className="text-red-500">Your answer: {answers[i] !== null ? q.options[answers[i]!] : 'Not answered'}</span>
                    <span className="mx-2 text-gray-400">→</span>
                    <span className="text-emerald-500">Correct: {q.options[q.correct]}</span>
                  </div>
                </div>
              ) : null)}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Exam phase
  const currentSection = questions.length > 0 ? questions[0].section : 'listening';
  const timeWarning = timeLeft < 300;

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 animate-fade-in">
      {/* Sticky header */}
      <div className="sticky top-16 z-40 bg-white/90 dark:bg-gray-900/90 backdrop-blur border-b border-gray-200 dark:border-gray-700 -mx-4 px-4 py-3 mb-6">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-gray-900 dark:text-white text-sm">HSK {lvl} Exam · {answered}/{questions.length} answered</span>
          <div className={`flex items-center gap-1.5 font-mono font-bold text-lg px-3 py-1 rounded-lg ${timeWarning ? 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 animate-pulse' : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300'}`}>
            <Clock size={16} />
            {formatTime(timeLeft)}
          </div>
          <button onClick={handleSubmit} className="px-4 py-1.5 bg-rose-500 hover:bg-rose-600 text-white rounded-lg text-sm font-medium transition-colors">
            Submit Exam
          </button>
        </div>
        <div className="mt-2 h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
          <div className="h-full bg-rose-500 rounded-full transition-all" style={{ width: `${(answered / questions.length) * 100}%` }} />
        </div>
      </div>

      {/* Questions grouped by section */}
      {(['listening', 'reading', 'vocabulary'] as const).map(section => {
        const sectionQs = questions.map((q, i) => ({ q, i })).filter(({ q }) => q.section === section);
        if (sectionQs.length === 0) return null;
        const sectionLabels = { listening: '🔊 Listening Section', reading: '📖 Reading Section', vocabulary: '📝 Vocabulary Section' };
        return (
          <div key={section} className="mb-8">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 pb-2 border-b border-gray-200 dark:border-gray-700">
              {sectionLabels[section]}
            </h2>
            <div className="space-y-6">
              {sectionQs.map(({ q, i }) => (
                <div key={i} className={`bg-white dark:bg-gray-800 rounded-xl border-2 p-5 transition-all ${flagged.has(i) ? 'border-amber-400 dark:border-amber-600' : answers[i] !== null ? 'border-blue-200 dark:border-blue-700' : 'border-gray-200 dark:border-gray-700'}`}>
                  <div className="flex items-start justify-between mb-3">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">Q{i + 1}</span>
                    <button onClick={() => handleFlag(i)} className={`text-xs px-2 py-0.5 rounded border transition-colors ${flagged.has(i) ? 'border-amber-400 text-amber-600 bg-amber-50 dark:bg-amber-900/20' : 'border-gray-200 dark:border-gray-600 text-gray-400 hover:border-amber-400 hover:text-amber-500'}`}>
                      {flagged.has(i) ? '⚑ Flagged' : '⚐ Flag'}
                    </button>
                  </div>

                  <div className="mb-4">
                    {q.section === 'listening' ? (
                      <div className="flex items-center gap-3">
                        <button onClick={() => speak(q.word.chinese)} className="flex items-center gap-2 px-4 py-2 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 transition-colors text-sm font-medium">
                          🔊 Play Audio
                        </button>
                        <span className="text-sm text-gray-500">{q.prompt}</span>
                      </div>
                    ) : q.section === 'vocabulary' ? (
                      <p className="text-gray-700 dark:text-gray-300 font-medium">{q.prompt}</p>
                    ) : (
                      <div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{q.prompt}</p>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {q.options.map((opt, oi) => (
                      <button
                        key={oi}
                        onClick={() => handleAnswer(i, oi)}
                        className={`p-3 rounded-lg border-2 text-sm text-left transition-all duration-150 ${
                          answers[i] === oi
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 font-medium'
                            : 'border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 hover:border-blue-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                        } ${q.section === 'vocabulary' ? 'font-chinese text-lg text-center' : ''}`}
                      >
                        <span className="mr-2 font-normal text-gray-400">{['A', 'B', 'C', 'D'][oi]}.</span>{opt}
                        {answers[i] === oi && <Check size={14} className="inline ml-1 text-blue-500" />}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        );
      })}

      {/* Submit */}
      {answered < questions.length && (
        <div className="mb-4 p-3 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-xl flex items-center gap-2 text-sm text-amber-700 dark:text-amber-300">
          <AlertCircle size={16} />
          {questions.length - answered} question(s) unanswered. You can still submit.
        </div>
      )}
      <button onClick={handleSubmit} className="w-full py-4 bg-rose-500 hover:bg-rose-600 text-white rounded-xl font-bold text-lg transition-colors shadow-md mb-8">
        Submit Exam ({answered}/{questions.length} answered)
      </button>
    </div>
  );
}
