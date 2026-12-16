import React, { useState } from 'react';
import {
  FaArrowRight,
  FaBookOpen,
  FaExternalLinkAlt,
  FaGlobe,
  FaHeadphones,
  FaKeyboard,
  FaShieldAlt,
} from 'react-icons/fa';
import { useLanguage } from '../contexts/LanguageContext';
import { SUPPORTED_LANGUAGES } from '../data/languages';
import { SupportedLanguageId } from '../data/languages/types';
import {
  HUB_LANGUAGE_ORDER,
  LANGUAGE_REGION_MAP,
  LanguageRegion,
  REGION_ORDER,
} from '../data/languages/regions';
import { getHubCopy } from '../data/hubTranslations';
import { FlagIcon } from './FlagIcon';
import { getLocalizedLanguageName, getLocalizedRegionName } from '../utils/pageDictionary';
import { getStandaloneSiteInfo } from '../utils/seoRouting';

interface LanguageHubProps {
  onSelectLanguage: (
    langId: SupportedLanguageId,
    section?: 'alphabet' | 'grammar' | 'phrases' | 'quiz'
  ) => void;
}

const LANGUAGE_HIGHLIGHTS: Record<SupportedLanguageId, string> = {
  es: '27 letters (incl. ñ) · Verb conjugations · Studio neural audio',
  fr: '26 letters & nasal vowels · Accent-forgiving quiz · Studio audio',
  de: 'Umlauts & ß · Noun genders & cases · Studio neural audio',
  ru: '33 Cyrillic letters · Phonetic Cyrillic keyboard · Studio audio',
  en: '26 letters & phonics · Everyday & career vocabulary · Studio audio',
  pt: 'Brazilian Portuguese · Diacritics & contractions · Studio audio',
  ja: 'Hiragana & Katakana · Phonetic kana typing · Studio neural audio',
  ko: 'Hangul consonants & vowels · Block builder · Studio neural audio',
  zh: 'Pinyin & 4 tones · Hanzi flashcards · Studio neural audio',
  ar: '28 Arabic letters (RTL) · Phonetic Arabic keyboard · Studio audio',
  hi: 'Devanagari script · Phonetic Hindi keyboard · Studio neural audio',
  tr: '29 letters & vowel harmony · Everyday phrases · Studio neural audio',
  id: 'Bahasa Indonesia · Clean phonetics & grammar · Studio neural audio',
  bn: 'Bengali script · Phonetic Bengali keyboard · Studio neural audio',
  ur: 'Urdu Nastaliq script (RTL) · Phonetic keyboard · Studio audio',
};

const isRtlScript = (langId: SupportedLanguageId): boolean => langId === 'ar' || langId === 'ur';

