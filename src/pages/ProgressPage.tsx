import { Link } from 'react-router-dom';
import { getWordsByLevel, levelInfo } from '../data';
import { useProgress } from '../hooks/useProgress';
import { Calendar, CheckCircle, RotateCcw, Trophy } from 'lucide-react';

const levelColors: Record<number, { bar: string; badge: string }> = {
  1: { bar: 'bg-emerald-500', badge: 'bg-emerald-500' },
  2: { bar: 'bg-blue-500', badge: 'bg-blue-500' },
  3: { bar: 'bg-violet-500', badge: 'bg-violet-500' },
  4: { bar: 'bg-orange-500', badge: 'bg-orange-500' },
  5: { bar: 'bg-rose-500', badge: 'bg-rose-500' },
  6: { bar: 'bg-amber-500', badge: 'bg-amber-500' },
};

export function ProgressPage() {
  const { getLevelStats, examResults, resetAll, resetLevel } = useProgress();

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 animate-fade-in">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
          <Trophy size={24} className="text-amber-500" /> My Progress
        </h1>
        <button
          onClick={() => { if (confirm('Reset ALL progress? This cannot be undone.')) resetAll(); }}
          className="flex items-center gap-1.5 px-3 py-1.5 text-sm border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
        >
          <RotateCcw size={14} /> Reset All
        </button>
      </div>

      {/* Level progress cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
        {levelInfo.map(li => {
          const words = getWordsByLevel(li.level);
          const stats = getLevelStats(li.level, words.map(w => w.id));
          const masteredPct = stats.total > 0 ? Math.round((stats.mastered / stats.total) * 100) : 0;
          const c = levelColors[li.level];
          return (
            <div key={li.level} className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-2xl p-5 shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className={`${c.badge} text-white text-xs font-bold px-2.5 py-0.5 rounded-full`}>HSK {li.level}</span>
                  <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">{masteredPct}%</span>
                </div>
                <button
                  onClick={() => { if (confirm(`Reset HSK ${li.level} progress?`)) resetLevel(words.map(w => w.id)); }}
                  className="text-xs text-gray-400 hover:text-red-500 transition-colors"
                >Reset</button>
              </div>

              <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden mb-3">
                <div className={`h-full ${c.bar} rounded-full transition-all duration-700`} style={{ width: `${masteredPct}%` }} />
              </div>

              <div className="grid grid-cols-4 gap-1 text-center text-xs">
                {[
                  { label: 'New', value: stats.new, color: 'text-gray-500' },
                  { label: 'Learning', value: stats.learning, color: 'text-yellow-600 dark:text-yellow-400' },
                  { label: 'Review', value: stats.reviewing, color: 'text-blue-600 dark:text-blue-400' },
                  { label: 'Done', value: stats.mastered, color: 'text-emerald-600 dark:text-emerald-400' },
                ].map(s => (
                  <div key={s.label}>
                    <div className={`font-bold text-base ${s.color}`}>{s.value}</div>
                    <div className="text-gray-400">{s.label}</div>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex gap-2">
                <Link to={`/levels/${li.level}/flashcard`} className="flex-1 text-center text-xs py-1.5 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 rounded-lg transition-colors">Study</Link>
                <Link to={`/levels/${li.level}/exam`} className="flex-1 text-center text-xs py-1.5 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-300 rounded-lg transition-colors">Exam</Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Exam history */}
      <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
        <Calendar size={18} className="text-blue-500" /> Exam History
      </h2>
      {examResults.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <Trophy size={40} className="mx-auto mb-3 opacity-30" />
          <p>No exams taken yet. <Link to="/" className="text-blue-500 hover:underline">Take a practice exam</Link></p>
        </div>
      ) : (
        <div className="space-y-3">
          {examResults.map((result, i) => {
            const date = new Date(result.date);
            const mins = Math.floor(result.timeUsed / 60);
            const secs = result.timeUsed % 60;
            return (
              <div key={i} className={`bg-white dark:bg-gray-800 border rounded-xl p-4 flex items-center gap-4 shadow-sm ${result.passed ? 'border-emerald-200 dark:border-emerald-800' : 'border-gray-200 dark:border-gray-700'}`}>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${result.passed ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'bg-gray-100 dark:bg-gray-700'}`}>
                  {result.passed
                    ? <CheckCircle size={20} className="text-emerald-500" />
                    : <span className="text-gray-500 text-sm font-bold">{result.score}%</span>
                  }
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className={`${levelColors[result.level].badge} text-white text-xs font-bold px-2 py-0.5 rounded-full`}>HSK {result.level}</span>
                    <span className={`text-sm font-semibold ${result.passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-gray-600 dark:text-gray-400'}`}>
                      {result.passed ? 'Passed' : 'Failed'} · {result.score}%
                    </span>
                  </div>
                  <div className="text-xs text-gray-400 mt-0.5">
                    {result.correct}/{result.total} correct · {mins}m {secs}s
                  </div>
                </div>
                <div className="text-xs text-gray-400 text-right flex-shrink-0">
                  {date.toLocaleDateString()}<br />{date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
