<template>
  <footer class="bg-gradient-to-r from-gray-900 via-neutral-900 to-gray-900 text-gray-300 pt-16 pb-8 px-4 relative overflow-hidden">
    <!-- Animated Background Elements -->
    <div class="absolute inset-0 overflow-hidden opacity-5">
      <div class="absolute -top-20 -left-20 w-72 h-72 bg-blue-500 rounded-full blur-3xl"></div>
      <div class="absolute top-40 right-20 w-80 h-80 bg-purple-600 rounded-full blur-3xl"></div>
      <div class="absolute bottom-0 left-1/3 w-60 h-60 bg-indigo-500 rounded-full blur-3xl"></div>
    </div>
    
    <div class="max-w-screen-xl mx-auto relative z-10">
      <!-- Logo and Tagline -->
      <div class="flex flex-col items-center mb-12">
        <h2 class="text-3xl font-bold text-white mb-3 tracking-tight">
          <span class="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">Soukify</span>
        </h2>
        <p class="text-gray-400 text-center max-w-md">{{ $t('footer.tagline') }}</p>
        
        <!-- Social Media Links -->
        <div class="flex space-x-6 mt-6">
          <a href="#" class="transform hover:scale-110 transition-transform duration-300 hover:text-blue-400">
            <i class="fab fa-facebook-f text-xl"></i>
          </a>
          <a href="#" class="transform hover:scale-110 transition-transform duration-300 hover:text-blue-400">
            <i class="fab fa-twitter text-xl"></i>
          </a>
          <a href="#" class="transform hover:scale-110 transition-transform duration-300 hover:text-pink-400">
            <i class="fab fa-instagram text-xl"></i>
          </a>
          <a href="#" class="transform hover:scale-110 transition-transform duration-300 hover:text-blue-500">
            <i class="fab fa-linkedin-in text-xl"></i>
          </a>
        </div>
      </div>
      
      <!-- Main Content Grid - Improved responsiveness -->
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-10 border-b border-gray-800">
        <!-- Column 1: For Clients -->
        <div class="animate-fadeIn animation-delay-100">
          <h3 class="text-white font-semibold mb-5 text-lg flex items-center">
            <i class="fas fa-user mr-2 text-blue-400"></i>
            {{ $t('footer.forClients') }}
          </h3>
          <ul class="space-y-3 text-sm">
            <li class="transform hover:-translate-y-1 transition-transform duration-200">
              <a href="/" @click.prevent="scrollToProducts" class="hover:text-blue-400 flex items-center">
                <i class="fas fa-angle-right mr-2 text-xs text-blue-400"></i>
                {{ $t('footer.links.productCatalog') }}
              </a>
            </li>
            <li class="transform hover:-translate-y-1 transition-transform duration-200">
              <router-link to="/orders" class="hover:text-blue-400 flex items-center">
                <i class="fas fa-angle-right mr-2 text-xs text-blue-400"></i>
                {{ $t('footer.links.orders') }}
              </router-link>
            </li>
            <li class="transform hover:-translate-y-1 transition-transform duration-200">
              <router-link to="/factures" class="hover:text-blue-400 flex items-center">
                <i class="fas fa-angle-right mr-2 text-xs text-blue-400"></i>
                {{ $t('footer.links.invoices') }}
              </router-link>
            </li>
            <li class="transform hover:-translate-y-1 transition-transform duration-200">
              <router-link to="/quotes" class="hover:text-blue-400 flex items-center">
                <i class="fas fa-angle-right mr-2 text-xs text-blue-400"></i>
                {{ $t('footer.links.quotes') }}
              </router-link>
            </li>
          </ul>
        </div>

        <!-- Column 2: For Enterprises -->
        <div class="animate-fadeIn animation-delay-200">
          <h3 class="text-white font-semibold mb-5 text-lg flex items-center">
            <i class="fas fa-building mr-2 text-purple-400"></i>
            {{ $t('footer.forEnterprises') }}
          </h3>
          <ul class="space-y-3 text-sm">
            <li class="transform hover:-translate-y-1 transition-transform duration-200">
              <router-link to="/entreprise-Owner-dashboard" class="hover:text-purple-400 flex items-center">
                <i class="fas fa-angle-right mr-2 text-xs text-purple-400"></i>
                {{ $t('footer.links.dashboard') }}
              </router-link>
            </li>
            <li class="transform hover:-translate-y-1 transition-transform duration-200">
              <router-link to="/entreprise-admin-products" class="hover:text-purple-400 flex items-center">
                <i class="fas fa-angle-right mr-2 text-xs text-purple-400"></i>
                {{ $t('footer.links.productManagement') }}
              </router-link>
            </li>
            <li class="transform hover:-translate-y-1 transition-transform duration-200">
              <router-link to="/enterprise/quotes" class="hover:text-purple-400 flex items-center">
                <i class="fas fa-angle-right mr-2 text-xs text-purple-400"></i>
                {{ $t('footer.links.quoteManagement') }}
              </router-link>
            </li>
            <li class="transform hover:-translate-y-1 transition-transform duration-200">
              <router-link to="/contact?partner=true" class="hover:text-purple-400 flex items-center">
                <i class="fas fa-angle-right mr-2 text-xs text-purple-400"></i>
                {{ $t('footer.links.becomePartner') }}
              </router-link>
            </li>
          </ul>
        </div>

        <!-- Column 3: Support & Help -->
        <div class="animate-fadeIn animation-delay-250">
          <h3 class="text-white font-semibold mb-5 text-lg flex items-center">
            <i class="fas fa-headset mr-2 text-green-400"></i>
            {{ $t('footer.support') }}
          </h3>
          <ul class="space-y-3 text-sm">
            <li class="transform hover:-translate-y-1 transition-transform duration-200">
              <router-link to="/help-center" class="hover:text-green-400 flex items-center">
                <i class="fas fa-angle-right mr-2 text-xs text-green-400"></i>
                {{ $t('footer.links.helpCenter') }}
              </router-link>
            </li>
            <li class="transform hover:-translate-y-1 transition-transform duration-200">
              <router-link to="/contact" class="hover:text-green-400 flex items-center">
                <i class="fas fa-angle-right mr-2 text-xs text-green-400"></i>
                {{ $t('footer.links.contactSupport') }}
              </router-link>
            </li>
            <li class="transform hover:-translate-y-1 transition-transform duration-200">
              <router-link to="/user-guide" class="hover:text-green-400 flex items-center">
                <i class="fas fa-angle-right mr-2 text-xs text-green-400"></i>
                {{ $t('footer.links.userGuide') }}
              </router-link>
            </li>
            <li class="transform hover:-translate-y-1 transition-transform duration-200">
              <router-link to="/faq" class="hover:text-green-400 flex items-center">
                <i class="fas fa-angle-right mr-2 text-xs text-green-400"></i>
                {{ $t('footer.links.faq') }}
              </router-link>
            </li>
          </ul>
        </div>

        <!-- Column 4: Payment & Delivery -->
        <div class="animate-fadeIn animation-delay-300">
          <h3 class="text-white font-semibold mb-5 text-lg flex items-center">
            <i class="fas fa-credit-card mr-2 text-indigo-400"></i>
            {{ $t('footer.payment') }}
          </h3>
          <ul class="space-y-3 text-sm">
            <li class="transform hover:-translate-y-1 transition-transform duration-200">
              <router-link to="/help-center#payment-methods-section" class="hover:text-indigo-400 flex items-center">
                <i class="fas fa-angle-right mr-2 text-xs text-indigo-400"></i>
                {{ $t('footer.links.paymentMethods') }}
              </router-link>
            </li>
            <li class="transform hover:-translate-y-1 transition-transform duration-200">
              <a href="#" @click.prevent="showComingSoon" class="hover:text-indigo-400 flex items-center">
                <i class="fas fa-angle-right mr-2 text-xs text-indigo-400"></i>
                {{ $t('footer.links.deliveryOptions') }}
              </a>
            </li>
            <li class="transform hover:-translate-y-1 transition-transform duration-200">
              <router-link to="/faq?category=returns&question=0" class="hover:text-indigo-400 flex items-center">
                <i class="fas fa-angle-right mr-2 text-xs text-indigo-400"></i>
                {{ $t('footer.links.returns') }}
              </router-link>
            </li>
            <li class="transform hover:-translate-y-1 transition-transform duration-200">
              <a href="#" @click.prevent="toggleTaxInfoModal" class="hover:text-indigo-400 flex items-center">
                <i class="fas fa-angle-right mr-2 text-xs text-indigo-400"></i>
                {{ $t('footer.links.taxes') }}
              </a>
            </li>
          </ul>
        </div>

        <!-- Column 5: Legal & Company -->
        <div class="animate-fadeIn animation-delay-400">
          <h3 class="text-white font-semibold mb-5 text-lg flex items-center">
            <i class="fas fa-balance-scale mr-2 text-pink-400"></i>
            {{ $t('footer.legal') }}
          </h3>
          <ul class="space-y-3 text-sm">
            <li class="transform hover:-translate-y-1 transition-transform duration-200">
              <router-link to="/about" class="hover:text-pink-400 flex items-center">
                <i class="fas fa-angle-right mr-2 text-xs text-pink-400"></i>
                {{ $t('footer.links.aboutUs') }}
              </router-link>
            </li>
            <li class="transform hover:-translate-y-1 transition-transform duration-200">
              <a href="#" @click.prevent="showComingSoon" class="hover:text-pink-400 flex items-center">
                <i class="fas fa-angle-right mr-2 text-xs text-pink-400"></i>
                {{ $t('footer.links.privacy') }}
              </a>
            </li>
            <li class="transform hover:-translate-y-1 transition-transform duration-200">
              <a href="#" @click.prevent="showComingSoon" class="hover:text-pink-400 flex items-center">
                <i class="fas fa-angle-right mr-2 text-xs text-pink-400"></i>
                {{ $t('footer.links.terms') }}
              </a>
            </li>
            <li class="transform hover:-translate-y-1 transition-transform duration-200">
              <a href="#" @click.prevent="showComingSoon" class="hover:text-pink-400 flex items-center">
                <i class="fas fa-angle-right mr-2 text-xs text-pink-400"></i>
                {{ $t('footer.links.legalNotice') }}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <!-- Newsletter Section - Made responsive -->
      <div id="newsletter" class="mt-10 mb-10 py-6 px-4 sm:px-5 bg-gradient-to-r from-gray-800 to-gray-900 rounded-xl border border-gray-700 shadow-lg">
        <div class="flex flex-col md:flex-row items-center justify-between">
          <div class="mb-6 md:mb-0 md:mr-8 text-center md:text-left">
            <h3 class="text-white font-semibold text-lg mb-2">{{ $t('footer.newsletter.title') }}</h3>
            <p class="text-gray-400 text-sm">{{ $t('footer.newsletter.description') }}</p>
          </div>
          <div class="w-full md:w-1/2 flex flex-col sm:flex-row">
            <input 
              type="email" 
              v-model="newsletterEmail"
              :placeholder="$t('footer.newsletter.placeholder')" 
              class="w-full py-3 px-4 bg-gray-700 text-white text-sm rounded-l-lg sm:rounded-r-none rounded-r-lg focus:outline-none border-l-2 border-transparent focus:border-l-blue-500 transition-all duration-300 mb-2 sm:mb-0"
            />
            <button 
              @click="handleNewsletterSubscription"
              :disabled="isSubscribing"
              class="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white font-medium rounded-r-lg sm:rounded-l-none rounded-l-lg hover:from-blue-600 hover:to-purple-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span v-if="isSubscribing">{{ $t('footer.newsletter.subscribing') }}</span>
              <span v-else>{{ $t('footer.newsletter.subscribe') }}</span>
            </button>
          </div>
        </div>
      </div>
      
      <!-- Bottom Bar - Improved responsive layout -->
      <div class="mt-8 pt-4 text-center text-xs text-gray-500 flex flex-col md:flex-row justify-between items-center">
        <div class="mb-4 md:mb-0">
          {{ $t('footer.copyright') }}
        </div>
        <div class="flex flex-wrap justify-center gap-4 md:space-x-6 md:gap-0">
          <a href="#" @click.prevent="showComingSoon" class="hover:text-white transition-colors duration-200">{{ $t('footer.bottomLinks.terms') }}</a>
          <a href="#" @click.prevent="showComingSoon" class="hover:text-white transition-colors duration-200">{{ $t('footer.bottomLinks.privacy') }}</a>
          <a href="#" @click.prevent="showComingSoon" class="hover:text-white transition-colors duration-200">{{ $t('footer.bottomLinks.cookies') }}</a>
          <a href="#" @click.prevent="scrollToTop" class="hover:text-white flex items-center space-x-1 group">
            <span>{{ $t('footer.bottomLinks.top') }}</span>
          </a>
        </div>
      </div>
    </div>

    <!-- Tax Info Modal -->
    <TaxInfoModal :is-open="isTaxInfoModalOpen" @close="toggleTaxInfoModal" />
  </footer>
