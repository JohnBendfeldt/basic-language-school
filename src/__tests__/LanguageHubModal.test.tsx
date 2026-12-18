import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react';
import axe from 'axe-core';
import App from '../App';
import { getLocalizedCourseHighlight } from '../data/hubLanguageHighlights';
import { SUPPORTED_LANGUAGES } from '../data/languages';

window.HTMLMediaElement.prototype.play = vi.fn().mockImplementation(() => Promise.resolve());
window.HTMLMediaElement.prototype.pause = vi.fn();
window.scrollTo = vi.fn() as any;

describe('LanguageHub - Localized Highlights & Own-Language Translation Picker Modal', () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.pushState({}, '', '/');
  });

  afterEach(() => {
    window.history.pushState({}, '', '/');
    document.body.style.overflow = '';
  });

  it('localizes all 15 Hub course highlights when browsing in non-English base languages without English leakage', () => {
    for (const base of ['es', 'fr', 'ru', 'ja', 'ar'] as const) {
      for (const target of Object.values(SUPPORTED_LANGUAGES)) {
        const highlight = getLocalizedCourseHighlight(target.id, base);
        expect(highlight.length).toBeGreaterThan(8);
        expect(highlight).not.toMatch(/\b27-letter alphabet\b/i);
        expect(highlight).not.toMatch(/\b33-letter Cyrillic\b/i);
        expect(highlight).not.toMatch(/\bHiragana\s*&\s*Katakana\b/i);
      }
    }
  });

  it('opens an accessible native-language picker modal instead of silently flipping UI when clicking your own language card', async () => {
    localStorage.setItem('basic_language_base_lang', 'en');
    window.history.pushState({}, '', '/');
    const { container } = render(<App />);

    await waitFor(() => expect(container.querySelector('.language-hub-section')).not.toBeNull());

    // Clicking the English card while browsing in English should NOT immediately flip the UI to Russian or Spanish
    const englishCardLink = screen.getByRole('link', {
      name: /Learn English from another language/i,
    });
    fireEvent.click(englishCardLink);

    const dialog = await screen.findByRole('dialog');
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText(/Choose a translation language for English/i)).toBeInTheDocument();

    // Base language must still be English until the learner explicitly picks a translation language
    expect(document.documentElement.lang).toBe('en');

    // Run axe WCAG 2.1/2.2 AA check while modal is open
    const axeResults = await axe.run(container, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(axeResults.violations).toEqual([]);

    // Pressing Escape closes the modal without navigating
    fireEvent.keyDown(document, { key: 'Escape' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(window.location.pathname).toBe('/');
  });

  it('atomically sets (chosenBase, target) and navigates to the course when picking a language in the modal', async () => {
    localStorage.setItem('basic_language_base_lang', 'en');
    window.history.pushState({}, '', '/');
    const { container } = render(<App />);

    await waitFor(() => expect(container.querySelector('.language-hub-section')).not.toBeNull());

    const englishCardLink = screen.getByRole('link', {
      name: /Learn English from another language/i,
    });
    fireEvent.click(englishCardLink);

    const dialog = await screen.findByRole('dialog');
    const spanishOption = within(dialog).getByRole('button', { name: /Español/i });
    fireEvent.click(spanishOption);

    await waitFor(() => {
      expect(window.location.pathname).toMatch(/^\/learn\/en/);
      expect(localStorage.getItem('basic_language_base_lang')).toBe('es');
      expect(localStorage.getItem('basic_language_target_lang')).toBe('en');
      expect(document.documentElement.lang).toBe('es');
    });
  });

  it('renders localized highlights on the Hub DOM when base language is Spanish', async () => {
    localStorage.setItem('basic_language_base_lang', 'es');
    window.history.pushState({}, '', '/');
    const { container } = render(<App />);

    await waitFor(() => expect(container.querySelector('.language-hub-section')).not.toBeNull());

    const hubText = container.querySelector('.language-hub-section')?.textContent || '';
    expect(hubText).toContain('alfabeto');
    expect(hubText).toContain('Gramática');
    expect(hubText).not.toContain('33-letter Cyrillic');
    expect(hubText).not.toContain('27-letter alphabet');
  });
});
