<template>
  <div class="min-h-screen bg-gradient-to-b from-white via-indigo-100 to-indigo-200">
    <!-- Header with Search Results Info -->
    <div class="bg-gradient-to-b from-indigo-50 to-indigo-100 py-8 px-4 mb-8">
      <div class="container mx-auto">
        <!-- Header Layout Container -->
        <div class="flex flex-col items-center justify-center relative">
          <!-- Breadcrumb at the top -->
          <div class="w-full flex justify-start mb-4">
            <div class="bg-indigo-100/80 backdrop-blur-sm rounded-lg shadow-md px-4 py-2 border border-indigo-200 text-sm flex items-center gap-2">
              <router-link to="/" class="text-indigo-600 font-medium hover:text-indigo-800 transition-colors flex items-center">
                <font-awesome-icon :icon="['fas', 'home']" class="mr-1" />
                {{ $t('common.home') }}
              </router-link>
              <span class="text-gray-400 font-bold">/</span>
              <template v-if="domainName && domainId">
                <router-link 
                  :to="{ path: '/products', query: { domain: domainId, domainName: domainName } }" 
                  class="text-gray-700 hover:text-indigo-600 transition-colors flex items-center"
                >
                  <font-awesome-icon 
                    v-if="domainIconName" 
                    :icon="['fas', domainIconName]" 
                    class="mr-1 text-indigo-600" 
                  />
                  <span class="hover:underline">{{ domainName }}</span>
                </router-link>
                <template v-if="categoryName">
                  <span class="text-gray-400 font-bold">/</span>
                  <span class="text-indigo-600 font-medium flex items-center">
                    <font-awesome-icon 
                      v-if="categoryIconName" 
                      :icon="['fas', categoryIconName]" 
                      class="mr-1" 
                    />
                    <span>{{ categoryName }}</span>
                  </span>
                </template>
              </template>
            </div>
          </div>

          <!-- Category Title centered -->
          <h1 class="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-purple-600 flex items-center justify-center">
            <font-awesome-icon 
              v-if="categoryIconName && categoryName" 
              :icon="['fas', categoryIconName]" 
              class="mr-2" 
            />
            <font-awesome-icon 
              v-else-if="domainIconName && isDiscountedOnly" 
              :icon="['fas', 'tag']" 
              class="mr-2" 
            />
            <font-awesome-icon 
              v-else-if="domainIconName && !categoryName" 
              :icon="['fas', domainIconName]" 
              class="mr-2" 
            />
            {{ pageTitle }}
          </h1>
          
          <!-- Decorative line below the title -->
          <div class="w-32 sm:w-48 md:w-64 h-1 bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full mt-2"></div>
        </div>
      </div>
    </div>

    <!-- Products Section -->
    <div class="container mx-auto px-4">
      <div class="flex flex-col lg:flex-row gap-8">
        <!-- Filter Sidebar - Hidden when viewing discounted products or on base products page -->
        <div class="w-full lg:w-64 lg:flex-shrink-0" v-if="!isMobileDevice() && shouldShowSmartFilter">
          <div class="bg-gradient-to-br from-indigo-50 to-purple-100 rounded-xl shadow-lg border border-indigo-100 overflow-hidden">
            <SmartFilter 
              :category-id="categoryId" 
              :domain-id="domainId" 
              @filter="handleSmartFilter"
            />
          </div>
        </div>

        <!-- Products Grid -->
        <div class="flex-1">
          <!-- Mobile Filter Button (only visible on mobile and when smart filter should show) -->
          <div class="block lg:hidden mb-4" v-if="shouldShowSmartFilter">
            <button @click="showMobileFilters = true" class="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg flex items-center justify-center gap-2 shadow-md hover:shadow-lg transform hover:-translate-y-1 transition-all duration-300">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
              {{ $t('components.productList.filter') }} {{ $t('products.categories') }}
            </button>
          </div>
          
          <!-- Sort Options -->
          <div class="bg-white/70 backdrop-blur-md p-4 rounded-xl shadow-sm mb-6 border border-indigo-100">
            <div class="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
              <!-- Product Count -->
              <div class="text-gray-800 font-semibold bg-white py-2.5 px-5 rounded-full border border-gray-200 shadow-sm flex items-center">
                <span class="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full w-8 h-8 flex items-center justify-center mr-2">{{ productStore.products.length }}</span>
                <span>{{ $t('products.found') }}</span>
              </div>

              <!-- Sort Dropdown -->
              <div class="flex items-center">
                <label for="sort" class="text-gray-700 font-medium mr-3">{{ $t('components.productList.sort') }}:</label>
                <div class="relative z-10 inline-block text-left">
                  <select 
                    id="sort" 
                    v-model="sortOption" 
                    class="block appearance-none bg-white border border-gray-300 hover:border-indigo-500 px-4 py-2 pr-8 rounded-lg shadow-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    @change="sortProducts"
                  >
                    <option value="recommended">{{ $t('components.productList.recommended') }}</option>
                    <option value="priceAsc">{{ $t('components.productList.priceLowToHigh') }}</option>
                    <option value="priceDesc">{{ $t('components.productList.priceHighToLow') }}</option>
                    <option value="newest">{{ $t('components.productList.newest') }}</option>
                    <option value="rating">{{ $t('components.productList.rating') }}</option>
                    <option value="bestseller">{{ $t('components.productList.bestseller') }}</option>
                    <option value="mostViewed">{{ $t('components.productList.mostViewed') }}</option>
                  </select>
                  <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
                    <svg class="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd"></path>
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Loading State -->
          <div v-if="loading || productStore.loading" class="flex items-center justify-center h-64">
            <div class="spinner">
              <div class="double-bounce1"></div>
              <div class="double-bounce2"></div>
            </div>
          </div>

          <!-- Empty State -->
          <div v-else-if="paginatedProducts.length === 0" class="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-xl p-8 text-center border border-indigo-100 shadow-sm">
            <svg class="mx-auto h-16 w-16 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 class="mt-4 text-lg font-medium text-gray-900">
              {{ getEmptyStateMessage() }}
            </h3>
            <p class="mt-2 text-gray-600">
              {{ getEmptyStateDescription() }}
            </p>
            <div class="mt-6 flex flex-wrap gap-3 justify-center">
              <button @click="resetFilters" class="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700">
                {{ $t('components.productList.reset') }}
              </button>
              <router-link to="/" class="inline-flex items-center px-4 py-2 border border-indigo-600 rounded-md shadow-sm text-sm font-medium text-indigo-600 bg-white hover:bg-indigo-50">
                {{ $t('common.home') }}
              </router-link>
            </div>
          </div>

          <!-- Products Grid -->
          <div v-else>
            <!-- Items per page selector -->
            <div class="flex items-center justify-end mb-4">
              <label for="itemsPerPage" class="text-sm text-gray-600 mr-2">{{ $t('products.itemsPerPage') }}:</label>
              <select 
                id="itemsPerPage"
                v-model="itemsPerPage"
                @change="handleItemsPerPageChange(Number($event.target.value))"
                class="text-sm border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option v-for="option in itemsPerPageOptions" :key="option" :value="option">
                  {{ option }}
                </option>
              </select>
            </div>

            <!-- Products Grid with responsive columns -->
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
              <!-- Product Card -->
              <div v-for="product in paginatedProducts" :key="product.id" class="group bg-gray-50 rounded-xl shadow-md hover:shadow-lg border border-indigo-100 overflow-hidden transition-all duration-300">
                <!-- Product Image with Lazy Loading -->
                <div class="relative h-40 sm:h-48 md:h-56 overflow-hidden">
                  <router-link :to="`/product/${generateSlug(product.name)}-${product.id}`"
                              class="block"
                              @click.native="trackProductView(product.id)">
                    <img 
                      :src="product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls[0] : '/default-product.jpg'" 
                      :alt="product.name"
                      class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                      :data-src="product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls[0] : '/default-product.jpg'"
                    />
                  </router-link>
                  <div v-if="product.discount" class="absolute top-2 right-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white px-2 py-1 rounded-full text-xs font-bold">
                    -{{ product.discount }}%
                  </div>
                </div>

                <!-- Product Info -->
                <div class="p-3 sm:p-4">
                  <!-- Product Name -->
                  <router-link :to="`/product/${generateSlug(product.name)}-${product.id}`" class="block mb-1"
                              @click.native="trackProductView(product.id)">
                    <h3 class="text-sm sm:text-base font-semibold text-gray-800 hover:text-indigo-600 transition-colors line-clamp-2">
                      {{ product.name }}
                    </h3>
                  </router-link>

                  <!-- Product Description -->
                  <p class="text-xs text-gray-500 mb-2 line-clamp-2">
                    {{ product.description }}
                  </p>

                  <!-- Seller Info & Stock -->
                  <div class="mb-2 flex items-center justify-between text-xs">
                    <div class="flex items-center text-gray-500">
                      <font-awesome-icon :icon="['fas', 'store']" class="mr-1 text-indigo-400 w-3.5 h-3.5" />
                      <span v-if="loadingEnterprises">Chargement...</span>
                      <span v-else class="truncate max-w-[120px]" :title="getEnterpriseNameForDisplay(product)">
                        {{ getEnterpriseNameForDisplay(product) }}
                      </span>
                    </div>
                    <div :class="product.stockQuantity > 0 ? 'text-green-500' : 'text-red-500'" class="flex items-center">
                      <font-awesome-icon :icon="product.stockQuantity > 0 ? ['fas', 'check-circle'] : ['fas', 'times-circle']" class="mr-1 w-3.5 h-3.5" />
                      {{ product.stockQuantity > 0 ? $t('products.inStock') : $t('products.outOfStock') }}
                    </div>
                  </div>

                  <!-- Rating Stars -->
                  <div class="flex items-center mb-2">
                    <div class="flex items-center">
                      <font-awesome-icon 
                        v-for="n in 5" 
                        :key="n" 
                        :icon="['fas', 'star']" 
                        :class="n <= Math.round(reviewStore.getProductRating(product.id)) ? 'text-yellow-400' : 'text-gray-300'"
                        class="w-3 h-3 sm:w-4 sm:h-4 mr-0.5 sm:mr-1"
                      />
                    </div>
                    <span class="text-xs text-gray-500 ml-1">({{ reviewStore.getProductReviewCount(product.id) }})</span>
                  </div>

                  <!-- Price Section with Discounts -->
                  <div class="flex justify-between items-center">
                    <div>
                      <span class="text-base sm:text-lg font-bold text-indigo-700">
                        {{ formatPrice(calculateDiscountedPrice(product)) }}
                      </span>
                      <span v-if="product.discount" class="text-xs sm:text-sm text-gray-500 line-through ml-2">
                        {{ formatPrice(product.price) }}
                      </span>
                    </div>
                  </div>

                  <!-- Action Buttons -->
                  <div class="pt-3 mt-2 border-t border-gray-100 flex justify-between">
                    <button 
                      @click="toggleWishlist(product)"
                      class="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-100 hover:bg-indigo-100 transition-colors"
                      :class="{ 'text-red-500': isInWishlist(product.id) }"
                    >
                      <font-awesome-icon :icon="['fas', 'heart']" class="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </button>
                    
                    <button 
                      @click="viewProductDetails(product)"
                      class="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-100 hover:bg-indigo-100 transition-colors"
                    >
                      <font-awesome-icon :icon="['fas', 'eye']" class="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </button>
                    
                    <button 
                      @click="addToCart(product)"
                      :id="`add-to-cart-${product.id}`"
                      class="flex-1 ml-2 py-1.5 sm:py-2 px-2 sm:px-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-md transition-colors flex items-center justify-center"
                      :disabled="product.stockQuantity <= 0"
                      :class="{ 'opacity-50 cursor-not-allowed': product.stockQuantity <= 0 }"
                    >
                      <span class="loading-spinner hidden mr-2">
                        <svg class="animate-spin h-3 w-3 sm:h-4 sm:w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                          <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                          <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                      </span>
                      <font-awesome-icon :icon="['fas', 'cart-plus']" class="mr-1 sm:mr-2 w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      <span class="text-xs sm:text-sm">{{ $t('products.addToCart') }}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <!-- Pagination Controls -->
            <div v-if="totalPages > 1" class="flex flex-col sm:flex-row items-center justify-between mt-8 gap-4">
              <div class="text-sm text-gray-600">
                {{ $t('products.pagination', { 
                  from: (currentPage - 1) * itemsPerPage + 1, 
                  to: Math.min(currentPage * itemsPerPage, sortedProducts.length), 
                  total: sortedProducts.length 
                }) }}
              </div>
              <nav class="inline-flex rounded-md shadow-sm">
                <button 
                  @click="prevPage" 
                  :disabled="currentPage === 1"
                  class="px-3 py-1 rounded-md bg-gray-100 hover:bg-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <font-awesome-icon :icon="['fas', 'chevron-left']" />
                </button>
                
                <!-- Display page numbers with ellipsis if needed -->
                <template v-for="(page, index) in visiblePages" :key="index">
                  <span v-if="page === '...'" class="px-2">...</span>
                  <button 
                    v-else
                    @click="goToPage(page)"
                    :class="[
                      'px-3 py-1 rounded-md',
                      currentPage === page ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white' : 'bg-gray-100 hover:bg-indigo-100'
                    ]"
                  >
                    {{ page }}
                  </button>
                </template>

                <button 
                  @click="nextPage" 
                  :disabled="currentPage === totalPages"
                  class="px-3 py-1 rounded-md bg-gray-100 hover:bg-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <font-awesome-icon :icon="['fas', 'chevron-right']" />
                </button>
              </nav>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Mobile Filters Slide-in Panel -->
    <transition name="slide-in">
      <div 
        v-if="showMobileFilters && shouldShowSmartFilter" 
        class="fixed inset-0 z-[1000] overflow-hidden"
        @click.self="showMobileFilters = false"
      >
        <div class="fixed inset-0 transition-opacity">
          <div class="absolute inset-0 bg-gray-500 bg-opacity-75 backdrop-blur-sm"></div>
        </div>
        
        <div class="fixed inset-y-0 right-0 max-w-full flex">
          <div class="w-screen max-w-md transform transition-transform duration-300 ease-in-out">
            <div class="h-full flex flex-col bg-gradient-to-b from-white via-indigo-50 to-indigo-100 shadow-xl overflow-hidden rounded-l-2xl">
              <!-- Mobile Filter Header -->
              <div class="bg-gradient-to-r from-indigo-600 to-purple-600 p-4 flex items-center justify-between sticky top-0 z-10">
                <h2 class="text-lg font-medium text-white">Filtres</h2>
                <button @click="showMobileFilters = false" class="text-white hover:text-gray-200 focus:outline-none">
                  <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <!-- Mobile Filter Content with safe area padding -->
              <div class="flex-1 p-4 overflow-y-auto pb-safe">
                <SmartFilter 
                  :category-id="categoryId" 
                  :domain-id="domainId" 
                  @filter="handleSmartFilter"
                />
              </div>
              
              <!-- Mobile Filter Footer -->
              <div class="p-4 border-t border-indigo-100 sticky bottom-0 bg-white bg-opacity-90 backdrop-blur-sm">
                <button 
                  @click="showMobileFilters = false" 
                  class="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg flex items-center justify-center gap-2 shadow-md"
                >
                  Appliquer les filtres
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>

    <!-- Back to Top Button -->
    <button 
      v-show="showBackToTop"
      @click="scrollToTop"
      class="fixed bottom-20 right-20 p-3 bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 transition-all duration-300 transform hover:scale-110 z-50 flex items-center justify-center"
      aria-label="Scroll to top"
    >
      <font-awesome-icon :icon="['fas', 'chevron-up']" class="text-xl" />
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, onUnmounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { toast } from 'vue3-toastify';
import { useProductStore } from '@/stores/productStore';
import { useWishlistStore } from '@/stores/wishlistStore';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { useDomainStore } from '@/stores/domainStore';
import { useReviewStore } from '@/stores/reviewStore';
import { useEntrepriseStore } from '@/stores/entrepriseStore';
import { Product } from '@/types';
import { library } from '@fortawesome/fontawesome-svg-core';
import { 
  faStore, faBoxOpen, faHeart, faShoppingCart, faCheckCircle, 
  faTimesCircle, faExclamationCircle, faSearch, faFilter, faEye, 
  faCartPlus, faChevronLeft, faChevronRight, faStar, faTag,
  faMobileAlt, faLaptop, faDesktop, faTabletAlt, faHeadphones, 
  faCamera, faGamepad, faTshirt, faShoppingBag, faShoePrints, 
  faGem, faSprayCan, faHome, faBed, faCouch, faChair, 
  faUtensils, faDumbbell, faRunning, faFootballBall, faBasketballBall, 
  faAppleAlt, faCarrot, faCheese, faBeer, faCoffee, faWineBottle, 
  faPills, faSyringe, faNotesMedical, faCut,
  faCar, faMotorcycle, faBus, faBicycle, faShuttleVan, 
  faBook, faMusic, faFilm, faPaintBrush, faTheaterMasks,
  faChevronUp
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import SmartFilter from '@/components/SmartFilter.vue';
import { useI18n } from 'vue-i18n';
import { api } from '@/services/api';

// Initialize i18n
const { t, i18n } = useI18n();

// Register Font Awesome icons
library.add(
  faStore, faBoxOpen, faHeart, faShoppingCart, faCheckCircle, faTimesCircle, 
  faExclamationCircle, faSearch, faFilter, faEye, faCartPlus,
  faChevronLeft, faChevronRight, faStar, faTag, faChevronUp,
  faMobileAlt, faLaptop, faDesktop, faTabletAlt, faHeadphones, 
  faCamera, faGamepad, faTshirt, faShoppingBag, faShoePrints, 
  faGem, faSprayCan, faHome, faBed, faCouch, faChair, 
  faUtensils, faDumbbell, faRunning, faFootballBall, faBasketballBall, 
  faAppleAlt, faCarrot, faCheese, faBeer, faCoffee, faWineBottle, 
  faPills, faSyringe, faNotesMedical, faCut,
  faCar, faMotorcycle, faBus, faBicycle, faShuttleVan, 
  faBook, faMusic, faFilm, faPaintBrush, faTheaterMasks
);


// Set up stores and utilities
const productStore = useProductStore();
const wishlistStore = useWishlistStore();
const authStore = useAuthStore();
const cartStore = useCartStore();
const domainStore = useDomainStore();
const reviewStore = useReviewStore();
const entrepriseStore = useEntrepriseStore();
const router = useRouter();
const route = useRoute();

// Setup reactive variables
const sortOption = ref('recommended');
const sortedProducts = ref<Product[]>([]);
const loading = ref(false);
const showMobileFilters = ref(false);
const showBackToTop = ref(false);

// Pagination variables
const currentPage = ref(1);
const itemsPerPage = ref(12); // Default to 12 items per page
const itemsPerPageOptions = [12, 24, 36]; // Options for items per page

// Add a loading state for enterprises
const loadingEnterprises = ref(true);

// Add flag to track initialization
const isInitialized = ref(false);

// Add SmartFilter component refs
const desktopSmartFilterRef = ref(null);
const mobileSmartFilterRef = ref(null);

// Parse domain and category IDs from route
const domainId = computed(() => {
  // Get from query params
  const id = route.query.domain;
  return id ? parseInt(id.toString()) : undefined;
});

const domainName = computed(() => {
  // Get from query params
  return route.query.domainName?.toString() || '';
});

const categoryId = computed(() => {
  // Get from query params
  const id = route.query.category;
  return id ? parseInt(id.toString()) : undefined;
});

const categoryName = computed(() => {
  // Get from query params
  return route.query.categoryName?.toString() || '';
});

// Get domain icon name
const domainIconName = computed(() => {
  if (domainId.value) {
    const domain = domainStore.domains.find(d => d.id === domainId.value);
    return domain?.iconName || '';
  }
  return '';
});

// Get category icon name
const categoryIconName = computed(() => {
  if (!domainId.value || !categoryId.value) return '';
  
  const domain = domainStore.domains.find(d => d.id === domainId.value);
  if (!domain) return '';
  
  const category = domain.categories.find(c => c.id === categoryId.value);
  return category?.iconName || '';
});

// Check if we are viewing discounted products
const isDiscountedOnly = computed(() => {
  return route.query.discountedOnly === 'true';
});

// Check if we should show the smart filter
const shouldShowSmartFilter = computed(() => {
  // Hide on base products page with no query parameters
  if (Object.keys(route.query).length === 0) {
    return false;
  }
  
  // Hide on discounted products page
  if (isDiscountedOnly.value) {
    return false;
  }
  
  // Show when there are query parameters (domain, category, etc.)
  return true;
});

// Page title based on route
const pageTitle = computed(() => {
  if (isDiscountedOnly.value) {
    return t('products.promotionsHeader');
  }
  if (route.query.search) {
    return `Résultats pour "${route.query.search}"`;
  }
  if (categoryName.value && domainName.value) {
    return `${categoryName.value} - ${domainName.value}`;
  }
  if (categoryName.value) {
    return categoryName.value;
  }
  if (domainName.value) {
    return domainName.value;
  }
  return 'Tous les produits';
});

// Update paginatedProducts computed property
const paginatedProducts = computed(() => {
  const startIndex = (currentPage.value - 1) * itemsPerPage.value;
  const endIndex = startIndex + itemsPerPage.value;
  return sortedProducts.value.slice(startIndex, endIndex);
});

// Update totalPages computed property
const totalPages = computed(() => {
  return Math.ceil(sortedProducts.value.length / itemsPerPage.value);
});

// Pagination display logic
const maxVisiblePages = 5;
const visiblePages = computed(() => {
  const pages = [];
  
  if (totalPages.value <= maxVisiblePages) {
    // Show all pages if there are few
    for (let i = 1; i <= totalPages.value; i++) {
      pages.push(i);
    }
  } else {
    // Always show first page
    pages.push(1);
    
    // Calculate start and end of visible pages around current
    let start = Math.max(2, currentPage.value - Math.floor(maxVisiblePages / 2) + 1);
    let end = Math.min(totalPages.value - 1, start + maxVisiblePages - 3);
    
    // Adjust start if end is too close to totalPages
    if (end === totalPages.value - 1) {
      start = Math.max(2, end - maxVisiblePages + 3);
    }
    
    // Add ellipsis after first page if needed
    if (start > 2) {
      pages.push('...');
    }
    
    // Add middle pages
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    // Add ellipsis before last page if needed
    if (end < totalPages.value - 1) {
      pages.push('...');
    }
    
    // Always show last page
    pages.push(totalPages.value);
  }
  
  return pages;
});

// Methods
const fetchProducts = async () => {
  loading.value = true;
  try {
    // Check for invalid domain or category IDs first
    if (domainId.value === -1 || categoryId.value === -1) {
      console.log("Invalid domain or category detected, showing empty results");
      // Set products to empty array and skip API call
      productStore.products = [];
      sortProducts();
      return;
    }
    
    // Make sure we use domainId and categoryId as expected by the backend API
    const filters: any = {};
    
    // Only add filters if they have values
    if (domainId.value) {
      filters.domainId = domainId.value.toString();
      console.log(`Adding domainId filter: ${filters.domainId}`);
    }
    
    if (categoryId.value) {
      filters.categoryId = categoryId.value.toString();
      console.log(`Adding categoryId filter: ${filters.categoryId}`);
    }
    
    if (route.query.search) {
      filters.searchQuery = route.query.search.toString();
    }
    
    // Add discounted filter if needed
    if (isDiscountedOnly.value) {
      filters.discountedOnly = 'true';
    }
    
    console.log("Fetching products with filters:", filters);
    
    // If we have no domain or category filters but have discountedOnly,
    // use the fetchDiscountedProducts method
    if (isDiscountedOnly.value && !filters.domainId && !filters.categoryId) {
      await productStore.fetchDiscountedProducts();
    } else {
      // Otherwise use the regular fetch with filters
      await productStore.fetchProducts(filters);
    }
    
    console.log(`Products fetched: ${productStore.products.length}`);
    
    // Fetch reviews for the products
    await fetchReviewsForProducts();
    
    sortProducts(true);
  } catch (error) {
    console.error("Error fetching products:", error);
    toast.error('Erreur lors de la récupération des produits', {
      position: "top-center",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      theme: "colored"
    });
  } finally {
    loading.value = false;
  }
};

// Fetch reviews for all loaded products
const fetchReviewsForProducts = async () => {
  if (!Array.isArray(productStore.products) || productStore.products.length === 0) {
    return;
  }
  
  console.log(`Fetching reviews for ${productStore.products.length} products`);
  
  // Use Promise.all to fetch reviews in parallel
  await Promise.all(
    productStore.products.map(product => 
      reviewStore.fetchProductReviews(product.id)
    )
  );
  
  console.log('Reviews fetched for all products');
};

// Handle smart filter
const handleSmartFilter = async (filterRequest) => {
  loading.value = true;
  try {
    console.log('Handle smart filter request:', filterRequest);
    console.log('Filters object if present:', filterRequest.filters);
    
    // Make sure searchQuery is properly passed from route query if needed
    if (route.query.search && !filterRequest.searchQuery) {
      filterRequest.searchQuery = route.query.search.toString();
      console.log(`Adding search query to filter request: ${filterRequest.searchQuery}`);
    }
    
    // Special handling for discount filter
    if (filterRequest.discountValue !== undefined) {
      console.log(`Processing discount filter with value: ${filterRequest.discountValue}`);
      
      // Ensure the value is treated as a number
      const discountValue = parseInt(filterRequest.discountValue);
      if (!isNaN(discountValue)) {
        // Apply the discount filter - you might need to adjust this based on your API
        filterRequest.discount = discountValue;
        console.log(`Set discount filter to: ${filterRequest.discount}`);
      } else {
        console.warn(`Invalid discount value: ${filterRequest.discountValue}`);
      }
      
      // Remove the temporary discountValue parameter
      delete filterRequest.discountValue;
    }
    
    const result = await productStore.fetchFilteredProducts(filterRequest);
    console.log('Smart filter result:', {
      productCount: result.products?.length || 0,
      firstProduct: result.products?.[0] ? {
        id: result.products[0].id,
        name: result.products[0].name,
        marque: result.products[0].marque
      } : null
    });
    sortProducts(true);
  } catch (error) {
    console.error('Error applying smart filters:', error);
    toast.error('Erreur lors de l\'application des filtres', {
      position: "top-center",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      theme: "colored"
    });
  } finally {
    loading.value = false;
  }
};

// Format price with currency
const formatPrice = (price) => {
  return new Intl.NumberFormat('fr-TN', {
    style: 'currency',
    currency: 'TND',
    minimumFractionDigits: 3,
    maximumFractionDigits: 3
  }).format(price);
};

// Calculate discounted price
const calculateDiscountedPrice = (product) => {
  if (!product.discount) return product.price;
  return product.price * (1 - product.discount / 100);
};

// Sort products based on selected option
const sortProducts = async (skipApiCall = false) => {
  // Check if productStore.products is an array before attempting to spread it
  if (!Array.isArray(productStore.products)) {
    console.warn("productStore.products is not an array:", productStore.products);
    // If products is not an array, set an empty array and return early
    sortedProducts.value = [];
    return;
  }
  
  // If skipApiCall is true, just do client-side sorting
  if (skipApiCall) {
    console.log("Skipping API call and doing client-side sorting only");
    clientSideSorting();
    return;
  }
  
  // Prepare filter options for API call
  const filters = {
    domainId: domainId.value?.toString(),
    categoryId: categoryId.value?.toString(),
    searchQuery: route.query.search?.toString(),
    sort: sortOption.value !== 'recommended' ? sortOption.value : undefined,
    discountedOnly: isDiscountedOnly.value || undefined
  };
  
  console.log("Applying filters and sorting:", filters);
  
  try {
    // Call API with filters
    await productStore.fetchProducts(filters);
    
    // Update sorted products from the API response
    sortedProducts.value = [...productStore.products];
    
    // Reset to first page when filters change
    currentPage.value = 1;
  } catch (error) {
    console.error("Error applying sort/filters:", error);
    // Fallback to client-side sorting if API call fails
    clientSideSorting();
  }
};

// Fallback client-side sorting as backup
const clientSideSorting = () => {
  if (!Array.isArray(productStore.products)) {
    sortedProducts.value = [];
    return;
  }
  
  const filteredProducts = [...productStore.products];
  
  // Then sort the filtered products
  switch (sortOption.value) {
    case 'priceAsc':
      filteredProducts.sort((a, b) => calculateDiscountedPrice(a) - calculateDiscountedPrice(b));
      break;
    case 'priceDesc':
      filteredProducts.sort((a, b) => calculateDiscountedPrice(b) - calculateDiscountedPrice(a));
      break;
    case 'newest':
      // Sort by createdAt date if available, otherwise fallback to ID
      filteredProducts.sort((a, b) => {
        if (a.createdAt && b.createdAt) {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        // Fallback to ID if createdAt is not available
        return b.id.localeCompare(a.id);
      });
      break;
    case 'rating':
      filteredProducts.sort((a, b) => {
        const ratingA = reviewStore.getProductRating(a.id);
        const ratingB = reviewStore.getProductRating(b.id);
        return ratingB - ratingA;
      });
      break;
    case 'bestseller':
      // Sort by number of purchases (if available) or by review count as a proxy
      filteredProducts.sort((a, b) => {
        const reviewCountA = reviewStore.getProductReviewCount(a.id);
        const reviewCountB = reviewStore.getProductReviewCount(b.id);
        return reviewCountB - reviewCountA;
      });
      break;
    case 'mostViewed':
      // Sort by views if available (fallback to other metrics if not)
      filteredProducts.sort((a, b) => {
        // If we had view data, we'd use it here
        const reviewCountA = reviewStore.getProductReviewCount(a.id);
        const reviewCountB = reviewStore.getProductReviewCount(b.id);
        return reviewCountB - reviewCountA;
      });
      break;
    case 'recommended':
    default:
      // 'recommended' - combine rating and discount for a personalized recommendation
      filteredProducts.sort((a, b) => {
        const ratingA = reviewStore.getProductRating(a.id);
        const ratingB = reviewStore.getProductRating(b.id);
        const reviewCountA = reviewStore.getProductReviewCount(a.id);
        const reviewCountB = reviewStore.getProductReviewCount(b.id);
        
        // Calculate a score based on rating, review count, and discount
        const scoreA = (ratingA * 0.5) + (reviewCountA * 0.3) + ((a.discount || 0) * 0.2);
        const scoreB = (ratingB * 0.5) + (reviewCountB * 0.3) + ((b.discount || 0) * 0.2);
        
        return scoreB - scoreA;
      });
      break;
  }
  
  sortedProducts.value = filteredProducts;
  // Reset to first page when filters change
  currentPage.value = 1;
};

// Check if device is mobile
const isMobileDevice = () => {
  return window.innerWidth < 768;
};

// Toggle wishlist
const toggleWishlist = async (product: Product) => {
  if (!authStore.apiKey) {
    toast.info(t('products.loginRequired'), {
      position: "top-center",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true
    });
    router.push('/login');
    return;
  }
  
  try {
    if (isInWishlist(product.id)) {
      await wishlistStore.removeFromWishlist(product.id);
      toast.success(t('products.removedFromWishlist'), {
        position: "top-center",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true
      });
    } else {
      await wishlistStore.addToWishlist(product.id);
      toast.success(t('products.addedToWishlist'), {
        position: "top-center",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true
      });
    }
  } catch (error) {
    toast.error(t('products.wishlistError'), {
      position: "top-center",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true
    });
  }
};

// Check if product is in wishlist
const isInWishlist = (productId: string) => {
  return wishlistStore.isInWishlist(productId);
};

// View product details
const viewProductDetails = (product: Product) => {
  // Track the product view
  trackProductView(product.id);
  
  // Use generateSlug function instead of relying on product.slug which might be undefined
  router.push(`/product/${generateSlug(product.name)}-${product.id}`);
};

// Function to track product views
const trackProductView = async (productId) => {
  try {
    await fetch(`${api.baseUrl}/product/${productId}/view`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authStore.apiKey ? `Bearer ${authStore.apiKey}` : ''
      }
    });
    console.log(`Product view tracked for product ${productId}`);
  } catch (error) {
    console.error('Error tracking product view:', error);
    // Don't show error to user as this is not critical functionality
  }
};

