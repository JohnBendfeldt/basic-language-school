import { SupportedLanguageId } from './languages/types';

export interface NativePickerCopy {
  cardCta: (langName: string) => string;
  modalTitle: (langName: string) => string;
  modalDesc: (currentBaseName: string, targetName: string) => string;
  closeLabel: string;
}

export const HUB_NATIVE_PICKER_COPY: Record<SupportedLanguageId, NativePickerCopy> = {
  en: {
    cardCta: (lang) => `Learn ${lang} from another language`,
    modalTitle: (lang) => `Choose a translation language for ${lang}`,
    modalDesc: (base, target) =>
      `You are currently browsing in ${base}. Pick the language you want ${target} meanings and grammar explanations shown in:`,
    closeLabel: 'Close',
  },
  es: {
    cardCta: (lang) => `Aprender ${lang} desde otro idioma`,
    modalTitle: (lang) => `Elige un idioma de traducción para ${lang}`,
    modalDesc: (base, target) =>
      `Actualmente navegas en ${base}. Elige en qué idioma quieres ver los significados y la gramática de ${target}:`,
    closeLabel: 'Cerrar',
  },
  fr: {
    cardCta: (lang) => `Apprendre ${lang} depuis une autre langue`,
    modalTitle: (lang) => `Choisissez une langue de traduction pour ${lang}`,
    modalDesc: (base, target) =>
      `Vous naviguez actuellement en ${base}. Choisissez la langue dans laquelle afficher les traductions de ${target} :`,
    closeLabel: 'Fermer',
  },
  de: {
    cardCta: (lang) => `${lang} aus einer anderen Sprache lernen`,
    modalTitle: (lang) => `Übersetzungssprache für ${lang} wählen`,
    modalDesc: (base, target) =>
      `Du nutzt die Seite aktuell auf ${base}. Wähle die Sprache, in der Übersetzungen für ${target} angezeigt werden sollen:`,
    closeLabel: 'Schließen',
  },
  pt: {
    cardCta: (lang) => `Aprender ${lang} a partir de outro idioma`,
    modalTitle: (lang) => `Escolha um idioma de tradução para ${lang}`,
    modalDesc: (base, target) =>
      `Você está navegando em ${base}. Escolha em qual idioma deseja ver os significados e a gramática de ${target}:`,
    closeLabel: 'Fechar',
  },
  ru: {
    cardCta: (lang) => `Учить ${lang} с другого языка`,
    modalTitle: (lang) => `Выберите язык перевода для курса (${lang})`,
    modalDesc: (base, target) =>
      `Сейчас интерфейс открыт на языке: ${base}. Выберите язык, на котором показывать переводы и пояснения для курса «${target}»:`,
    closeLabel: 'Закрыть',
  },
  id: {
    cardCta: (lang) => `Belajar ${lang} dari bahasa lain`,
    modalTitle: (lang) => `Pilih bahasa terjemahan untuk ${lang}`,
    modalDesc: (base, target) =>
      `Anda sedang menggunakan ${base}. Pilih bahasa untuk menampilkan arti dan penjelasan tata bahasa ${target}:`,
    closeLabel: 'Tutup',
  },
  tr: {
    cardCta: (lang) => `Başka bir dilden ${lang} öğren`,
    modalTitle: (lang) => `${lang} için çeviri dilini seçin`,
    modalDesc: (base, target) =>
      `Şu anda ${base} dilinde geziniyorsunuz. ${target} anlamlarının ve dilbilgisi açıklamalarının hangi dilde gösterileceğini seçin:`,
    closeLabel: 'Kapat',
  },
  zh: {
    cardCta: (lang) => `通过其他语言学习${lang}`,
    modalTitle: (lang) => `为${lang}课程选择翻译语言`,
    modalDesc: (base, target) =>
      `您当前使用的界面语言为${base}。请选择用于显示${target}释义和语法讲解的语言：`,
    closeLabel: '关闭',
  },
  ja: {
    cardCta: (lang) => `別の言語から${lang}を学ぶ`,
    modalTitle: (lang) => `${lang}の翻訳言語を選択`,
    modalDesc: (base, target) =>
      `現在は${base}で表示しています。${target}の意味や文法解説を表示する言語を選んでください：`,
    closeLabel: '閉じる',
  },
  ko: {
    cardCta: (lang) => `다른 언어로 ${lang} 배우기`,
    modalTitle: (lang) => `${lang} 번역 언어 선택`,
    modalDesc: (base, target) =>
      `현재 ${base} 인터페이스를 사용 중입니다. ${target} 뜻과 문법 설명을 표시할 언어를 선택하세요:`,
    closeLabel: '닫기',
  },
  hi: {
    cardCta: (lang) => `किसी अन्य भाषा से ${lang} सीखें`,
    modalTitle: (lang) => `${lang} के लिए अनुवाद भाषा चुनें`,
    modalDesc: (base, target) =>
      `आप अभी ${base} में ब्राउज़ कर रहे हैं। चुनें कि आप ${target} के अर्थ और व्याकरण किस भाषा में देखना चाहते हैं:`,
    closeLabel: 'बंद करें',
  },
  ar: {
    cardCta: (lang) => `تعلّم ${lang} من لغة أخرى`,
    modalTitle: (lang) => `اختر لغة الترجمة لتعلم ${lang}`,
    modalDesc: (base, target) =>
      `أنت تتصفح حالياً باللغة ${base}. اختر اللغة التي ترغب في عرض معاني وقواعد ${target} بها:`,
    closeLabel: 'إغلاق',
  },
  bn: {
    cardCta: (lang) => `অন্য ভাষা থেকে ${lang} শিখুন`,
    modalTitle: (lang) => `${lang}-এর জন্য অনুবাদ ভাষা বেছে নিন`,
    modalDesc: (base, target) =>
      `আপনি বর্তমানে ${base} ভাষায় ব্রাউজ করছেন। ${target}-এর অর্থ ও ব্যাকরণ কোন ভাষায় দেখতে চান তা বেছে নিন:`,
    closeLabel: 'বন্ধ করুন',
  },
  ur: {
    cardCta: (lang) => `کسی دوسری زبان سے ${lang} سیکھیں`,
    modalTitle: (lang) => `${lang} کے لیے ترجمے کی زبان منتخب کریں`,
    modalDesc: (base, target) =>
      `آپ اس وقت ${base} میں براؤز کر رہے ہیں۔ وہ زبان منتخب کریں جس میں ${target} کے معانی اور گرامر دیکھنا چاہتے ہیں:`,
    closeLabel: 'بند کریں',
  },
};

