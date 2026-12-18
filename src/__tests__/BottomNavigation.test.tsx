import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import BottomNavigation from '../components/BottomNavigation';
import { LanguageProvider } from '../contexts/LanguageContext';

describe('BottomNavigation - Responsive Tabs & Alphabet & Grammar Label', () => {
  it('renders Alphabet & Grammar as a two-line label in bottom menu', () => {
    const setActiveSection = vi.fn();
    render(
      <LanguageProvider>
        <BottomNavigation activeSection="alphabet" setActiveSection={setActiveSection} />
      </LanguageProvider>
    );

    // Verify button with aria-label exists
    const alphabetBtn = screen.getByRole('button', { name: /Switch to Alphabet & Grammar section/i });
    expect(alphabetBtn).toBeInTheDocument();
    expect(alphabetBtn).toHaveClass('active');

    // Verify label text contains two lines: Alphabet &\nGrammar
    expect(alphabetBtn.textContent).toContain('Alphabet &');
    expect(alphabetBtn.textContent).toContain('Grammar');

    // Click another tab
    const quizBtn = screen.getByRole('button', { name: /Switch to Quiz section/i });
    fireEvent.click(quizBtn);
    expect(setActiveSection).toHaveBeenCalledWith('quiz');
  });

  it('switches to alphabet section when clicked', () => {
    const setActiveSection = vi.fn();
    render(
      <LanguageProvider>
        <BottomNavigation activeSection="quiz" setActiveSection={setActiveSection} />
      </LanguageProvider>
    );

    const alphabetBtn = screen.getByRole('button', { name: /Switch to Alphabet & Grammar section/i });
    expect(alphabetBtn).not.toHaveClass('active');

    fireEvent.click(alphabetBtn);
    expect(setActiveSection).toHaveBeenCalledWith('alphabet');
  });

  it('uses generic script labels for ko/ja/zh speakers learning English instead of Hangul/Kana/Pinyin', () => {
    const cases: Array<{ base: string; target: string; expected: string; forbidden: string }> = [
      { base: 'ko', target: 'en', expected: '문자', forbidden: '한글' },
      { base: 'ja', target: 'en', expected: '文字', forbidden: 'かな' },
      { base: 'zh', target: 'en', expected: '字母', forbidden: '拼音' },
    ];

    for (const c of cases) {
      localStorage.clear();
      localStorage.setItem('basic_language_base_lang', c.base);
      localStorage.setItem('basic_language_target_lang', c.target);
      window.history.pushState({}, '', `/learn/${c.target}/alphabet`);

      const { unmount, container } = render(
        <LanguageProvider>
          <BottomNavigation activeSection="alphabet" setActiveSection={vi.fn()} />
        </LanguageProvider>
      );

      const firstLabel = container.querySelector('.bottom-nav-item[data-section="alphabet"] .bottom-nav-label');
      expect(firstLabel?.textContent).toContain(c.expected);
      expect(firstLabel?.textContent).not.toContain(c.forbidden);
      unmount();
    }

    localStorage.clear();
    window.history.pushState({}, '', '/');
  });
});
