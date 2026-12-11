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
import { FlagIcon } from './FlagIcon';
import { LANGUAGE_REGION_MAP, LanguageRegion } from './LanguageSwitcher';
import { getLocalizedLanguageName, getLocalizedRegionName } from '../utils/pageDictionary';
import { getStandaloneSiteInfo } from '../utils/seoRouting';

interface LanguageHubProps {
  onSelectLanguage: (
    langId: SupportedLanguageId,
    section?: 'alphabet' | 'grammar' | 'phrases' | 'quiz'
  ) => void;
}

const HUB_LANGUAGE_ORDER: SupportedLanguageId[] = [
  'es',
  'fr',
  'de',
  'ru',
  'en',
  'pt',
  'ja',
  'ko',
  'zh',
  'ar',
  'hi',
  'tr',
  'id',
  'bn',
  'ur',
];

const REGION_ORDER: LanguageRegion[] = [
  'all',
  'romance',
  'germanic',
  'slavic-eurasian',
  'east-asian',
  'south-asian',
  'middle-eastern',
];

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
          <span>15 Languages · 210 Bidirectional Pairs · 100% Free &amp; Ad-Free</span>
        </div>
        <h2 id="language-hub-title" className="language-hub-title">
          Choose a language to start learning
        </h2>
        <p className="language-hub-subtitle">
          Interactive alphabets, grammar flashcards, essential phrases, numbers, and spaced-repetition quizzes with native studio neural audio — online or offline.
        </p>

        <div className="hub-base-lang-bar">
          <label htmlFor="hub-base-language-select" className="hub-base-lang-label">
            I speak:
          </label>
          <div className="hub-base-lang-select-wrap">
            <FlagIcon lang={baseLanguage} size={20} />
            <select
              id="hub-base-language-select"
              className="hub-base-lang-select"
              value={baseLanguage}
              onChange={(e) => setBaseLanguage(e.target.value as SupportedLanguageId)}
              aria-label="Select your native language"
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
        aria-label="Filter languages by region"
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

      <section aria-label="15 language courses" className="language-hub-grid">
        {visibleLanguages.map((lang) => {
          const localizedName = getLocalizedLanguageName(lang.id, baseLanguage, lang.name);
          const standalone = getStandaloneSiteInfo(lang.id);
          const showNative = localizedName.toLowerCase() !== lang.nativeName.toLowerCase();

          return (
            <article
              key={lang.id}
              className="hub-language-card"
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
                    <h3 className="hub-card-name">{localizedName}</h3>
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
                <p className="hub-card-desc">{LANGUAGE_HIGHLIGHTS[lang.id]}</p>
                <span className="hub-card-cta">
                  <span>Start {localizedName}</span>
                  <FaArrowRight aria-hidden="true" />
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
                  <span>Standalone app:</span>{' '}
                  <a
                    href={`${standalone.origin}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hub-standalone-link"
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
          <h3>Studio Neural Audio</h3>
          <p>Native pronunciation for every letter, phrase, and word — downloadable for offline study.</p>
        </div>
        <div className="hub-highlight-card">
          <FaGlobe className="hub-highlight-icon" aria-hidden="true" />
          <h3>210 Language Pairs</h3>
          <p>Learn any of the 15 languages from your own native language without needing English first.</p>
        </div>
        <div className="hub-highlight-card">
          <FaKeyboard className="hub-highlight-icon" aria-hidden="true" />
          <h3>Phonetic Keyboards</h3>
          <p>Type Cyrillic, Arabic, Hindi, Bengali, Urdu, Hangul, Kana, and Pinyin effortlessly.</p>
        </div>
        <div className="hub-highlight-card">
          <FaShieldAlt className="hub-highlight-icon" aria-hidden="true" />
          <h3>Free &amp; Privacy-First</h3>
          <p>No ads, no paywalls, and no account required — with optional cross-device progress sync.</p>
        </div>
      </section>

      <section className="hub-guide-note" aria-label="Course structure">
        <FaBookOpen className="hub-guide-icon" aria-hidden="true" />
        <p>
          Every course includes interactive alphabet &amp; script charts, grammar flashcards, everyday phrases, numbers &amp; time, high-frequency vocabulary, and adaptive spaced-repetition quizzes.
        </p>
      </section>
    </div>
  );
};

export default LanguageHub;
