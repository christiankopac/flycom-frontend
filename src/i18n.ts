import { createI18n } from 'vue-i18n';
import { watch } from 'vue';
import sl from './locales/sl';
import en from './locales/en';

const LOCALE_STORAGE_KEY = 'flycom-locale';

// Load persisted locale or use default
const getInitialLocale = (): string => {
  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (stored === 'sl' || stored === 'en') {
      return stored;
    }
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Error loading locale from localStorage:', error);
  }
  return 'sl'; // Default to Slovene
};

const i18n = createI18n({
  legacy: false,
  locale: getInitialLocale(),
  fallbackLocale: 'en',
  messages: {
    sl,
    en,
  },
});

// Watch for locale changes and persist them
watch(
  () => i18n.global.locale.value,
  (newLocale: string) => {
    try {
      localStorage.setItem(LOCALE_STORAGE_KEY, newLocale);
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Error saving locale to localStorage:', error);
    }
  }
);

export default i18n;