// Add to cart
const addToCart = async (product: Product) => {
  if (product.stockQuantity <= 0) {
    toast.warning('products.outOfStockMessage', {
      position: "top-center",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true
    });
    return;
  }
  
  try {
    // Add loading state to the button
    const button = document.getElementById(`add-to-cart-${product.id}`);
    if (button) {
      button.classList.add('loading');
      button.disabled = true;
    }
    
    // Always add with quantity 1
    await cartStore.addToCart(product.id, 1);
    
    // Toast notification is handled in the cartStore
  } catch (error) {
    console.error('Error adding to cart:', error);
    toast.error('products.addToCartError', {
      position: "top-center",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true
    });
  } finally {
    // Remove loading state
    const button = document.getElementById(`add-to-cart-${product.id}`);
    if (button) {
      button.classList.remove('loading');
      button.disabled = false;
    }
  }
};

// Pagination methods
const goToPage = (page: number) => {
  currentPage.value = page;
  scrollToTop();
};

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--;
    scrollToTop();
  }
};

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++;
    scrollToTop();
  }
};

// Function to scroll to top of page smoothly
const scrollToTop = () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
  showBackToTop.value = false;
};

// Reset filters
const resetFilters = () => {
  const baseParams = {};
  
  // Preserve domain and category IDs if they exist
  if (domainId.value) baseParams.domainId = domainId.value;
  if (categoryId.value) baseParams.categoryId = categoryId.value;
  
  // Fetch products with base params
  loading.value = true;
  productStore.fetchProducts(baseParams)
    .then(() => {
      sortProducts(true);
      // Force refresh UI
      currentPage.value = 1;
    })
    .catch(error => {
      console.error('Error resetting filters:', error);
      toast.error('Error resetting filters', {
        position: "top-center",
        autoClose: 3000
      });
    })
    .finally(() => {
      loading.value = false;
    });
};

