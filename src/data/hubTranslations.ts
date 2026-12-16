import { SupportedLanguageId } from './languages/types';

export interface HubCopy {
  allLanguagesLabel: string;
  allLanguagesSubtitle: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  iSpeakLabel: string;
  iSpeakAria: string;
  filterRegionAria: string;
  coursesGridAria: string;
  startCourse: (langName: string) => string;
  yourLanguageBadge: string;
  standaloneAppLabel: string;
  standaloneBannerPrefix: string;
  standaloneBannerCta: (label: string) => string;
  features: {
    audioTitle: string;
    audioDesc: string;
    pairsTitle: string;
    pairsDesc: string;
    keyboardsTitle: string;
    keyboardsDesc: string;
    privacyTitle: string;
    privacyDesc: string;
  };
  guideNote: string;
}

export const HUB_TRANSLATIONS: Record<SupportedLanguageId, HubCopy> = {
  en: {
    allLanguagesLabel: 'All 15 Languages',
    allLanguagesSubtitle: 'Browse all 15 language courses & standalone apps',
    heroBadge: '15 Languages · 210 Bidirectional Pairs · 100% Free & Ad-Free',
    heroTitle: 'Choose a language to start learning',
    heroSubtitle:
      'Interactive alphabets, grammar flashcards, essential phrases, numbers, and spaced-repetition quizzes with native studio neural audio — online or offline.',
    iSpeakLabel: 'I speak:',
    iSpeakAria: 'Select your native language',
    filterRegionAria: 'Filter languages by region',
    coursesGridAria: '15 language courses',
    startCourse: (langName) => `Start ${langName}`,
    yourLanguageBadge: 'Your language',
    standaloneAppLabel: 'Standalone app:',
    standaloneBannerPrefix: 'Prefer a dedicated single-language app?',
    standaloneBannerCta: (label) => `Open ${label}`,
    features: {
      audioTitle: 'Studio Neural Audio',
      audioDesc: 'Native pronunciation for every letter, phrase, and word — downloadable for offline study.',
      pairsTitle: '210 Language Pairs',
      pairsDesc: 'Learn any of the 15 languages from your own native language without needing English first.',
      keyboardsTitle: 'Phonetic Keyboards',
      keyboardsDesc: 'Type Cyrillic, Arabic, Hindi, Bengali, Urdu, Hangul, Kana, and Pinyin effortlessly.',
      privacyTitle: 'Free & Privacy-First',
      privacyDesc: 'No ads, no paywalls, and no account required — with optional cross-device progress sync.',
    },
    guideNote:
      'Every course includes interactive alphabet & script charts, grammar flashcards, everyday phrases, numbers & time, high-frequency vocabulary, and adaptive spaced-repetition quizzes.',
  },
  es: {
    allLanguagesLabel: 'Los 15 idiomas',
    allLanguagesSubtitle: 'Explora los 15 cursos y aplicaciones dedicadas',
    heroBadge: '15 idiomas · 210 pares bidireccionales · 100 % gratis y sin anuncios',
    heroTitle: 'Elige un idioma para empezar a aprender',
    heroSubtitle:
      'Alfabetos interactivos, tarjetas de gramática, frases esenciales, números y cuestionarios con repetición espaciada y audio neuronal nativo, con o sin conexión.',
    iSpeakLabel: 'Hablo:',
    iSpeakAria: 'Selecciona tu idioma nativo',
    filterRegionAria: 'Filtrar idiomas por región',
    coursesGridAria: '15 cursos de idiomas',
    startCourse: (langName) => `Empezar ${langName}`,
    yourLanguageBadge: 'Tu idioma',
    standaloneAppLabel: 'App dedicada:',
    standaloneBannerPrefix: '¿Prefieres una app dedicada a un solo idioma?',
    standaloneBannerCta: (label) => `Abrir ${label}`,
    features: {
      audioTitle: 'Audio neuronal de estudio',
      audioDesc: 'Pronunciación nativa para cada letra, frase y palabra, descargable para estudiar sin conexión.',
      pairsTitle: '210 pares de idiomas',
      pairsDesc: 'Aprende cualquiera de los 15 idiomas desde tu lengua materna sin necesitar inglés primero.',
      keyboardsTitle: 'Teclados fonéticos',
      keyboardsDesc: 'Escribe cirílico, árabe, hindi, bengalí, urdu, hangul, kana y pinyin fácilmente.',
      privacyTitle: 'Gratis y privado',
      privacyDesc: 'Sin anuncios, sin muros de pago y sin cuenta obligatoria, con sincronización opcional.',
    },
    guideNote:
      'Cada curso incluye tablas interactivas de alfabeto, tarjetas de gramática, frases cotidianas, números y hora, vocabulario frecuente y cuestionarios adaptativos.',
  },
  fr: {
    allLanguagesLabel: 'Les 15 langues',
    allLanguagesSubtitle: 'Parcourir les 15 cours et applications dédiées',
    heroBadge: '15 langues · 210 paires bidirectionnelles · 100 % gratuit et sans pub',
    heroTitle: 'Choisissez une langue pour commencer',
    heroSubtitle:
      'Alphabets interactifs, cartes de grammaire, phrases essentielles, nombres et quiz à répétition espacée avec audio neuronal natif — en ligne ou hors ligne.',
    iSpeakLabel: 'Je parle :',
    iSpeakAria: 'Sélectionnez votre langue maternelle',
    filterRegionAria: 'Filtrer les langues par région',
    coursesGridAria: '15 cours de langues',
    startCourse: (langName) => `Commencer : ${langName}`,
    yourLanguageBadge: 'Votre langue',
    standaloneAppLabel: 'App dédiée :',
    standaloneBannerPrefix: 'Vous préférez une application dédiée à cette langue ?',
    standaloneBannerCta: (label) => `Ouvrir ${label}`,
    features: {
      audioTitle: 'Audio neuronal studio',
      audioDesc: 'Prononciation native pour chaque lettre, phrase et mot — téléchargeable hors ligne.',
      pairsTitle: '210 paires de langues',
      pairsDesc: 'Apprenez chacune des 15 langues depuis votre langue maternelle sans passer par l’anglais.',
      keyboardsTitle: 'Claviers phonétiques',
      keyboardsDesc: 'Saisissez cyrillique, arabe, hindi, bengali, ourdou, hangul, kana et pinyin facilement.',
      privacyTitle: 'Gratuit et respectueux',
      privacyDesc: 'Sans pub, sans abonnement et sans compte obligatoire — avec synchronisation optionnelle.',
    },
    guideNote:
      'Chaque cours comprend des tableaux d’alphabet, des cartes de grammaire, des phrases du quotidien, les nombres et l’heure, du vocabulaire courant et des quiz adaptatifs.',
  },
  de: {
    allLanguagesLabel: 'Alle 15 Sprachen',
    allLanguagesSubtitle: 'Alle 15 Sprachkurse & eigenständigen Apps entdecken',
    heroBadge: '15 Sprachen · 210 Sprachpaare · 100 % kostenlos & werbefrei',
    heroTitle: 'Wähle eine Sprache zum Lernen',
    heroSubtitle:
      'Interaktive Alphabete, Grammatik-Lernkarten, wichtige Sätze, Zahlen und Quizze mit verteilter Wiederholung und natürlichem Studio-Audio — online & offline.',
    iSpeakLabel: 'Ich spreche:',
    iSpeakAria: 'Muttersprache auswählen',
    filterRegionAria: 'Sprachen nach Region filtern',
    coursesGridAria: '15 Sprachkurse',
    startCourse: (langName) => `${langName} starten`,
    yourLanguageBadge: 'Deine Sprache',
    standaloneAppLabel: 'Eigene App:',
    standaloneBannerPrefix: 'Lieber eine eigene App nur für diese Sprache?',
    standaloneBannerCta: (label) => `${label} öffnen`,
    features: {
      audioTitle: 'Studio-Audio',
      audioDesc: 'Muttersprachliche Aussprache für jeden Buchstaben, Satz und jedes Wort — auch offline.',
      pairsTitle: '210 Sprachpaare',
      pairsDesc: 'Lerne jede der 15 Sprachen direkt aus deiner Muttersprache ohne Umweg über Englisch.',
      keyboardsTitle: 'Phonetische Tastaturen',
      keyboardsDesc: 'Tippe Kyrillisch, Arabisch, Hindi, Bengalisch, Urdu, Hangul, Kana und Pinyin mühelos.',
      privacyTitle: 'Kostenlos & privat',
      privacyDesc: 'Keine Werbung, keine Bezahlschranken und kein Konto nötig — optional mit Cloud-Sync.',
    },
    guideNote:
      'Jeder Kurs bietet interaktive Schriftsysteme, Grammatik-Karten, Alltagssätze, Zahlen & Uhrzeit, Grundwortschatz und adaptive Quizze.',
  },
  pt: {
    allLanguagesLabel: 'Todos os 15 idiomas',
    allLanguagesSubtitle: 'Explore os 15 cursos e aplicativos dedicados',
    heroBadge: '15 idiomas · 210 pares bidirecionais · 100% grátis e sem anúncios',
    heroTitle: 'Escolha um idioma para começar a aprender',
    heroSubtitle:
      'Alfabetos interativos, cartões de gramática, frases essenciais, números e quizzes com repetição espaçada e áudio neural nativo — online ou offline.',
    iSpeakLabel: 'Eu falo:',
    iSpeakAria: 'Selecione seu idioma nativo',
    filterRegionAria: 'Filtrar idiomas por região',
    coursesGridAria: '15 cursos de idiomas',
    startCourse: (langName) => `Começar ${langName}`,
    yourLanguageBadge: 'Seu idioma',
    standaloneAppLabel: 'App dedicado:',
    standaloneBannerPrefix: 'Prefere um aplicativo dedicado apenas a este idioma?',
    standaloneBannerCta: (label) => `Abrir ${label}`,
    features: {
      audioTitle: 'Áudio neural de estúdio',
      audioDesc: 'Pronúncia nativa para cada letra, frase e palavra — disponível para baixar offline.',
      pairsTitle: '210 pares de idiomas',
      pairsDesc: 'Aprenda qualquer um dos 15 idiomas a partir da sua língua materna sem precisar de inglês.',
      keyboardsTitle: 'Teclados fonéticos',
      keyboardsDesc: 'Digite cirílico, árabe, hindi, bengali, urdu, hangul, kana e pinyin sem esforço.',
      privacyTitle: 'Grátis e privado',
      privacyDesc: 'Sem anúncios, sem assinaturas e sem cadastro obrigatório — com sincronização opcional.',
    },
    guideNote:
      'Cada curso inclui tabelas de alfabeto, cartões de gramática, frases do dia a dia, números e horas, vocabulário frequente e quizzes adaptativos.',
  },
  ru: {
    allLanguagesLabel: 'Все 15 языков',
    allLanguagesSubtitle: 'Обзор всех 15 языковых курсов и отдельных приложений',
    heroBadge: '15 языков · 210 языковых пар · 100% бесплатно и без рекламы',
    heroTitle: 'Выберите язык, чтобы начать обучение',
    heroSubtitle:
      'Интерактивные алфавиты, карточки грамматики, важные фразы, числа и тесты с интервальным повторением и студийным озвучиванием — онлайн и офлайн.',
    iSpeakLabel: 'Мой язык:',
    iSpeakAria: 'Выберите ваш родной язык',
    filterRegionAria: 'Фильтр языков по регионам',
    coursesGridAria: '15 языковых курсов',
    startCourse: (langName) => `Учить: ${langName}`,
    yourLanguageBadge: 'Ваш язык',
    standaloneAppLabel: 'Отдельное приложение:',
    standaloneBannerPrefix: 'Нужно отдельное приложение только для этого языка?',
    standaloneBannerCta: (label) => `Открыть ${label}`,
    features: {
      audioTitle: 'Студийное аудио',
      audioDesc: 'Произношение носителей для каждой буквы, фразы и слова с загрузкой для офлайна.',
      pairsTitle: '210 языковых пар',
      pairsDesc: 'Изучайте любой из 15 языков с опорой на свой родной язык без знания английского.',
      keyboardsTitle: 'Фонетические клавиатуры',
      keyboardsDesc: 'Удобный ввод кириллицы, арабского, хинди, бенгали, урду, хангыля, каны и пиньиня.',
      privacyTitle: 'Бесплатно и приватно',
      privacyDesc: 'Без рекламы, подписок и обязательной регистрации — с облачной синхронизацией по желанию.',
    },
    guideNote:
      'Каждый курс включает алфавит и письменность, карточки грамматики, повседневные фразы, числа и время, базовый словарь и адаптивные тесты.',
  },
  id: {
    allLanguagesLabel: 'Semua 15 Bahasa',
    allLanguagesSubtitle: 'Jelajahi 15 kursus bahasa & aplikasi mandiri',
    heroBadge: '15 Bahasa · 210 Pasangan Dua Arah · 100% Gratis & Tanpa Iklan',
    heroTitle: 'Pilih bahasa untuk mulai belajar',
    heroSubtitle:
      'Alfabet interaktif, kartu tata bahasa, frasa penting, angka, dan kuis pengulangan berjarak dengan audio neural asli — online atau offline.',
    iSpeakLabel: 'Bahasa saya:',
    iSpeakAria: 'Pilih bahasa ibu Anda',
    filterRegionAria: 'Filter bahasa berdasarkan wilayah',
    coursesGridAria: '15 kursus bahasa',
    startCourse: (langName) => `Mulai ${langName}`,
    yourLanguageBadge: 'Bahasa Anda',
    standaloneAppLabel: 'Aplikasi mandiri:',
    standaloneBannerPrefix: 'Ingin aplikasi khusus untuk satu bahasa ini?',
    standaloneBannerCta: (label) => `Buka ${label}`,
    features: {
      audioTitle: 'Audio Neural Studio',
      audioDesc: 'Pelafalan penutur asli untuk setiap huruf, frasa, dan kata — dapat diunduh offline.',
      pairsTitle: '210 Pasangan Bahasa',
      pairsDesc: 'Pelajari salah satu dari 15 bahasa langsung dari bahasa ibu Anda tanpa perlu bahasa Inggris.',
      keyboardsTitle: 'Keyboard Fonetik',
      keyboardsDesc: 'Ketik aksara Kiril, Arab, Hindi, Bengali, Urdu, Hangul, Kana, dan Pinyin dengan mudah.',
      privacyTitle: 'Gratis & Privasi Utama',
      privacyDesc: 'Tanpa iklan, tanpa langganan berbayar, dan tanpa wajib akun — dengan sinkronisasi opsional.',
    },
    guideNote:
      'Setiap kursus mencakup tabel alfabet, kartu tata bahasa, frasa sehari-hari, angka & waktu, kosakata utama, dan kuis adaptif.',
  },
  tr: {
    allLanguagesLabel: 'Tüm 15 Dil',
    allLanguagesSubtitle: '15 dil kursunu ve bağımsız uygulamaları keşfedin',
    heroBadge: '15 Dil · 210 Çift Yönlü Eşleşme · %100 Ücretsiz ve Reklamsız',
    heroTitle: 'Öğrenmeye başlamak için bir dil seçin',
    heroSubtitle:
      'Etkileşimli alfabeler, dilbilgisi kartları, temel ifadeler, sayılar ve stüdyo kalitesinde seslendirmeli aralıklı tekrar testleri — çevrimiçi veya çevrimdışı.',
    iSpeakLabel: 'Ana dilim:',
    iSpeakAria: 'Ana dilinizi seçin',
    filterRegionAria: 'Dilleri bölgeye göre filtrele',
    coursesGridAria: '15 dil kursu',
    startCourse: (langName) => `${langName} Başla`,
    yourLanguageBadge: 'Ana diliniz',
    standaloneAppLabel: 'Bağımsız uygulama:',
    standaloneBannerPrefix: 'Sadece bu dile özel bir uygulama ister misiniz?',
    standaloneBannerCta: (label) => `${label} aç`,
    features: {
      audioTitle: 'Stüdyo Yapay Zeka Sesi',
      audioDesc: 'Her harf, ifade ve kelime için ana dil telaffuzu — çevrimdışı çalışma için indirilebilir.',
      pairsTitle: '210 Dil Çifti',
      pairsDesc: 'İngilizce bilmeden kendi ana dilinizden 15 dilden herhangi birini öğrenin.',
      keyboardsTitle: 'Fonetik Klavyeler',
      keyboardsDesc: 'Kiril, Arapça, Hintçe, Bengalce, Urduca, Hangul, Kana ve Pinyin’i kolayca yazın.',
      privacyTitle: 'Ücretsiz ve Gizlilik Odaklı',
      privacyDesc: 'Reklam yok, ücretli duvar yok, hesap zorunluluğu yok — isteğe bağlı bulut eşitleme.',
    },
    guideNote:
      'Her kurs etkileşimli alfabe, dilbilgisi kartları, günlük ifadeler, sayılar ve saat, sık kullanılan kelimeler ve uyarlanabilir testler içerir.',
  },
  zh: {
    allLanguagesLabel: '全部 15 种语言',
    allLanguagesSubtitle: '浏览全部 15 门语言课程与独立应用',
    heroBadge: '15 种语言 · 210 组双向语对 · 完全免费无广告',
    heroTitle: '选择一门语言开始学习',
    heroSubtitle:
      '互动字母与发音、语法闪卡、日常短语、数字时间以及支持离线收听的母语级神经语音与间隔重复测验。',
    iSpeakLabel: '我的母语：',
    iSpeakAria: '选择您的母语',
    filterRegionAria: '按地区筛选语言',
    coursesGridAria: '15 门语言课程',
    startCourse: (langName) => `开始学习${langName}`,
    yourLanguageBadge: '当前母语',
    standaloneAppLabel: '独立应用：',
    standaloneBannerPrefix: '想要该语言的专属独立应用？',
    standaloneBannerCta: (label) => `打开 ${label}`,
    features: {
      audioTitle: '演播室神经语音',
      audioDesc: '每个字母、短语和词汇均配母语发音，并支持一键下载离线学习。',
      pairsTitle: '210 组双向语对',
      pairsDesc: '直接用您的母语学习全部 15 种语言，无需以英语作为中转。',
      keyboardsTitle: '语音输入键盘',
      keyboardsDesc: '轻松输入西里尔字母、阿拉伯文、印地文、孟加拉文、乌尔都文、韩文、假名与拼音。',
      privacyTitle: '免费且注重隐私',
      privacyDesc: '无广告、无付费墙、无需注册即可学习，并支持可选跨设备云端同步。',
    },
    guideNote:
      '每门课程均包含字母与书写指南、语法闪卡、实用短语、数字与时间、高频词汇以及自适应间隔重复测验。',
  },
  ja: {
    allLanguagesLabel: '全15言語一覧',
    allLanguagesSubtitle: '全15言語コースと専用アプリを見る',
    heroBadge: '15言語 · 210ペア対応 · 完全無料＆広告なし',
    heroTitle: '学びたい言語を選んでスタート',
    heroSubtitle:
      '文字と発音、文法フラッシュカード、基本フレーズ、数字と時間、ネイティブ品質の音声付き間隔反復クイズをオンラインでもオフラインでも。',
    iSpeakLabel: '使用言語：',
    iSpeakAria: '母語を選択',
    filterRegionAria: '地域で言語を絞り込む',
    coursesGridAria: '15言語コース',
    startCourse: (langName) => `${langName}を始める`,
    yourLanguageBadge: '選択中の母語',
    standaloneAppLabel: '専用アプリ：',
    standaloneBannerPrefix: 'この言語専用のアプリを使いますか？',
    standaloneBannerCta: (label) => `${label}を開く`,
    features: {
      audioTitle: 'スタジオ品質の音声',
      audioDesc: 'すべての文字・フレーズ・単語にネイティブ発音を収録。オフライン保存にも対応。',
      pairsTitle: '210の言語ペア',
      pairsDesc: '英語を介さず、自分の母語から15言語すべてを直接学べます。',
      keyboardsTitle: '発音キーボード',
      keyboardsDesc: 'キリル文字・アラビア文字・ヒンディー・ベンガル・ウルドゥー・ハングル・かな・ピンイン入力に対応。',
      privacyTitle: '無料・プライバシー重視',
      privacyDesc: '広告や課金なし、アカウント登録不要。必要に応じて学習履歴の同期も可能です。',
    },
    guideNote:
      '各コースに文字表、文法カード、日常フレーズ、数字と時間、重要単語、適応型クイズを収録しています。',
  },
  ko: {
    allLanguagesLabel: '전체 15개 언어',
    allLanguagesSubtitle: '15개 언어 코스와 전용 앱 둘러보기',
    heroBadge: '15개 언어 · 210개 양방향 조합 · 완전 무료 및 광고 없음',
    heroTitle: '배울 언어를 선택해 시작하세요',
    heroSubtitle:
      '인터랙티브 문자와 발음, 문법 플래시카드, 필수 회화, 숫자와 시간, 원어민 스튜디오 음성이 담긴 간격 반복 퀴즈를 온라인·오프라인으로 학습하세요.',
    iSpeakLabel: '나의 언어:',
    iSpeakAria: '모국어 선택',
    filterRegionAria: '지역별 언어 필터',
    coursesGridAria: '15개 언어 코스',
    startCourse: (langName) => `${langName} 시작하기`,
    yourLanguageBadge: '내 언어',
    standaloneAppLabel: '전용 앱:',
    standaloneBannerPrefix: '이 언어만 집중하는 전용 앱을 원하시나요?',
    standaloneBannerCta: (label) => `${label} 열기`,
    features: {
      audioTitle: '스튜디오 신경망 음성',
      audioDesc: '모든 글자·문장·단어에 원어민 발음 제공, 오프라인 학습용 다운로드 지원.',
      pairsTitle: '210개 언어 조합',
      pairsDesc: '영어를 거치지 않고 내 모국어로 15개 언어 모두를 배울 수 있습니다.',
      keyboardsTitle: '음성 입력 키보드',
      keyboardsDesc: '키릴·아랍·힌디·벵골·우르두·한글·가나·병음을 손쉽게 입력할 수 있습니다.',
      privacyTitle: '무료 및 개인정보 보호',
      privacyDesc: '광고·결제·필수 회원가입 없이 바로 학습하고 원할 때만 기기 간 동기화하세요.',
    },
    guideNote:
      '모든 코스에는 문자표, 문법 플래시카드, 일상 회화, 숫자와 시간, 핵심 어휘, 맞춤형 퀴즈가 포함됩니다.',
  },
  hi: {
    allLanguagesLabel: 'सभी 15 भाषाएँ',
    allLanguagesSubtitle: 'सभी 15 भाषा पाठ्यक्रम और समर्पित ऐप देखें',
    heroBadge: '15 भाषाएँ · 210 भाषा जोड़ियाँ · 100% मुफ़्त और विज्ञापन-मुक्त',
    heroTitle: 'सीखना शुरू करने के लिए भाषा चुनें',
    heroSubtitle:
      'इंटरैक्टिव वर्णमाला, व्याकरण फ़्लैशकार्ड, आवश्यक वाक्यांश, संख्याएँ और मूल स्टुडियो ऑडियो के साथ स्मार्ट क्विज़ — ऑनलाइन या ऑफ़लाइन।',
    iSpeakLabel: 'मेरी भाषा:',
    iSpeakAria: 'अपनी मातृभाषा चुनें',
    filterRegionAria: 'क्षेत्र के अनुसार भाषाएँ छानें',
    coursesGridAria: '15 भाषा पाठ्यक्रम',
    startCourse: (langName) => `${langName} शुरू करें`,
    yourLanguageBadge: 'आपकी भाषा',
    standaloneAppLabel: 'समर्पित ऐप:',
    standaloneBannerPrefix: 'क्या आप केवल इस भाषा के लिए समर्पित ऐप चाहते हैं?',
    standaloneBannerCta: (label) => `${label} खोलें`,
    features: {
      audioTitle: 'स्टुडियो न्यूरल ऑडियो',
      audioDesc: 'हर अक्षर, वाक्यांश और शब्द का मूल उच्चारण — ऑफ़लाइन अध्ययन के लिए डाउनलोड योग्य।',
      pairsTitle: '210 भाषा जोड़ियाँ',
      pairsDesc: 'बिना अंग्रेज़ी के अपनी मातृभाषा से सभी 15 भाषाओं में से कोई भी सीखें।',
      keyboardsTitle: 'फ़ोनेटिक कीबोर्ड',
      keyboardsDesc: 'सिरिलिक, अरबी, हिंदी, बंगाली, उर्दू, हंगुल, काना और पिनयिन आसानी से टाइप करें।',
      privacyTitle: 'मुफ़्त और गोपनीयता-प्रथम',
      privacyDesc: 'कोई विज्ञापन नहीं, कोई शुल्क नहीं, खाता अनिवार्य नहीं — वैकल्पिक क्लाउड सिंक के साथ।',
    },
    guideNote:
      'प्रत्येक पाठ्यक्रम में वर्णमाला चार्ट, व्याकरण फ़्लैशकार्ड, दैनिक वाक्यांश, संख्याएँ व समय, उपयोगी शब्दावली और क्विज़ शामिल हैं।',
  },
  ar: {
    allLanguagesLabel: 'جميع اللغات الـ 15',
    allLanguagesSubtitle: 'تصفح جميع دورات اللغات الـ 15 والتطبيقات المستقلة',
    heroBadge: '15 لغة · 210 أزواج ثنائية الاتجاه · مجاني 100% وبدون إعلانات',
    heroTitle: 'اختر لغة لبدء التعلم',
    heroSubtitle:
      'أبجديات تفاعلية، بطاقات قواعد، عبارات أساسية، أرقام واختبارات بالتكرار المتباعد مع نطق استوديو طبيعي — عبر الإنترنت أو دون اتصال.',
    iSpeakLabel: 'أتحدث:',
    iSpeakAria: 'اختر لغتك الأم',
    filterRegionAria: 'تصفية اللغات حسب المنطقة',
    coursesGridAria: '15 دورة لغة',
    startCourse: (langName) => `ابدأ ${langName}`,
    yourLanguageBadge: 'لغتك الأم',
    standaloneAppLabel: 'تطبيق مستقل:',
    standaloneBannerPrefix: 'هل تفضل تطبيقاً مخصصاً لهذه اللغة فقط؟',
    standaloneBannerCta: (label) => `افتح ${label}`,
    features: {
      audioTitle: 'صوت استوديو طبيعي',
      audioDesc: 'نطق أصلي لكل حرف وعبارة وكلمة — قابل للتنزيل للدراسة دون اتصال.',
      pairsTitle: '210 أزواج لغوية',
      pairsDesc: 'تعلّم أي لغة من اللغات الـ 15 مباشرة بلغتك الأم دون الحاجة إلى الإنجليزية.',
      keyboardsTitle: 'لوحات مفاتيح صوتية',
      keyboardsDesc: 'اكتب بالسيريلية والعربية والهندية والبنغالية والأردية والهانغول والكانا والبينيين بسهولة.',
      privacyTitle: 'مجاني ويحترم الخصوصية',
      privacyDesc: 'بلا إعلانات وبلا اشتراكات ودون الحاجة إلى حساب — مع مزامنة اختيارية للتقدم.',
    },
    guideNote:
      'تتضمن كل دورة جداول الأبجدية، بطاقات القواعد، العبارات اليومية، الأرقام والوقت، المفردات الشائعة واختبارات تفاعلية.',
  },
  bn: {
    allLanguagesLabel: 'সব ১৫টি ভাষা',
    allLanguagesSubtitle: 'সব ১৫টি ভাষার কোর্স ও স্বতন্ত্র অ্যাপ দেখুন',
    heroBadge: '১৫টি ভাষা · ২১০টি ভাষা জোড়া · ১০০% বিনামূল্যে ও বিজ্ঞাপনমুক্ত',
    heroTitle: 'শেখা শুরু করতে একটি ভাষা বেছে নিন',
    heroSubtitle:
      'ইন্টারেক্টিভ বর্ণমালা, ব্যাকরণ ফ্ল্যাশকার্ড, প্রয়োজনীয় বাক্যাংশ, সংখ্যা এবং স্টুডিও অডিওসহ কুইজ — অনলাইন বা অফলাইনে।',
    iSpeakLabel: 'আমার ভাষা:',
    iSpeakAria: 'আপনার মাতৃভাষা নির্বাচন করুন',
    filterRegionAria: 'অঞ্চল অনুযায়ী ভাষা ফিল্টার করুন',
    coursesGridAria: '১৫টি ভাষার কোর্স',
    startCourse: (langName) => `${langName} শুরু করুন`,
    yourLanguageBadge: 'আপনার ভাষা',
    standaloneAppLabel: 'স্বতন্ত্র অ্যাপ:',
    standaloneBannerPrefix: 'শুধু এই ভাষার জন্য আলাদা অ্যাপ চান?',
    standaloneBannerCta: (label) => `${label} খুলুন`,
    features: {
      audioTitle: 'স্টুডিও নিউরাল অডিও',
      audioDesc: 'প্রতিটি বর্ণ, বাক্যাংশ ও শব্দের স্বাভাবিক উচ্চারণ — অফলাইনে শেখার জন্য ডাউনলোডযোগ্য।',
      pairsTitle: '২১০টি ভাষা জোড়া',
      pairsDesc: 'ইংরেজি ছাড়াই নিজের মাতৃভাষা থেকে ১৫টি ভাষার যেকোনোটি শিখুন।',
      keyboardsTitle: 'ফোনেটিক কীবোর্ড',
      keyboardsDesc: 'সিরিলিক, আরবি, হিন্দি, বাংলা, উর্দু, হাঙ্গুল, কানা ও পিনইন সহজেই লিখুন।',
      privacyTitle: 'বিনামূল্যে ও গোপনীয়তা-বান্ধব',
      privacyDesc: 'কোনো বিজ্ঞাপন নেই, কোনো পেওয়াল নেই, অ্যাকাউন্ট বাধ্যতামূলক নয় — ঐচ্ছিক সিঙ্কসহ।',
    },
    guideNote:
      'প্রতিটি কোর্সে রয়েছে বর্ণমালা চার্ট, ব্যাকরণ ফ্ল্যাশকার্ড, দৈনন্দিন বাক্যাংশ, সংখ্যা ও সময়, সাধারণ শব্দভাণ্ডার এবং কুইজ।',
  },
  ur: {
    allLanguagesLabel: 'تمام 15 زبانیں',
    allLanguagesSubtitle: 'تمام 15 زبانوں کے کورسز اور الگ ایپس دیکھیں',
    heroBadge: '15 زبانیں · 210 دوطرفہ جوڑے · 100% مفت اور اشتہارات سے پاک',
    heroTitle: 'سیکھنا شروع کرنے کے لیے زبان منتخب کریں',
    heroSubtitle:
      'انٹرایکٹو حروفِ تہجی، گرامر فلیش کارڈز، ضروری جملے، اعداد اور اسٹوڈیو نیورل آڈیو کے ساتھ کوئز — آن لائن یا آف لائن۔',
    iSpeakLabel: 'میری زبان:',
    iSpeakAria: 'اپنی مادری زبان منتخب کریں',
    filterRegionAria: 'علاقے کے لحاظ سے زبانیں فلٹر کریں',
    coursesGridAria: '15 زبانوں کے کورسز',
    startCourse: (langName) => `${langName} شروع کریں`,
    yourLanguageBadge: 'آپ کی زبان',
    standaloneAppLabel: 'الگ ایپ:',
    standaloneBannerPrefix: 'کیا آپ صرف اس زبان کے لیے مخصوص ایپ چاہتے ہیں؟',
    standaloneBannerCta: (label) => `${label} کھولیں`,
    features: {
      audioTitle: 'اسٹوڈیو نیورل آڈیو',
      audioDesc: 'ہر حرف، جملے اور لفظ کا مستند تلفظ — آف لائن مطالعے کے لیے ڈاؤن لوڈ کی سہولت۔',
      pairsTitle: '210 زبانوں کے جوڑے',
      pairsDesc: 'انگریزی کے بغیر اپنی مادری زبان سے 15 میں سے کوئی بھی زبان سیکھیں۔',
      keyboardsTitle: 'فونیٹک کی بورڈز',
      keyboardsDesc: 'سیریلک، عربی، ہندی، بنگالی، اردو، ہنگل، کانا اور پِن یِن آسانی سے ٹائپ کریں۔',
      privacyTitle: 'مفت اور رازداری کا احترام',
      privacyDesc: 'کوئی اشتہار نہیں، کوئی فیس نہیں، اکاؤنٹ لازمی نہیں — اختیاری کلاؤڈ سنک کے ساتھ۔',
    },
    guideNote:
      'ہر کورس میں حروفِ تہجی، گرامر کارڈز، روزمرہ جملے، اعداد و وقت، اہم الفاظ اور ذہین کوئز شامل ہیں۔',
  },
};

export const getHubCopy = (baseLanguage: SupportedLanguageId): HubCopy =>
  Object.prototype.hasOwnProperty.call(HUB_TRANSLATIONS, baseLanguage)
    ? HUB_TRANSLATIONS[baseLanguage]
    : HUB_TRANSLATIONS.en;
