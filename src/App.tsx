import React, { useState, useEffect, useCallback } from 'react';
import './App.css';
import Alphabet from './components/Alphabet';
import Phrases from './components/Phrases';
import Navigation from './components/Navigation';
import NumbersAndTime from './components/NumbersAndTime';
import Quiz from './components/Quiz';
import BottomNavigation from './components/BottomNavigation';
import UserMenu from './components/UserMenu';
import LanguageSwitcher from './components/LanguageSwitcher';
import VoiceSpeedControl from './components/VoiceSpeedControl';
import PrivacyPolicy from './components/PrivacyPolicy';
import TermsOfService from './components/TermsOfService';
import About from './components/About';
import MobileDrawer from './components/MobileDrawer';
import AppEmblem from './components/AppEmblem';
import SearchModal from './components/SearchModal';
import OfflineAudioModal from './components/OfflineAudioModal';
import LanguageHub from './components/LanguageHub';
import ErrorBoundary from './components/ErrorBoundary';
import { SearchResultItem } from './utils/searchEngine';
import { FaBars, FaCheckCircle, FaCloudDownloadAlt, FaExternalLinkAlt, FaSearch } from 'react-icons/fa';
import { initVoices, cancelAllSpeech } from './utils/speech';
import {
  getVerifiedOfflineLanguages,
  readStoredDownloadedLanguages,
  subscribeOfflineAudioChanges,
} from './services/offlineAudioService';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { AuthProvider } from './contexts/AuthContext';
import { getLanguageMeta } from './data/languages';
import { SupportedLanguageId } from './data/languages/types';
import { getHubCopy } from './data/hubTranslations';
import { getPageContent, getLocalizedAppName, getComponentChrome } from './utils/pageDictionary';
import {
  ROOT_HUB_SEO,
  getCourseCanonicalUrl,
  getStandaloneSiteInfo,
} from './utils/seoRouting';
import {
  AlphabetSubTab,
  ParsedRoute,
  buildSectionPath,
  isGlobalSection,
  parseAppPath,
} from './utils/appRouting';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void> | void;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const OFFLINE_BTN_TITLES: Record<SupportedLanguageId, { download: string; ready: string }> = {
  en: { download: 'Download Offline Audio Courses', ready: 'Offline Audio Ready — Manage Courses' },
  es: { download: 'Descargar cursos de audio sin conexión', ready: 'Audio sin conexión listo — Gestionar' },
  fr: { download: 'Télécharger les cours audio hors ligne', ready: 'Audio hors ligne prêt — Gérer' },
  de: { download: 'Offline-Audiokurse herunterladen', ready: 'Offline-Audio bereit — Verwalten' },
  pt: { download: 'Baixar cursos de áudio offline', ready: 'Áudio offline pronto — Gerenciar' },
  ru: { download: 'Скачать офлайн-аудиокурсы', ready: 'Офлайн-аудио готово — Управление' },
  id: { download: 'Unduh Kursus Audio Offline', ready: 'Audio Offline Siap — Kelola' },
  tr: { download: 'Çevrimdışı Ses Kurslarını İndir', ready: 'Çevrimdışı Ses Hazır — Yönet' },
  zh: { download: '下载离线语音课程', ready: '离线语音已就绪 — 管理课程' },
  ja: { download: 'オフライン音声コースをダウンロード', ready: 'オフライン音声準備完了 — 管理' },
  ko: { download: '오프라인 오디오 코스 다운로드', ready: '오프라인 오디오 준비됨 — 관리' },
  hi: { download: 'ऑफ़लाइन ऑडियो कोर्स डाउनलोड करें', ready: 'ऑफ़लाइन ऑडियो तैयार — प्रबंधित करें' },
  ar: { download: 'تنزيل دورات الصوت دون اتصال', ready: 'الصوت دون اتصال جاهز — إدارة' },
  bn: { download: 'অফলাইন অডিও কোর্স ডাউনলোড করুন', ready: 'অফলাইন অডিও প্রস্তুত — পরিচালনা' },
  ur: { download: 'آف لائن آڈیو کورسز ڈاؤن لوڈ کریں', ready: 'آف لائن آڈیو تیار — انتظام کریں' },
};

