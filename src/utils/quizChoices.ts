import { SupportedLanguageId } from '../data/languages/types';
import { NUMBER_TABLE, extractDigit, resolveTranslation } from './translationResolver';
import { HomographInfo, lookupHomograph } from './homographs';
import { canonicalizeScript } from './textNormalization';

export interface QuizChoiceOption {
  id: string;
  label: string;
  isCorrect: boolean;
  normalizedKey: string;
}

export interface ChoiceCandidateInput {
  item: {
    character?: string;
    letter?: string;
    pronunciation?: string;
    english?: string;
    russian?: string;
    phrase?: string;
    meaning?: string;
    translation?: string;
    target?: string;
  };
  category: string;
  wordId: string;
}

export interface BuildChoicesParams {
  questionType: string;
  prompt: string;
  answer: string;
  correctDisplayLabel: string;
  isTargetPrompt: boolean;
  currentWordId: string;
  currentLanguage: SupportedLanguageId;
  baseLanguage: SupportedLanguageId;
  pool: ChoiceCandidateInput[];
  homographIndex?: Map<string, HomographInfo>;
  maxChoices?: number;
}

const normalizeChoiceKey = (raw: string): string => {
  return canonicalizeScript(raw)
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .toLowerCase()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?'"¡¿«»]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
};

const extractAcceptedKeys = (
  answer: string,
  correctDisplayLabel: string,
  prompt: string,
  isTargetPrompt: boolean,
  homographIndex?: Map<string, HomographInfo>
): Set<string> => {
  const keys = new Set<string>();
  const add = (val?: string) => {
    if (!val) return;
    const norm = normalizeChoiceKey(val);
    if (norm) keys.add(norm);
    const fullLower = canonicalizeScript(val).toLowerCase().trim();
    if (fullLower) keys.add(fullLower);
  };

  add(correctDisplayLabel);
  answer.split('/').forEach(part => add(part));

  if (isTargetPrompt && homographIndex) {
    const entry = lookupHomograph(homographIndex, prompt);
    if (entry) {
      entry.acceptedMeanings.forEach(m => add(m));
      entry.distinctSenses.forEach(s => add(s));
    }
  }

  return keys;
};

const getCandidateLabel = (
  candidate: ChoiceCandidateInput,
  isTargetPrompt: boolean,
  currentLanguage: SupportedLanguageId,
  baseLanguage: SupportedLanguageId
): string => {
  if (candidate.category === 'alphabet') {
    const ch = (candidate.item.character || candidate.item.letter || '').trim();
    const pron = (candidate.item.pronunciation || '').trim();
    if (ch === 'Ь' || ch === 'ь') {
      return baseLanguage === 'ru' ? 'мягкий знак' : 'soft sign';
    }
    if (ch === 'Ъ' || ch === 'ъ') {
      return baseLanguage === 'ru' ? 'твёрдый знак' : 'hard sign';
    }
    // Never leak the prompt character itself in alphabet choice labels
    if (pron) return pron;
    return ch;
  }

  const targetWord = (candidate.item.russian || candidate.item.phrase || candidate.item.target || '').toString().trim();
  const rawMeaning = (candidate.item.english || candidate.item.meaning || candidate.item.translation || '').toString().trim();

  const digit = extractDigit(targetWord) ?? extractDigit(rawMeaning);
  if (digit !== null && NUMBER_TABLE[digit]) {
    const entry = NUMBER_TABLE[digit];
    if (isTargetPrompt) {
      const baseNum = entry[baseLanguage] || entry.en;
      return `${baseNum} (${digit})`;
    }
    return entry[currentLanguage] || targetWord;
  }

  if (isTargetPrompt) {
    return resolveTranslation(candidate.item as any, currentLanguage, baseLanguage).trim();
  }
  return targetWord;
};

const shuffleArray = <T,>(items: T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/**
 * Builds up to `maxChoices` (default 4) unique, non-colliding multiple-choice options
 * for a quiz question. Prioritizes distractors from the exact same category and prevents
 * homographs, synonyms, or alternate accepted meanings from appearing as false distractors.
 */
export const buildMultipleChoiceOptions = ({
  questionType,
  prompt,
  answer,
  correctDisplayLabel,
  isTargetPrompt,
  currentWordId,
  currentLanguage,
  baseLanguage,
  pool,
  homographIndex,
  maxChoices = 4,
}: BuildChoicesParams): QuizChoiceOption[] => {
  const cleanCorrect = correctDisplayLabel.trim();
  if (!cleanCorrect) return [];

  const correctKey = normalizeChoiceKey(cleanCorrect) || cleanCorrect.toLowerCase();
  const forbiddenKeys = extractAcceptedKeys(answer, cleanCorrect, prompt, isTargetPrompt, homographIndex);
  const promptKey = normalizeChoiceKey(prompt);

  // Deduplicate candidate items by wordId first
  const uniqueByWord = new Map<string, ChoiceCandidateInput>();
  for (const c of pool) {
    if (!c.wordId || c.wordId === currentWordId) continue;
    if (!uniqueByWord.has(c.wordId)) {
      uniqueByWord.set(c.wordId, c);
    }
  }

  const sameCategory = Array.from(uniqueByWord.values()).filter(c => c.category === questionType);
  const otherCategory = questionType === 'alphabet'
    ? []
    : Array.from(uniqueByWord.values()).filter(c => c.category !== questionType && c.category !== 'alphabet');

  const orderedCandidates = [...shuffleArray(sameCategory), ...shuffleArray(otherCategory)];

  const usedKeys = new Set<string>([correctKey]);
  const distractors: QuizChoiceOption[] = [];

  for (const cand of orderedCandidates) {
    if (distractors.length >= maxChoices - 1) break;

    const label = getCandidateLabel(cand, isTargetPrompt, currentLanguage, baseLanguage);
    if (!label) continue;

    const normKey = normalizeChoiceKey(label);
    const lowerKey = canonicalizeScript(label).toLowerCase().trim();
    if (!normKey) continue;

    // Never collide with the correct answer, any alternate accepted meaning, or an existing distractor
    if (forbiddenKeys.has(normKey) || forbiddenKeys.has(lowerKey) || usedKeys.has(normKey)) {
      continue;
    }

    // For Base -> Target questions, also reject distractors whose base translation matches the prompt
    if (!isTargetPrompt && cand.category !== 'alphabet') {
      const candBase = resolveTranslation(cand.item as any, currentLanguage, baseLanguage);
      const candBaseKey = normalizeChoiceKey(candBase);
      if (candBaseKey && (candBaseKey === promptKey || forbiddenKeys.has(candBaseKey))) {
        continue;
      }
    }

    // For alphabet questions, never repeat the prompt character itself as an option
    if (questionType === 'alphabet' && normKey === promptKey) {
      continue;
    }

    usedKeys.add(normKey);
    distractors.push({
      id: `choice-${cand.wordId}`,
      label,
      isCorrect: false,
      normalizedKey: normKey,
    });
  }

  if (distractors.length === 0) {
    return [];
  }

  const options: QuizChoiceOption[] = [
    {
      id: `choice-correct-${currentWordId}`,
      label: cleanCorrect,
      isCorrect: true,
      normalizedKey: correctKey,
    },
    ...distractors,
  ];

  return shuffleArray(options);
};
