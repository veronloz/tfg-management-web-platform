import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import caTranslations from './caTranslations.json';

i18n.use(initReactI18next).init({
  resources: { ca: { translation: caTranslations } },
  lng: 'ca',
  fallbackLng: 'ca',
  interpolation: { escapeValue: false },
});

export default i18n;