const SKIP_LINK_LABELS: Record<SupportedLanguageId, string> = {
  en: 'Skip to main content',
  es: 'Saltar al contenido principal',
  fr: 'Aller au contenu principal',
  de: 'Zum Hauptinhalt springen',
  pt: 'Pular para o conteúdo principal',
  ru: 'Перейти к основному содержимому',
  id: 'Lewati ke konten utama',
  tr: 'Ana içeriğe geç',
  zh: '跳转到主要内容',
  ja: 'メインコンテンツへスキップ',
  ko: '본문으로 건너뛰기',
  hi: 'मुख्य सामग्री पर जाएँ',
  ar: 'تخطَّ إلى المحتوى الرئيسي',
  bn: 'মূল বিষয়বস্তুতে যান',
  ur: 'مرکزی مواد پر جائیں',
};

const pauseAllMedia = () => {
  cancelAllSpeech();
  if (typeof document !== 'undefined') {
    document.querySelectorAll('audio').forEach((audio) => {
      try {
        audio.pause();
      } catch (e) {
        console.warn('Error pausing audio:', e);
      }
    });
  }
};

const AppContent: React.FC = () => {
  const { currentLanguage, currentMeta, setLanguage, setLanguagePair, baseLanguage, ui } = useLanguage();
  const [initialRoute] = useState<ParsedRoute>(() => parseAppPath());
  const [activeSection, setActiveSection] = useState<string>(() => initialRoute.section);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isOfflineModalOpen, setIsOfflineModalOpen] = useState(false);
  const [offlineModalFromInstall, setOfflineModalFromInstall] = useState(false);
  const [downloadedOfflineLangs, setDownloadedOfflineLangs] = useState<Set<SupportedLanguageId>>(
    () => new Set(readStoredDownloadedLanguages())
  );
  const [alphabetSubTab, setAlphabetSubTab] = useState<AlphabetSubTab>(
    () => initialRoute.subTab || 'alphabet'
  );
  const [grammarInitialTab, setGrammarInitialTab] = useState<'flashcards' | 'gender' | 'verbs' | 'descriptions'>('flashcards');

  // Platform-aware search shortcut (⌘K on macOS/iOS, Ctrl K on Windows/Linux)
  const [searchShortcut, setSearchShortcut] = useState({
    kbd: '⌘K',
    title: 'Search concepts (⌘K)',
  });

  useEffect(() => {
    if (typeof navigator !== 'undefined') {
      const isMac = (
        /Mac|iPhone|iPod|iPad/i.test(navigator.platform || '') ||
        /Mac OS X/i.test(navigator.userAgent || '')
      );
      if (!isMac) {
        setSearchShortcut({
          kbd: 'Ctrl K',
          title: 'Search concepts (Ctrl+K)',
        });
      }
    }
  }, []);

  // Listen for Cmd+K or Ctrl+K to toggle Search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Update SEO Title & Meta tags dynamically per language, section, and sub-tab
  const updateMeta = useCallback((section: string, subTab: AlphabetSubTab) => {
    const applyHeadMeta = (title: string, description: string, canonicalUrl: string) => {
      document.title = title;

      const descTag = document.querySelector('meta[name="description"]');
      if (descTag) descTag.setAttribute('content', description);

      const ogTitle = document.querySelector('meta[property="og:title"]');
      if (ogTitle) ogTitle.setAttribute('content', title);

      const ogDesc = document.querySelector('meta[property="og:description"]');
      if (ogDesc) ogDesc.setAttribute('content', description);

      const ogUrl = document.querySelector('meta[property="og:url"]');
      if (ogUrl) ogUrl.setAttribute('content', canonicalUrl);

      const twitterTitle = document.querySelector('meta[name="twitter:title"]');
      if (twitterTitle) twitterTitle.setAttribute('content', title);

      const twitterDesc = document.querySelector('meta[name="twitter:description"]');
      if (twitterDesc) twitterDesc.setAttribute('content', description);

      const canonical = document.querySelector('link[rel="canonical"]');
      if (canonical) canonical.setAttribute('href', canonicalUrl);
    };

    if (section === 'home') {
      applyHeadMeta(ROOT_HUB_SEO.title, ROOT_HUB_SEO.description, ROOT_HUB_SEO.canonicalUrl);
      return;
    }

    const chromeCopy = getComponentChrome(baseLanguage);
    if (section === 'about' || section === 'privacy' || section === 'terms') {
      const legalMetaMap: Record<string, { title: string; description: string }> = {
        about: {
          title: `${chromeCopy.aboutContact || 'About & Contact'} | Basic Language School`,
          description:
            'Learn about Basic Language School — a free, privacy-friendly platform for learning 15 world languages across 210 bidirectional pairs with studio neural audio.',
        },
        privacy: {
          title: `${chromeCopy.privacyPolicy || 'Privacy Policy'} | Basic Language School`,
          description:
            'Privacy Policy for Basic Language School (basiclanguage.school). Learn how we protect your privacy, quiz progress, and account information.',
        },
        terms: {
          title: `${chromeCopy.termsOfService || 'Terms of Service'} | Basic Language School`,
          description:
            'Terms of Service for Basic Language School (basiclanguage.school). Free language learning platform terms and guidelines.',
        },
      };
      const legal = legalMetaMap[section];
      applyHeadMeta(legal.title, legal.description, `https://basiclanguage.school/${section}`);
      return;
    }

    const currentPath =
      typeof window !== 'undefined'
        ? window.location.pathname.toLowerCase().replace(/\/+$/, '') || '/'
        : '/';
    const parsedRoute = parseAppPath(currentPath);
    const isGrammarRoute =
      section === 'alphabet' &&
      (subTab === 'grammar' || currentPath.endsWith('/grammar'));
    const isLanguageAboutSubTab = section === 'alphabet' && subTab === 'about';
    const effectiveSection = isGrammarRoute ? 'grammar' : section;
    const safeSection = Object.prototype.hasOwnProperty.call(currentMeta.seo, effectiveSection)
      ? effectiveSection
      : 'alphabet';
    const seoInfo = currentMeta.seo[safeSection] || currentMeta.seo.alphabet;

    if (seoInfo) {
      const canonicalUrl = getCourseCanonicalUrl(
        currentLanguage,
        safeSection,
        Boolean(parsedRoute.isLanguageEntry && !isGrammarRoute)
      );
      const pageTitle = isLanguageAboutSubTab
        ? `About ${currentMeta.name} & History | ${currentMeta.appName || 'Basic Language School'}`
        : seoInfo.title;
      applyHeadMeta(pageTitle, seoInfo.description, canonicalUrl);
    }
  }, [currentLanguage, currentMeta, baseLanguage]);

  // Keep head metadata cleanly synchronized with route & language state (single owner, no stale closures)
  useEffect(() => {
    updateMeta(activeSection, alphabetSubTab);
  }, [activeSection, alphabetSubTab, updateMeta]);

  // Handle browser back/forward buttons cleanly (LanguageProvider syncs pair; App syncs section/subTab)
  useEffect(() => {
    const onPopState = () => {
      const parsed = parseAppPath();
      setActiveSection(parsed.section);
      if (parsed.subTab) {
        setAlphabetSubTab(parsed.subTab);
      } else if (parsed.section === 'alphabet') {
        setAlphabetSubTab('alphabet');
      }
      window.scrollTo(0, 0);
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Keep downloaded offline audio status synchronized across modals & header
  useEffect(() => {
    let active = true;
    getVerifiedOfflineLanguages()
      .then((verified) => {
        if (active) setDownloadedOfflineLangs(verified);
      })
      .catch(() => {});

    const unsubscribe = subscribeOfflineAudioChanges(() => {
      if (active) {
        setDownloadedOfflineLangs(new Set(readStoredDownloadedLanguages()));
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Handle PWA installation prompt
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setInstallPrompt(null);
      setOfflineModalFromInstall(true);
      setIsOfflineModalOpen(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  // Initialize Speech Synthesis fallback voices asynchronously without blocking UI render
  useEffect(() => {
    initVoices().catch((err) => {
      console.error('Failed to initialize speech:', err);
    });
  }, []);

  const handleInstallClick = () => {
    setIsDrawerOpen(false);
    if (!installPrompt) {
      setOfflineModalFromInstall(true);
      setIsOfflineModalOpen(true);
      return;
    }
    installPrompt.prompt();
    Promise.resolve(installPrompt.userChoice)
      .then((choice) => {
        setInstallPrompt(null);
        if (!choice || choice.outcome !== 'dismissed') {
          setOfflineModalFromInstall(true);
          setIsOfflineModalOpen(true);
        }
      })
      .catch(() => {
        setInstallPrompt(null);
      });
  };

  const handleSectionChange = (section: string, subTabOverride?: AlphabetSubTab) => {
    pauseAllMedia();

    const nextSubTab: AlphabetSubTab =
      section === 'alphabet' ? subTabOverride || 'alphabet' : alphabetSubTab;
    const newPath = buildSectionPath(
      section,
      currentLanguage,
      section === 'alphabet' ? nextSubTab : undefined
    );

    if (window.location.pathname !== newPath) {
      window.history.pushState({ section, lang: currentLanguage, subTab: nextSubTab }, '', newPath);
    }

    if (section === 'alphabet') {
      setAlphabetSubTab(nextSubTab);
    }
    setActiveSection(section);
    window.scrollTo(0, 0);
  };

  const handleAlphabetSubTabChange = (tab: AlphabetSubTab) => {
    const newPath = buildSectionPath('alphabet', currentLanguage, tab);
    if (window.location.pathname !== newPath) {
      window.history.pushState({ section: 'alphabet', lang: currentLanguage, subTab: tab }, '', newPath);
    }
    setAlphabetSubTab(tab);
  };

  const handleSearchResultSelect = (result: SearchResultItem) => {
    setIsSearchOpen(false);
    if (result.section === 'alphabet' && result.grammarTab) {
      setGrammarInitialTab(result.grammarTab);
      handleSectionChange('alphabet', 'grammar');
    } else if (result.section === 'alphabet') {
      handleSectionChange('alphabet', 'alphabet');
    } else {
      handleSectionChange(result.section);
    }
  };

  const handleLanguageChange = (newLangId: SupportedLanguageId) => {
    if (newLangId !== currentLanguage) {
      setLanguage(newLangId);
    }

    const fromGlobalPage = isGlobalSection(activeSection);
    let targetSection = fromGlobalPage ? 'alphabet' : activeSection;
    if (targetSection === 'time' && !getLanguageMeta(newLangId).hasTimeGuide) {
      targetSection = 'numbers';
    }
    const nextSubTab: AlphabetSubTab = fromGlobalPage ? 'alphabet' : alphabetSubTab;
    const newPath = buildSectionPath(
      targetSection,
      newLangId,
      targetSection === 'alphabet' ? nextSubTab : undefined
    );

    if (window.location.pathname !== newPath) {
      window.history.pushState({ section: targetSection, lang: newLangId, subTab: nextSubTab }, '', newPath);
    }
    if (fromGlobalPage || targetSection !== activeSection) {
      setAlphabetSubTab(nextSubTab);
      setActiveSection(targetSection);
    }
    window.scrollTo(0, 0);
  };

  const handleSelectLanguageFromHub = (
    langId: SupportedLanguageId,
    section: 'alphabet' | 'grammar' | 'phrases' | 'words' | 'numbers' | 'time' | 'quiz' = 'alphabet',
    baseLangOverride?: SupportedLanguageId
  ) => {
    pauseAllMedia();

    if (baseLangOverride && baseLangOverride !== langId) {
      setLanguagePair(baseLangOverride, langId);
    } else if (langId !== currentLanguage) {
      setLanguage(langId);
    }

    const nextActiveSection = section === 'grammar' ? 'alphabet' : section;
    const nextSubTab: AlphabetSubTab = section === 'grammar' ? 'grammar' : 'alphabet';
    setAlphabetSubTab(nextSubTab);

    const newPath = buildSectionPath(nextActiveSection, langId, nextSubTab);
    if (window.location.pathname !== newPath) {
      window.history.pushState({ section: nextActiveSection, lang: langId, subTab: nextSubTab }, '', newPath);
    }
    setActiveSection(nextActiveSection);
    window.scrollTo(0, 0);
  };

  const renderActiveSection = () => {
    const getSectionTitle = (sectionType: 'phrases' | 'words' | 'numbers' | 'time') => {
      if (baseLanguage === 'en') {
        if (sectionType === 'phrases') return `${currentMeta.name} Essential Phrases`;
        if (sectionType === 'words') return `Common ${currentMeta.name} Words & Vocabulary`;
        if (sectionType === 'numbers') return `${currentMeta.name} Numbers`;
        return `${currentMeta.name} Time Expressions`;
      }
      return getPageContent(sectionType, currentLanguage, baseLanguage).title;
    };

    switch (activeSection) {
      case 'home':
        return <LanguageHub onSelectLanguage={handleSelectLanguageFromHub} />;
      case 'alphabet':
        return (
          <Alphabet
            data={currentMeta.data.alphabet}
            initialSubTab={alphabetSubTab}
            grammarInitialTab={grammarInitialTab}
            onSubTabChange={handleAlphabetSubTabChange}
          />
        );
      case 'phrases':
        return (
          <Phrases
            data={currentMeta.data.basicPhrases}
            title={getSectionTitle('phrases')}
            contentType="phrases"
          />
        );
      case 'numbers':
      case 'time':
        return (
          <NumbersAndTime
            numbersData={currentMeta.data.numbers}
            timeData={currentMeta.data.time || []}
            activeTab={activeSection === 'time' ? 'time' : 'numbers'}
            onTabChange={(tab) => handleSectionChange(tab)}
          />
        );
      case 'words':
        return (
          <Phrases
            data={currentMeta.data.commonWords}
            title={getSectionTitle('words')}
            contentType="words"
          />
        );
      case 'quiz':
        return (
          <Quiz
            key={`${currentLanguage}-${baseLanguage}`}
            data={{
              alphabet: currentMeta.data.alphabet.map(item => ({
                character: item.letter,
                pronunciation: item.pronunciation,
                example: item.example,
                russianWord: item.russianWord || item.word
              })),
              basicPhrases: currentMeta.data.basicPhrases,
              numbers: currentMeta.data.numbers,
              commonWords: currentMeta.data.commonWords,
              time: currentMeta.data.time || []
            }}
          />
        );
      case 'privacy':
        return <PrivacyPolicy onNavigate={handleSectionChange} />;
      case 'terms':
        return <TermsOfService onNavigate={handleSectionChange} />;
      case 'about':
        return <About onNavigate={handleSectionChange} />;
      default:
        return <LanguageHub onSelectLanguage={handleSelectLanguageFromHub} />;
    }
  };

  const isHubView = activeSection === 'home';
  const isCourseView = !isGlobalSection(activeSection);
  const chrome = getComponentChrome(baseLanguage);
  const hubCopy = getHubCopy(baseLanguage);
  const localizedAppName = getLocalizedAppName(currentLanguage, baseLanguage, currentMeta.appName);
  const headerBrandTitle = isHubView ? 'Basic Language School' : localizedAppName;
  const isActivePairOfflineReady =
    downloadedOfflineLangs.has(currentLanguage) && downloadedOfflineLangs.has(baseLanguage);
  const offlineBtnCopy = OFFLINE_BTN_TITLES[baseLanguage] || OFFLINE_BTN_TITLES.en;
  const offlineBtnLabel = isActivePairOfflineReady ? offlineBtnCopy.ready : offlineBtnCopy.download;
  const standaloneSite = isCourseView ? getStandaloneSiteInfo(currentLanguage) : null;
  const standaloneHref = standaloneSite
    ? activeSection === 'alphabet' && alphabetSubTab !== 'alphabet'
      ? `${standaloneSite.origin}/`
      : standaloneSite.sections.includes(activeSection)
        ? `${standaloneSite.origin}/${activeSection}`
        : `${standaloneSite.origin}/`
    : null;

  const skipLabel = SKIP_LINK_LABELS[baseLanguage] || ui?.skipToContent || 'Skip to main content';

  return (
    <div className="app" data-target-lang={currentLanguage} data-base-lang={baseLanguage} data-view={isHubView ? 'hub' : 'course'}>
      <a href="#main-content" className="skip-link">
        {skipLabel}
      </a>
      <header>
        <div className="header-content">
          <h1
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                handleSectionChange(isHubView ? 'home' : 'alphabet', 'alphabet');
              }
            }}
          >
            <button
              type="button"
              className="brand-home-button"
              onClick={() => handleSectionChange(isHubView ? 'home' : 'alphabet', 'alphabet')}
              title={isHubView ? 'Basic Language School — 15 Languages' : `Return to ${localizedAppName} lessons`}
            >
              <AppEmblem language={isHubView ? 'hub' : currentLanguage} decorative />
              <span>{headerBrandTitle}</span>
            </button>
          </h1>

          {/* Desktop Actions: Spacious row on wider screens */}
          <div className="header-actions desktop-header-actions">
            {/* Quick Concept & Word Search */}
            <button
              type="button"
              className="header-search-btn"
              onClick={() => setIsSearchOpen(true)}
              title={chrome.searchTitle || searchShortcut.title}
            >
              <FaSearch className="search-btn-icon" aria-hidden="true" />
              <span className="search-btn-label">{chrome.search || 'Search'}</span>{' '}
              <kbd className="search-btn-kbd">{searchShortcut.kbd}</kbd>
            </button>

            {/* Playback speed selector (.50x to 1.25x) */}
            <VoiceSpeedControl />

            {/* Duolingo-style language switcher */}
            <LanguageSwitcher onLanguageChange={handleLanguageChange} />

            {/* Offline Audio Course Downloader */}
            <button
              type="button"
              data-testid="header-offline-btn"
              className={`header-offline-btn ${isActivePairOfflineReady ? 'offline-ready' : ''}`}
              onClick={() => {
                setOfflineModalFromInstall(false);
                setIsOfflineModalOpen(true);
              }}
              aria-label={offlineBtnLabel}
              title={offlineBtnLabel}
            >
              {isActivePairOfflineReady ? <FaCheckCircle aria-hidden="true" /> : <FaCloudDownloadAlt aria-hidden="true" />}
            </button>

            {installPrompt && (
              <button type="button" onClick={handleInstallClick} className="install-button">
                {chrome.installApp}
              </button>
            )}
            <UserMenu onNavigate={handleSectionChange} />
          </div>

          {/* Mobile Actions: Clean, uncluttered, thumb-friendly */}
          <div className="header-actions mobile-header-actions">
            <button
              type="button"
              className="mobile-search-btn"
              onClick={() => setIsSearchOpen(true)}
              aria-label={chrome.searchTitle || searchShortcut.title}
              title={chrome.search || 'Search'}
            >
              <FaSearch aria-hidden="true" />
            </button>
            <LanguageSwitcher onLanguageChange={handleLanguageChange} />
            <button
              type="button"
              className="mobile-hamburger-btn"
              onClick={() => setIsDrawerOpen(true)}
              aria-label="Open settings and menu"
              title="Menu"
            >
              <FaBars aria-hidden="true" />
            </button>
          </div>
        </div>

        {!isHubView && (
          <Navigation
            activeSection={activeSection}
            setActiveSection={handleSectionChange}
            isOpen={false}
            onGoHome={() => handleSectionChange('home')}
          />
        )}

        {/* Mobile Pull-out Drawer Menu */}
        <MobileDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          onNavigate={handleSectionChange}
          onLanguageChange={handleLanguageChange}
          onOpenSearch={() => setIsSearchOpen(true)}
          onOpenOfflineAudio={() => {
            setOfflineModalFromInstall(false);
            setIsOfflineModalOpen(true);
          }}
          installPrompt={installPrompt}
          onInstallClick={handleInstallClick}
        />
      </header>

      <main id="main-content" tabIndex={-1}>
        {renderActiveSection()}
        {standaloneSite && standaloneHref && (
          <aside className="course-standalone-companion" aria-label={hubCopy.standaloneAppLabel}>
            <span>{hubCopy.standaloneBannerPrefix}</span>{' '}
            <a
              href={standaloneHref}
              target="_blank"
              rel="noopener noreferrer"
              className="course-standalone-link"
              lang={baseLanguage !== 'en' ? 'en' : undefined}
              dir={baseLanguage !== 'en' ? 'ltr' : undefined}
            >
              {hubCopy.standaloneBannerCta(standaloneSite.label)}
              <FaExternalLinkAlt aria-hidden="true" className="hub-external-icon" />
            </a>
          </aside>
        )}
      </main>

      {!isHubView && (
        <BottomNavigation
          activeSection={activeSection}
          setActiveSection={handleSectionChange}
        />
      )}

      {/* Global Concept & Vocabulary Search Modal */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectResult={handleSearchResultSelect}
        appData={currentMeta.data}
      />

      {/* Offline Audio Course Downloader Modal */}
      <OfflineAudioModal
        isOpen={isOfflineModalOpen}
        onClose={() => setIsOfflineModalOpen(false)}
        openedFromInstall={offlineModalFromInstall}
      />

      <footer>
        {isCourseView ? (
          <p className="footer-lesson-links" lang={baseLanguage !== 'en' ? 'en' : undefined} dir={baseLanguage !== 'en' ? 'ltr' : undefined}>
            {(['alphabet', 'grammar', 'phrases', 'words', 'numbers', ...(currentMeta.hasTimeGuide ? ['time'] : []), 'quiz'] as const).map(
              (sec, idx) => {
                const isStandaloneSec = Boolean(standaloneSite && standaloneSite.sections.includes(sec));
                const href = isStandaloneSec && standaloneSite
                  ? `${standaloneSite.origin}/${sec}`
                  : `/learn/${currentLanguage}/${sec}`;
                const label = `${currentMeta.name} ${sec.charAt(0).toUpperCase() + sec.slice(1)}`;
                return (
                  <React.Fragment key={sec}>
                    {idx > 0 && ' · '}
                    {isStandaloneSec ? (
                      <a href={href} target="_blank" rel="noopener noreferrer" className="footer-link">
                        {label}
                      </a>
                    ) : (
                      <a
                        href={href}
                        className="footer-link"
                        onClick={(e) => {
                          e.preventDefault();
                          if (sec === 'grammar') {
                            handleSectionChange('alphabet', 'grammar');
                          } else if (sec === 'alphabet') {
                            handleSectionChange('alphabet', 'alphabet');
                          } else {
                            handleSectionChange(sec);
                          }
                        }}
                      >
                        {label}
                      </a>
                    )}
                  </React.Fragment>
                );
              }
            )}
          </p>
        ) : (
          <p className="footer-lesson-links" lang={baseLanguage !== 'en' ? 'en' : undefined} dir={baseLanguage !== 'en' ? 'ltr' : undefined}>
            <a href="https://basicenglish.school/alphabet" target="_blank" rel="noopener noreferrer" className="footer-link">Basic English</a>
            {' · '}
            <a href="https://basicfrench.org/numbers" target="_blank" rel="noopener noreferrer" className="footer-link">Basic French</a>
            {' · '}
            <a href="https://basicrussian.org/alphabet" target="_blank" rel="noopener noreferrer" className="footer-link">Basic Russian</a>
            {' · '}
            <a href="/learn/pt/grammar" className="footer-link" onClick={(e) => { e.preventDefault(); handleSelectLanguageFromHub('pt', 'grammar'); }}>Portuguese Grammar</a>
            {' · '}
            <a href="/learn/hi/numbers" className="footer-link" onClick={(e) => { e.preventDefault(); handleSelectLanguageFromHub('hi', 'numbers'); }}>Hindi Numbers</a>
            {' · '}
            <a href="/learn/es/numbers" className="footer-link" onClick={(e) => { e.preventDefault(); handleSelectLanguageFromHub('es', 'numbers'); }}>Spanish Numbers</a>
          </p>
        )}
        <p>
          © {new Date().getFullYear()} Basic Language School ·{' '}
          <span
            lang={baseLanguage !== 'en' ? 'en' : undefined}
            dir={baseLanguage !== 'en' ? 'ltr' : undefined}
          >
            Created by{' '}
            <a
              href="https://johnbendfeldt.com"
              target="_blank"
              rel="noopener noreferrer author"
              className="footer-link"
            >
              John Bendfeldt
            </a>
          </span>{' '}
          · {chrome.allRightsReserved.replace(/\.$/, '')} ·{' '}
          <a
            href="/"
            className="footer-link"
            onClick={(e) => {
              e.preventDefault();
              handleSectionChange('home');
            }}
          >
            {hubCopy.allLanguagesLabel}
          </a>{' '}
          ·{' '}
          <a
            href="/about"
            className="footer-link"
            onClick={(e) => {
              e.preventDefault();
              handleSectionChange('about');
            }}
          >
            {chrome.aboutContact}
          </a>{' '}
          ·{' '}
          <a
            href="/privacy"
            className="footer-link"
            onClick={(e) => {
              e.preventDefault();
              handleSectionChange('privacy');
            }}
          >
            {chrome.privacyPolicy}
          </a>{' '}
          ·{' '}
          <a
            href="/terms"
            className="footer-link"
            onClick={(e) => {
              e.preventDefault();
              handleSectionChange('terms');
            }}
          >
            {chrome.termsOfService}
          </a>{' '}
          ·{' '}
          <a
            href="https://github.com/JohnBendfeldt/basic-language-school"
            target="_blank"
            rel="noopener noreferrer"
            className="footer-link"
            lang={baseLanguage !== 'en' ? 'en' : undefined}
            dir={baseLanguage !== 'en' ? 'ltr' : undefined}
          >
            GitHub
          </a>
        </p>
      </footer>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <LanguageProvider>
          <AppContent />
        </LanguageProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
};

export default App;