</template>

<script setup lang="ts">
import { toast } from 'vue3-toastify';
import 'vue3-toastify/dist/index.css';
import { useI18n } from 'vue-i18n';
import { ref } from 'vue';
import TaxInfoModal from './TaxInfoModal.vue';
import { api } from '@/services/api';

const { t } = useI18n();

// Newsletter subscription state
const newsletterEmail = ref('');
const isSubscribing = ref(false);

// Function to handle newsletter subscription
const handleNewsletterSubscription = async () => {
  if (!newsletterEmail.value) {
    toast.error(t('footer.newsletter.errors.emailRequired'), {
      position: "top-center",
      autoClose: 3000,
    });
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newsletterEmail.value)) {
    toast.error(t('footer.newsletter.errors.invalidEmail'), {
      position: "top-center",
      autoClose: 3000,
    });
    return;
  }

  try {
    isSubscribing.value = true;
    
    // Use the api service to make the call
    const response = await api.post('/newsletter/subscribe', { 
      email: newsletterEmail.value 
    });
    
    toast.success(t('footer.newsletter.success'), {
      position: "top-center",
      autoClose: 3000,
    });
    newsletterEmail.value = '';
  } catch (error) {
    console.error('Newsletter subscription error:', error);
    toast.error(t('footer.newsletter.errors.subscriptionFailed'), {
      position: "top-center",
      autoClose: 3000,
    });
  } finally {
    isSubscribing.value = false;
  }
};

