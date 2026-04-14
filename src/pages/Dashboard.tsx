import { Link } from 'react-router-dom';
import { BookOpen, ChevronRight, Layers, Star, Target, Trophy, Zap } from 'lucide-react';
import { levelInfo } from '../data';
import { useProgress } from '../hooks/useProgress';
import { getWordsByLevel } from '../data';

const levelColors: Record<number, { bg: string; border: string; badge: string; text: string; bar: string }> = {
  1: { bg: 'bg-emerald-50 dark:bg-emerald-950/30', border: 'border-emerald-200 dark:border-emerald-800', badge: 'bg-emerald-500', text: 'text-emerald-700 dark:text-emerald-300', bar: 'bg-emerald-500' },
  2: { bg: 'bg-blue-50 dark:bg-blue-950/30', border: 'border-blue-200 dark:border-blue-800', badge: 'bg-blue-500', text: 'text-blue-700 dark:text-blue-300', bar: 'bg-blue-500' },
  3: { bg: 'bg-violet-50 dark:bg-violet-950/30', border: 'border-violet-200 dark:border-violet-800', badge: 'bg-violet-500', text: 'text-violet-700 dark:text-violet-300', bar: 'bg-violet-500' },
  4: { bg: 'bg-orange-50 dark:bg-orange-950/30', border: 'border-orange-200 dark:border-orange-800', badge: 'bg-orange-500', text: 'text-orange-700 dark:text-orange-300', bar: 'bg-orange-500' },
  5: { bg: 'bg-rose-50 dark:bg-rose-950/30', border: 'border-rose-200 dark:border-rose-800', badge: 'bg-rose-500', text: 'text-rose-700 dark:text-rose-300', bar: 'bg-rose-500' },
  6: { bg: 'bg-amber-50 dark:bg-amber-950/30', border: 'border-amber-200 dark:border-amber-800', badge: 'bg-amber-500', text: 'text-amber-700 dark:text-amber-300', bar: 'bg-amber-500' },
};

export function Dashboard() {
  const { getLevelStats, examResults } = useProgress();

  const totalMastered = levelInfo.reduce((acc, li) => {
    const words = getWordsByLevel(li.level);
    const stats = getLevelStats(li.level, words.map(w => w.id));
    return acc + stats.mastered;
  }, 0);
  const totalWords = levelInfo.reduce((acc, li) => acc + li.wordCount, 0);
  const lastExam = examResults[0];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 animate-fade-in">
      {/* Hero */}
      <div className="text-center mb-10">
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 dark:text-white mb-3">
          学习中文 <span className="text-red-500">·</span> HSK 1–6
        </h1>
        <p className="text-lg text-gray-500 dark:text-gray-400 max-w-xl mx-auto">
          Comprehensive study tool with audio, flashcards, quizzes, and practice exams for every HSK level.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-10">
        {[
          { icon: <Layers size={20} />, label: 'Total Words', value: totalWords.toString(), color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-50 dark:bg-blue-900/20' },
          { icon: <Star size={20} />, label: 'Mastered', value: totalMastered.toString(), color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/20' },
          { icon: <Target size={20} />, label: 'Levels', value: '6', color: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-50 dark:bg-violet-900/20' },
          { icon: <Trophy size={20} />, label: 'Last Score', value: lastExam ? `${lastExam.score}%` : '—', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-900/20' },
        ].map(stat => (
          <div key={stat.label} className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 flex items-center gap-3 shadow-sm">
            <div className={`${stat.bg} ${stat.color} p-2.5 rounded-xl`}>{stat.icon}</div>
            <div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white">{stat.value}</div>
              <div className="text-xs text-gray-500 dark:text-gray-400">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Level Cards */}
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
        <BookOpen size={20} className="text-red-500" /> Choose a Level
      </h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
        {levelInfo.map(li => {
          const words = getWordsByLevel(li.level);
          const stats = getLevelStats(li.level, words.map(w => w.id));
          const masteredPct = stats.total > 0 ? Math.round((stats.mastered / stats.total) * 100) : 0;
          const c = levelColors[li.level];
          return (
            <Link
              key={li.level}
              to={`/levels/${li.level}`}
              className={`group relative ${c.bg} border ${c.border} rounded-2xl p-5 hover:shadow-lg transition-all duration-300 hover:-translate-y-1`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`${c.badge} text-white text-xs font-bold px-2.5 py-1 rounded-full`}>
                  HSK {li.level}
                </div>
                <ChevronRight size={18} className={`${c.text} group-hover:translate-x-1 transition-transform`} />
              </div>
              <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-1">{li.name}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{li.description}</p>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400">
                  <span>{li.wordCount} words</span>
                  <span>{masteredPct}% mastered</span>
                </div>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${c.bar} rounded-full transition-all duration-700`}
                    style={{ width: `${masteredPct}%` }}
                  />
                </div>
                <div className="flex gap-2 text-xs">
                  <span className="text-gray-400">New: {stats.new}</span>
                  <span className="text-yellow-500">Learning: {stats.learning}</span>
                  <span className="text-emerald-500">Mastered: {stats.mastered}</span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {/* Quick Actions */}
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
        <Zap size={20} className="text-yellow-500" /> Quick Start
      </h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {levelInfo.slice(0, 4).map(li => (
          <Link
            key={li.level}
            to={`/levels/${li.level}/flashcard`}
            className="flex flex-col items-center gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 hover:bg-gray-50 dark:hover:bg-gray-750 transition-all hover:shadow-md text-center"
          >
            <div className={`w-10 h-10 ${levelColors[li.level].badge} rounded-xl flex items-center justify-center`}>
              <span className="text-white font-bold">{li.level}</span>
            </div>
            <div className="text-sm font-medium text-gray-700 dark:text-gray-300">HSK {li.level} Cards</div>
            <div className="text-xs text-gray-400">Flashcard study</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
