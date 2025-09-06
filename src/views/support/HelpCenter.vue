<template>
  <div class="bg-gray-50 min-h-screen">
    <!-- Hero Section -->
    <div class="bg-gradient-to-r from-blue-600 to-indigo-700 text-white py-16">
      <div class="max-w-6xl mx-auto px-4 text-center">
        <h1 class="text-4xl font-bold mb-4">{{ $t('helpCenter.title') }}</h1>
        <p class="text-xl max-w-3xl mx-auto opacity-90 mb-8">{{ $t('helpCenter.subtitle') }}</p>
        
        <!-- Search Bar -->
        <form @submit.prevent="handleSearch" class="max-w-2xl mx-auto relative">
          <input 
            type="text" 
            v-model="searchQuery"
            :placeholder="$t('helpCenter.search')" 
            class="w-full px-5 py-3 rounded-full text-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-400 shadow-md"
          />
          <button type="submit" class="absolute right-3 top-3 text-gray-500">
            <i class="fas fa-search"></i>
          </button>
        </form>
      </div>
    </div>

    <!-- Main Content -->
    <div class="max-w-6xl mx-auto px-4 py-12">
      <!-- No Results Message -->
      <div v-if="debouncedSearchQuery.trim() && !hasSearchResults" class="text-center py-10 mb-12">
        <div class="text-5xl mb-4">🔍</div>
        <h3 class="text-xl font-semibold text-gray-700 mb-2">{{ $t('helpCenter.noResults') }}</h3>
        <p class="text-gray-600">{{ $t('faq.nothingFound') }}</p>
      </div>

      <!-- Help Categories (Hide if no results) -->
      <div v-if="!debouncedSearchQuery.trim() || (filteredClientArticles.length > 0 || filteredEnterpriseArticles.length > 0 || filteredOrderArticles.length > 0)" class="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
        <!-- For Clients -->
        <div id="category-clients" class="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
          <div class="bg-blue-50 p-6">
            <div class="text-blue-600 text-4xl mb-4">
              <i class="fas fa-user-circle"></i>
            </div>
            <h2 class="text-xl font-semibold text-gray-800">{{ $t('helpCenter.clients') }}</h2>
          </div>
          <div class="p-6">
            <ul class="space-y-3">
              <li v-for="(article, i) in filteredClientArticles" :key="i" 
                  class="hover:text-blue-600 transition-colors duration-200 cursor-pointer"
                  @click="article.onClick">
                <div :id="`article-${article.id}`"
                   class="flex items-start relative">
                  <span class="text-blue-500 mr-2 mt-1">
                    <i v-if="loadingArticleId !== article.id" class="fas fa-file-alt"></i>
                    <i v-else class="fas fa-spinner fa-spin"></i>
                  </span>
                  <div>
                    <h3 class="font-medium" v-html="debouncedSearchQuery.trim() ? highlightText(article.title, debouncedSearchQuery) : article.title"></h3>
                    <p class="text-sm text-gray-600" v-html="debouncedSearchQuery.trim() ? highlightText(article.preview, debouncedSearchQuery) : article.preview"></p>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <!-- For Enterprises -->
        <div id="category-enterprises" class="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
          <div class="bg-purple-50 p-6">
            <div class="text-purple-600 text-4xl mb-4">
              <i class="fas fa-building"></i>
            </div>
            <h2 class="text-xl font-semibold text-gray-800">{{ $t('helpCenter.enterprises') }}</h2>
          </div>
          <div class="p-6">
            <ul class="space-y-3">
              <li v-for="(article, i) in filteredEnterpriseArticles" :key="i" 
                  class="hover:text-purple-600 transition-colors duration-200 cursor-pointer" 
                  @click="article.onClick">
                <div :id="`article-${article.id}`"
                   class="flex items-start relative">
                  <span class="text-purple-500 mr-2 mt-1">
                    <i v-if="loadingArticleId !== article.id" class="fas fa-file-alt"></i>
                    <i v-else class="fas fa-spinner fa-spin"></i>
                  </span>
                  <div>
                    <h3 class="font-medium" v-html="debouncedSearchQuery.trim() ? highlightText(article.title, debouncedSearchQuery) : article.title"></h3>
                    <p class="text-sm text-gray-600" v-html="debouncedSearchQuery.trim() ? highlightText(article.preview, debouncedSearchQuery) : article.preview"></p>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <!-- Return Policy Section -->
        <div id="category-orders" class="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition-shadow duration-300">
          <div class="bg-green-50 p-6">
            <div class="text-green-600 text-4xl mb-4">
              <i class="fas fa-undo"></i>
            </div>
            <h2 class="text-xl font-semibold text-gray-800">Politique de Retour</h2>
          </div>
          <div class="p-6">
            <ul class="space-y-3">
              <li v-for="(article, i) in filteredOrderArticles" :key="i" 
                  class="hover:text-green-600 transition-colors duration-200 cursor-pointer" 
                  @click="navigateToSpecificFaq('returns', 0)">
                <div :id="`article-${article.id}`"
                   class="flex items-start relative">
                  <span class="text-green-500 mr-2 mt-1">
                    <i v-if="loadingArticleId !== article.id" class="fas fa-file-alt"></i>
                    <i v-else class="fas fa-spinner fa-spin"></i>
                  </span>
                  <div>
                    <h3 class="font-medium" v-html="debouncedSearchQuery.trim() ? highlightText(article.title, debouncedSearchQuery) : article.title"></h3>
                    <p class="text-sm text-gray-600" v-html="debouncedSearchQuery.trim() ? highlightText(article.preview, debouncedSearchQuery) : article.preview"></p>
                  </div>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <!-- Payment Methods Section -->
      <div v-if="!debouncedSearchQuery.trim() || filteredPaymentMethods.length > 0" class="mb-16">
        <h2 id="payment-methods-section" class="text-2xl font-bold text-gray-800 mb-6 flex items-center">
          <i class="fas fa-credit-card text-blue-500 mr-2"></i>
          {{ $t('payments.methodsTitle') }}
        </h2>
        <p class="text-gray-600 mb-8">{{ $t('payments.methodsDescription') }}</p>
        
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div v-for="(method, i) in filteredPaymentMethods" :key="i"
               :id="`payment-method-${method.id}`"
               class="bg-white border border-gray-200 rounded-lg p-5 cursor-pointer hover:shadow-md transition-shadow duration-300"
               @click="navigateToSpecificFaq('payments', 0)">
            <div class="text-center">
              <div class="mx-auto h-14 w-14 flex items-center justify-center rounded-full mb-4" :style="{ backgroundColor: `${method.color}20` }">
                <i :class="method.icon" :style="{ color: method.color }" class="text-2xl"></i>
              </div>
              <h3 class="font-semibold text-lg mb-2" v-html="debouncedSearchQuery.trim() ? highlightText(method.title, debouncedSearchQuery) : method.title"></h3>
              <p class="text-sm text-gray-600" v-html="debouncedSearchQuery.trim() ? highlightText(method.description, debouncedSearchQuery) : method.description"></p>
            </div>
          </div>
        </div>
      </div>

      <!-- Popular Topics -->
      <div v-if="!debouncedSearchQuery.trim() || filteredPopularTopics.length > 0" class="mb-16">
        <h2 class="text-2xl font-bold text-gray-800 mb-6 flex items-center">
          <i class="fas fa-star text-yellow-500 mr-2"></i>
          {{ $t('helpCenter.popularTopics') }}
        </h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div v-for="(topic, i) in filteredPopularTopics" :key="i" 
               :id="`topic-${topic.id}`"
               @click="topic.onClick"
               class="bg-white border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow duration-300 cursor-pointer">
            <div class="text-lg mb-1 text-gray-700 font-medium flex items-center">
              <i :class="['mr-2', topic.icon]" :style="{ color: topic.color }"></i>
              <span v-html="debouncedSearchQuery.trim() ? highlightText(topic.title, debouncedSearchQuery) : topic.title"></span>
            </div>
            <p class="text-gray-600 text-sm" v-html="debouncedSearchQuery.trim() ? highlightText(topic.description, debouncedSearchQuery) : topic.description"></p>
          </div>
        </div>
      </div>

      <!-- Contact Support Section -->
      <div class="bg-gray-100 rounded-xl p-8 text-center">
        <h2 class="text-xl font-semibold text-gray-800 mb-3">{{ $t('helpCenter.contactSupport') }}</h2>
        <p class="text-gray-600 mb-6 max-w-2xl mx-auto">{{ $t('contact.heroDescription') }}</p>
        <button @click="contactSupport" class="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 inline-flex items-center">
          <i v-if="isLoading" class="fas fa-spinner fa-spin mr-2"></i>
          <i v-else class="fas fa-headset mr-2"></i> 
          {{ $t('helpCenter.contactUs') }}
        </button>
      </div>

      <!-- Add a "back to top" button at the bottom -->
      <div class="text-center mt-8">
        <a href="#" @click.prevent="scrollToTop" class="inline-flex items-center text-gray-600 hover:text-blue-600 transition-colors">
          <i class="fas fa-arrow-up mr-2"></i> {{ $t('helpCenter.backToTop') }}
        </a>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';

