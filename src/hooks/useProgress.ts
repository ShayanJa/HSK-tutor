import { useCallback, useEffect, useState } from 'react';
import type { WordProgress, WordStatus, ExamResult } from '../types';

const PROGRESS_KEY = 'hsk_word_progress';
const EXAM_KEY = 'hsk_exam_results';

export function useProgress() {
  const [progress, setProgress] = useState<Record<string, WordProgress>>({});
  const [examResults, setExamResults] = useState<ExamResult[]>([]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(PROGRESS_KEY);
      if (stored) setProgress(JSON.parse(stored));
      const exams = localStorage.getItem(EXAM_KEY);
      if (exams) setExamResults(JSON.parse(exams));
    } catch { /* ignore */ }
  }, []);

  const save = useCallback((updated: Record<string, WordProgress>) => {
    setProgress(updated);
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(updated));
  }, []);

  const markWord = useCallback((wordId: string, correct: boolean) => {
    setProgress(prev => {
      const existing = prev[wordId] ?? {
        wordId, status: 'new' as WordStatus, correctCount: 0, incorrectCount: 0, lastReviewed: '',
      };
      const correctCount = existing.correctCount + (correct ? 1 : 0);
      const incorrectCount = existing.incorrectCount + (correct ? 0 : 1);
      let status: WordStatus = existing.status;
      if (correct) {
        if (correctCount >= 5) status = 'mastered';
        else if (correctCount >= 3) status = 'reviewing';
        else status = 'learning';
      } else {
        if (status === 'mastered' || status === 'reviewing') status = 'learning';
        else status = 'learning';
      }
      const updated = {
        ...prev,
        [wordId]: { wordId, status, correctCount, incorrectCount, lastReviewed: new Date().toISOString() },
      };
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const getWordStatus = useCallback((wordId: string): WordStatus => {
    return progress[wordId]?.status ?? 'new';
  }, [progress]);

  const getLevelStats = useCallback((level: number, wordIds: string[]) => {
    const stats = { new: 0, learning: 0, reviewing: 0, mastered: 0, total: wordIds.length };
    wordIds.forEach(id => {
      const status = progress[id]?.status ?? 'new';
      stats[status]++;
    });
    return stats;
  }, [progress]);

  const saveExamResult = useCallback((result: ExamResult) => {
    setExamResults(prev => {
      const updated = [result, ...prev].slice(0, 50);
      localStorage.setItem(EXAM_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const resetLevel = useCallback((wordIds: string[]) => {
    setProgress(prev => {
      const updated = { ...prev };
      wordIds.forEach(id => delete updated[id]);
      localStorage.setItem(PROGRESS_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const resetAll = useCallback(() => {
    setProgress({});
    setExamResults([]);
    localStorage.removeItem(PROGRESS_KEY);
    localStorage.removeItem(EXAM_KEY);
  }, []);

  return { progress, examResults, markWord, getWordStatus, getLevelStats, saveExamResult, resetLevel, resetAll };
}