// State for Tax Info Modal
const isTaxInfoModalOpen = ref(false);

// Function to toggle the Tax Info Modal
const toggleTaxInfoModal = () => {
  isTaxInfoModalOpen.value = !isTaxInfoModalOpen.value;
};

// Function to show a coming soon notification instead of navigating to non-existent routes
const showComingSoon = () => {
  toast.info(t('toast.comingSoon'), {
    position: "top-center",
    autoClose: 3000,
  });
};

// Function to scroll back to top
const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
};

// Function to scroll to products section
const scrollToProducts = () => {
  // Use router to go to homepage first if not already there
  if (window.location.pathname !== '/') {
    window.location.href = '/#products';
    return;
  }
  
  // If already on homepage, just scroll to the products section
  const productsSection = document.getElementById('products');
  if (productsSection) {
    productsSection.scrollIntoView({ behavior: 'smooth' });
  }
};
</script>

<style>
@import url('https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css');

/* Add hover glow effect for links */
footer a:hover {
  text-shadow: 0 0 8px rgba(100, 149, 237, 0.5);
}

/* Subtle animations for background elements */
@keyframes floatAround {
  0%, 100% { transform: translate(0, 0) rotate(0deg); }
  25% { transform: translate(10px, -10px) rotate(1deg); }
  50% { transform: translate(5px, 5px) rotate(-1deg); }
  75% { transform: translate(-5px, 10px) rotate(1deg); }
}

footer .absolute {
  animation: floatAround 20s ease-in-out infinite;
}

footer .absolute:nth-child(2) {
  animation-delay: -5s;
}

footer .absolute:nth-child(3) {
  animation-delay: -10s;
}

/* Responsive improvements */
@media (max-width: 640px) {
  footer h3 {
    font-size: 1.1rem;
  }
  
  footer .space-y-3 {
    margin-bottom: 1.5rem;
  }
}
</style>
