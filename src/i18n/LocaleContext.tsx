import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Locale, useTranslation, supportedLocales } from './index';

interface LocaleContextType {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  translate: (key: string, params?: Record<string, string | number>) => string;
  t: ReturnType<typeof useTranslation>['t'];
  supportedLocales: typeof supportedLocales;
}

const LocaleContext = createContext<LocaleContextType | undefined>(undefined);

export const LocaleProvider: React.FC<{ children: ReactNode; defaultLocale?: Locale }> = ({
  children,
  defaultLocale = 'zh',
}) => {
  const [locale, setLocaleState] = useState<Locale>(() => {
    const saved = localStorage.getItem('oa_locale');
    return (saved as Locale) || defaultLocale;
  });

  useEffect(() => {
    localStorage.setItem('oa_locale', locale);
  }, [locale]);

  const { t, translate } = useTranslation(locale);

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
  };

  return (
    <LocaleContext.Provider value={{ locale, setLocale, translate, t, supportedLocales }}>
      {children}
    </LocaleContext.Provider>
  );
};

export const useLocale = () => {
  const context = useContext(LocaleContext);
  if (context === undefined) {
    throw new Error('useLocale must be used within a LocaleProvider');
  }
  return context;
};