// Watch for product store changes to update sorted products
watch(
  () => productStore.products,
  (newProducts) => {
    console.log('Products loaded:', newProducts);
    if (newProducts && newProducts.length > 0) {
      console.log('First product data:', {
        id: newProducts[0].id,
        name: newProducts[0].name,
        entrepriseId: newProducts[0].entrepriseId,
        entreprise: newProducts[0].entreprise
      });
    }
    sortProducts(true);
  },
  { immediate: true }
);

// Watch for sort option changes
watch(
  () => sortOption.value,
  (newSortOption) => {
    // Handle special sort options like ProductList.vue
    if (newSortOption === 'newest') {
      // Use server-side API filtering for newest items
      sortProducts();
    } else if (newSortOption === 'discount') {
      // For discount sorting, use the isDiscountedOnly flag
      isDiscountedOnly.value = true;
      sortOption.value = 'recommended';
    } else {
      // For other sort options, just apply sorting
      sortProducts();
    }
  }
);

// Watch for route changes to update products
watch(
  () => [route.params.domain, route.params.category, route.query.domain, route.query.category, route.query.search, route.query.discountedOnly],
  (newValues, oldValues) => {
    // Only trigger if values actually changed
    if (JSON.stringify(newValues) !== JSON.stringify(oldValues)) {
      console.log("Route changed, refetching products");
      console.log("Route params:", {
        domainParam: route.params.domain,
        categoryParam: route.params.category,
        domainQuery: route.query.domain,
        categoryQuery: route.query.category,
        computedDomainId: domainId.value,
        computedCategoryId: categoryId.value
      });
      fetchProducts();
      currentPage.value = 1; // Reset page when route changes
    }
  },
  { immediate: true, deep: true }
);

