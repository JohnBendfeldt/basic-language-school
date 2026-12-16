import { SupportedLanguageId } from '../data/languages/types';
import { resolveLanguageSegment } from './seoRouting';

export type GlobalSection = 'home' | 'about' | 'privacy' | 'terms';
export type CourseSection = 'alphabet' | 'phrases' | 'numbers' | 'time' | 'words' | 'quiz';
export type AlphabetSubTab = 'alphabet' | 'grammar' | 'about';

export const GLOBAL_SECTIONS = new Set<string>(['home', 'about', 'privacy', 'terms']);

const PATH_TO_SECTION: Record<string, string> = {
  '': 'home',
  alphabet: 'alphabet',
  phrases: 'phrases',
  numbers: 'numbers',
  time: 'time',
  words: 'words',
  quiz: 'quiz',
  privacy: 'privacy',
  terms: 'terms',
  about: 'about',
  contact: 'about',
};

const hasOwn = (obj: object, key: string): boolean =>
  Object.prototype.hasOwnProperty.call(obj, key);

export interface ParsedRoute {
  langId?: SupportedLanguageId;
  section: string;
  subTab?: AlphabetSubTab;
  isLanguageEntry?: boolean;
  isRecognized: boolean;
}

export const isGlobalSection = (section: string): boolean => GLOBAL_SECTIONS.has(section);

/**
 * Parses any SPA pathname (root hub, `/learn/:lang/:section`, `/:lang/:section`,
 * friendly slug aliases like `/russian`, `/mandarin`, and legacy root paths like `/quiz`)
 * safely with own-property guards against prototype keys.
 */
export const parseAppPath = (pathname?: string): ParsedRoute => {
  const rawPath =
    pathname !== undefined
      ? pathname
      : typeof window !== 'undefined'
        ? window.location.pathname
        : '/';

  const segments = rawPath.toLowerCase().split('/').filter(Boolean);

  if (segments.length === 0) {
    return { section: 'home', isRecognized: true };
  }

  let langId: SupportedLanguageId | undefined;
  let section = 'home';
  let subTab: AlphabetSubTab | undefined;
  let isLanguageEntry = false;
  let isRecognized = false;

  // Handle /learn/:lang/:section or /learn/:lang (supports ISO codes and full slugs)
  if (segments[0] === 'learn') {
    const resolved = resolveLanguageSegment(segments[1]);
    if (resolved) {
      langId = resolved;
      isRecognized = true;
      if (!segments[2]) {
        section = 'alphabet';
      } else if (segments[2] === 'grammar') {
        section = 'alphabet';
        subTab = 'grammar';
      } else if (segments[2] === 'origins' || segments[2] === 'history') {
        section = 'alphabet';
        subTab = 'about';
      } else if (hasOwn(PATH_TO_SECTION, segments[2]) && !GLOBAL_SECTIONS.has(PATH_TO_SECTION[segments[2]])) {
        section = PATH_TO_SECTION[segments[2]];
      } else if (segments[2] === 'about') {
        // /learn/:lang/about shows that language's origins & story tab rather than global About
        section = 'alphabet';
        subTab = 'about';
      } else if (hasOwn(PATH_TO_SECTION, segments[2])) {
        section = PATH_TO_SECTION[segments[2]];
      } else {
        section = 'alphabet';
      }
    } else if (segments[1] && hasOwn(PATH_TO_SECTION, segments[1])) {
      section = PATH_TO_SECTION[segments[1]];
      isRecognized = true;
    }
  } else {
    const directLang = resolveLanguageSegment(segments[0]);
    if (directLang) {
      langId = directLang;
      isRecognized = true;
      if (!segments[1]) {
        section = 'alphabet';
        isLanguageEntry = true;
      } else if (segments[1] === 'grammar') {
        section = 'alphabet';
        subTab = 'grammar';
      } else if (segments[1] === 'origins' || segments[1] === 'history' || segments[1] === 'about') {
        section = 'alphabet';
        subTab = 'about';
      } else if (hasOwn(PATH_TO_SECTION, segments[1])) {
        section = PATH_TO_SECTION[segments[1]];
      } else {
        section = 'alphabet';
      }
    } else if (hasOwn(PATH_TO_SECTION, segments[0])) {
      section = PATH_TO_SECTION[segments[0]];
      isRecognized = true;
    }
  }

  return { langId, section, subTab, isLanguageEntry, isRecognized };
};

/**
 * Extracts an optional native/base language override from `?from=<lang>` or `?native=<lang>`
 * so learners can share deep links for any of the 210 bidirectional language pairs.
 */
export const getQueryBaseLanguage = (search?: string): SupportedLanguageId | undefined => {
  const rawSearch =
    search !== undefined
      ? search
      : typeof window !== 'undefined'
        ? window.location.search
        : '';
  if (!rawSearch) return undefined;
  try {
    const params = new URLSearchParams(rawSearch);
    const candidate = params.get('from') || params.get('native');
    return resolveLanguageSegment(candidate);
  } catch {
    return undefined;
  }
};

/**
 * Builds the canonical in-app URL path for any navigation target:
 * - Hub (`home`) -> `/`
 * - Global pages (`about`, `privacy`, `terms`) -> `/<section>`
 * - Course sections (`alphabet`, `grammar`, `phrases`, `words`, `numbers`, `time`, `quiz`, `origins`)
 *   -> `/learn/<langId>/<section>`
 */
export const buildSectionPath = (
  section: string,
  langId: SupportedLanguageId,
  subTab?: AlphabetSubTab
): string => {
  if (section === 'home') return '/';
  if (section === 'about' || section === 'privacy' || section === 'terms') {
    return `/${section}`;
  }
  if (section === 'alphabet') {
    if (subTab === 'grammar') return `/learn/${langId}/grammar`;
    if (subTab === 'about') return `/learn/${langId}/origins`;
    return `/learn/${langId}/alphabet`;
  }
  if (section === 'grammar') return `/learn/${langId}/grammar`;
  if (section === 'origins') return `/learn/${langId}/origins`;
  return `/learn/${langId}/${section}`;
};
