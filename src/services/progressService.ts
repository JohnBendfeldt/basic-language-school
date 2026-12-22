import { QuizSession, WordProgress, UserStats, MASTERY_THRESHOLD } from '../types/progress';
import { supabase } from './supabaseClient';

const getGuestUserId = (): string => 'guest_user';

const UNSAFE_KEYS = new Set(['__proto__', 'constructor', 'prototype', 'toString', 'valueOf', 'hasOwnProperty']);

const isSafeWordId = (id: unknown): id is string =>
  typeof id === 'string' && id.length > 0 && id.length <= 150 && !UNSAFE_KEYS.has(id);

const sanitizeLanguageId = (lang?: string | null): string =>
  typeof lang === 'string' && /^[a-z]{2,5}$/.test(lang) && !UNSAFE_KEYS.has(lang) ? lang : 'ru';

const sanitizeCategory = (category: unknown): string => {
  const cleaned = typeof category === 'string' ? category.trim().slice(0, 50) : '';
  return cleaned.length > 0 ? cleaned : 'general';
};

const sanitizeIsoDate = (val: unknown, fallbackIso: string): string => {
  if (typeof val !== 'string' || !val.trim() || val.length > 64) return fallbackIso;
  const parsed = Date.parse(val);
  return Number.isFinite(parsed) ? new Date(parsed).toISOString() : fallbackIso;
};

const clampInt = (val: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, Math.trunc(Number.isFinite(val) ? val : min)));

// Helper to get language-scoped localStorage keys
const getSessionsStorageKey = (lang: string = 'ru'): string => {
  const safeLang = sanitizeLanguageId(lang);
  return safeLang === 'ru' ? 'russian_quiz_sessions' : `${safeLang}_quiz_sessions`;
};

const getWordsStorageKey = (lang: string = 'ru'): string => {
  const safeLang = sanitizeLanguageId(lang);
  return safeLang === 'ru' ? 'russian_word_progress' : `${safeLang}_word_progress`;
};

const ACTIVE_LANG_STORAGE_KEY = 'basic_language_active_lang';

const ALL_KNOWN_LANGUAGE_IDS = [
  'ru', 'en', 'es', 'fr', 'pt', 'de', 'id', 'tr', 'ko', 'ja', 'zh', 'hi', 'ar', 'bn', 'ur',
] as const;

// ==========================================
// LOCAL STORAGE HELPERS
// ==========================================

const getLocalSessions = (lang: string = 'ru'): QuizSession[] => {
  try {
    const safeLang = sanitizeLanguageId(lang);
    const raw = localStorage.getItem(getSessionsStorageKey(safeLang));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const safeSessions: QuizSession[] = [];
    const fallbackNow = new Date().toISOString();
    for (const rawItem of parsed) {
      if (!rawItem || typeof rawItem !== 'object' || Array.isArray(rawItem)) continue;
      const obj = rawItem as Record<string, unknown>;
      const totalQuestions =
        typeof obj.totalQuestions === 'number' ? clampInt(obj.totalQuestions, 0, 500) : 0;
      const score =
        typeof obj.score === 'number' ? clampInt(obj.score, 0, totalQuestions) : 0;
      const computedPct = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
      const percentage =
        typeof obj.percentage === 'number' ? clampInt(obj.percentage, 0, 100) : computedPct;
      const completedAt = sanitizeIsoDate(obj.completedAt, fallbackNow);

      safeSessions.push({
        id: typeof obj.id === 'string' && obj.id.length > 0 ? obj.id.slice(0, 100) : `local_${safeSessions.length}`,
        userId: typeof obj.userId === 'string' ? obj.userId.slice(0, 100) : getGuestUserId(),
        languageId: typeof obj.languageId === 'string' ? sanitizeLanguageId(obj.languageId) : safeLang,
        category: sanitizeCategory(obj.category),
        score,
        totalQuestions,
        percentage,
        completedAt,
      });
    }
    return safeSessions;
  } catch (err) {
    console.warn(`Failed to parse local quiz sessions for ${lang}:`, err);
    return [];
  }
};