// Watch for changes in computed domainId and categoryId
watch(
  [domainId, categoryId],
  ([newDomainId, newCategoryId], [oldDomainId, oldCategoryId]) => {
    if ((newDomainId !== undefined && newDomainId !== oldDomainId) || 
        (newCategoryId !== undefined && newCategoryId !== oldCategoryId)) {
      console.log("Computed IDs changed, refetching products:", {
        oldDomainId,
        newDomainId,
        oldCategoryId,
        newCategoryId
      });
      // Only call fetchProducts if we're not already handling this through the route change watcher
      if (!route.query.domain && !route.query.category) {
        fetchProducts();
      }
    }
  }
);

// Add watch for entreprise store
watch(
  () => entrepriseStore.entreprises,
  (newEnterprises) => {
    console.log('Entreprise store updated:', newEnterprises.map(e => ({
      id: e.id,
      name: e.name
    })));
    if (newEnterprises.length > 0) {
      loadingEnterprises.value = false;
    }
  },
  { immediate: true }
);

// Update getEnterpriseName function
const getEntrepriseName = (entrepriseId: string | number): string => {
  if (!entrepriseId || !entrepriseStore.entreprises.length) {
    console.log('No entrepriseId or empty enterprises store:', {
      entrepriseId,
      enterprisesCount: entrepriseStore.entreprises.length
    });
    return '';
  }

  const match = entrepriseStore.entreprises.find(e => {
    const eId = e.id?.toString().toLowerCase();
    const searchId = entrepriseId?.toString().toLowerCase();
    console.log('Comparing IDs:', { eId, searchId });
    return eId === searchId;
  });

  console.log('Found match:', match);
  return match?.name || 'Non spécifié';
};

