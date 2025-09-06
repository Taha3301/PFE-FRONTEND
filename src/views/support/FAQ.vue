<template>
  <div class="bg-gray-50 min-h-screen">
    <!-- Hero Section -->
    <div class="bg-gradient-to-r from-indigo-600 to-purple-700 text-white py-16">
      <div class="max-w-6xl mx-auto px-4 text-center">
        <h1 class="text-4xl font-bold mb-4">{{ $t('faq.title') }}</h1>
        <p class="text-xl max-w-3xl mx-auto opacity-90 mb-8">{{ $t('faq.subtitle') }}</p>
        
        <!-- Search Bar -->
        <div class="max-w-2xl mx-auto relative">
          <input 
            type="text" 
            v-model="searchQuery"
            :placeholder="$t('faq.search')" 
            class="w-full px-5 py-3 rounded-full text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-400 shadow-md"
          />
          <button class="absolute right-3 top-3 text-gray-500">
            <i class="fas fa-search"></i>
          </button>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div id="faq-content" class="max-w-4xl mx-auto px-4 py-12">
      <!-- Category Tabs -->
      <div class="mb-8">
        <div class="flex flex-wrap -mx-1 overflow-x-auto py-1">
          <button 
            v-for="(categoryName, category) in categories" 
            :key="category"
            @click="activeCategory = category === activeCategory ? 'all' : category"
            class="mx-1 my-1 px-4 py-2 rounded-full text-sm font-medium transition-colors duration-200"
            :class="activeCategory === category ? 'bg-indigo-600 text-white' : 'bg-white hover:bg-indigo-50 text-gray-700'"
          >
            {{ categoryName }}
          </button>
          <button 
            @click="activeCategory = 'all'"
            class="mx-1 my-1 px-4 py-2 rounded-full text-sm font-medium transition-colors duration-200"
            :class="activeCategory === 'all' ? 'bg-indigo-600 text-white' : 'bg-white hover:bg-indigo-50 text-gray-700'"
          >
            {{ $t('common.all') }}
          </button>
        </div>
      </div>

      <!-- FAQ Accordion -->
      <div id="faq-items" class="space-y-4">
        <div v-if="filteredFaqs.length === 0" class="text-center py-12">
          <div class="text-5xl mb-4">🔍</div>
          <p class="text-gray-600">{{ $t('faq.nothingFound') }}</p>
        </div>

        <div 
          v-for="(faq, index) in filteredFaqs" 
          :key="index"
          class="bg-white rounded-lg shadow-md overflow-hidden transition-all duration-300"
          :class="{ 'ring-2 ring-indigo-300': faq.open }"
        >
          <button 
            @click="toggleFaq(index)"
            class="w-full px-6 py-4 text-left flex justify-between items-center focus:outline-none focus:bg-indigo-50"
            :class="{ 'bg-indigo-50': faq.open }"
          >
            <h3 class="font-semibold text-gray-800 pr-8">{{ faq.question }}</h3>
            <span class="text-indigo-600 transform transition-transform duration-300" :class="{ 'rotate-180': faq.open }">
              <i class="fas fa-chevron-down"></i>
            </span>
          </button>
          <div 
            v-show="faq.open"
            class="px-6 py-4 text-gray-600 border-t border-gray-100"
          >
            <p>{{ faq.answer }}</p>
          </div>
        </div>
      </div>

      <!-- Contact Support -->
      <div class="mt-12 bg-indigo-50 rounded-xl p-8 text-center">
        <h2 class="text-xl font-semibold text-gray-800 mb-3">{{ $t('faq.contactUs') }}</h2>
        <p class="text-gray-600 mb-6">{{ $t('contact.heroDescription') }}</p>
        <router-link to="/contact" class="px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors duration-200 inline-flex items-center">
          <i class="fas fa-headset mr-2"></i> {{ $t('faq.contactSupport') }}
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';

const { t } = useI18n();
const route = useRoute();
const searchQuery = ref('');
const activeCategory = ref('all');

// Define categories
const categories = computed(() => ({
  'general': t('faq.categories.general'),
  'orders': t('faq.categories.orders'),
  'payments': t('faq.categories.payments'),
  'shipping': t('faq.categories.shipping'),
  'returns': t('faq.categories.returns'),
  'enterprises': t('faq.categories.enterprises')
}));

