import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { renderSettled, settle } from './testUtils';
import Quiz from '../components/Quiz';
import RussianKeyboard from '../components/RussianKeyboard';
import { transliterate } from '../utils/transliteration';
import { convertLastLatinWordOnSpace, previewSoundOutToken } from '../utils/phoneticTyping';
import { ProgressService } from '../services/progressService';
import { LanguageProvider } from '../contexts/LanguageContext';
import { getLocalizedRegionName, getComponentChrome } from '../utils/pageDictionary';

// Mock Audio
window.HTMLMediaElement.prototype.play = vi.fn().mockImplementation(() => Promise.resolve());
window.HTMLMediaElement.prototype.pause = vi.fn();

const sampleData = {
  alphabet: [
    { character: 'А', pronunciation: 'ah', example: 'автобус' },
    { character: 'Б', pronunciation: 'beh', example: 'билет' },
    { character: 'В', pronunciation: 'veh', example: 'вода' },
  ],
  basicPhrases: [
    { english: 'Hello', russian: 'Привет', pronunciation: 'pree-vyet' },
    { english: 'Thank you', russian: 'Спасибо', pronunciation: 'spuh-see-buh' },
  ],
  numbers: [
    { english: 'One', russian: 'Один', pronunciation: 'ah-deen' },
  ],
  commonWords: [
    { english: 'Cat', russian: 'Кот', pronunciation: 'kot' },
  ],
};