// Update getEnterpriseNameForDisplay function
const getEnterpriseNameForDisplay = (product: Product) => {
  // Log the entire product object to debug
  console.log('Product data:', {
    id: product.id,
    name: product.name,
    entreprise: product.entreprise,
    entrepriseId: product.entrepriseId
  });

  // First check if we have the entreprise object directly on the product
  if (product.entreprise?.name) {
    console.log('Found enterprise name in product.entreprise:', product.entreprise.name);
    return product.entreprise.name;
  }

  // If not, try to find it in the entreprise store
  if (product.entrepriseId) {
    const enterprise = entrepriseStore.entreprises.find(e => e.id === product.entrepriseId);
    if (enterprise?.name) {
      console.log('Found enterprise name in store:', enterprise.name);
      return enterprise.name;
    }
  }

  console.log('No enterprise name found for product:', product.id);
  return 'Non spécifié';
};

// Update onMounted hook
onMounted(async () => {
  if (isInitialized.value) return;
  
  try {
    isInitialized.value = true;
    loadingEnterprises.value = true;
    await domainStore.fetchDomains();

    console.log('Loading entreprises...');
    await entrepriseStore.fetchEntreprises();
    console.log('Enterprises loaded:', entrepriseStore.entreprises);
    
    // Add a small delay to ensure the store is updated
    await new Promise(resolve => setTimeout(resolve, 100));
    
    loadingEnterprises.value = false;
    
    // Skip fetchProducts if it will be triggered by route watchers
    if (!route.params.domain && !route.params.category && !route.query.domain && !route.query.category) {
      await fetchProducts();
    }
    
    if (authStore.isAuthenticated) {
      await wishlistStore.fetchWishlist();
    }
    
    window.addEventListener('resize', () => {
      if (isMobileDevice() && showMobileFilters.value) {
        showMobileFilters.value = false;
      }
    });
    
    window.addEventListener('scroll', () => {
      showBackToTop.value = window.scrollY > 500;
    });
  } catch (error) {
    console.error('Error in onMounted:', error);
    loadingEnterprises.value = false;
  }
});

