import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { setLanguage } from '../i18n';

export function useLanguage() {
  const { locale, t } = useI18n();
  
  // Current active language
  const currentLanguage = computed(() => locale.value);
  
  // Language options for display
  const languages = [
    { code: 'en', name: 'English' },
    { code: 'fr', name: 'Français' }
  ];
  
  // Is the current language English?
  const isEnglish = computed(() => locale.value === 'en');
  
  // Is the current language French?
  const isFrench = computed(() => locale.value === 'fr');
  
  // Switch language function
  const switchLanguage = (lang: 'en' | 'fr') => {
    setLanguage(lang);
  };
  
  // Toggle between languages (cycles through en, fr)
  const toggleLanguage = () => {
    const newLang = isEnglish.value ? 'fr' : 'en';
    setLanguage(newLang);
  };
  
  return {
    currentLanguage,
    languages,
    isEnglish,
    isFrench,
    switchLanguage,
    toggleLanguage,
    t
  };
} 