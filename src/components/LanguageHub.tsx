import React, { useState, useRef } from 'react';
import {
  FaArrowRight,
  FaBookOpen,
  FaExternalLinkAlt,
  FaGlobe,
  FaHeadphones,
  FaKeyboard,
  FaShieldAlt,
  FaTimes,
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
import { getLocalizedCourseHighlight, getNativePickerCopy } from '../data/hubLanguageHighlights';
import { FlagIcon } from './FlagIcon';
import { getLocalizedLanguageName, getLocalizedRegionName } from '../utils/pageDictionary';
import { getStandaloneSiteInfo } from '../utils/seoRouting';
import { useModalAccessibility } from '../hooks/useModalAccessibility';

type HubTargetSection = 'alphabet' | 'grammar' | 'phrases' | 'quiz';

interface LanguageHubProps {
  onSelectLanguage: (
    langId: SupportedLanguageId,
    section?: HubTargetSection,
    baseLangOverride?: SupportedLanguageId
  ) => void;
}

const isRtlScript = (langId: SupportedLanguageId): boolean => langId === 'ar' || langId === 'ur';

export const LanguageHub: React.FC<LanguageHubProps> = ({ onSelectLanguage }) => {
  const { baseLanguage, setBaseLanguage, ui } = useLanguage();
  const [selectedRegion, setSelectedRegion] = useState<LanguageRegion>('all');
  const [pendingNativeCourse, setPendingNativeCourse] = useState<{
    langId: SupportedLanguageId;
    section: HubTargetSection;
  } | null>(null);
  const nativeModalRef = useRef<HTMLDivElement>(null);

  const hubCopy = getHubCopy(baseLanguage);
  const nativePickerCopy = getNativePickerCopy(baseLanguage);
  const englishPassageLang = baseLanguage !== 'en' ? 'en' : undefined;

  useModalAccessibility({
    isOpen: Boolean(pendingNativeCourse),
    onClose: () => setPendingNativeCourse(null),
    modalRef: nativeModalRef,
  });

  const visibleLanguages = HUB_LANGUAGE_ORDER.filter(
    (langId) => selectedRegion === 'all' || LANGUAGE_REGION_MAP[langId] === selectedRegion
  ).map((langId) => SUPPORTED_LANGUAGES[langId]);

  const handleLinkNav = (
    e: React.MouseEvent<HTMLAnchorElement>,
    langId: SupportedLanguageId,
    section: HubTargetSection
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (langId === baseLanguage) {
      setPendingNativeCourse({ langId, section });
      return;
    }
    onSelectLanguage(langId, section);
  };

  const handleConfirmNativeBase = (chosenBase: SupportedLanguageId) => {
    if (!pendingNativeCourse) return;
    const { langId, section } = pendingNativeCourse;
    setPendingNativeCourse(null);
    onSelectLanguage(langId, section, chosenBase);
  };

  const pendingTargetMeta = pendingNativeCourse ? SUPPORTED_LANGUAGES[pendingNativeCourse.langId] : null;
  const pendingTargetLocalized = pendingTargetMeta
    ? getLocalizedLanguageName(pendingTargetMeta.id, baseLanguage, pendingTargetMeta.name)
    : '';
  const currentBaseMeta = SUPPORTED_LANGUAGES[baseLanguage];
  const currentBaseLocalized = getLocalizedLanguageName(baseLanguage, baseLanguage, currentBaseMeta.name);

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
          const highlightText = getLocalizedCourseHighlight(lang.id, baseLanguage);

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
                <p className="hub-card-desc">
                  {highlightText}
                </p>
                <span className="hub-card-cta">
                  <span>
                    {isNativeSelection
                      ? nativePickerCopy.cardCta(localizedName)
                      : hubCopy.startCourse(localizedName)}
                  </span>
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

      {pendingNativeCourse && pendingTargetMeta && (
        <div
          className="hub-native-modal-overlay"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPendingNativeCourse(null);
          }}
        >
          <div
            ref={nativeModalRef}
            className="hub-native-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="hub-native-picker-title"
            aria-describedby="hub-native-picker-desc"
          >
            <div className="hub-native-modal-header">
              <div className="hub-native-modal-title-group">
                <FlagIcon lang={pendingTargetMeta.id} size={28} />
                <h3 id="hub-native-picker-title" className="hub-native-modal-title">
                  {nativePickerCopy.modalTitle(pendingTargetLocalized)}
                </h3>
              </div>
              <button
                type="button"
                className="hub-native-modal-close"
                onClick={() => setPendingNativeCourse(null)}
                aria-label={nativePickerCopy.closeLabel}
              >
                <FaTimes aria-hidden="true" />
              </button>
            </div>
            <p id="hub-native-picker-desc" className="hub-native-modal-desc">
              {nativePickerCopy.modalDesc(currentBaseLocalized, pendingTargetLocalized)}
            </p>
            <div className="hub-native-lang-grid" role="group" aria-label={nativePickerCopy.modalTitle(pendingTargetLocalized)}>
              {HUB_LANGUAGE_ORDER.filter((id) => id !== pendingNativeCourse.langId).map((candId) => {
                const cand = SUPPORTED_LANGUAGES[candId];
                const candLocalized = getLocalizedLanguageName(candId, baseLanguage, cand.name);
                const showSub = candLocalized.toLowerCase() !== cand.nativeName.toLowerCase();
                return (
                  <button
                    key={candId}
                    type="button"
                    className="hub-native-lang-btn"
                    onClick={() => handleConfirmNativeBase(candId)}
                  >
                    <FlagIcon lang={candId} size={22} />
                    <span className="hub-native-lang-labels">
                      <span className="hub-native-lang-primary" lang={candId} dir={isRtlScript(candId) ? 'rtl' : undefined}>
                        {cand.nativeName}
                      </span>
                      {showSub && <span className="hub-native-lang-secondary">{candLocalized}</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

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
