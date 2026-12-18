import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import Quiz from '../components/Quiz';
import { LanguageProvider } from '../contexts/LanguageContext';
import { PhraseItem } from '../types';

window.HTMLMediaElement.prototype.play = vi.fn().mockImplementation(() => Promise.resolve());
window.HTMLMediaElement.prototype.pause = vi.fn();

const richSampleData: { commonWords: PhraseItem[] } = {
  commonWords: [
    { english: 'Water', russian: 'Вода', category: 'Food', level: 1 },
    { english: 'Bread', russian: 'Хлеб', category: 'Food', level: 1 },
    { english: 'Milk', russian: 'Молоко', category: 'Food', level: 1 },
    { english: 'Coffee', russian: 'Кофе', category: 'Food', level: 1 },
    { english: 'Algorithm', russian: 'Алгоритм', category: 'Tech', level: 3 },
  ],
};

describe('Quiz - Multiple Choice Mode & Level 1 Beginner Default', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('basic_language_base_lang', 'en');
    localStorage.setItem('basic_language_target_lang', 'ru');
    window.history.pushState({}, '', '/learn/ru/quiz');
  });

  afterEach(() => {
    vi.restoreAllMocks();
    window.history.pushState({}, '', '/');
  });

  it('defaults first-time learners to Level 1: Foundations and Multiple Choice mode with 4 options', async () => {
    const { container } = render(
      <LanguageProvider>
        <Quiz data={richSampleData} />
      </LanguageProvider>
    );

    expect(screen.getByTestId('level-dropdown-trigger')).toHaveTextContent(/Level 1: Foundations/i);
    expect(screen.getByRole('radio', { name: /Multiple Choice/i })).toHaveClass('active');

    const choiceButtons = container.querySelectorAll('.quiz-choice-btn');
    expect(choiceButtons.length).toBe(4);
    // Typing textbox is hidden when Multiple Choice options are rendered
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();

    // Level 3 word (Algorithm) should be excluded by Level 1 default
    const promptText = container.querySelector('.quiz-prompt-text')?.textContent || '';
    expect(promptText).not.toMatch(/Algorithm|Алгоритм/i);

    // Run WCAG 2.1/2.2 AA axe audit in Multiple Choice mode
    const axeResults = await axe.run(container, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(axeResults.violations).toEqual([]);
  });

  it('scores multiple-choice click selections, supports 1-4 keyboard shortcuts, and hides "I was right" override on wrong picks', async () => {
    const { container } = render(
      <LanguageProvider>
        <Quiz data={richSampleData} />
      </LanguageProvider>
    );

    const promptText = container.querySelector('.quiz-prompt-text')?.textContent?.trim() || '';
    const pairs: Record<string, string> = {
      Water: 'Вода',
      Вода: 'Water',
      Bread: 'Хлеб',
      Хлеб: 'Bread',
      Milk: 'Молоко',
      Молоко: 'Milk',
      Coffee: 'Кофе',
      Кофе: 'Coffee',
    };
    const expected = pairs[promptText];
    expect(expected).toBeTruthy();

    // Pick a WRONG option via keyboard shortcut (find index of first non-matching choice)
    const buttons = Array.from(container.querySelectorAll('.quiz-choice-btn')) as HTMLButtonElement[];
    const wrongIndex = buttons.findIndex((btn) => !btn.textContent?.includes(expected));
    expect(wrongIndex).toBeGreaterThanOrEqual(0);

    fireEvent.keyDown(window, { key: String(wrongIndex + 1) });

    await waitFor(() => {
      expect(container.querySelector('.quiz-feedback-drawer.feedback-incorrect')).not.toBeNull();
    });

    // "I was right" override button must NOT appear for multiple-choice questions
    expect(screen.queryByRole('button', { name: /I was right/i })).not.toBeInTheDocument();

    // Advance to next question and click the CORRECT option directly
    fireEvent.click(screen.getByRole('button', { name: /Next Question/i }));

    await waitFor(() => {
      expect(container.querySelector('.quiz-feedback-drawer')).toBeNull();
    });

    const nextPrompt = container.querySelector('.quiz-prompt-text')?.textContent?.trim() || '';
    const nextExpected = pairs[nextPrompt];
    const nextButtons = Array.from(container.querySelectorAll('.quiz-choice-btn')) as HTMLButtonElement[];
    const correctBtn = nextButtons.find((btn) => btn.textContent?.includes(nextExpected));
    expect(correctBtn).toBeTruthy();

    fireEvent.click(correctBtn!);

    await waitFor(() => {
      expect(container.querySelector('.quiz-feedback-drawer.feedback-correct')).not.toBeNull();
      expect(correctBtn).toHaveClass('choice-correct');
    });
  });
});
