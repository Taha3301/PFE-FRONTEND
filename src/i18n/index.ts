import { createI18n } from 'vue-i18n';
import en from '../locales/en.json';
import fr from '../locales/fr.json';

type Locale = 'en' | 'fr';

// Function to get saved language from localStorage
const getSavedLanguage = (): Locale => {
  const savedLang = localStorage.getItem('language');
  if (savedLang && ['en', 'fr'].includes(savedLang)) {
    return savedLang as Locale;
  }
  
  // If no saved language, try to detect browser language
  const browserLang = navigator.language.split('-')[0];
  if (['en', 'fr'].includes(browserLang)) {
    return browserLang as Locale;
  }
  
  return 'en'; // Default to English
};

// Create the i18n instance
const i18n = createI18n({
  legacy: false, // Use the Composition API
  globalInjection: true, // Inject $t, $tc, etc. into all components
  locale: getSavedLanguage(),
  fallbackLocale: 'en',
  messages: {
    en,
    fr
  }
});

// Export a function to change language
export const setLanguage = (lang: Locale) => {
  i18n.global.locale.value = lang;
  localStorage.setItem('language', lang);
  document.querySelector('html')?.setAttribute('lang', lang);
};

export default i18n; 