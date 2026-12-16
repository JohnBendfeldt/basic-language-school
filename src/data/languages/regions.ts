import { SupportedLanguageId } from './types';

export type LanguageRegion =
  | 'all'
  | 'romance'
  | 'germanic'
  | 'slavic-eurasian'
  | 'east-asian'
  | 'south-asian'
  | 'middle-eastern';

export const LANGUAGE_REGION_MAP: Record<SupportedLanguageId, Exclude<LanguageRegion, 'all'>> = {
  es: 'romance',
  fr: 'romance',
  pt: 'romance',
  en: 'germanic',
  de: 'germanic',
  ru: 'slavic-eurasian',
  tr: 'slavic-eurasian',
  id: 'slavic-eurasian',
  ja: 'east-asian',
  ko: 'east-asian',
  zh: 'east-asian',
  hi: 'south-asian',
  bn: 'south-asian',
  ur: 'south-asian',
  ar: 'middle-eastern',
};

export const HUB_LANGUAGE_ORDER: SupportedLanguageId[] = [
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

export const REGION_ORDER: LanguageRegion[] = [
  'all',
  'romance',
  'germanic',
  'slavic-eurasian',
  'east-asian',
  'south-asian',
  'middle-eastern',
];