const { t } = useI18n();
const router = useRouter();
const searchQuery = ref('');
const debouncedSearchQuery = ref('');
const debounceTimeout = ref<number | null>(null);
const activeCategory = ref('');

// Add loading state variables
const isLoading = ref(false);
const loadingArticleId = ref('');

// Function to debounce search input
const debounceSearch = (value: string) => {
  if (debounceTimeout.value) {
    clearTimeout(debounceTimeout.value);
  }
  
  debounceTimeout.value = setTimeout(() => {
    debouncedSearchQuery.value = value;
  }, 300) as unknown as number;
};

// Watch for search query changes and debounce
watch(searchQuery, (newValue) => {
  debounceSearch(newValue);
});

// Function to highlight search term in text
const highlightText = (text: string, query: string) => {
  if (!query.trim()) return text;
  
  try {
    const regex = new RegExp(`(${query.trim()})`, 'gi');
    return text.replace(regex, '<span class="bg-yellow-100 text-gray-800 font-medium">$1</span>');
  } catch (e) {
    // In case of invalid regex characters, return original text
    return text;
  }
};

// Enhanced function to navigate to article detail page
const navigateToArticle = (category: string, articleId: string) => {
  // Set loading state
  isLoading.value = true;
  loadingArticleId.value = articleId;
  
  // Simulate loading time (This would be a real API call in production)
  setTimeout(() => {
    // In a real application, this would navigate to a detailed article page
    // For now, we'll set an anchor and update the URL with params
    router.push({
      path: '/help-center',
      query: { category, article: articleId }
    });
    
    // Reset loading state
    isLoading.value = false;
    loadingArticleId.value = '';
    
    // Scroll to the article
    highlightArticleById(articleId);
  }, 300);
};