// Define all FAQs with their categories as a computed property for better i18n reactivity
const allFaqs = computed(() => [
  { 
    question: t('faq.deliveryTime.question'),
    answer: t('faq.deliveryTime.answer'),
    category: 'shipping',
    open: false
  },
  { 
    question: t('faq.returnPolicy.question'),
    answer: t('faq.returnPolicy.answer'),
    category: 'returns',
    open: false
  },
  { 
    question: t('faq.paymentMethods.question'),
    answer: t('faq.paymentMethods.answer'),
    category: 'payments',
    open: false
  },
  { 
    question: t('faq.accountCreation.question'),
    answer: t('faq.accountCreation.answer'),
    category: 'general',
    open: false
  },
  { 
    question: t('faq.passwordReset.question'),
    answer: t('faq.passwordReset.answer'),
    category: 'general',
    open: false
  },
  { 
    question: t('faq.enterpriseJoin.question'),
    answer: t('faq.enterpriseJoin.answer'),
    category: 'enterprises',
    open: false
  },
  { 
    question: t('faq.trackOrder.question'),
    answer: t('faq.trackOrder.answer'),
    category: 'orders',
    open: false
  },
  { 
    question: t('faq.notAtHome.question'),
    answer: t('faq.notAtHome.answer'),
    category: 'shipping',
    open: false
  },
  { 
    question: t('faq.invoice.question'),
    answer: t('faq.invoice.answer'),
    category: 'orders',
    open: false
  },
  { 
    question: t('faq.minimumOrder.question'),
    answer: t('faq.minimumOrder.answer'),
    category: 'orders',
    open: false
  }
]);

// Track open/closed state separately from the FAQ items
const openState = ref(Array(10).fill(false));

// Filter FAQs based on search query and active category
const filteredFaqs = computed(() => {
  return allFaqs.value.map((faq, index) => ({
    ...faq,
    open: openState.value[index]
  })).filter(faq => {
    // Filter by category if not "all"
    if (activeCategory.value !== 'all' && faq.category !== activeCategory.value) {
      return false;
    }
    
    // Filter by search query
    if (searchQuery.value.trim() === '') {
      return true;
    }
    
    const query = searchQuery.value.toLowerCase();
    return faq.question.toLowerCase().includes(query) || 
           faq.answer.toLowerCase().includes(query);
  });
});

// Close all FAQs when changing category or search
watch([searchQuery, activeCategory], () => {
  openState.value = openState.value.map(() => false);
});

// Toggle FAQ open/close
const toggleFaq = (index: number) => {
  // Get the original index in the filtered array
  const faqItem = filteredFaqs.value[index];
  const originalIndex = allFaqs.value.findIndex(
    item => item.question === faqItem.question && item.category === faqItem.category
  );
  
  if (originalIndex !== -1) {
    openState.value[originalIndex] = !openState.value[originalIndex];
  }
};

// Check for URL parameters on mount
onMounted(() => {
  // Check if there are query parameters
  if (route.query.category) {
    const category = route.query.category as string;
    const questionIndex = route.query.question ? parseInt(route.query.question as string, 10) : 0;
    
    // Set the active category
    if (Object.keys(categories.value).includes(category)) {
      activeCategory.value = category;
      
      // Force scroll immediately
      window.scrollTo(0, 400);
      document.documentElement.scrollTop = 400;
      
      // Set up an interval to ensure scroll position
      let scrollAttempts = 0;
      const scrollInterval = setInterval(() => {
        window.scrollTo(0, 400);
        document.documentElement.scrollTop = 400;
        
        // Also try to target the element
        const faqContent = document.getElementById('faq-content');
        if (faqContent) {
          const yOffset = -50; 
          const elementPosition = faqContent.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset + yOffset;
          window.scrollTo({ top: offsetPosition });
        }
        
        scrollAttempts++;
        if (scrollAttempts >= 5) {
          clearInterval(scrollInterval);
        }
      }, 200);
      
      // If a specific question index is provided, open it
      if (!isNaN(questionIndex)) {
        openFaqByIndex(category, questionIndex);
      }
    }
  }
});

// Add event listener for page load to ensure scroll position is maintained
window.addEventListener('load', () => {
  // Check for URL parameters
  if (route.query.category) {
    // Force scroll to the FAQ content
    window.scrollTo(0, 400);
  }
});

// Simplified function to open a specific FAQ item by category and index
const openFaqByIndex = (category: string, questionIndex: number) => {
  // Set the active category
  activeCategory.value = category;
  
  // Get all FAQs for the selected category
  const categoryFaqs = allFaqs.value.filter(faq => faq.category === category);
  
  // Check if the questionIndex is valid
  if (questionIndex >= 0 && questionIndex < categoryFaqs.length) {
    // Find the actual index in the main allFaqs array
    const faqToOpen = categoryFaqs[questionIndex];
    const mainIndex = allFaqs.value.findIndex(faq => 
      faq.question === faqToOpen.question && faq.category === faqToOpen.category
    );
    
    if (mainIndex !== -1) {
      // Close all FAQs first
      openState.value = openState.value.map(() => false);
      
      // Open the selected FAQ
      openState.value[mainIndex] = true;
    }
  }
};
</script>

<style scoped>
/* Any additional component-specific styles */
.rotate-180 {
  transform: rotate(180deg);
}
</style> 