describe('Quiz Component - Session Goals & Mastery Filtering', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('renders default session goal of 10 questions and pool indicator', async () => {
    await renderSettled(<Quiz data={sampleData} />);

    // Session goal pills
    expect(screen.getByRole('button', { name: '10 Qs' })).toHaveClass('active');
    expect(screen.getByText('Question')).toBeInTheDocument();
    expect(screen.getByText('of 10')).toBeInTheDocument();

    // Mastery pool badge: counts unique words (7 items in sampleData), not question permutations (11)
    const poolBadge = screen.getByTitle(/Mastered words are removed from future questions/i);
    expect(poolBadge).toHaveTextContent('0 / 7');
  });

  it('allows user to change the session goal to 5 or 20 questions', async () => {
    await renderSettled(<Quiz data={sampleData} />);

    const fivePill = screen.getByRole('button', { name: '5 Qs' });
    fireEvent.click(fivePill);

    expect(fivePill).toHaveClass('active');
    expect(screen.getByText('of 5')).toBeInTheDocument();
    expect(localStorage.getItem('russian_quiz_goal')).toBe('5');

    const twentyPill = screen.getByRole('button', { name: '20 Qs' });
    fireEvent.click(twentyPill);

    expect(twentyPill).toHaveClass('active');
    expect(screen.getByText('of 20')).toBeInTheDocument();
    expect(localStorage.getItem('russian_quiz_goal')).toBe('20');
  });

  it('excludes mastered words (masteryLevel >= 5) from active questions', async () => {
    // Mock getMasteredWordIds to return 'alphabet-А' as already mastered
    vi.spyOn(ProgressService, 'getMasteredWordIds').mockResolvedValue(new Set(['alphabet-А']));

    await renderSettled(<Quiz data={{
      alphabet: [
        { character: 'А', pronunciation: 'ah' },
        { character: 'Б', pronunciation: 'beh' }
      ]
    }} />);

    // Wait for mastered words to load
    await waitFor(() => {
      expect(screen.getByText(/Mastered:/i)).toBeInTheDocument();
    });

    // The prompt should be Б, NOT the mastered А
    const prompt = document.querySelector('.quiz-prompt');
    expect(prompt?.textContent).toContain('Б');
    expect(prompt?.textContent).not.toContain('А');
  });

  it('finishes session and shows Done recap card when goal questions answered', async () => {
    const recordQuizSpy = vi.spyOn(ProgressService, 'recordQuizSession').mockResolvedValue({
      id: 'session_1',
      userId: 'guest',
      category: 'mixed',
      score: 1,
      totalQuestions: 1,
      percentage: 100,
      completedAt: new Date().toISOString()
    });

    await renderSettled(<Quiz data={{
      alphabet: [{ character: 'А', pronunciation: 'ah' }]
    }} />);

    // Switch goal to 5
    const fivePill = screen.getByRole('button', { name: '5 Qs' });
    fireEvent.click(fivePill);

    // Answer questions 1 through 5
    for (let i = 1; i <= 5; i++) {
      const input = screen.getByRole('textbox');
      fireEvent.change(input, { target: { value: 'ah' } });
      fireEvent.click(screen.getByRole('button', { name: /Check Answer/i }));
      await settle();

      if (i < 5) {
        const nextBtn = screen.getByRole('button', { name: new RegExp(`Next Question \\(${i + 1}/5\\)`, 'i') });
        fireEvent.click(nextBtn);
        await settle();
      } else {
        const finishBtn = screen.getByRole('button', { name: /Complete Quiz & View Results/i });
        fireEvent.click(finishBtn);
        await settle();
      }
    }

    // Now Done screen should be rendered!
    await waitFor(() => {
      expect(screen.getByText('Quiz Session Complete!')).toBeInTheDocument();
      expect(screen.getByText(/Отлично!/i)).toBeInTheDocument();
      expect(document.querySelector('.recap-score-percent')).toHaveTextContent('100%');
      expect(screen.getByText(/5 \/ 5 correct/i)).toBeInTheDocument();
      expect(screen.getByText(/Logged as 1 completed quiz in your learning progress/i)).toBeInTheDocument();
    });

    expect(recordQuizSpy).toHaveBeenCalledWith({
      category: 'mixed',
      score: 5,
      totalQuestions: 5
    });

    // Test restarting with button
    const restartBtn = screen.getByRole('button', { name: /Start Next Quiz/i });
    fireEvent.click(restartBtn);

    // Active quiz returns!
    expect(screen.getByText('Test Your Knowledge')).toBeInTheDocument();
    expect(screen.getByText('of 5')).toBeInTheDocument();
    await settle();
  });

  it('accepts conversational synonyms and contractions for English phrases (e.g., wheres the restroom for where is the bathroom)', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.2); // Selects 'What does this mean in English?'
    await renderSettled(<Quiz data={{
      basicPhrases: [
        { english: 'Where is the bathroom', russian: 'Где туалет', pronunciation: 'gdye too-ah-lyet' }
      ]
    }} />);

    // Wait for question to render
    const input = await screen.findByRole('textbox');
    // User types contraction + synonym "wheres the restroom"
    fireEvent.change(input, { target: { value: 'wheres the restroom' } });
    fireEvent.click(screen.getByRole('button', { name: /Check Answer/i }));
    await settle();

    expect(screen.getByText(/Correct!/i)).toBeInTheDocument();
  });

  it('strictly segregates quiz directions: rejects prompt language in Base -> Target questions', async () => {
    // Force Base -> Target question (e.g. prompt is "Remote work", expects Spanish "Teletrabajo")
    vi.spyOn(Math, 'random').mockReturnValue(0.8);
    await renderSettled(
      <Quiz data={{
        commonWords: [
          { phrase: 'Teletrabajo', translation: 'Remote work', pronunciation: 'teh-leh-trah-BAH-hoh', category: 'Business' }
        ]
      }} />
    );

    const input = await screen.findByRole('textbox');
    // User types English prompt "remote work" when asked for the target Spanish word
    fireEvent.change(input, { target: { value: 'remote work' } });
    fireEvent.click(screen.getByRole('button', { name: /Check Answer/i }));
    await settle();

    // Must be rejected as incorrect!
    expect(screen.getByText(/Not quite/i)).toBeInTheDocument();
    expect(screen.getByText(/Teletrabajo/i)).toBeInTheDocument();
  });

  it('renders the fluid bottom feedback drawer on answer check', async () => {
    await renderSettled(<Quiz data={{
      alphabet: [{ character: 'А', pronunciation: 'ah' }]
    }} />);

    const input = await screen.findByRole('textbox');
    fireEvent.change(input, { target: { value: 'wrong' } });
    fireEvent.click(screen.getByRole('button', { name: /Check Answer/i }));
    await settle();

    // Bottom feedback sheet should be present with Not quite
    const drawer = document.querySelector('.quiz-feedback-drawer');
    expect(drawer).toBeInTheDocument();
    expect(drawer).toHaveClass('feedback-incorrect');
    expect(screen.getByText('Not quite')).toBeInTheDocument();
    expect(screen.getByText(/The correct answer is:/i)).toBeInTheDocument();
  });

  it('accepts numeric equivalents including formatted digits like 1,000 for one thousand (тысяча)', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.2); // Selects 'What does this mean in English?'
    await renderSettled(<Quiz data={{
      numbers: [
        { english: 'One thousand', russian: 'тысяча', pronunciation: 'tih-see-cha' }
      ]
    }} />);

    const input = await screen.findByRole('textbox');
    fireEvent.change(input, { target: { value: '1,000' } });
    fireEvent.click(screen.getByRole('button', { name: /Check Answer/i }));
    await settle();

    expect(screen.getByText(/Correct!/i)).toBeInTheDocument();
  });

  it('does NOT accept digits like 1 for alphabet pronunciation questions like M', async () => {
    await renderSettled(<Quiz data={{
      alphabet: [
        { character: 'М', pronunciation: 'm', example: 'as in man' }
      ]
    }} />);

    const input = await screen.findByRole('textbox');
    fireEvent.change(input, { target: { value: '1' } });
    fireEvent.click(screen.getByRole('button', { name: /Check Answer/i }));
    await settle();

    expect(screen.getByText('Not quite')).toBeInTheDocument();
    expect(screen.queryByText(/Correct!/i)).not.toBeInTheDocument();
  });

  it('accepts common 1-letter typos on short words like чаи for чай (tea) with spelling guidance', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99); // Selects index 1: English-to-Russian ("HOW DO YOU SAY THIS IN RUSSIAN? tea")
    await renderSettled(<Quiz data={{
      commonWords: [
        { english: 'tea', russian: 'чай', pronunciation: 'chay' }
      ]
    }} />);

    const input = await screen.findByRole('textbox');
    fireEvent.change(input, { target: { value: 'чаи' } });
    fireEvent.click(screen.getByRole('button', { name: /Check Answer/i }));
    await settle();

    expect(screen.getByText(/Correct!/i)).toBeInTheDocument();
    expect(screen.getByText(/Correct spelling:/i)).toBeInTheDocument();
  });

  it('accepts interchangeable Russian letters ё and е without penalty', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.99);
    await renderSettled(<Quiz data={{
      commonWords: [
        { english: 'hedgehog', russian: 'ёж', pronunciation: 'yozh' }
      ]
    }} />);

    const input = await screen.findByRole('textbox');
    fireEvent.change(input, { target: { value: 'еж' } });
    fireEvent.click(screen.getByRole('button', { name: /Check Answer/i }));
    await settle();

    expect(screen.getByText(/Correct!/i)).toBeInTheDocument();
  });

  it('renders category dropdown for all topics and switches active category', async () => {
    await renderSettled(<Quiz data={{
      ...sampleData,
      time: [
        { english: 'Monday', russian: 'Понедельник', pronunciation: 'pah-nee-dyel-neek' }
      ]
    }} />);

    // Default trigger shows All Topics
    const trigger = screen.getByTestId('topic-dropdown-trigger');
    expect(trigger).toHaveTextContent(/All Topics/i);

    // Open dropdown
    fireEvent.click(trigger);

    // Check that category filter options are rendered in dropdown
    expect(screen.getByRole('option', { name: /All Topics/i })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Alphabet/i })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Phrases & Greetings/i })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Common Words/i })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Numbers/i })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Time & Days/i })).toBeInTheDocument();

    // Click Time & Days category
    const timeOption = screen.getByRole('option', { name: /Time & Days/i });
    fireEvent.click(timeOption);

    expect(screen.getByTestId('topic-dropdown-trigger')).toHaveTextContent(/Time & Days/i);
    expect(localStorage.getItem('russian_quiz_category')).toBe('time');

    // Prompt should strictly come from the time dataset
    const prompt = document.querySelector('.quiz-prompt');
    const isMondayRu = prompt?.textContent?.includes('Понедельник');
    const isMondayEn = prompt?.textContent?.includes('Monday');
    expect(isMondayRu || isMondayEn).toBe(true);
  });

  it('records quiz session with the selected category when completed', async () => {
    const recordQuizSpy = vi.spyOn(ProgressService, 'recordQuizSession').mockResolvedValue({
      id: 'session_time_1',
      userId: 'guest',
      category: 'time',
      score: 5,
      totalQuestions: 5,
      percentage: 100,
      completedAt: new Date().toISOString()
    });

    await renderSettled(<Quiz data={{
      time: [
        { english: 'Today', russian: 'Сегодня', pronunciation: 'see-voh-dnya' }
      ]
    }} />);

    // Switch to Time & Days via dropdown
    fireEvent.click(screen.getByTestId('topic-dropdown-trigger'));
    const timeOption = screen.getByRole('option', { name: /Time & Days/i });
    fireEvent.click(timeOption);

    // Set goal to 5
    const fivePill = screen.getByRole('button', { name: '5 Qs' });
    fireEvent.click(fivePill);

    // Answer 5 questions
    for (let i = 1; i <= 5; i++) {
      const input = screen.getByRole('textbox');
      // Prompt will be either Russian or English; both are accepted if we provide the right counterpart
      const promptText = document.querySelector('.quiz-prompt-text')?.textContent || '';
      const ans = promptText.includes('Сегодня') ? 'today' : 'сегодня';
      fireEvent.change(input, { target: { value: ans } });
      fireEvent.click(screen.getByRole('button', { name: /Check Answer/i }));
      await settle();

      if (i < 5) {
        const nextBtn = screen.getByRole('button', { name: new RegExp(`Next Question \\(${i + 1}/5\\)`, 'i') });
        fireEvent.click(nextBtn);
        await settle();
      } else {
        const finishBtn = screen.getByRole('button', { name: /Complete Quiz & View Results/i });
        fireEvent.click(finishBtn);
        await settle();
      }
    }

    await waitFor(() => {
      expect(screen.getByText('Quiz Session Complete!')).toBeInTheDocument();
    });

    expect(recordQuizSpy).toHaveBeenCalledWith({
      category: 'time',
      score: 5,
      totalQuestions: 5
    });
  });

  it('renders all 4 modality pills (Multiple Choice, Writing, Listening, All Modes) with Multiple Choice active by default', async () => {
    await renderSettled(<Quiz data={sampleData} />);

    // Check repeat hint banner
    expect(screen.getByText(/Tip: Try repeating words and phrases aloud as you hear them\./i)).toBeInTheDocument();

    // Check all 4 modality pills
    const choicePill = screen.getByRole('radio', { name: /Multiple Choice/i });
    const writingPill = screen.getByRole('radio', { name: /Writing/i });
    const listeningPill = screen.getByRole('radio', { name: /Listening/i });
    const allModesPill = screen.getByRole('radio', { name: /All Modes/i });

    expect(choicePill).toBeInTheDocument();
    expect(writingPill).toBeInTheDocument();
    expect(listeningPill).toBeInTheDocument();
    expect(allModesPill).toBeInTheDocument();

    // Default for first-time learners is Multiple Choice
    expect(choicePill).toHaveClass('active');

    // Switching to Writing updates active state and persists to localStorage
    fireEvent.click(writingPill);
    expect(writingPill).toHaveClass('active');
    expect(localStorage.getItem('basic_quiz_mode')).toBe('writing');
  });

  it('switches to Listening Ear-Training Mode: renders audio card, hides prompt text, and allows hint toggle', async () => {
    await renderSettled(<Quiz data={{
      basicPhrases: [
        { english: 'Hello', russian: 'Привет', pronunciation: 'pree-vyet' }
      ]
    }} />);

    // Switch to Listening Mode
    const listeningPill = screen.getByRole('radio', { name: /Listening/i });
    fireEvent.click(listeningPill);

    expect(listeningPill).toHaveClass('active');
    expect(localStorage.getItem('basic_quiz_mode')).toBe('listening');

    // In listening mode, the listening card is rendered
    expect(screen.getByText(/Listen to the audio and type what you hear/i)).toBeInTheDocument();
    expect(screen.getByText(/Tap to play audio again/i)).toBeInTheDocument();
    expect(document.querySelector('.quiz-listening-audio-btn')).toBeInTheDocument();

    // The prompt text is hidden from the main card so learner cannot read the word
    expect(document.querySelector('.quiz-prompt-text')).not.toBeInTheDocument();

    // Toggle hint
    const hintBtn = screen.getByRole('button', { name: /Need a hint\?/i });
    fireEvent.click(hintBtn);
    expect(document.querySelector('.listening-hint-box')).toBeInTheDocument();

    // Answering what was heard (or typing in transliterated Russian) works
    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: 'Привет' } });
    fireEvent.click(screen.getByRole('button', { name: /Check Answer/i }));
    await settle();

    expect(screen.getByText(/Correct!/i)).toBeInTheDocument();
  });

  it('filters by Industry & Topic Packs (e.g. Tech & IT, Business, Healthcare)', async () => {
    await renderSettled(<Quiz data={{
      basicPhrases: [
        { english: 'Hello', russian: 'Привет', category: 'Greetings' }
      ],
      commonWords: [
        { english: 'Computer', russian: 'Компьютер', category: 'Tech' },
        { english: 'Contract', russian: 'Договор', category: 'Business' }
      ]
    }} />);

    // Open topic dropdown
    fireEvent.click(screen.getByTestId('topic-dropdown-trigger'));
    expect(screen.getByText('Industry & Specialized Packs')).toBeInTheDocument();
    const techOption = screen.getByRole('option', { name: /Tech & IT/i });
    expect(techOption).toBeInTheDocument();

    // Click Tech & IT option
    fireEvent.click(techOption);
    expect(screen.getByTestId('topic-dropdown-trigger')).toHaveTextContent(/Tech & IT/i);

    // Prompt must be from Tech item
    const prompt = document.querySelector('.quiz-prompt');
    const isTechWord = prompt?.textContent?.includes('Компьютер') || prompt?.textContent?.includes('Computer');
    expect(isTechWord).toBe(true);
  });

  it('filters by Vocabulary Levels (Level 1, Level 2, Level 3)', async () => {
    await renderSettled(<Quiz data={{
      commonWords: [
        { english: 'Computer', russian: 'Компьютер', category: 'Tech', level: 1 },
        { english: 'Algorithm', russian: 'Алгоритм', category: 'Tech', level: 3 }
      ]
    }} />);

    // Open level dropdown
    fireEvent.click(screen.getByTestId('level-dropdown-trigger'));

    // Check level options
    expect(screen.getByRole('option', { name: /Level 1: Foundations/i })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Level 2: Workplace/i })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Level 3: Professional/i })).toBeInTheDocument();

    // Click Level 3 option
    const lvl3Option = screen.getByRole('option', { name: /Level 3: Professional/i });
    fireEvent.click(lvl3Option);
    expect(screen.getByTestId('level-dropdown-trigger')).toHaveTextContent(/Level 3: Professional/i);

    // Prompt must be from Level 3 item (Algorithm)
    const prompt = document.querySelector('.quiz-prompt');
    const isLevel3Word = prompt?.textContent?.includes('Алгоритм') || prompt?.textContent?.includes('Algorithm');
    expect(isLevel3Word).toBe(true);
  });

  it('tracks in-quiz combo streak on consecutive correct answers', async () => {
    localStorage.setItem('basic_quiz_mode', 'writing');
    await renderSettled(<Quiz data={{
      basicPhrases: [
        { english: 'Hello', russian: 'Привет' },
        { english: 'Thank you', russian: 'Спасибо' }
      ]
    }} />);

    // Answer first question correctly
    const promptText1 = document.querySelector('.quiz-prompt')?.textContent || '';
    let answer1 = 'Привет';
    if (promptText1.includes('Привет')) answer1 = 'Hello';
    else if (promptText1.includes('Hello')) answer1 = 'Привет';
    else if (promptText1.includes('Спасибо')) answer1 = 'Thank you';
    else if (promptText1.includes('Thank you')) answer1 = 'Спасибо';

    const input = screen.getByRole('textbox');
    fireEvent.change(input, { target: { value: answer1 } });
    fireEvent.click(screen.getByRole('button', { name: /Check Answer/i }));
    await settle();

    // Proceed to question 2
    fireEvent.click(screen.getByRole('button', { name: /Next Question/i }));
    await settle();

    // Answer second question correctly
    const promptText2 = document.querySelector('.quiz-prompt')?.textContent || '';
    let answer2 = 'Hello';
    if (promptText2.includes('Привет')) answer2 = 'Hello';
    else if (promptText2.includes('Hello')) answer2 = 'Привет';
    else if (promptText2.includes('Спасибо')) answer2 = 'Thank you';
    else if (promptText2.includes('Thank you')) answer2 = 'Спасибо';

    const input2 = screen.getByRole('textbox');
    fireEvent.change(input2, { target: { value: answer2 } });
    fireEvent.click(screen.getByRole('button', { name: /Check Answer/i }));
    await settle();

    // Check that combo streak badge appears
    expect(screen.getByText(/in a row/i)).toBeInTheDocument();
  });

  it('correctly localizes topic dropdown and category badges when a Russian speaker learns French (ru -> fr)', async () => {
    localStorage.setItem('basic_language_base_lang', 'ru');
    localStorage.setItem('basic_language_target_lang', 'fr');
    window.history.pushState({}, '', '/learn/fr/quiz');

    const frenchSampleData = {
      alphabet: [
        { character: 'A', pronunciation: 'ah', example: 'avion', russianWord: 'avion' }
      ],
      basicPhrases: [
        { english: 'Bonjour', russian: 'Bonjour', phrase: 'Bonjour', meaning: 'Hello', translation: 'Hello' }
      ],
      numbers: [],
      commonWords: [
        { english: 'Chat', russian: 'Chat', phrase: 'Chat', meaning: 'Cat', translation: 'Cat' }
      ],
      time: []
    };

    await renderSettled(
      <LanguageProvider>
        <Quiz data={frenchSampleData} />
      </LanguageProvider>
    );

    // Open topic dropdown
    const topicButton = screen.getByRole('button', { name: /Все темы|Тема курса|All Topics/i });
    fireEvent.click(topicButton);

    // Verify localized core curriculum section titles
    expect(screen.getByText('Основной курс')).toBeInTheDocument();
    expect(screen.getByText('Специализированные темы')).toBeInTheDocument();

    // Verify localized category items in dropdown
    expect(screen.getByText('Алфавит')).toBeInTheDocument();
    expect(screen.getByText('Основные фразы')).toBeInTheDocument();
    expect(screen.getByText('Популярные слова')).toBeInTheDocument();
  });

  it('correctly localizes language switcher region names and header search in Russian', () => {
    expect(getLocalizedRegionName('all', 'ru')).toBe('Все');
    expect(getLocalizedRegionName('romance', 'ru')).toBe('Романские');
    expect(getLocalizedRegionName('germanic', 'ru')).toBe('Германские');
    expect(getLocalizedRegionName('slavic-eurasian', 'ru')).toBe('Славянские и евразийские');
    expect(getLocalizedRegionName('east-asian', 'ru')).toBe('Восточноазиатские');
    expect(getLocalizedRegionName('south-asian', 'ru')).toBe('Южноазиатские');
    expect(getLocalizedRegionName('middle-eastern', 'ru')).toBe('Ближневосточные');

    expect(getComponentChrome('ru').search).toBe('Поиск');
  });

  it('aligns RussianKeyboard keys with phonetic transliteration (W/V -> в, Y/J -> й, special Ы, EH -> э)', () => {
    const clicked: string[] = [];
    render(<RussianKeyboard onLetterClick={(letter) => clicked.push(letter)} />);

    // Both W and V keys insert 'в'
    const vButtons = screen.getAllByRole('button', { name: /^Insert letter в — / });
    expect(vButtons).toHaveLength(2);
    expect(vButtons.map(btn => btn.querySelector('.key-en')?.textContent)).toEqual(['W', 'V']);
    fireEvent.click(vButtons[0]);
    fireEvent.click(vButtons[1]);

    // Row 1 Y and Row 2 J insert 'й', while special row keeps 'Ы'
    const shortIButtons = screen.getAllByRole('button', { name: /^Insert letter й — / });
    expect(shortIButtons).toHaveLength(2);
    expect(shortIButtons.map(btn => btn.querySelector('.key-en')?.textContent)).toEqual(['Y', 'J']);
    fireEvent.click(shortIButtons[0]);

    const hardIButton = screen.getByRole('button', { name: 'Insert letter Ы — IH' });
    expect(hardIButton.querySelector('.key-en')?.textContent).toBe('IH');
    fireEvent.click(hardIButton);

    // Special row Э uses distinct 'EH' combo label
    const ehButton = screen.getByRole('button', { name: 'Insert letter Э — EH' });
    expect(ehButton.querySelector('.key-en')?.textContent).toBe('EH');
    fireEvent.click(ehButton);

    expect(clicked).toEqual(['в', 'в', 'й', 'ы', 'э']);

    // Direct transliterate checks (including ih -> ы, context-aware y, and chai -> чаи)
    expect(transliterate('woda')).toBe('вода');
    expect(transliterate('taxi')).toBe('такси');
    expect(transliterate('qeka')).toBe('щека');
    expect(transliterate('moy')).toBe('мой');
    expect(transliterate('moya')).toBe('моя');
    expect(transliterate('muzey')).toBe('музей');
    expect(transliterate('chai')).toBe('чаи');
    expect(transliterate('rihba')).toBe('рыба');
    expect(transliterate('dobrihy')).toBe('добрый');
    expect(transliterate('my')).toBe('мы');
    expect(transliterate('dobryy')).toBe('добрый');
    expect(transliterate('ehto')).toBe('это');

    // Mixed mid-word Cyrillic + Latin spacebar & preview conversions preserve vowel context for 'y'
    expect(convertLastLatinWordOnSpace('добрыy ', 'ru')).toEqual({ converted: 'добрый ', didConvert: true });
    expect(convertLastLatinWordOnSpace('музеy ', 'ru')).toEqual({ converted: 'музей ', didConvert: true });
    expect(previewSoundOutToken('эto', 'ru')).toEqual({ rawToken: 'эto', preview: 'это' });
  });

  it('supports live keystroke-by-keystroke shch -> щ, eh -> э, and w -> в without requiring trailing space', async () => {
    const randSpy = vi.spyOn(Math, 'random').mockReturnValue(0.99);
    try {
      await renderSettled(<Quiz data={{
        commonWords: [
          { english: 'vegetables', russian: 'овощи', pronunciation: 'oh-vah-shee' }
        ]
      }} />);

      const input = await screen.findByRole('textbox') as HTMLInputElement;

      // Simulate typing o-v-o-s-h-c-h-i one character at a time
      for (const ch of 'ovoshchi') {
        const nextVal = input.value + ch;
        fireEvent.change(input, {
          target: { value: nextVal, selectionStart: nextVal.length }
        });
      }

      // 'sh' then 'ch' should have collapsed into 'щ' rather than 'шч'
      expect(input.value).toBe('овощi');

      // Submitting without pressing Space converts remaining trailing Latin characters
      fireEvent.click(screen.getByRole('button', { name: /Check Answer/i }));
      await settle();
      expect(screen.getByText(/Correct|Great|Awesome|Nice|Spot on|Perfect/i)).toBeInTheDocument();
    } finally {
      randSpy.mockRestore();
    }
  });

  it('converts live eh -> э and w -> в accurately in quiz answers', async () => {
    const randSpy = vi.spyOn(Math, 'random').mockReturnValue(0.99);
    try {
      const { unmount } = await renderSettled(<Quiz data={{
        commonWords: [
          { english: 'this', russian: 'это', pronunciation: 'eh-tuh' }
        ]
      }} />);

      const input = await screen.findByRole('textbox') as HTMLInputElement;
      for (const ch of 'ehto') {
        const nextVal = input.value + ch;
        fireEvent.change(input, {
          target: { value: nextVal, selectionStart: nextVal.length }
        });
      }
      expect(input.value).toBe('эto');
      fireEvent.click(screen.getByRole('button', { name: /Check Answer/i }));
      await settle();
      expect(screen.getByText(/Correct|Great|Awesome|Nice|Spot on|Perfect/i)).toBeInTheDocument();

      unmount();

      await renderSettled(<Quiz data={{
        commonWords: [
          { english: 'water', russian: 'вода', pronunciation: 'vah-dah' }
        ]
      }} />);
      const waterInput = await screen.findByRole('textbox') as HTMLInputElement;
      fireEvent.change(waterInput, { target: { value: 'woda', selectionStart: 4 } });
      fireEvent.click(screen.getByRole('button', { name: /Check Answer/i }));
      await settle();
      expect(screen.getByText(/Correct|Great|Awesome|Nice|Spot on|Perfect/i)).toBeInTheDocument();
    } finally {
      randSpy.mockRestore();
    }
  });
});



