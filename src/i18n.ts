import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import translations
import commonPt from './locales/pt/common.json';
import landingPt from './locales/pt/landing.json';
import authPt from './locales/pt/auth.json';
import dashboardPt from './locales/pt/dashboard.json';
import legalPt from './locales/pt/legal.json';

import commonEs from './locales/es/common.json';
import landingEs from './locales/es/landing.json';
import authEs from './locales/es/auth.json';
import dashboardEs from './locales/es/dashboard.json';
import legalEs from './locales/es/legal.json';

import commonEn from './locales/en/common.json';
import landingEn from './locales/en/landing.json';
import authEn from './locales/en/auth.json';
import dashboardEn from './locales/en/dashboard.json';
import legalEn from './locales/en/legal.json';

const resources = {
  pt: {
    common: commonPt,
    landing: landingPt,
    auth: authPt,
    dashboard: dashboardPt,
    legal: legalPt,
  },
  es: {
    common: commonEs,
    landing: landingEs,
    auth: authEs,
    dashboard: dashboardEs,
    legal: legalEs,
  },
  en: {
    common: commonEn,
    landing: landingEn,
    auth: authEn,
    dashboard: dashboardEn,
    legal: legalEn,
  },
};

// Don't initialize immediately - export for lazy init
export const initI18n = () => {
  if (!i18n.isInitialized) {
    i18n
      .use(LanguageDetector)
      .use(initReactI18next)
      .init({
        resources,
        fallbackLng: 'pt',
        defaultNS: 'common',
        ns: ['common', 'landing', 'auth', 'dashboard', 'legal'],
        detection: {
          order: ['localStorage', 'navigator'],
          caches: ['localStorage'],
          lookupLocalStorage: 'i18nextLng',
        },
        interpolation: {
          escapeValue: false,
        },
      });
  }
  return i18n;
};

export default i18n;
