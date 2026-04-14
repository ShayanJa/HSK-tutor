export type WordType =
  | "noun"
  | "verb"
  | "adjective"
  | "adverb"
  | "pronoun"
  | "conjunction"
  | "preposition"
  | "particle"
  | "measure_word"
  | "expression"
  | "number"
  | "other";

export interface Sentence {
  chinese: string;
  pinyin: string;
  english: string;
}

export interface Word {
  id: string;
  chinese: string;
  pinyin: string;
  english: string;
  type: WordType;
  sentences: Sentence[];
  level: 1 | 2 | 3 | 4 | 5 | 6;
}

export type WordStatus = "new" | "learning" | "reviewing" | "mastered";

export interface WordProgress {
  wordId: string;
  status: WordStatus;
  correctCount: number;
  incorrectCount: number;
  lastReviewed: string;
}

export interface LevelProgress {
  level: number;
  mastered: number;
  reviewing: number;
  learning: number;
  total: number;
}

export interface ExamSection {
  score: number;
  total: number;
}

export interface ExamResult {
  level: number;
  date: string;
  score: number;
  correct: number;
  total: number;
  passed: boolean;
  timeUsed: number;
}

export type StudyMode =
  | "browse"
  | "flashcard"
  | "quiz"
  | "listening"
  | "writing"
  | "exam";

export interface QuizQuestion {
  wordId: string;
  question: string;
  questionType:
    | "meaning"
    | "chinese"
    | "pinyin"
    | "listening"
    | "sentence_fill";
  options: string[];
  correctIndex: number;
  sentence?: Sentence;
}