/**
 * Concise, localized course highlight blurbs for each target language on the 15-language Hub.
 * Built from structured per-language metadata + localized feature fragments so all 225 combinations
 * render naturally in the learner's selected base language without English leakage.
 */
interface LocalizedFragments {
  letters: (n: number) => string;
  scriptTag: Record<SupportedLanguageId, string>;
  grammarAndPhrases: string;
  studioAudio: string;
  phoneticKeyboard: string;
}

const FRAGMENTS: Record<SupportedLanguageId, LocalizedFragments> = {
  en: {
    letters: (n) => `${n} letters`,
    scriptTag: {
      es: '27 letters (incl. ñ)',
      fr: '26 letters & nasal vowels',
      de: 'Umlauts & ß · Noun genders',
      ru: '33 Cyrillic letters',
      en: '26 letters & phonics',
      pt: 'Brazilian Portuguese · Diacritics',
      ja: 'Hiragana & Katakana',
      ko: 'Hangul consonants & vowels',
      zh: 'Pinyin & 4 tones · Hanzi',
      ar: '28 Arabic letters (RTL)',
      hi: 'Devanagari script',
      tr: '29 letters & vowel harmony',
      id: 'Clean phonetics & grammar',
      bn: 'Bengali script',
      ur: 'Urdu Nastaliq script (RTL)',
    },
    grammarAndPhrases: 'Grammar & everyday phrases',
    studioAudio: 'Studio neural audio',
    phoneticKeyboard: 'Phonetic keyboard',
  },
  es: {
    letters: (n) => `${n} letras`,
    scriptTag: {
      es: '27 letras (con ñ)',
      fr: '26 letras y vocales nasales',
      de: 'Diéresis, ß y géneros',
      ru: '33 letras cirílicas',
      en: '26 letras y fonética',
      pt: 'Portugués brasileño y acentos',
      ja: 'Hiragana y Katakana',
      ko: 'Hangul: consonantes y vocales',
      zh: 'Pinyin, 4 tonos y Hanzi',
      ar: '28 letras árabes (RTL)',
      hi: 'Escritura devanagari',
      tr: '29 letras y armonía vocálica',
      id: 'Fonética clara y gramática',
      bn: 'Escritura bengalí',
      ur: 'Escritura urdu nastaliq (RTL)',
    },
    grammarAndPhrases: 'Gramática y frases útiles',
    studioAudio: 'Audio neuronal nativo',
    phoneticKeyboard: 'Teclado fonético',
  },
  fr: {
    letters: (n) => `${n} lettres`,
    scriptTag: {
      es: '27 lettres (dont ñ)',
      fr: '26 lettres et voyelles nasales',
      de: 'Umlauts, ß et genres',
      ru: '33 lettres cyrilliques',
      en: '26 lettres et phonétique',
      pt: 'Portugais brésilien et accents',
      ja: 'Hiragana et Katakana',
      ko: 'Hangul : consonnes et voyelles',
      zh: 'Pinyin, 4 tons et Hanzi',
      ar: '28 lettres arabes (RTL)',
      hi: 'Écriture devanagari',
      tr: '29 lettres et harmonie vocalique',
      id: 'Phonétique claire et grammaire',
      bn: 'Écriture bengalie',
      ur: 'Écriture ourdoue nastaliq (RTL)',
    },
    grammarAndPhrases: 'Grammaire et phrases du quotidien',
    studioAudio: 'Audio neuronal natif',
    phoneticKeyboard: 'Clavier phonétique',
  },
  de: {
    letters: (n) => `${n} Buchstaben`,
    scriptTag: {
      es: '27 Buchstaben (inkl. ñ)',
      fr: '26 Buchstaben & Nasalvokale',
      de: 'Umlaute, ß & Artikel',
      ru: '33 kyrillische Buchstaben',
      en: '26 Buchstaben & Aussprache',
      pt: 'Brasilianisches Portugiesisch',
      ja: 'Hiragana & Katakana',
      ko: 'Hangul-Konsonanten & Vokale',
      zh: 'Pinyin, 4 Töne & Hanzi',
      ar: '28 arabische Buchstaben (RTL)',
      hi: 'Devanagari-Schrift',
      tr: '29 Buchstaben & Vokalharmonie',
      id: 'Klare Aussprache & Grammatik',
      bn: 'Bengalische Schrift',
      ur: 'Urdu-Nastaliq-Schrift (RTL)',
    },
    grammarAndPhrases: 'Grammatik & Alltagssätze',
    studioAudio: 'Studio-Audio',
    phoneticKeyboard: 'Phonetische Tastatur',
  },
  pt: {
    letters: (n) => `${n} letras`,
    scriptTag: {
      es: '27 letras (com ñ)',
      fr: '26 letras e vogais nasais',
      de: 'Trema, ß e gêneros',
      ru: '33 letras cirílicas',
      en: '26 letras e fonética',
      pt: 'Português brasileiro e acentos',
      ja: 'Hiragana e Katakana',
      ko: 'Hangul: consoantes e vogais',
      zh: 'Pinyin, 4 tons e Hanzi',
      ar: '28 letras árabes (RTL)',
      hi: 'Escrita devanágari',
      tr: '29 letras e harmonia vocálica',
      id: 'Fonética simples e gramática',
      bn: 'Escrita bengali',
      ur: 'Escrita urdu nastaliq (RTL)',
    },
    grammarAndPhrases: 'Gramática e frases úteis',
    studioAudio: 'Áudio neural de estúdio',
    phoneticKeyboard: 'Teclado fonético',
  },
  ru: {
    letters: (n) => `${n} букв`,
    scriptTag: {
      es: '27 букв (включая ñ)',
      fr: '26 букв и носовые гласные',
      de: 'Умлауты, ß и артикли',
      ru: '33 буквы кириллицы',
      en: '26 букв и фонетика',
      pt: 'Бразильский португальский',
      ja: 'Хирагана и катакана',
      ko: 'Хангыль: согласные и гласные',
      zh: 'Пиньинь, 4 тона и иероглифы',
      ar: '28 арабских букв (RTL)',
      hi: 'Письменность деванагари',
      tr: '29 букв и гармония гласных',
      id: 'Чёткая фонетика и грамматика',
      bn: 'Бенгальское письмо',
      ur: 'Письмо урду насталик (RTL)',
    },
    grammarAndPhrases: 'Грамматика и базовые фразы',
    studioAudio: 'Студийное аудио',
    phoneticKeyboard: 'Фонетическая клавиатура',
  },
  id: {
    letters: (n) => `${n} huruf`,
    scriptTag: {
      es: '27 huruf (termasuk ñ)',
      fr: '26 huruf & vokal sengau',
      de: 'Umlaut, ß & gender kata benda',
      ru: '33 huruf Kiril',
      en: '26 huruf & fonetik',
      pt: 'Portugis Brasil & diakritik',
      ja: 'Hiragana & Katakana',
      ko: 'Konsonan & vokal Hangul',
      zh: 'Pinyin, 4 nada & Hanzi',
      ar: '28 huruf Arab (RTL)',
      hi: 'Aksara Devanagari',
      tr: '29 huruf & harmoni vokal',
      id: 'Fonetik jelas & tata bahasa',
      bn: 'Aksara Bengali',
      ur: 'Aksara Urdu Nastaliq (RTL)',
    },
    grammarAndPhrases: 'Tata bahasa & frasa harian',
    studioAudio: 'Audio neural studio',
    phoneticKeyboard: 'Keyboard fonetik',
  },
  tr: {
    letters: (n) => `${n} harf`,
    scriptTag: {
      es: '27 harf (ñ dahil)',
      fr: '26 harf ve geniz ünlüleri',
      de: 'Umlaut, ß ve artikeller',
      ru: '33 Kiril harfi',
      en: '26 harf ve ses bilgisi',
      pt: 'Brezilya Portekizcesi',
      ja: 'Hiragana ve Katakana',
      ko: 'Hangul ünsüz ve ünlüleri',
      zh: 'Pinyin, 4 ton ve Hanzi',
      ar: '28 Arapça harf (RTL)',
      hi: 'Devanagari alfabesi',
      tr: '29 harf ve ünlü uyumu',
      id: 'Sade sesletim ve dilbilgisi',
      bn: 'Bengal alfabesi',
      ur: 'Urduca Nestalik yazısı (RTL)',
    },
    grammarAndPhrases: 'Dilbilgisi ve günlük ifadeler',
    studioAudio: 'Stüdyo seslendirmesi',
    phoneticKeyboard: 'Fonetik klavye',
  },
  zh: {
    letters: (n) => `${n} 个字母`,
    scriptTag: {
      es: '27 个字母（含 ñ）',
      fr: '26 个字母与鼻化元音',
      de: '变元音、ß 与名词词性',
      ru: '33 个西里尔字母',
      en: '26 个字母与自然拼读',
      pt: '巴西葡萄牙语与重音',
      ja: '平假名与片假名',
      ko: '韩文辅音与元音',
      zh: '拼音、四声与汉字',
      ar: '28 个阿拉伯字母（从右向左）',
      hi: '天城文书写系统',
      tr: '29 个字母与元音和谐',
      id: '清晰拼读与实用语法',
      bn: '孟加拉文书写系统',
      ur: '乌尔都语书写（从右向左）',
    },
    grammarAndPhrases: '语法闪卡与日常短语',
    studioAudio: '演播室神经语音',
    phoneticKeyboard: '语音输入键盘',
  },
  ja: {
    letters: (n) => `${n}文字`,
    scriptTag: {
      es: '27文字（ñ を含む）',
      fr: '26文字と鼻母音',
      de: 'ウムラウト・ß・名詞の性',
      ru: '33文字のキリル文字',
      en: '26文字とフォニックス',
      pt: 'ブラジルポルトガル語',
      ja: 'ひらがな・カタカナ',
      ko: 'ハングルの子音と母音',
      zh: 'ピンイン・四声・漢字',
      ar: '28文字のアラビア文字（右から左）',
      hi: 'デーヴァナーガリー文字',
      tr: '29文字と母音調和',
      id: '明快な発音と文法',
      bn: 'ベンガル文字',
      ur: 'ウルドゥー文字（右から左）',
    },
    grammarAndPhrases: '文法カード・日常フレーズ',
    studioAudio: 'スタジオ品質の音声',
    phoneticKeyboard: '発音キーボード',
  },
  ko: {
    letters: (n) => `${n}글자`,
    scriptTag: {
      es: '27글자 (ñ 포함)',
      fr: '26글자 및 비모음',
      de: '움라우트·ß·명사 성',
      ru: '33개 키릴 문자',
      en: '26글자 및 파닉스',
      pt: '브라질 포르투갈어',
      ja: '히라가나 및 가타카나',
      ko: '한글 자음과 모음',
      zh: '병음·성조·한자',
      ar: '28개 아랍 문자 (RTL)',
      hi: '데바나가리 문자',
      tr: '29글자 및 모음 조화',
      id: '명확한 발음과 문법',
      bn: '벵골 문자',
      ur: '우르두 문자 (RTL)',
    },
    grammarAndPhrases: '문법 카드 · 일상 회화',
    studioAudio: '스튜디오 신경망 음성',
    phoneticKeyboard: '음성 입력 키보드',
  },
  hi: {
    letters: (n) => `${n} अक्षर`,
    scriptTag: {
      es: '27 अक्षर (ñ सहित)',
      fr: '26 अक्षर और अनुनासिक स्वर',
      de: 'उमलाउट, ß और लिंग नियम',
      ru: '33 सिरिलिक अक्षर',
      en: '26 अक्षर और उच्चारण',
      pt: 'ब्राज़ीलियाई पुर्तगाली',
      ja: 'हिरागाना और काताकाना',
      ko: 'हंगुल व्यंजन और स्वर',
      zh: 'पिनयिन, 4 स्वर-लहरियाँ और हांज़ी',
      ar: '28 अरबी अक्षर (दाएँ से बाएँ)',
      hi: 'देवनागरी लिपि',
      tr: '29 अक्षर और स्वर सामंजस्य',
      id: 'सरल उच्चारण और व्याकरण',
      bn: 'बंगाली लिपि',
      ur: 'उर्दू नस्तालीक़ लिपि (दाएँ से बाएँ)',
    },
    grammarAndPhrases: 'व्याकरण और दैनिक वाक्यांश',
    studioAudio: 'स्टुडियो न्यूरल ऑडियो',
    phoneticKeyboard: 'फ़ोनेटिक कीबोर्ड',
  },
  ar: {
    letters: (n) => `${n} حرفاً`,
    scriptTag: {
      es: '27 حرفاً (بما فيها ñ)',
      fr: '26 حرفاً وحروف العلة الأنفية',
      de: 'الأحرف الممالة وß وأدوات التعريف',
      ru: '33 حرفاً سيريلياً',
      en: '26 حرفاً والصوتيات',
      pt: 'البرتغالية البرازيلية',
      ja: 'الهيراغانا والكاتاكانا',
      ko: 'حروف الهانغول الساكنة والمتحركة',
      zh: 'البينيين والنغمات الأربع والهانزي',
      ar: '28 حرفاً عربياً (من اليمين لليسار)',
      hi: 'أبجدية الديفاناغاري',
      tr: '29 حرفاً والتوافق الصوتي',
      id: 'نطق واضح وقواعد ميسّرة',
      bn: 'الأبجدية البنغالية',
      ur: 'خط النستعليق الأردي',
    },
    grammarAndPhrases: 'قواعد وعبارات يومية',
    studioAudio: 'صوت استوديو طبيعي',
    phoneticKeyboard: 'لوحة مفاتيح صوتية',
  },
  bn: {
    letters: (n) => `${n}টি বর্ণ`,
    scriptTag: {
      es: '২৭টি বর্ণ (ñ সহ)',
      fr: '২৬টি বর্ণ ও অনুনাসিক স্বর',
      de: 'উমলাউট, ß ও লিঙ্গ নিয়ম',
      ru: '৩৩টি সিরিলিক বর্ণ',
      en: '২৬টি বর্ণ ও ধ্বনিবিজ্ঞান',
      pt: 'ব্রাজিলিয়ান পর্তুগিজ',
      ja: 'হিরাগানা ও কাতাকানা',
      ko: 'হাঙ্গুল ব্যঞ্জন ও স্বরবর্ণ',
      zh: 'পিনইন, ৪টি স্বরভঙ্গি ও হানজি',
      ar: '২৮টি আরবি বর্ণ (ডান থেকে বামে)',
      hi: 'দেবনাগরী লিপি',
      tr: '২৯টি বর্ণ ও স্বরসঙ্গতি',
      id: 'সহজ উচ্চারণ ও ব্যাকরণ',
      bn: 'বাংলা বর্ণমালা',
      ur: 'উর্দু নাস্তালিক লিপি',
    },
    grammarAndPhrases: 'ব্যাকরণ ও দৈনন্দিন বাক্যাংশ',
    studioAudio: 'স্টুডিও নিউরাল অডিও',
    phoneticKeyboard: 'ফোনেটিক কীবোর্ড',
  },
  ur: {
    letters: (n) => `${n} حروف`,
    scriptTag: {
      es: '27 حروف (بشمول ñ)',
      fr: '26 حروف اور غنہ آوازیں',
      de: 'املاؤٹ، ß اور اسم کی جنس',
      ru: '33 سیریلک حروف',
      en: '26 حروف اور تلفظ',
      pt: 'برازیلی پرتگالی',
      ja: 'ہیراگانا اور کاتاکانا',
      ko: 'ہنگل حروفِ صحیح اور علت',
      zh: 'پِن یِن، چار لہجے اور ہانزی',
      ar: '28 عربی حروف (دائیں سے بائیں)',
      hi: 'دیوناگری رسم الخط',
      tr: '29 حروف اور صوتی ہم آہنگی',
      id: 'آسان تلفظ اور گرامر',
      bn: 'بنگالی رسم الخط',
      ur: 'اردو نستعلیق رسم الخط',
    },
    grammarAndPhrases: 'گرامر اور روزمرہ جملے',
    studioAudio: 'اسٹوڈیو نیورل آڈیو',
    phoneticKeyboard: 'فونیٹک کی بورڈ',
  },
};

const PHONETIC_SCRIPT_TARGETS = new Set<SupportedLanguageId>([
  'ru', 'ja', 'ko', 'zh', 'ar', 'hi', 'bn', 'ur',
]);

export const getLocalizedCourseHighlight = (
  targetLang: SupportedLanguageId,
  baseLang: SupportedLanguageId
): string => {
  const f = FRAGMENTS[baseLang] || FRAGMENTS.en;
  const middle = PHONETIC_SCRIPT_TARGETS.has(targetLang)
    ? f.phoneticKeyboard
    : f.grammarAndPhrases;
  return `${f.scriptTag[targetLang]} · ${middle} · ${f.studioAudio}`;
};

export const getNativePickerCopy = (baseLang: SupportedLanguageId): NativePickerCopy =>
  HUB_NATIVE_PICKER_COPY[baseLang] || HUB_NATIVE_PICKER_COPY.en;