const saveLocalSessions = (sessions: QuizSession[], lang: string = 'ru') => {
  try {
    localStorage.setItem(getSessionsStorageKey(lang), JSON.stringify(sessions));
  } catch (err) {
    console.warn(`Failed to save local quiz sessions for ${lang}:`, err);
  }
};

const getLocalWordProgress = (lang: string = 'ru'): Record<string, WordProgress> => {
  try {
    const safeLang = sanitizeLanguageId(lang);
    const raw = localStorage.getItem(getWordsStorageKey(safeLang));
    if (!raw) return Object.create(null);
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return Object.create(null);
    }
    const safeRecord: Record<string, WordProgress> = Object.create(null);
    const fallbackNow = new Date().toISOString();
    for (const [key, val] of Object.entries(parsed)) {
      if (!isSafeWordId(key) || !val || typeof val !== 'object' || Array.isArray(val)) continue;
      const obj = val as Record<string, unknown>;
      const wordId = isSafeWordId(obj.wordId) ? obj.wordId : key;
      safeRecord[key] = {
        id: typeof obj.id === 'string' ? obj.id.slice(0, 100) : undefined,
        userId: typeof obj.userId === 'string' ? obj.userId.slice(0, 100) : getGuestUserId(),
        languageId: typeof obj.languageId === 'string' ? sanitizeLanguageId(obj.languageId) : safeLang,
        category: sanitizeCategory(obj.category),
        wordId,
        prompt: typeof obj.prompt === 'string' ? obj.prompt.slice(0, 500) : '',
        answer: typeof obj.answer === 'string' ? obj.answer.slice(0, 500) : '',
        targetWord: typeof obj.targetWord === 'string' ? obj.targetWord.slice(0, 500) : undefined,
        meaningWord: typeof obj.meaningWord === 'string' ? obj.meaningWord.slice(0, 500) : undefined,
        timesCorrect: typeof obj.timesCorrect === 'number' ? clampInt(obj.timesCorrect, 0, 100000) : 0,
        timesIncorrect: typeof obj.timesIncorrect === 'number' ? clampInt(obj.timesIncorrect, 0, 100000) : 0,
        lastTestedAt: sanitizeIsoDate(obj.lastTestedAt, fallbackNow),
        masteryLevel: typeof obj.masteryLevel === 'number' ? clampInt(obj.masteryLevel, 0, MASTERY_THRESHOLD) : 0,
      };
    }
    return safeRecord;
  } catch (err) {
    console.warn(`Failed to parse local word progress for ${lang}:`, err);
    return Object.create(null);
  }
};

const saveLocalWordProgress = (words: Record<string, WordProgress>, lang: string = 'ru') => {
  try {
    localStorage.setItem(getWordsStorageKey(lang), JSON.stringify(words));
  } catch (err) {
    console.warn(`Failed to save local word progress for ${lang}:`, err);
  }
};

// ==========================================
// PROGRESS SERVICE CORE
// ==========================================

export class ProgressService {
  private static previousMasteryMap = new Map<string, number>();

  private static resolveWordProgressSnapshot(params: {
    cacheKey: string;
    isOverride: boolean;
    isCorrect: boolean;
    existingCorrect: number;
    existingIncorrect: number;
    existingMastery: number;
  }): { timesCorrect: number; timesIncorrect: number; masteryLevel: number } {
    const { cacheKey, isOverride, isCorrect, existingCorrect, existingIncorrect, existingMastery } = params;
    if (isOverride) {
      const prevMastery = this.previousMasteryMap.get(cacheKey);
      this.previousMasteryMap.delete(cacheKey);
      const baseMastery = prevMastery !== undefined ? prevMastery : existingMastery;
      return {
        timesCorrect: existingCorrect + 1,
        timesIncorrect: Math.max(0, existingIncorrect - 1),
        masteryLevel: Math.max(0, Math.min(MASTERY_THRESHOLD, baseMastery + 1)),
      };
    }

    if (isCorrect) {
      this.previousMasteryMap.delete(cacheKey);
    } else {
      this.previousMasteryMap.set(cacheKey, existingMastery);
    }
    return {
      timesCorrect: existingCorrect + (isCorrect ? 1 : 0),
      timesIncorrect: existingIncorrect + (isCorrect ? 0 : 1),
      masteryLevel: Math.max(0, Math.min(MASTERY_THRESHOLD, existingMastery + (isCorrect ? 1 : -1))),
    };
  }

