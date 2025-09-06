<template>
  <div class="bg-gray-50 min-h-screen">
    <!-- Hero Section -->
    <div class="bg-gradient-to-r from-green-600 to-teal-700 text-white py-16">
      <div class="max-w-6xl mx-auto px-4 text-center">
        <h1 class="text-4xl font-bold mb-4">{{ $t('userGuide.title') }}</h1>
        <p class="text-xl max-w-3xl mx-auto opacity-90">{{ $t('userGuide.subtitle') }}</p>
      </div>
    </div>

    <!-- Main Content -->
    <div class="max-w-6xl mx-auto px-4 py-12">
      <div class="flex flex-col lg:flex-row gap-8">
        <!-- Sidebar (Table of Contents) on desktop, hidden on mobile -->
        <div class="lg:w-1/4 hidden lg:block">
          <div class="bg-white rounded-lg shadow-md p-6 sticky top-24">
            <h2 class="text-lg font-semibold text-gray-800 mb-4 border-b pb-2">
              {{ $t('userGuide.tableOfContents') }}
            </h2>
            <nav class="space-y-2">
              <a 
                v-for="(section, key) in sections" 
                :key="key"
                @click.prevent="scrollToSection(key)"
                href="#" 
                class="block py-2 px-3 rounded-md hover:bg-gray-100 transition-colors duration-200"
                :class="{ 'bg-blue-50 text-blue-700': activeSection === key }"
              >
                {{ $t(`userGuide.${key}`) }}
              </a>
            </nav>
          </div>
        </div>

        <!-- Mobile Jump Menu (Visible only on mobile) -->
        <div class="lg:hidden mb-6">
          <label for="section-select" class="block text-sm font-medium text-gray-700 mb-1">
            {{ $t('userGuide.jumpTo') }}
          </label>
          <select 
            id="section-select" 
            class="block w-full py-2 px-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            @change="handleSelectChange"
          >
            <option 
              v-for="(section, key) in sections" 
              :key="key"
              :value="key"
            >
              {{ $t(`userGuide.${key}`) }}
            </option>
          </select>
        </div>

        <!-- Main Content (Sections) -->
        <div class="lg:w-3/4">
          <!-- Client Intro Section -->
          <section 
            id="clientIntro" 
            ref="clientIntro"
            class="mb-12 bg-white rounded-lg shadow-md overflow-hidden"
          >
            <div class="border-l-4 border-blue-500 px-6 py-4 bg-blue-50">
              <h2 class="text-2xl font-bold text-gray-800">{{ $t('userGuide.clientIntro') }}</h2>
            </div>
            <div class="p-6">
              <ol class="space-y-8">
                <li v-for="i in 4" :key="i" class="flex">
                  <div class="flex-shrink-0 w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mr-4">
                    <span class="text-xl font-bold text-blue-600">{{ i }}</span>
                  </div>
                  <div>
                    <h3 class="text-lg font-semibold text-gray-800 mb-2">
                      {{ $t(`userGuide.sections.clientIntro.step${i}`) }}
                    </h3>
                    <p class="text-gray-600">
                      {{ $t(`userGuide.sections.clientIntro.step${i}Detail`) }}
                    </p>
                  </div>
                </li>
              </ol>
            </div>
          </section>

          <!-- Enterprise Dashboard Section -->
          <section 
            id="enterpriseDashboard" 
            ref="enterpriseDashboard"
            class="mb-12 bg-white rounded-lg shadow-md overflow-hidden"
          >
            <div class="border-l-4 border-purple-500 px-6 py-4 bg-purple-50">
              <h2 class="text-2xl font-bold text-gray-800">{{ $t('userGuide.enterpriseDashboard') }}</h2>
            </div>
            <div class="p-6">
              <ol class="space-y-8">
                <li v-for="i in 4" :key="i" class="flex">
                  <div class="flex-shrink-0 w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center mr-4">
                    <span class="text-xl font-bold text-purple-600">{{ i }}</span>
                  </div>
                  <div>
                    <h3 class="text-lg font-semibold text-gray-800 mb-2">
                      {{ $t(`userGuide.sections.enterpriseDashboard.step${i}`) }}
                    </h3>
                    <p class="text-gray-600">
                      {{ $t(`userGuide.sections.enterpriseDashboard.step${i}Detail`) }}
                    </p>
                  </div>
                </li>
              </ol>
            </div>
          </section>

          <!-- Security Tips Section -->
          <section 
            id="securityTips" 
            ref="securityTips"
            class="mb-12 bg-white rounded-lg shadow-md overflow-hidden"
          >
            <div class="border-l-4 border-red-500 px-6 py-4 bg-red-50">
              <h2 class="text-2xl font-bold text-gray-800">{{ $t('userGuide.securityTips') }}</h2>
            </div>
            <div class="p-6">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div v-for="i in 4" :key="i" class="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <div class="flex items-center mb-3">
                    <i class="fas fa-shield-alt text-red-500 mr-2"></i>
                    <h3 class="font-semibold text-gray-800">
                      {{ $t(`userGuide.sections.securityTips.tip${i}`) }}
                    </h3>
                  </div>
                  <p class="text-gray-600 text-sm">
                    {{ $t(`userGuide.sections.securityTips.tip${i}Detail`) }}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <!-- Navigation Buttons -->
          <div class="flex justify-between mt-8">
            <button 
              @click="navigateSection(-1)" 
              class="px-5 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors duration-200 flex items-center"
              :disabled="isFirstSection"
              :class="{ 'opacity-50 cursor-not-allowed': isFirstSection }"
            >
              <i class="fas fa-arrow-left mr-2"></i> {{ $t('userGuide.previous') }}
            </button>
            <button 
              v-if="!isLastSection"
              @click="navigateSection(1)" 
              class="px-5 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors duration-200 flex items-center"
            >
              {{ $t('userGuide.next') }} <i class="fas fa-arrow-right ml-2"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';

