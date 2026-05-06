import { zh } from './locales/zh';
import { en } from './locales/en';

export type Locale = 'zh' | 'en';

export type TranslationKeys = keyof typeof zh;

export const translations: Record<Locale, typeof zh> = {
  zh,
  en,
};

export const getTranslation = (locale: Locale) => {
  return translations[locale];
};

export const useTranslation = (locale: Locale) => {
  const t = translations[locale];
  
  const translate = (key: string, params?: Record<string, string | number>): string => {
    const keys = key.split('.');
    let result: any = t;
    
    for (const k of keys) {
      if (result && typeof result === 'object' && k in result) {
        result = result[k];
      } else {
        return key;
      }
    }
    
    if (typeof result === 'string' && params) {
      return result.replace(/{(\w+)}/g, (_, paramKey) => {
        return String(params[paramKey] ?? '');
      });
    }
    
    return typeof result === 'string' ? result : key;
  };
  
  return { t, translate };
};

export const supportedLocales: { code: Locale; name: string }[] = [
  { code: 'zh', name: '中文' },
  { code: 'en', name: 'English' },
];