export const LanguageHub: React.FC<LanguageHubProps> = ({ onSelectLanguage }) => {
  const { baseLanguage, setBaseLanguage, ui } = useLanguage();
  const [selectedRegion, setSelectedRegion] = useState<LanguageRegion>('all');
  const hubCopy = getHubCopy(baseLanguage);
  const englishPassageLang = baseLanguage !== 'en' ? 'en' : undefined;

  const visibleLanguages = HUB_LANGUAGE_ORDER.filter(
    (langId) => selectedRegion === 'all' || LANGUAGE_REGION_MAP[langId] === selectedRegion
  ).map((langId) => SUPPORTED_LANGUAGES[langId]);

  const handleLinkNav = (
    e: React.MouseEvent<HTMLAnchorElement>,
    langId: SupportedLanguageId,
    section: 'alphabet' | 'grammar' | 'phrases' | 'quiz'
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onSelectLanguage(langId, section);
  };

  return (
    <div className="section language-hub-section" data-testid="language-hub">
      <section className="language-hub-hero" aria-labelledby="language-hub-title">
        <div className="hub-hero-badge">
          <FaGlobe aria-hidden="true" />
          <span>{hubCopy.heroBadge}</span>
        </div>
        <h2 id="language-hub-title" className="language-hub-title">
          {hubCopy.heroTitle}
        </h2>
        <p className="language-hub-subtitle">
          {hubCopy.heroSubtitle}
        </p>

        <div className="hub-base-lang-bar">
          <label htmlFor="hub-base-language-select" className="hub-base-lang-label">
            {hubCopy.iSpeakLabel}
          </label>
          <div className="hub-base-lang-select-wrap">
            <FlagIcon lang={baseLanguage} size={20} />
            <select
              id="hub-base-language-select"
              className="hub-base-lang-select"
              value={baseLanguage}
              onChange={(e) => setBaseLanguage(e.target.value as SupportedLanguageId)}
              aria-label={hubCopy.iSpeakAria}
            >
              {HUB_LANGUAGE_ORDER.map((langId) => {
                const meta = SUPPORTED_LANGUAGES[langId];
                const localized = getLocalizedLanguageName(langId, baseLanguage, meta.name);
                const label =
                  localized.toLowerCase() === meta.nativeName.toLowerCase()
                    ? meta.nativeName
                    : `${localized} (${meta.nativeName})`;
                return (
                  <option key={langId} value={langId}>
                    {label}
                  </option>
                );
              })}
            </select>
          </div>
        </div>
      </section>

      <div
        className="hub-region-filters"
        role="group"
        aria-label={hubCopy.filterRegionAria}
      >
        {REGION_ORDER.map((region) => {
          const isActive = selectedRegion === region;
          const label =
            region === 'all'
              ? `${getLocalizedRegionName('all', baseLanguage)} (15)`
              : getLocalizedRegionName(region, baseLanguage);
          return (
            <button
              key={region}
              type="button"
              className={`hub-region-pill ${isActive ? 'active' : ''}`}
              aria-pressed={isActive}
              onClick={() => setSelectedRegion(region)}
            >
              {label}
            </button>
          );
        })}
      </div>

      <section aria-label={hubCopy.coursesGridAria} className="language-hub-grid">
        {visibleLanguages.map((lang) => {
          const localizedName = getLocalizedLanguageName(lang.id, baseLanguage, lang.name);
          const standalone = getStandaloneSiteInfo(lang.id);
          const showNative = localizedName.toLowerCase() !== lang.nativeName.toLowerCase();
          const isNativeSelection = lang.id === baseLanguage;

          return (
            <article
              key={lang.id}
              className={`hub-language-card ${isNativeSelection ? 'is-native-lang' : ''}`}
              data-lang-card={lang.id}
            >
              <a
                href={`/learn/${lang.id}/alphabet`}
                className="hub-card-primary-link"
                onClick={(e) => handleLinkNav(e, lang.id, 'alphabet')}
              >
                <div className="hub-card-header">
                  <span className="hub-card-flag" aria-hidden="true">
                    <FlagIcon lang={lang.id} size={34} />
                  </span>
                  <div className="hub-card-titles">
                    <div className="hub-card-title-row">
                      <h3 className="hub-card-name">{localizedName}</h3>
                      {isNativeSelection && (
                        <span className="hub-native-pill">{hubCopy.yourLanguageBadge}</span>
                      )}
                    </div>
                    {showNative && (
                      <span
                        className="hub-card-native"
                        lang={lang.id}
                        dir={isRtlScript(lang.id) ? 'rtl' : undefined}
                      >
                        {lang.nativeName}
                      </span>
                    )}
                  </div>
                </div>
                <p
                  className="hub-card-desc"
                  lang={englishPassageLang}
                  dir={englishPassageLang ? 'ltr' : undefined}
                >
                  {LANGUAGE_HIGHLIGHTS[lang.id]}
                </p>
                <span className="hub-card-cta">
                  <span>{hubCopy.startCourse(localizedName)}</span>
                  <FaArrowRight className="hub-cta-arrow" aria-hidden="true" />
                </span>
              </a>

              <div className="hub-card-sections" aria-label={`${localizedName} course sections`}>
                <a
                  href={`/learn/${lang.id}/alphabet`}
                  className="hub-section-chip"
                  onClick={(e) => handleLinkNav(e, lang.id, 'alphabet')}
                >
                  {ui?.alphabet || 'Alphabet'}
                </a>
                <a
                  href={`/learn/${lang.id}/grammar`}
                  className="hub-section-chip"
                  onClick={(e) => handleLinkNav(e, lang.id, 'grammar')}
                >
                  {ui?.grammar || 'Grammar'}
                </a>
                <a
                  href={`/learn/${lang.id}/phrases`}
                  className="hub-section-chip"
                  onClick={(e) => handleLinkNav(e, lang.id, 'phrases')}
                >
                  {ui?.basicPhrases || 'Phrases'}
                </a>
                <a
                  href={`/learn/${lang.id}/quiz`}
                  className="hub-section-chip"
                  onClick={(e) => handleLinkNav(e, lang.id, 'quiz')}
                >
                  {ui?.quiz || 'Quiz'}
                </a>
              </div>

              {standalone && (
                <div className="hub-card-standalone">
                  <span>{hubCopy.standaloneAppLabel}</span>{' '}
                  <a
                    href={`${standalone.origin}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hub-standalone-link"
                    lang={englishPassageLang}
                    dir={englishPassageLang ? 'ltr' : undefined}
                  >
                    {standalone.label}
                    <FaExternalLinkAlt aria-hidden="true" className="hub-external-icon" />
                  </a>
                </div>
              )}
            </article>
          );
        })}
      </section>

      <section className="hub-highlights-section" aria-label="Platform features">
        <div className="hub-highlight-card">
          <FaHeadphones className="hub-highlight-icon" aria-hidden="true" />
          <h3>{hubCopy.features.audioTitle}</h3>
          <p>{hubCopy.features.audioDesc}</p>
        </div>
        <div className="hub-highlight-card">
          <FaGlobe className="hub-highlight-icon" aria-hidden="true" />
          <h3>{hubCopy.features.pairsTitle}</h3>
          <p>{hubCopy.features.pairsDesc}</p>
        </div>
        <div className="hub-highlight-card">
          <FaKeyboard className="hub-highlight-icon" aria-hidden="true" />
          <h3>{hubCopy.features.keyboardsTitle}</h3>
          <p>{hubCopy.features.keyboardsDesc}</p>
        </div>
        <div className="hub-highlight-card">
          <FaShieldAlt className="hub-highlight-icon" aria-hidden="true" />
          <h3>{hubCopy.features.privacyTitle}</h3>
          <p>{hubCopy.features.privacyDesc}</p>
        </div>
      </section>

      <section className="hub-guide-note" aria-label="Course structure">
        <FaBookOpen className="hub-guide-icon" aria-hidden="true" />
        <p>{hubCopy.guideNote}</p>
      </section>
    </div>
  );
};

export default LanguageHub;
