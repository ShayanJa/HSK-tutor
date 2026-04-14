import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Navigation } from './components/Navigation';
import { Dashboard } from './pages/Dashboard';
import { LevelView } from './pages/LevelView';
import { FlashcardStudy } from './pages/FlashcardStudy';
import { QuizMode } from './pages/QuizMode';
import { PracticeExam } from './pages/PracticeExam';
import { ProgressPage } from './pages/ProgressPage';

export default function App() {
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === 'undefined') return false;
    const stored = localStorage.getItem('hsk_dark');
    if (stored !== null) return stored === 'true';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem('hsk_dark', String(darkMode));
  }, [darkMode]);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
        <Navigation darkMode={darkMode} onToggleDark={() => setDarkMode(d => !d)} />
        <main>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/levels" element={<Navigate to="/" replace />} />
            <Route path="/levels/:level" element={<LevelView />} />
            <Route path="/levels/:level/flashcard" element={<FlashcardStudy />} />
            <Route path="/levels/:level/quiz" element={<QuizMode />} />
            <Route path="/levels/:level/listening" element={<QuizMode />} />
            <Route path="/levels/:level/writing" element={<QuizMode />} />
            <Route path="/levels/:level/exam" element={<PracticeExam />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
