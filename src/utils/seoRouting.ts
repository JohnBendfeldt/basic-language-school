import seoRouting from '../data/languages/seoRouting.json';
import { isSupportedLanguageId } from '../data/languages';
import { SupportedLanguageId } from '../data/languages/types';

export interface StandaloneSiteMeta {
  origin: string;
  label: string;
  sections: string[];
}

export const BASE_URL = seoRouting.baseUrl;

export const ROOT_HUB_SEO = {
  title: seoRouting.root.title,
  description: seoRouting.root.description,
  canonicalUrl: `${seoRouting.baseUrl}/`,
} as const;

const SLUG_ALIASES: Record<string, SupportedLanguageId> = seoRouting.slugAliases as Record<
  string,
  SupportedLanguageId
>;

const STANDALONE_CANONICAL: Partial<Record<SupportedLanguageId, StandaloneSiteMeta>> =
  seoRouting.standaloneCanonical as Partial<Record<SupportedLanguageId, StandaloneSiteMeta>>;

const hasOwn = (obj: object, key: string): boolean =>
  Object.prototype.hasOwnProperty.call(obj, key);

/**
 * Resolves either a 2-letter language code ("ru", "en", "es") or a friendly
 * full-name route slug ("russian", "english", "french", "mandarin") safely.
 */
export const resolveLanguageSegment = (
  segment?: string | null
): SupportedLanguageId | undefined => {
  if (!segment || typeof segment !== 'string') return undefined;
  const normalized = segment.toLowerCase().trim();
  if (isSupportedLanguageId(normalized)) {
    return normalized;
  }
  if (hasOwn(SLUG_ALIASES, normalized)) {
    const mapped = SLUG_ALIASES[normalized];
    if (isSupportedLanguageId(mapped)) return mapped;
  }
  return undefined;
};

/**
 * Returns standalone sister site metadata when a language has a dedicated
 * primary SEO domain (basicrussian.org, basicenglish.school, basicfrench.org).
 */
export const getStandaloneSiteInfo = (
  langId: SupportedLanguageId
): StandaloneSiteMeta | null => {
  if (hasOwn(STANDALONE_CANONICAL, langId)) {
    return STANDALONE_CANONICAL[langId] || null;
  }
  return null;
};

/**
 * Computes the canonical URL for a language course route, aligning equivalent
 * Russian, English, and French sections to their dedicated standalone domains
 * while keeping hub-unique sections (e.g., grammar) and the 12 hub-only
 * languages self-canonical on basiclanguage.school.
 */
export const getCourseCanonicalUrl = (
  langId: SupportedLanguageId,
  section: string,
  isLanguageEntryRoute = false
): string => {
  const standalone = getStandaloneSiteInfo(langId);
  if (standalone) {
    if (isLanguageEntryRoute) {
      return `${standalone.origin}/`;
    }
    if (standalone.sections.includes(section)) {
      return `${standalone.origin}/${section}`;
    }
  }
  return `${BASE_URL}/learn/${langId}/${section}`;
};

export const getLanguageSlug = (langId: SupportedLanguageId): string => {
  const slugs = seoRouting.languageSlugs as Record<string, string>;
  return hasOwn(slugs, langId) ? slugs[langId] : langId;
};