// Helper function to generate slug from name
const getDomainSlug = (id: number) => {
  const domain = domainStore.domains.find(d => d.id === id);
  if (domain) {
    return domain.name.toLowerCase().replace(/\s+/g, '-').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  return '';
};

// Get empty state message based on current filters
const getEmptyStateMessage = () => {
  if (domainName.value && categoryName.value) {
    return t('components.productList.emptyState.noCategoryProducts', {
      category: categoryName.value,
      domain: domainName.value
    });
  } else if (domainName.value) {
    return t('components.productList.emptyState.noDomainProducts', {
      domain: domainName.value
    });
  } else if (categoryName.value) {
    return t('components.productList.emptyState.noCategoryOnly', {
      category: categoryName.value
    });
  } else if (route.query.search) {
    return t('components.productList.emptyState.noSearchResults', {
      query: route.query.search
    });
  }
  return t('components.productList.emptyState.title');
};

// Get empty state description based on current filters
const getEmptyStateDescription = () => {
  if (domainName.value || categoryName.value) {
    return t('components.productList.emptyState.tryOtherFilters');
  } else if (route.query.search) {
    return t('components.productList.emptyState.tryOtherSearch');
  }
  return t('components.productList.emptyState.description');
};

// Method to handle API errors
const handleApiError = (error: any, message: string = 'Une erreur est survenue') => {
  console.error(error);
  toast.error(message, {
    position: "top-center",
    autoClose: 3000,
    hideProgressBar: false,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true,
    theme: "colored"
  });
};

// Clean up event listeners
onUnmounted(() => {
  window.removeEventListener('resize', () => {});
  window.removeEventListener('scroll', () => {});
});

// Add method to handle items per page change
const handleItemsPerPageChange = (value: number) => {
  itemsPerPage.value = value;
  currentPage.value = 1; // Reset to first page when changing items per page
  scrollToTop();
};

// Generate URL-friendly slug from product name
const generateSlug = (name) => {
  if (!name) return 'product';
  
  // First replace special characters with hyphens
  const slug = name.toLowerCase()
    .replace(/[^\w\s-]/g, '') // Remove all non-word chars except spaces and hyphens
    .replace(/[\s_-]+/g, '-') // Replace spaces, underscores and multiple hyphens with single hyphen
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
    
  // Ensure we have a valid slug
  return slug || 'product';
};
</script>

<style>
/* Basic styling only, removing the complex CSS that might be causing issues */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.5s;
}
.fade-enter, .fade-leave-to {
  opacity: 0;
}

/* Scroll to top button animation */
button[aria-label="Scroll to top"] {
  transition: opacity 0.3s ease, transform 0.3s ease;
  opacity: 0.9;
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
  animation: fadeIn 0.3s ease-in-out;
}

button[aria-label="Scroll to top"]:hover {
  opacity: 1;
  transform: scale(1.1) translateY(-2px);
  box-shadow: 0 6px 16px rgba(79, 70, 229, 0.4);
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 0.9; transform: translateY(0); }
}

.loading-spinner {
  border: 4px solid #f3f3f3;
  border-top: 4px solid #3498db;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  animation: spin 1s linear infinite;
  margin: 20px auto;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style> 
