import { describe, it, expect } from 'vitest';
import { buildMultipleChoiceOptions, ChoiceCandidateInput } from '../utils/quizChoices';
import { buildHomographIndex } from '../utils/homographs';

describe('buildMultipleChoiceOptions', () => {
  it('returns 4 unique options with exactly 1 correct answer and prioritizes same-category distractors', () => {
    const pool: ChoiceCandidateInput[] = [
      { category: 'commonWords', wordId: 'w-1', item: { russian: 'Вода', english: 'Water' } },
      { category: 'commonWords', wordId: 'w-2', item: { russian: 'Хлеб', english: 'Bread' } },
      { category: 'commonWords', wordId: 'w-3', item: { russian: 'Молоко', english: 'Milk' } },
      { category: 'commonWords', wordId: 'w-4', item: { russian: 'Кофе', english: 'Coffee' } },
      { category: 'basicPhrases', wordId: 'p-1', item: { russian: 'Привет', english: 'Hello' } },
      { category: 'basicPhrases', wordId: 'p-2', item: { russian: 'Спасибо', english: 'Thank you' } },
    ];

    const options = buildMultipleChoiceOptions({
      questionType: 'commonWords',
      prompt: 'Вода',
      answer: 'Water',
      correctDisplayLabel: 'Water',
      isTargetPrompt: true,
      currentWordId: 'w-1',
      currentLanguage: 'ru',
      baseLanguage: 'en',
      pool,
    });

    expect(options).toHaveLength(4);
    expect(options.filter((o) => o.isCorrect)).toHaveLength(1);
    expect(options.find((o) => o.isCorrect)?.label).toBe('Water');

    // Should pull distractors from commonWords rather than basicPhrases
    const labels = options.map((o) => o.label);
    expect(labels).toContain('Bread');
    expect(labels).toContain('Milk');
    expect(labels).toContain('Coffee');
    expect(labels).not.toContain('Hello');
    expect(labels).not.toContain('Thank you');
  });

  it('prevents homograph senses (e.g. Japanese 月 Moon vs Month) from appearing as false distractors', () => {
    const homographPool = [
      { target: '月', english: 'Moon', category: 'commonWords' },
      { target: '月', english: 'Month', category: 'commonWords' },
      { target: '日', english: 'Sun', category: 'commonWords' },
      { target: '星', english: 'Star', category: 'commonWords' },
      { target: '空', english: 'Sky', category: 'commonWords' },
    ];
    const homographIndex = buildHomographIndex(homographPool, (item) => item.english || '');

    const pool: ChoiceCandidateInput[] = [
      { category: 'commonWords', wordId: 'ja-moon', item: { phrase: '月', english: 'Moon' } },
      { category: 'commonWords', wordId: 'ja-month', item: { phrase: '月', english: 'Month' } },
      { category: 'commonWords', wordId: 'ja-sun', item: { phrase: '日', english: 'Sun' } },
      { category: 'commonWords', wordId: 'ja-star', item: { phrase: '星', english: 'Star' } },
      { category: 'commonWords', wordId: 'ja-sky', item: { phrase: '空', english: 'Sky' } },
    ];

    const options = buildMultipleChoiceOptions({
      questionType: 'commonWords',
      prompt: '月',
      answer: 'Moon',
      correctDisplayLabel: 'Moon',
      isTargetPrompt: true,
      currentWordId: 'ja-moon',
      currentLanguage: 'ja',
      baseLanguage: 'en',
      pool,
      homographIndex,
    });

    expect(options).toHaveLength(4);
    const labels = options.map((o) => o.label);
    expect(labels).toContain('Moon');
    // Month is another valid sense of 月, so it must NEVER appear as a wrong distractor
    expect(labels).not.toContain('Month');
  });

  it('never leaks the prompt character on alphabet pronunciation choices and stays inside alphabet category', () => {
    const pool: ChoiceCandidateInput[] = [
      { category: 'alphabet', wordId: 'a-1', item: { character: 'А', pronunciation: 'ah' } },
      { category: 'alphabet', wordId: 'a-2', item: { character: 'Б', pronunciation: 'beh' } },
      { category: 'alphabet', wordId: 'a-3', item: { character: 'В', pronunciation: 'veh' } },
      { category: 'alphabet', wordId: 'a-4', item: { character: 'Г', pronunciation: 'geh' } },
      { category: 'commonWords', wordId: 'w-1', item: { russian: 'Вода', english: 'Water' } },
    ];

    const options = buildMultipleChoiceOptions({
      questionType: 'alphabet',
      prompt: 'А',
      answer: 'ah',
      correctDisplayLabel: 'ah',
      isTargetPrompt: true,
      currentWordId: 'a-1',
      currentLanguage: 'ru',
      baseLanguage: 'en',
      pool,
    });

    expect(options).toHaveLength(4);
    const labels = options.map((o) => o.label);
    expect(labels).toContain('ah');
    expect(labels).not.toContain('А');
    expect(labels).not.toContain('Water');
  });

  it('returns an empty array when fewer than 2 unique choices can be formed (triggering typing fallback)', () => {
    const pool: ChoiceCandidateInput[] = [
      { category: 'basicPhrases', wordId: 'p-1', item: { russian: 'Привет', english: 'Hello' } },
    ];

    const options = buildMultipleChoiceOptions({
      questionType: 'basicPhrases',
      prompt: 'Привет',
      answer: 'Hello',
      correctDisplayLabel: 'Hello',
      isTargetPrompt: true,
      currentWordId: 'p-1',
      currentLanguage: 'ru',
      baseLanguage: 'en',
      pool,
    });

    expect(options).toEqual([]);
  });

  it('formats number distractors using NUMBER_TABLE for the active language pair', () => {
    const pool: ChoiceCandidateInput[] = [
      { category: 'numbers', wordId: 'n-1', item: { russian: 'Один', english: '1 (One)' } },
      { category: 'numbers', wordId: 'n-2', item: { russian: 'Два', english: '2 (Two)' } },
      { category: 'numbers', wordId: 'n-3', item: { russian: 'Три', english: '3 (Three)' } },
      { category: 'numbers', wordId: 'n-4', item: { russian: 'Четыре', english: '4 (Four)' } },
    ];

    const options = buildMultipleChoiceOptions({
      questionType: 'numbers',
      prompt: 'Один',
      answer: 'One / 1',
      correctDisplayLabel: 'one (1)',
      isTargetPrompt: true,
      currentWordId: 'n-1',
      currentLanguage: 'ru',
      baseLanguage: 'en',
      pool,
    });

    expect(options).toHaveLength(4);
    expect(options.some((o) => o.isCorrect && o.label === 'one (1)')).toBe(true);
    expect(options.some((o) => !o.isCorrect && o.label.includes('(2)'))).toBe(true);
    expect(options.some((o) => !o.isCorrect && o.label.includes('(3)'))).toBe(true);
  });
});
