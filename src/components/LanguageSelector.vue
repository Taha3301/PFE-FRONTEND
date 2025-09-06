<template>
  <div class="language-selector">
    <label for="language-select" class="sr-only">{{ t('common.language') }}</label>
    <div class="relative flex items-center language-dropdown-container">
      <div 
        @click="toggleDropdown"
        class="language-dropdown-trigger flex items-center gap-1 py-1.5 px-2 cursor-pointer bg-white/10 backdrop-blur-lg text-white rounded-lg border border-white/20 hover:bg-white/15 transition-all duration-300"
      >
        <font-awesome-icon :icon="['fas', 'globe']" class="text-sm" />
        <span class="text-sm font-medium hidden md:inline">{{ getCurrentLanguageName }}</span>
        <font-awesome-icon :icon="['fas', 'chevron-down']" class="h-3 w-3 ml-1 transition-transform" :class="{'rotate-180': isOpen}" />
      </div>
      
      <div 
        v-show="isOpen"
        class="language-dropdown absolute top-full right-0 mt-1 py-1 bg-white shadow-lg rounded-lg min-w-[120px] z-[9999]"
      >
        <button 
          v-for="lang in languages" 
          :key="lang.code" 
          @click="handleLanguageSelect(lang.code as 'en' | 'fr')"
          class="w-full text-left px-4 py-2 text-gray-700 hover:bg-indigo-100 hover:text-indigo-700 transition-colors flex items-center gap-2"
          :class="{'bg-indigo-50 text-indigo-600': currentLanguage === lang.code}"
        >
          <span v-if="lang.code === 'fr'" class="w-5 h-5 inline-flex items-center justify-center">🇫🇷</span>
          <span v-if="lang.code === 'en'" class="w-5 h-5 inline-flex items-center justify-center">🇬🇧</span>
          {{ lang.name }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch, computed, onMounted, onUnmounted } from 'vue';
import { useLanguage } from '@/composables/useLanguage';

const { 
  currentLanguage: activeLanguage, 
  languages, 
  switchLanguage,
  t
} = useLanguage();

const currentLanguage = ref(activeLanguage.value);
const isOpen = ref(false);

// Watch for external language changes and update selector
watch(activeLanguage, (newLang) => {
  currentLanguage.value = newLang;
});

// Get the name of the current language
const getCurrentLanguageName = computed(() => {
  const lang = languages.find(l => l.code === currentLanguage.value);
  return lang ? lang.name : '';
});

// Toggle dropdown
const toggleDropdown = () => {
  isOpen.value = !isOpen.value;
};

// Handle language selection
const handleLanguageSelect = (langCode: 'en' | 'fr') => {
  switchLanguage(langCode);
  isOpen.value = false;
};

// Handle click outside
const handleClickOutside = (event: MouseEvent) => {
  const target = event.target as HTMLElement;
  if (!target.closest('.language-selector')) {
    isOpen.value = false;
  }
};

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});
</script>

<style scoped>
.language-selector {
  display: inline-block;
  position: relative;
}

.language-dropdown {
  transition: all 0.2s ease-in-out;
}
</style> 