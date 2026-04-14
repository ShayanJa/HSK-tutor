import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Brain, Ear, FileText, Pencil, Search, SlidersHorizontal } from 'lucide-react';
import { getWordsByLevel, levelInfo } from '../data';
import { useProgress } from '../hooks/useProgress';
import { AudioButton } from '../components/AudioButton';
import type { WordType } from '../types';

const levelColors: Record<number, { badge: string; ring: string }> = {
  1: { badge: 'bg-emerald-500', ring: 'ring-emerald-300 dark:ring-emerald-700' },
  2: { badge: 'bg-blue-500', ring: 'ring-blue-300 dark:ring-blue-700' },
  3: { badge: 'bg-violet-500', ring: 'ring-violet-300 dark:ring-violet-700' },
  4: { badge: 'bg-orange-500', ring: 'ring-orange-300 dark:ring-orange-700' },
  5: { badge: 'bg-rose-500', ring: 'ring-rose-300 dark:ring-rose-700' },
  6: { badge: 'bg-amber-500', ring: 'ring-amber-300 dark:ring-amber-700' },
};

const statusColors: Record<string, string> = {
  new: 'bg-gray-200 dark:bg-gray-600',
  learning: 'bg-yellow-400',
  reviewing: 'bg-blue-400',
  mastered: 'bg-emerald-500',
};

const typeLabels: Record<WordType, string> = {
  noun: 'n.', verb: 'v.', adjective: 'adj.', adverb: 'adv.', pronoun: 'pron.',
  conjunction: 'conj.', preposition: 'prep.', particle: 'part.', measure_word: 'mw.',
  expression: 'expr.', number: 'num.', other: 'oth.',
};

export function LevelView() {
  const { level } = useParams<{ level: string }>();
  const lvl = parseInt(level ?? '1');
  const words = getWordsByLevel(lvl);
  const info = levelInfo.find(l => l.level === lvl);
  const { getWordStatus } = useProgress();

  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showSentences, setShowSentences] = useState(false);

  const c = levelColors[lvl] ?? levelColors[1];

  const filtered = words.filter(w => {
    const matchSearch = !search || w.chinese.includes(search) || w.pinyin.toLowerCase().includes(search.toLowerCase()) || w.english.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === 'all' || w.type === filterType;
    const matchStatus = filterStatus === 'all' || getWordStatus(w.id) === filterStatus;
    return matchSearch && matchType && matchStatus;
  });

  const studyModes = [
    { id: 'flashcard', label: 'Flashcards', icon: <Brain size={18} />, desc: 'Flip & review', color: 'from-violet-500 to-purple-600' },
    { id: 'quiz', label: 'Quiz', icon: <BookOpen size={18} />, desc: 'Multiple choice', color: 'from-blue-500 to-cyan-600' },
    { id: 'listening', label: 'Listening', icon: <Ear size={18} />, desc: 'Audio recognition', color: 'from-emerald-500 to-teal-600' },
    { id: 'writing', label: 'Writing', icon: <Pencil size={18} />, desc: 'Type the answer', color: 'from-orange-500 to-red-500' },
    { id: 'exam', label: 'Practice Exam', icon: <FileText size={18} />, desc: 'Timed full exam', color: 'from-rose-500 to-pink-600' },
  ];

  if (!info) return <div className="p-8 text-center text-gray-500">Level not found.</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-fade-in">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <Link to="/" className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-500 transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <div className="flex items-center gap-2">
            <span className={`${c.badge} text-white text-xs font-bold px-2.5 py-0.5 rounded-full`}>HSK {lvl}</span>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{info.name}</h1>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400">{info.description} · {info.wordCount} words</p>
        </div>
      </div>

      {/* Study Mode Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-8">
        {studyModes.map(mode => (
          <Link
            key={mode.id}
            to={`/levels/${lvl}/${mode.id}`}
            className={`group bg-gradient-to-br ${mode.color} rounded-xl p-4 text-white hover:scale-105 hover:shadow-lg transition-all duration-200`}
          >
            <div className="mb-2 opacity-90">{mode.icon}</div>
            <div className="font-semibold text-sm">{mode.label}</div>
            <div className="text-xs opacity-75 mt-0.5">{mode.desc}</div>
          </Link>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 mb-6 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search words…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={16} className="text-gray-400" />
          <select
            value={filterType}
            onChange={e => setFilterType(e.target.value)}
            className="text-sm rounded-xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Types</option>
            {(['noun','verb','adjective','adverb','expression','particle','measure_word','number'] as WordType[]).map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="text-sm rounded-xl bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 text-gray-700 dark:text-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="new">New</option>
            <option value="learning">Learning</option>
            <option value="reviewing">Reviewing</option>
            <option value="mastered">Mastered</option>
          </select>
          <button
            onClick={() => setShowSentences(s => !s)}
            className={`text-sm px-3 py-2 rounded-xl border transition-colors ${showSentences ? 'bg-blue-500 text-white border-blue-500' : 'border-gray-200 dark:border-gray-600 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
          >
            Sentences
          </button>
        </div>
        <span className="text-sm text-gray-400 ml-auto">{filtered.length} words</span>
      </div>

      {/* Word List */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map(word => {
          const status = getWordStatus(word.id);
          return (
            <div
              key={word.id}
              className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 mt-1 ${statusColors[status]}`} title={status} />
                  <div>
                    <span className="font-chinese text-2xl font-bold text-gray-900 dark:text-white leading-tight">{word.chinese}</span>
                    <span className="ml-2 text-xs text-gray-400 dark:text-gray-500 font-medium">{typeLabels[word.type]}</span>
                  </div>
                </div>
                <AudioButton text={word.chinese} size="sm" />
              </div>
              <div className="text-sm text-blue-600 dark:text-blue-400 font-medium mb-1">{word.pinyin}</div>
              <div className="text-sm text-gray-600 dark:text-gray-300">{word.english}</div>

              {showSentences && word.sentences[0] && (
                <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 space-y-1">
                  <div className="flex items-start gap-2">
                    <AudioButton text={word.sentences[0].chinese} size="sm" />
                    <span className="font-chinese text-sm text-gray-700 dark:text-gray-300">{word.sentences[0].chinese}</span>
                  </div>
                  <div className="text-xs text-blue-500 dark:text-blue-400 pl-8">{word.sentences[0].pinyin}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 pl-8 italic">{word.sentences[0].english}</div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-gray-400">
          <Search size={40} className="mx-auto mb-3 opacity-30" />
          <p>No words match your search.</p>
        </div>
      )}
    </div>
  );
}