const { t } = useI18n();
const route = useRoute();

// Define sections using the i18n translations
const sections = reactive({
  clientIntro: {},
  enterpriseDashboard: {},
  securityTips: {}
});

// Refs for each section for scrolling
const clientIntro = ref<HTMLElement | null>(null);
const enterpriseDashboard = ref<HTMLElement | null>(null);
const securityTips = ref<HTMLElement | null>(null);

// Current active section
const activeSection = ref('clientIntro');

// Calculate if we're at the first or last section
const sectionKeys = Object.keys(sections);
const currentSectionIndex = computed(() => sectionKeys.indexOf(activeSection.value));
const isFirstSection = computed(() => currentSectionIndex.value === 0);
const isLastSection = computed(() => currentSectionIndex.value === sectionKeys.length - 1);

// Function to scroll to a specific section
const scrollToSection = (sectionId: string) => {
  activeSection.value = sectionId;
  const sectionElement = {
    clientIntro: clientIntro.value,
    enterpriseDashboard: enterpriseDashboard.value,
    securityTips: securityTips.value
  }[sectionId];

  if (sectionElement) {
    sectionElement.scrollIntoView({ behavior: 'smooth' });
  }
};

// Handle dropdown selection change (mobile)
const handleSelectChange = (event: Event) => {
  const select = event.target as HTMLSelectElement;
  scrollToSection(select.value);
};

// Navigation between sections
const navigateSection = (direction: number) => {
  const newIndex = currentSectionIndex.value + direction;
  if (newIndex >= 0 && newIndex < sectionKeys.length) {
    scrollToSection(sectionKeys[newIndex]);
  }
};

// Observer to track which section is currently visible
onMounted(() => {
  // Check for section parameter in the URL
  if (route.query.section) {
    const sectionId = route.query.section as string;
    if (sectionKeys.includes(sectionId)) {
      // Set the active section from URL parameter
      activeSection.value = sectionId;
      
      // Wait for the DOM to be fully loaded before scrolling
      setTimeout(() => {
        scrollToSection(sectionId);
      }, 300);
    }
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        activeSection.value = entry.target.id;
      }
    });
  }, { threshold: 0.5 });

  // Observe each section
  [clientIntro.value, enterpriseDashboard.value, securityTips.value].forEach(section => {
    if (section) observer.observe(section);
  });
});
</script>

<style scoped>
/* Smooth scrolling for the entire page */
html {
  scroll-behavior: smooth;
}

/* Add some padding to sections to account for fixed headers */
section {
  scroll-margin-top: 2rem;
}
</style> 