// Enhanced function to navigate to category page
const navigateToCategory = (category: string) => {
  // Set loading state
  isLoading.value = true;
  
  // Simulate loading time
  setTimeout(() => {
    activeCategory.value = category;
    
    // Scroll to the category section
    const element = document.getElementById(`category-${category}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    
    // Update URL with category param
    router.push({
      path: '/help-center',
      query: { category }
    });
    
    // Reset loading
    isLoading.value = false;
  }, 200);
};

// Enhanced function to handle contact support with loading state
const contactSupport = () => {
  isLoading.value = true;
  
  setTimeout(() => {
    router.push('/contact');
    isLoading.value = false;
  }, 300);
};

// Enhanced function to navigate to FAQ for a specific topic
const navigateToFaq = (category: string) => {
  // Set loading state
  isLoading.value = true;
  
  // List of categories that exist in the FAQ component
  const validFaqCategories = [
    'general',
    'orders',
    'payments',
    'shipping',
    'returns',
    'enterprises'
  ];
  
  // Special case for security - direct to user guide instead
  if (category === 'security') {
    setTimeout(() => {
      router.push('/user-guide');
      isLoading.value = false;
    }, 300);
    return;
  }
  
  // Only navigate if the category exists in the FAQ
  if (validFaqCategories.includes(category)) {
    // Simulate loading time
    setTimeout(() => {
      router.push({
        path: '/faq',
        query: { category }
      });
      
      // Reset loading
      isLoading.value = false;
    }, 300);
  } else {
    // For invalid categories, reset loading and don't navigate
    isLoading.value = false;
    console.log(`Category '${category}' does not exist in FAQ`);
  }
};

// Function to navigate to payment method details
const navigateToPaymentMethod = (methodId: string) => {
  isLoading.value = true;
  
  setTimeout(() => {
    router.push({
      path: '/help-center/payment-methods',
      query: { method: methodId }
    });
    
    isLoading.value = false;
  }, 300);
};

// Enhanced function to navigate to specific FAQ questions
const navigateToSpecificFaq = (category: string, questionIndex: number) => {
  // Set loading state
  isLoading.value = true;
  
  // Simulate loading time
  setTimeout(() => {
    router.push({
      path: '/faq',
      query: { 
        category,
        question: questionIndex.toString()
      }
    });
    
    // Reset loading
    isLoading.value = false;
  }, 300);
};

// Function to navigate to a specific section in the user guide
const navigateToUserGuideSection = (section: string) => {
  // Set loading state
  isLoading.value = true;
  
  setTimeout(() => {
    router.push({
      path: '/user-guide',
      query: { section }
    });
    
    // Reset loading
    isLoading.value = false;
  }, 300);
};

// Client help articles
const clientArticles = computed(() => [
  {
    id: 'account-setup',
    title: t('helpCenter.articles.accountSetup.title'),
    preview: t('helpCenter.articles.accountSetup.preview'),
    tags: ['account', 'setup', 'profile', 'registration'],
    category: 'general',
    // Navigate to client intro section in user guide
    onClick: () => navigateToUserGuideSection('clientIntro')
  },
  {
    id: 'order-process',
    title: t('helpCenter.articles.orderProcess.title'),
    preview: t('helpCenter.articles.orderProcess.preview'),
    tags: ['order', 'purchase', 'checkout', 'buying'],
    category: 'orders',
    // Navigate to "How can I track my order?" in orders section
    onClick: () => navigateToSpecificFaq('orders', 0)
  },
  {
    id: 'payment-options',
    title: t('helpCenter.articles.paymentOptions.title'),
    preview: t('helpCenter.articles.paymentOptions.preview'),
    tags: ['payment', 'card', 'invoice', 'billing'],
    category: 'payments',
    // Navigate to payment methods question in FAQ
    onClick: () => navigateToSpecificFaq('payments', 0)
  }
]);

// Enterprise help articles
const enterpriseArticles = computed(() => [
  {
    id: 'enterprise-registration',
    title: t('helpCenter.articles.enterpriseRegistration.title'),
    preview: t('helpCenter.articles.enterpriseRegistration.preview'),
    tags: ['enterprise', 'business', 'registration', 'seller'],
    category: 'enterprises',
    onClick: () => navigateToSpecificFaq('enterprises', 0)
  },
  {
    id: 'product-management',
    title: t('helpCenter.articles.productManagement.title'),
    preview: t('helpCenter.articles.productManagement.preview'),
    tags: ['product', 'catalog', 'management', 'inventory'],
    category: 'enterprises',
    onClick: () => navigateToUserGuideSection('enterpriseDashboard')
  },
  {
    id: 'order-fulfillment',
    title: t('helpCenter.articles.orderFulfillment.title'),
    preview: t('helpCenter.articles.orderFulfillment.preview'),
    tags: ['order', 'fulfillment', 'shipping', 'processing'],
    category: 'enterprises',
    onClick: () => navigateToSpecificFaq('enterprises', 2)
  }
]);

// Update the payment articles with specific payment methods
const orderArticles = computed(() => [
  {
    id: 'return-policy',
    title: t('faq.returnPolicy.question'),
    preview: t('faq.returnPolicy.answer').substring(0, 80) + '...',
    tags: ['return', 'refund', 'policy'],
    category: 'returns'
  }
]);

// Add specific payment methods
const paymentMethods = computed(() => [
  {
    id: 'card-payment',
    title: t('payments.cardPayment'),
    description: t('payments.cardPaymentDesc'),
    icon: 'fas fa-credit-card',
    color: '#0891b2'
  },
  {
    id: 'cash-on-delivery',
    title: t('payments.cashOnDelivery'),
    description: t('payments.cashOnDeliveryDesc'),
    icon: 'fas fa-money-bill-wave',
    color: '#059669'
  },
  {
    id: 'bank-transfer',
    title: t('payments.bankTransfer'),
    description: t('payments.bankTransferDesc'),
    icon: 'fas fa-university',
    color: '#4f46e5'
  },
  {
    id: 'pay-later',
    title: t('payments.payLater'),
    description: t('payments.payLaterDesc'),
    icon: 'fas fa-clock',
    color: '#d97706'
  }
]);

// Filter articles based on search query
const filteredClientArticles = computed(() => {
  if (!debouncedSearchQuery.value.trim()) return clientArticles.value;
  
  const query = debouncedSearchQuery.value.toLowerCase();
  return clientArticles.value.filter(article => 
    article.title.toLowerCase().includes(query) || 
    article.preview.toLowerCase().includes(query) ||
    article.tags.some(tag => tag.toLowerCase().includes(query))
  );
});

const filteredEnterpriseArticles = computed(() => {
  if (!debouncedSearchQuery.value.trim()) return enterpriseArticles.value;
  
  const query = debouncedSearchQuery.value.toLowerCase();
  return enterpriseArticles.value.filter(article => 
    article.title.toLowerCase().includes(query) || 
    article.preview.toLowerCase().includes(query) ||
    article.tags.some(tag => tag.toLowerCase().includes(query))
  );
});

const filteredOrderArticles = computed(() => {
  if (!debouncedSearchQuery.value.trim()) return orderArticles.value;
  
  const query = debouncedSearchQuery.value.toLowerCase();
  return orderArticles.value.filter(article => 
    article.title.toLowerCase().includes(query) || 
    article.preview.toLowerCase().includes(query) ||
    article.tags.some(tag => tag.toLowerCase().includes(query))
  );
});

// Popular topics
const popularTopics = computed(() => {
  // List of categories that exist in the FAQ component
  const validFaqCategories = [
    'general',
    'orders',
    'payments',
    'shipping',
    'returns',
    'enterprises'
  ];
  
  // Define all potential topics
  const allTopics = [
    {
      id: 'shipping',
      title: t('helpCenter.shipping'),
      description: t('faq.deliveryTime.answer').substring(0, 90) + '...',
      icon: 'fas fa-truck',
      color: '#4f46e5',
      tags: ['shipping', 'delivery', 'transport'],
      category: 'shipping',
      onClick: () => navigateToSpecificFaq('shipping', 0) // Delivery time question
    },
    {
      id: 'returns',
      title: t('helpCenter.returns'),
      description: t('faq.returnPolicy.answer').substring(0, 90) + '...',
      icon: 'fas fa-undo',
      color: '#059669',
      tags: ['returns', 'refund', 'exchange'],
      category: 'returns',
      onClick: () => navigateToSpecificFaq('returns', 0) // Return policy question
    },
    {
      id: 'security',
      title: t('helpCenter.security'),
      description: t('userGuide.sections.securityTips.tip1') + ' ' + t('userGuide.sections.securityTips.tip1Detail').substring(0, 40) + '...',
      icon: 'fas fa-shield-alt',
      color: '#dc2626',
      tags: ['security', 'password', 'protection', 'privacy'],
      category: 'security',
      onClick: () => navigateToUserGuideSection('securityTips') // Navigate to security section in user guide
    },
    {
      id: 'payments',
      title: t('faq.categories.payments'),
      description: t('faq.paymentMethods.answer').substring(0, 90) + '...',
      icon: 'fas fa-credit-card',
      color: '#0891b2',
      tags: ['payment', 'card', 'invoice', 'billing'],
      category: 'payments',
      onClick: () => navigateToSpecificFaq('payments', 0) // Payment methods question
    },
    {
      id: 'general',
      title: t('faq.categories.general'),
      description: t('faq.accountCreation.answer').substring(0, 90) + '...',
      icon: 'fas fa-info-circle',
      color: '#8b5cf6',
      tags: ['general', 'account', 'information'],
      category: 'general',
      onClick: () => navigateToSpecificFaq('general', 3) // Account creation question
    },
    {
      id: 'enterprises',
      title: t('helpCenter.enterprises'),
      description: t('faq.enterpriseJoin.answer').substring(0, 90) + '...',
      icon: 'fas fa-building',
      color: '#d97706',
      tags: ['enterprise', 'business', 'seller'],
      category: 'enterprises',
      onClick: () => navigateToSpecificFaq('enterprises', 0) // Enterprise join question
    }
  ];
  
  // Filter to include only topics with valid FAQ categories
  return allTopics.filter(topic => 
    validFaqCategories.includes(topic.category) || topic.category === 'security'
  );
});

// Filter popular topics based on search query
const filteredPopularTopics = computed(() => {
  if (!debouncedSearchQuery.value.trim()) return popularTopics.value;
  
  const query = debouncedSearchQuery.value.toLowerCase();
  return popularTopics.value.filter(topic => 
    topic.title.toLowerCase().includes(query) || 
    topic.description.toLowerCase().includes(query) ||
    topic.tags.some(tag => tag.toLowerCase().includes(query))
  );
});

// Add a filter for payment methods based on search
const filteredPaymentMethods = computed(() => {
  if (!debouncedSearchQuery.value.trim()) return paymentMethods.value;
  
  const query = debouncedSearchQuery.value.toLowerCase();
  return paymentMethods.value.filter(method => 
    method.title.toLowerCase().includes(query) || 
    method.description.toLowerCase().includes(query)
  );
});

// Updated hasSearchResults to include payment methods
const hasSearchResults = computed(() => {
  return filteredClientArticles.value.length > 0 || 
         filteredEnterpriseArticles.value.length > 0 || 
         filteredOrderArticles.value.length > 0 || 
         filteredPopularTopics.value.length > 0 ||
         filteredPaymentMethods.value.length > 0;
});

// Function to handle search submission
const handleSearch = () => {
  debouncedSearchQuery.value = searchQuery.value;
};

// Check for URL parameters on mount to set active category/article
onMounted(() => {
  // Handle URL hash for jumping to specific sections
  if (window.location.hash) {
    const targetId = window.location.hash.substring(1); // Remove the # character
    const targetElement = document.getElementById(targetId);
    
    if (targetElement) {
      setTimeout(() => {
        targetElement.scrollIntoView({ behavior: 'smooth' });
      }, 500);
    }
  }
  
  const query = router.currentRoute.value.query;
  
  if (query.category) {
    activeCategory.value = query.category as string;
    
    // Scroll to appropriate section
    setTimeout(() => {
      const element = document.getElementById(`category-${activeCategory.value}`);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }, 300);
  }
  
  // If article ID is provided, find and handle the article
  if (query.article) {
    const articleId = query.article as string;
    highlightArticleById(articleId);
  }
});

// Function to find and highlight an article by its ID
const highlightArticleById = (articleId: string) => {
  // Find the article across all categories
  const allArticles = [
    ...clientArticles.value,
    ...enterpriseArticles.value,
    ...orderArticles.value
  ];
  
  const article = allArticles.find(a => a.id === articleId);
  
  if (article) {
    // Set active category to help with scrolling
    activeCategory.value = article.category;
    
    // Scroll to the article after a short delay
    setTimeout(() => {
      const articleElement = document.getElementById(`article-${articleId}`);
      if (articleElement) {
        articleElement.scrollIntoView({ behavior: 'smooth' });
        
        // Add a highlight animation class
        articleElement.classList.add('highlight-article');
        
        // Remove the highlight class after animation completes
        setTimeout(() => {
          articleElement.classList.remove('highlight-article');
        }, 2000);
      }
    }, 500);
  }
};

// Function to scroll to the top of the page
const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
};
</script>

<style scoped>
/* Highlight animation for articles */
@keyframes highlight-pulse {
  0% {
    background-color: rgba(59, 130, 246, 0.1);
  }
  50% {
    background-color: rgba(59, 130, 246, 0.2);
  }
  100% {
    background-color: transparent;
  }
}

.highlight-article {
  animation: highlight-pulse 2s ease-in-out;
  border-radius: 0.375rem;
  padding: 0.5rem;
  margin: -0.5rem;
}

/* Search highlight styling */
.search-highlight {
  background-color: rgba(252, 211, 77, 0.3);
  padding: 0 2px;
  border-radius: 2px;
}
</style> 