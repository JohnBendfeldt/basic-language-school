import { SupportedLanguageId } from '../data/languages/types';
import { isSupportedLanguageId } from '../data/languages';
import { resolveLanguageSegment } from './seoRouting';
import { getQueryBaseLanguage } from './appRouting';

export interface LanguagePair {
  targetLanguage: SupportedLanguageId; // Language the user is learning
  baseLanguage: SupportedLanguageId;   // User's native / UI / reference language
}

/**
 * Detect user's native language from browser / device locale.
 * Checks navigator.languages array, navigator.language, and system preferences.
 */
export const detectDeviceLanguage = (): SupportedLanguageId => {
  if (typeof window === 'undefined') return 'en';

  const locales: string[] = [];
  if (navigator.languages && navigator.languages.length > 0) {
    locales.push(...navigator.languages);
  }
  if (navigator.language) {
    locales.push(navigator.language);
  }
  const legacyUserLang = (navigator as Navigator & { userLanguage?: string }).userLanguage;
  if (legacyUserLang) {
    locales.push(legacyUserLang);
  }

  for (const rawLoc of locales) {
    if (!rawLoc || typeof rawLoc !== 'string') continue;
    const normalized = rawLoc.toLowerCase().trim().replace(/_/g, '-');
    const primary = normalized.split('-')[0];
    // Map legacy ISO 639-1 'in' (Android/Java) to Indonesian ('id')
    const code = primary === 'in' ? 'id' : primary;
    if (isSupportedLanguageId(code)) {
      return code;
    }
  }

  return 'en';
};

/**
 * Determine the initial language pair based on:
 * 1. URL query (`?from=<lang>` / `?native=<lang>`) and URL path (e.g. /learn/es, /russian)
 * 2. Saved localStorage preferences
 * 3. Detected device/browser language
 *
 * Rule: Native language and Target language cannot be the same.
 * Explicit URL targets take precedence: if the URL target matches the
 * resolved base language, adjust baseLanguage so the requested course opens.
 */
export const detectInitialLanguagePair = (): LanguagePair => {
  const deviceLang = detectDeviceLanguage();

  let targetLanguage: SupportedLanguageId | undefined;
  let hasUrlTarget = false;
  let queryBase: SupportedLanguageId | undefined;
  let baseLanguage: SupportedLanguageId = 'en';
  let savedTarget: SupportedLanguageId | undefined;

  // 1. Check URL path for explicit target language & query param for explicit native language
  if (typeof window !== 'undefined') {
    const pathParts = window.location.pathname.toLowerCase().split('/').filter(Boolean);
    for (const part of pathParts) {
      const resolved = resolveLanguageSegment(part);
      if (resolved) {
        targetLanguage = resolved;
        hasUrlTarget = true;
        break;
      }
    }
    queryBase = getQueryBaseLanguage(window.location.search);
  }

  // 2. Check localStorage saved preferences
  if (typeof window !== 'undefined') {
    try {
      const savedBase = localStorage.getItem('basic_language_base_lang');
      if (queryBase) {
        baseLanguage = queryBase;
      } else if (isSupportedLanguageId(savedBase)) {
        baseLanguage = savedBase;
      } else {
        baseLanguage = deviceLang;
      }

      const rawSavedTarget =
        localStorage.getItem('basic_language_target_lang') ||
        localStorage.getItem('basic_language_active_lang');
      if (isSupportedLanguageId(rawSavedTarget)) {
        savedTarget = rawSavedTarget;
      }

      if (!targetLanguage && savedTarget) {
        targetLanguage = savedTarget;
      }
    } catch {
      if (queryBase) {
        baseLanguage = queryBase;
      }
    }
  } else {
    baseLanguage = queryBase || deviceLang;
  }

  // 3. Fallback based on device locale if not set from URL or localStorage
  if (!targetLanguage) {
    targetLanguage = baseLanguage === 'en' ? 'ru' : 'en';
  }

  // 4. Ensure target and base are not identical
  if (targetLanguage === baseLanguage) {
    if (hasUrlTarget) {
      baseLanguage =
        savedTarget && savedTarget !== targetLanguage
          ? savedTarget
          : (targetLanguage === 'en' ? 'es' : 'en');
    } else if (baseLanguage === 'en') {
      targetLanguage = 'es';
    } else {
      targetLanguage = 'en';
    }
  }

  return { targetLanguage, baseLanguage };
};
