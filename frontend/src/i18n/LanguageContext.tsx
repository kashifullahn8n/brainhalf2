"use client";
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

import en from './locales/en.json';
import es from './locales/es.json';
import fr from './locales/fr.json';
import de from './locales/de.json';
import ar from './locales/ar.json';

const translations: Record<string, any> = { en, es, fr, de, ar };

export type Locale = 'en' | 'es' | 'fr' | 'de' | 'ar';

export const LANGUAGES = [
  { code: 'en', label: 'English', flag: '🇺🇸' },
  { code: 'es', label: 'Español', flag: '🇪🇸' },
  { code: 'fr', label: 'Français', flag: '🇫🇷' },
  { code: 'de', label: 'Deutsch',  flag: '🇩🇪' },
  { code: 'ar', label: 'العربية',  flag: '🇸🇦', dir: 'rtl' }
];

interface LanguageContextType {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  locale: 'en',
  setLocale: () => {},
  t: (k) => k,
});

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('brainhalf_locale') as Locale;
      return saved && (translations as any)[saved] ? saved : 'en';
    }
    return 'en';
  });

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale);
    localStorage.setItem('brainhalf_locale', newLocale);
  };

  useEffect(() => {
    const langData = LANGUAGES.find(l => l.code === locale);
    document.documentElement.lang = locale;
    document.documentElement.dir = langData?.dir || 'ltr';
  }, [locale]);

  const t = (keypath: string): string => {
    const keys = keypath.split('.');
    let current = translations[locale];
    
    for (const key of keys) {
      if (current[key] === undefined) {
        // Fallback to english if translation is missing
        let fallback = translations['en'];
        for (const fbKey of keys) {
          if (fallback[fbKey] === undefined) return keypath;
          fallback = fallback[fbKey];
        }
        return fallback as string;
      }
      current = current[key];
    }
    
    return current as string;
  };

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
