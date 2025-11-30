import { useTranslation } from 'react-i18next';

export type Language = 'pt' | 'es' | 'en';

export const useLanguage = () => {
  const { i18n, t } = useTranslation();

  const changeLanguage = (lang: Language) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('i18nextLng', lang);
  };

  return {
    t,
    language: i18n.language as Language,
    changeLanguage,
  };
};
