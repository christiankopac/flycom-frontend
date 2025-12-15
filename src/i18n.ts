import { createI18n } from 'vue-i18n';
import sl from './locales/sl';
import en from './locales/en';

const i18n = createI18n({
  legacy: false,
  locale: 'sl', // Default to Slovene
  fallbackLocale: 'en',
  messages: {
    sl,
    en,
  },
});

export default i18n;