  /**
   * Get the active language (cached in localStorage or default 'ru')
   */
  static getActiveLanguage(): string {
    try {
      return sanitizeLanguageId(localStorage.getItem(ACTIVE_LANG_STORAGE_KEY));
    } catch {
      return 'ru';
    }
  }

  /**
   * Set and persist active language locally and in Supabase profile
   */
  static async setActiveLanguage(langId: string): Promise<void> {
    if (!langId || !/^[a-z]{2,5}$/.test(langId) || UNSAFE_KEYS.has(langId)) {
      return;
    }
    try {
      localStorage.setItem(ACTIVE_LANG_STORAGE_KEY, langId);
    } catch (err) {
      console.warn('Could not save active language locally:', err);
    }

    if (supabase) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const updatedAt = new Date().toISOString();
          const { data: updatedRows, error: updateError } = await supabase
            .from('profiles')
            .update({
              active_language: langId,
              updated_at: updatedAt,
            })
            .eq('id', user.id)
            .select('id');

          if (!updateError && (!Array.isArray(updatedRows) || updatedRows.length === 0)) {
            await supabase
              .from('profiles')
              .insert({
                id: user.id,
                active_language: langId,
                updated_at: updatedAt,
              });
          }
        }
      } catch (err) {
        // Table may not exist yet in user's Supabase instance
        console.warn('Could not update active language in Supabase profile:', err);
      }
    }
  }

  /**
   * Record an attempt on an individual word during a quiz
   */
  static async recordWordAttempt(params: {
    category: string;
    wordId: string;
    prompt: string;
    answer: string;
    isCorrect: boolean;
    languageId?: string;
    targetWord?: string;
    meaningWord?: string;
  }): Promise<WordProgress> {
    return this.saveWordProgressAttempt({ ...params, isOverride: false });
  }

  /**
   * Override a previous incorrect attempt on a word ("I was right"), reversing the incorrect
   * count and applying a positive mastery delta relative to before the incorrect attempt.
   */
  static async overrideWordAttempt(params: {
    category: string;
    wordId: string;
    prompt: string;
    answer: string;
    languageId?: string;
    targetWord?: string;
    meaningWord?: string;
  }): Promise<WordProgress> {
    return this.saveWordProgressAttempt({ ...params, isCorrect: true, isOverride: true });
  }

  private static async saveWordProgressAttempt(params: {
    category: string;
    wordId: string;
    prompt: string;
    answer: string;
    isCorrect: boolean;
    isOverride: boolean;
    languageId?: string;
    targetWord?: string;
    meaningWord?: string;
  }): Promise<WordProgress> {
    const { category, wordId, prompt, answer, isCorrect, isOverride, languageId = 'ru', targetWord, meaningWord } = params;
    const now = new Date().toISOString();
    const safeLang = sanitizeLanguageId(languageId);
    const safeCategory = sanitizeCategory(category);
    const safePrompt = (prompt || '').slice(0, 500);
    const safeAnswer = (answer || '').slice(0, 500);
    const safeTargetWord = typeof targetWord === 'string' ? targetWord.slice(0, 500) : undefined;
    const safeMeaningWord = typeof meaningWord === 'string' ? meaningWord.slice(0, 500) : undefined;

    if (!isSafeWordId(wordId)) {
      return {
        userId: getGuestUserId(),
        languageId: safeLang,
        category: safeCategory,
        wordId: '',
        prompt: safePrompt,
        answer: safeAnswer,
        timesCorrect: 0,
        timesIncorrect: 0,
        lastTestedAt: now,
        masteryLevel: 0,
      };
    }

    const cacheKey = `${safeLang}:${wordId}`;

    // 1. Try Supabase if authenticated
    if (supabase) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          // Fetch existing word progress
          const { data: existing } = await supabase
            .from('word_progress')
            .select('*')
            .eq('user_id', user.id)
            .eq('language_id', safeLang)
            .eq('word_id', wordId)
            .maybeSingle();

          const { timesCorrect, timesIncorrect, masteryLevel } = this.resolveWordProgressSnapshot({
            cacheKey,
            isOverride,
            isCorrect,
            existingCorrect: existing?.times_correct || 0,
            existingIncorrect: existing?.times_incorrect || 0,
            existingMastery: existing?.mastery_level || 0
          });

          const resolvedTarget = safeTargetWord || existing?.target || undefined;
          const upsertPayload: Record<string, unknown> = {
            user_id: user.id,
            category: safeCategory,
            word_id: wordId,
            prompt: safePrompt,
            answer: safeAnswer,
            target: resolvedTarget ?? null,
            times_correct: timesCorrect,
            times_incorrect: timesIncorrect,
            last_tested_at: now,
            mastery_level: masteryLevel,
            language_id: safeLang
          };

          const { data, error } = await supabase
            .from('word_progress')
            .upsert(upsertPayload, { onConflict: 'user_id,language_id,word_id' })
            .select()
            .single();

          if (!error && data) {
            return {
              id: data.id,
              userId: data.user_id,
              languageId: data.language_id || safeLang,
              category: data.category,
              wordId: data.word_id,
              prompt: data.prompt,
              answer: data.answer,
              targetWord: data.target || resolvedTarget,
              meaningWord: safeMeaningWord,
              timesCorrect: data.times_correct,
              timesIncorrect: data.times_incorrect,
              lastTestedAt: data.last_tested_at,
              masteryLevel: data.mastery_level
            };
          }
        }
      } catch (err) {
        console.warn('Error saving word progress to Supabase, falling back to local:', err);
      }
    }

    // 2. Fallback to LocalStorage (Guest Mode)
    const localWords = getLocalWordProgress(safeLang);
    const existing = (Object.prototype.hasOwnProperty.call(localWords, wordId) && localWords[wordId]) || {
      userId: getGuestUserId(),
      languageId: safeLang,
      category: safeCategory,
      wordId,
      prompt: safePrompt,
      answer: safeAnswer,
      targetWord: safeTargetWord,
      meaningWord: safeMeaningWord,
      timesCorrect: 0,
      timesIncorrect: 0,
      lastTestedAt: now,
      masteryLevel: 0
    };

    const { timesCorrect, timesIncorrect, masteryLevel } = this.resolveWordProgressSnapshot({
      cacheKey,
      isOverride,
      isCorrect,
      existingCorrect: existing.timesCorrect,
      existingIncorrect: existing.timesIncorrect,
      existingMastery: existing.masteryLevel
    });

    const updated: WordProgress = {
      ...existing,
      languageId: safeLang,
      prompt: safePrompt,
      answer: safeAnswer,
      targetWord: safeTargetWord || existing.targetWord,
      meaningWord: safeMeaningWord || existing.meaningWord,
      timesCorrect,
      timesIncorrect,
      lastTestedAt: now,
      masteryLevel
    };

    localWords[wordId] = updated;
    saveLocalWordProgress(localWords, safeLang);
    return updated;
  }

  /**
   * Return all word IDs that have reached full mastery (masteryLevel >= MASTERY_THRESHOLD)
   */
  static async getMasteredWordIds(languageId: string = 'ru'): Promise<Set<string>> {
    const safeLang = sanitizeLanguageId(languageId);
    const mastered = new Set<string>();

    const localWords = getLocalWordProgress(safeLang);
    for (const [id, word] of Object.entries(localWords)) {
      if (word.masteryLevel >= MASTERY_THRESHOLD) {
        mastered.add(id);
      }
    }

    if (supabase) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data } = await supabase
            .from('word_progress')
            .select('word_id, language_id')
            .eq('user_id', user.id)
            .eq('language_id', safeLang)
            .gte('mastery_level', MASTERY_THRESHOLD);

          if (data) {
            data
              .filter((row: Record<string, unknown>) => !row.language_id || row.language_id === safeLang)
              .forEach((row: Record<string, unknown>) => {
                if (typeof row.word_id === 'string') mastered.add(row.word_id);
              });
          }
        }
      } catch (err) {
        console.warn('Could not fetch mastered word ids from Supabase:', err);
      }
    }

    return mastered;
  }

  /**
   * Record a completed quiz session
   */
  static async recordQuizSession(params: {
    category: string;
    score: number;
    totalQuestions: number;
    languageId?: string;
  }): Promise<QuizSession> {
    const { category, score, totalQuestions, languageId = 'ru' } = params;
    const safeLang = sanitizeLanguageId(languageId);
    const cleanCategory = sanitizeCategory(category);
    const cleanTotal = clampInt(totalQuestions, 0, 500);
    const cleanScore = clampInt(score, 0, cleanTotal);
    const now = new Date().toISOString();
    const percentage = cleanTotal > 0 ? Math.round((cleanScore / cleanTotal) * 100) : 0;
    const id = `session_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    // 1. Try Supabase if authenticated (only insert non-empty sessions matching DB CHECK constraints)
    if (supabase && cleanTotal >= 1) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const insertPayload = {
            user_id: user.id,
            category: cleanCategory,
            score: cleanScore,
            total_questions: cleanTotal,
            completed_at: now,
            language_id: safeLang
          };

          const { data, error } = await supabase
            .from('quiz_sessions')
            .insert(insertPayload)
            .select()
            .single();

          if (!error && data) {
            return {
              id: data.id,
              userId: data.user_id,
              languageId: data.language_id || safeLang,
              category: data.category,
              score: data.score,
              totalQuestions: data.total_questions,
              percentage: Number(data.percentage || percentage),
              completedAt: data.completed_at
            };
          }
        }
      } catch (err) {
        console.warn('Error saving quiz session to Supabase, falling back to local:', err);
      }
    }

    // 2. Fallback to LocalStorage (Guest Mode)
    const session: QuizSession = {
      id,
      userId: getGuestUserId(),
      languageId: safeLang,
      category: cleanCategory,
      score: cleanScore,
      totalQuestions: cleanTotal,
      percentage,
      completedAt: now
    };

    const sessions = getLocalSessions(safeLang);
    sessions.unshift(session);
    saveLocalSessions(sessions.slice(0, 100), safeLang);
    return session;
  }

  private static mapCloudSession(s: Record<string, unknown>, fallbackLang: string): QuizSession {
    const score = typeof s.score === 'number' ? s.score : 0;
    const totalQuestions = typeof s.total_questions === 'number' ? s.total_questions : 0;
    const fallbackPct = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
    return {
      id: String(s.id ?? ''),
      userId: String(s.user_id ?? ''),
      languageId: typeof s.language_id === 'string' ? s.language_id : fallbackLang,
      category: typeof s.category === 'string' ? s.category : 'general',
      score,
      totalQuestions,
      percentage: Number(s.percentage ?? fallbackPct),
      completedAt: typeof s.completed_at === 'string' ? s.completed_at : new Date().toISOString(),
    };
  }

  private static mapCloudWord(w: Record<string, unknown>, fallbackLang: string): WordProgress {
    return {
      id: typeof w.id === 'string' ? w.id : undefined,
      userId: String(w.user_id ?? ''),
      languageId: typeof w.language_id === 'string' ? w.language_id : fallbackLang,
      category: typeof w.category === 'string' ? w.category : 'general',
      wordId: String(w.word_id ?? ''),
      prompt: typeof w.prompt === 'string' ? w.prompt : '',
      answer: typeof w.answer === 'string' ? w.answer : '',
      targetWord: typeof w.target === 'string' ? w.target : undefined,
      timesCorrect: typeof w.times_correct === 'number' ? w.times_correct : 0,
      timesIncorrect: typeof w.times_incorrect === 'number' ? w.times_incorrect : 0,
      lastTestedAt: typeof w.last_tested_at === 'string' ? w.last_tested_at : new Date().toISOString(),
      masteryLevel: typeof w.mastery_level === 'number' ? w.mastery_level : 0,
    };
  }

  /**
   * Get overall user statistics (accuracy, totals, words to review) for a specific language
   */
  static async getUserStats(languageId: string = 'ru'): Promise<UserStats> {
    const safeLang = sanitizeLanguageId(languageId);

    // 1. Try Supabase if authenticated (filter by language_id in SQL to prevent cross-language truncation)
    if (supabase) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const [sessionsRes, wordsRes] = await Promise.all([
            supabase
              .from('quiz_sessions')
              .select('*')
              .eq('user_id', user.id)
              .eq('language_id', safeLang)
              .order('completed_at', { ascending: false })
              .limit(50),
            supabase
              .from('word_progress')
              .select('*')
              .eq('user_id', user.id)
              .eq('language_id', safeLang)
          ]);

          const sessions: QuizSession[] = ((sessionsRes.data || []) as Record<string, unknown>[])
            .filter((s) => !s.language_id || s.language_id === safeLang)
            .map((s) => this.mapCloudSession(s, safeLang));

          const words: WordProgress[] = ((wordsRes.data || []) as Record<string, unknown>[])
            .filter((w) => !w.language_id || w.language_id === safeLang)
            .map((w) => this.mapCloudWord(w, safeLang));

          return this.aggregateStats(sessions, words);
        }
      } catch (err) {
        console.warn('Error fetching stats from Supabase, falling back to local:', err);
      }
    }

    // 2. Fallback to LocalStorage (Guest Mode)
    const localSessions = getLocalSessions(safeLang);
    const localWords = Object.values(getLocalWordProgress(safeLang));
    return this.aggregateStats(localSessions, localWords);
  }

  /**
   * Get mastery overview across all specified languages in a single batched Supabase fetch
   * (instead of fanning out 3 network calls per language).
   */
  static async getMultiLanguageMastery(
    languages: Array<{ id: string; totalItems: number }>
  ): Promise<Record<string, { wordsMastered: number; totalItems: number; percentMastered: number; quizzesCompleted: number; averageScore: number }>> {
    const results: Record<string, { wordsMastered: number; totalItems: number; percentMastered: number; quizzesCompleted: number; averageScore: number }> = {};

    const validLanguages = languages.filter(
      ({ id }) => typeof id === 'string' && /^[a-z]{2,5}$/.test(id) && !UNSAFE_KEYS.has(id)
    );

    // 1. Batched cloud path: 1 auth lookup + 2 table queries total for all 15 languages
    if (supabase) {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const [sessionsRes, wordsRes] = await Promise.all([
            supabase
              .from('quiz_sessions')
              .select('language_id, score, total_questions, percentage')
              .eq('user_id', user.id)
              .order('completed_at', { ascending: false })
              .limit(500),
            supabase
              .from('word_progress')
              .select('language_id, mastery_level')
              .eq('user_id', user.id)
              .gte('mastery_level', MASTERY_THRESHOLD),
          ]);

          const sessionBuckets = new Map<string, number[]>();
          for (const row of (sessionsRes.data || []) as Record<string, unknown>[]) {
            const lang = typeof row.language_id === 'string' ? row.language_id : 'ru';
            const score = typeof row.score === 'number' ? row.score : 0;
            const total = typeof row.total_questions === 'number' ? row.total_questions : 0;
            const pct = Number(row.percentage ?? (total > 0 ? Math.round((score / total) * 100) : 0));
            const list = sessionBuckets.get(lang) || [];
            list.push(pct);
            sessionBuckets.set(lang, list);
          }

          const masteredCounts = new Map<string, number>();
          for (const row of (wordsRes.data || []) as Record<string, unknown>[]) {
            if (typeof row.mastery_level === 'number' && row.mastery_level < MASTERY_THRESHOLD) continue;
            const lang = typeof row.language_id === 'string' ? row.language_id : 'ru';
            masteredCounts.set(lang, (masteredCounts.get(lang) || 0) + 1);
          }

          for (const { id, totalItems } of validLanguages) {
            const wordsMastered = masteredCounts.get(id) || 0;
            const scores = sessionBuckets.get(id) || [];
            const quizzesCompleted = scores.length;
            const averageScore =
              quizzesCompleted > 0
                ? Math.round(scores.reduce((acc, v) => acc + v, 0) / quizzesCompleted)
                : 0;
            const percentMastered =
              totalItems > 0 ? Math.min(100, Math.round((wordsMastered / totalItems) * 100)) : 0;

            results[id] = {
              wordsMastered,
              totalItems,
              percentMastered,
              quizzesCompleted,
              averageScore,
            };
          }
          return results;
        }
      } catch (err) {
        console.warn('Could not batch-fetch multi-language mastery from Supabase, falling back to local:', err);
      }
    }

    // 2. Guest localStorage path
    for (const { id, totalItems } of validLanguages) {
      try {
        const localSessions = getLocalSessions(id);
        const localWords = Object.values(getLocalWordProgress(id));
        const stats = this.aggregateStats(localSessions, localWords);
        const percentMastered =
          totalItems > 0 ? Math.min(100, Math.round((stats.wordsMasteredCount / totalItems) * 100)) : 0;

        results[id] = {
          wordsMastered: stats.wordsMasteredCount,
          totalItems,
          percentMastered,
          quizzesCompleted: stats.totalQuizzesTaken,
          averageScore: stats.averageScore,
        };
      } catch (err) {
        console.warn(`Could not calculate mastery for ${id}:`, err);
        results[id] = {
          wordsMastered: 0,
          totalItems,
          percentMastered: 0,
          quizzesCompleted: 0,
          averageScore: 0,
        };
      }
    }

    return results;
  }

  private static syncInFlight = new Set<string>();

  /**
   * Sync guest progress across all languages stored in localStorage when user logs in
   */
  static async syncAllGuestDataToCloud(): Promise<void> {
    if (!supabase) return;
    const langsWithData = ALL_KNOWN_LANGUAGE_IDS.filter((langId) => {
      try {
        return Boolean(
          localStorage.getItem(getWordsStorageKey(langId)) ||
          localStorage.getItem(getSessionsStorageKey(langId))
        );
      } catch {
        return false;
      }
    });
    if (langsWithData.length === 0) return;
    await Promise.all(langsWithData.map((langId) => this.syncGuestDataToCloud(langId)));
  }

  /**
   * Sync guest progress to Supabase when user logs in
   */
  static async syncGuestDataToCloud(languageId: string = 'ru'): Promise<void> {
    const safeLang = sanitizeLanguageId(languageId);
    if (!supabase || this.syncInFlight.has(safeLang)) return;
    this.syncInFlight.add(safeLang);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const localSessions = getLocalSessions(safeLang);
      const localWords = Object.values(getLocalWordProgress(safeLang));

      if (localSessions.length === 0 && localWords.length === 0) return;

      const nowIso = new Date().toISOString();
      let wordsSynced = true;
      let sessionsSynced = true;

      // Sync word progress
      const validWords = localWords.filter(w => w && isSafeWordId(w.wordId));
      if (validWords.length > 0) {
        const payload = validWords.map(w => ({
          user_id: user.id,
          category: sanitizeCategory(w.category),
          word_id: w.wordId,
          prompt: (w.prompt || '').slice(0, 500),
          answer: (w.answer || '').slice(0, 500),
          target: typeof w.targetWord === 'string' ? w.targetWord.slice(0, 500) : null,
          times_correct: clampInt(w.timesCorrect ?? 0, 0, 100000),
          times_incorrect: clampInt(w.timesIncorrect ?? 0, 0, 100000),
          last_tested_at: sanitizeIsoDate(w.lastTestedAt, nowIso),
          mastery_level: clampInt(w.masteryLevel ?? 0, 0, MASTERY_THRESHOLD),
          language_id: safeLang
        }));

        const { error } = await supabase
          .from('word_progress')
          .upsert(payload, { onConflict: 'user_id,language_id,word_id' });
        if (error) wordsSynced = false;
      }

      // Sync quiz sessions (respect DB CHECK constraints: total_questions > 0, 0 <= score <= total_questions)
      const sessionPayload = localSessions
        .slice(0, 20)
        .map(s => {
          const cleanTotal = clampInt(s.totalQuestions ?? 0, 0, 500);
          const cleanScore = clampInt(s.score ?? 0, 0, cleanTotal);
          return {
            user_id: user.id,
            category: sanitizeCategory(s.category),
            score: cleanScore,
            total_questions: cleanTotal,
            completed_at: sanitizeIsoDate(s.completedAt, nowIso),
            language_id: safeLang
          };
        })
        .filter(s => s.total_questions >= 1 && s.score >= 0 && s.score <= s.total_questions);

      if (sessionPayload.length > 0) {
        const { error } = await supabase
          .from('quiz_sessions')
          .insert(sessionPayload);
        if (error) sessionsSynced = false;
      }

      // Clear local guest caches after successful upload to avoid duplicate session inserts on future logins
      if (wordsSynced) {
        localStorage.removeItem(getWordsStorageKey(safeLang));
      }
      if (sessionsSynced) {
        localStorage.removeItem(getSessionsStorageKey(safeLang));
      }

      if (wordsSynced && sessionsSynced) {
        console.info(`Successfully synced guest progress for ${safeLang} to Supabase account.`);
      }
    } catch (err) {
      console.warn('Could not sync guest progress to cloud:', err);
    } finally {
      this.syncInFlight.delete(safeLang);
    }
  }

  private static calculateStreaks(sessions: QuizSession[]): { currentStreak: number; longestStreak: number } {
    if (!sessions || sessions.length === 0) {
      return { currentStreak: 0, longestStreak: 0 };
    }

    // Extract unique ISO dates (YYYY-MM-DD) safely even if completedAt is malformed
    const uniqueDates = Array.from(
      new Set(
        sessions
          .map(s => (typeof s?.completedAt === 'string' ? s.completedAt.split('T')[0] : ''))
          .filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d))
      )
    ).sort().reverse();

    if (uniqueDates.length === 0) {
      return { currentStreak: 0, longestStreak: 0 };
    }

    const todayStr = new Date().toISOString().split('T')[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    // Check if the streak is active (practiced today or yesterday)
    let currentStreak = 0;
    const latestDate = uniqueDates[0];
    const isStreakActive = latestDate === todayStr || latestDate === yesterdayStr;

    if (isStreakActive) {
      let expectedDate = new Date(latestDate);
      for (const dateStr of uniqueDates) {
        const currentDate = new Date(dateStr);
        const diffDays = Math.round((expectedDate.getTime() - currentDate.getTime()) / (1000 * 3600 * 24));
        if (diffDays === 0) {
          currentStreak++;
          expectedDate.setDate(expectedDate.getDate() - 1);
        } else {
          break;
        }
      }
    }

    // Calculate longest consecutive streak
    let longestStreak = currentStreak;
    let tempStreak = 1;
    for (let i = 0; i < uniqueDates.length - 1; i++) {
      const d1 = new Date(uniqueDates[i]);
      const d2 = new Date(uniqueDates[i + 1]);
      const diff = Math.round((d1.getTime() - d2.getTime()) / (1000 * 3600 * 24));
      if (diff === 1) {
        tempStreak++;
        if (tempStreak > longestStreak) longestStreak = tempStreak;
      } else {
        tempStreak = 1;
      }
    }

    return { currentStreak, longestStreak };
  }

  private static aggregateStats(sessions: QuizSession[], words: WordProgress[]): UserStats {
    const totalQuizzesTaken = sessions.length;
    const averageScore = totalQuizzesTaken > 0
      ? Math.round(sessions.reduce((acc, s) => acc + s.percentage, 0) / totalQuizzesTaken)
      : 0;

    const wordsMasteredCount = words.filter(w => w.masteryLevel >= MASTERY_THRESHOLD).length;
    const wordsLearningCount = words.filter(w => w.masteryLevel < MASTERY_THRESHOLD).length;

    const wordsToReview = words
      .filter(w => w.timesIncorrect > 0 && w.masteryLevel < 2)
      .sort((a, b) => b.timesIncorrect - a.timesIncorrect)
      .slice(0, 10);

    const { currentStreak, longestStreak } = this.calculateStreaks(sessions);

    return {
      totalQuizzesTaken,
      averageScore,
      wordsMasteredCount,
      wordsLearningCount,
      wordsToReview,
      recentSessions: sessions.slice(0, 10),
      currentDailyStreak: currentStreak,
      longestDailyStreak: longestStreak
    };
  }
}
