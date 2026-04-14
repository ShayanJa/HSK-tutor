import { hsk1Words } from './hsk1';
import { hsk2Words } from './hsk2';
import { hsk3Words } from './hsk3';
import { hsk4Words } from './hsk4';
import { hsk5Words } from './hsk5';
import { hsk6Words } from './hsk6';
import type { Word } from '../types';

export { hsk1Words, hsk2Words, hsk3Words, hsk4Words, hsk5Words, hsk6Words };

export const allWords: Word[] = [
  ...hsk1Words,
  ...hsk2Words,
  ...hsk3Words,
  ...hsk4Words,
  ...hsk5Words,
  ...hsk6Words,
];

export const wordsByLevel: Record<number, Word[]> = {
  1: hsk1Words,
  2: hsk2Words,
  3: hsk3Words,
  4: hsk4Words,
  5: hsk5Words,
  6: hsk6Words,
};

export const levelInfo = [
  { level: 1, name: 'HSK 1', description: 'Beginner – daily survival topics', wordCount: hsk1Words.length, color: 'emerald', passingScore: 120 },
  { level: 2, name: 'HSK 2', description: 'Elementary – simple daily communication', wordCount: hsk2Words.length, color: 'blue', passingScore: 120 },
  { level: 3, name: 'HSK 3', description: 'Intermediate – social & professional topics', wordCount: hsk3Words.length, color: 'violet', passingScore: 180 },
  { level: 4, name: 'HSK 4', description: 'Upper-Intermediate – wide range of topics', wordCount: hsk4Words.length, color: 'orange', passingScore: 180 },
  { level: 5, name: 'HSK 5', description: 'Advanced – newspapers & complex discussions', wordCount: hsk5Words.length, color: 'rose', passingScore: 180 },
  { level: 6, name: 'HSK 6', description: 'Mastery – fluent in any situation', wordCount: hsk6Words.length, color: 'amber', passingScore: 180 },
];

export function getWordsByLevel(level: number): Word[] {
  return wordsByLevel[level] ?? [];
}

export function getWordById(id: string): Word | undefined {
  return allWords.find(w => w.id === id);
}

export function getRandomWords(level: number, count: number, exclude: string[] = []): Word[] {
  const words = wordsByLevel[level]?.filter(w => !exclude.includes(w.id)) ?? [];
  const shuffled = [...words].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

export function getDistractors(correctWord: Word, count: number = 3): Word[] {
  const sameLevel = wordsByLevel[correctWord.level]?.filter(w => w.id !== correctWord.id) ?? [];
  const shuffled = [...sameLevel].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}
