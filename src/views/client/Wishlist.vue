<template>
  <div class="bg-gradient-to-b from-white via-indigo-100 to-indigo-200 min-h-screen pt-20 pb-16 overflow-x-hidden">
    <div class="container mx-auto px-4 py-8 max-w-full">
      <!-- Header with back button and title -->
      <div class="relative flex flex-col sm:flex-row items-center mb-8 gap-4 sm:gap-0">
        <!-- Back button on the top left -->
        <div class="absolute left-0 top-0 z-10">
          <router-link 
            to="/" 
            class="inline-flex items-center gap-1 px-2 py-1 bg-white text-purple-700 border border-purple-200 rounded-md text-xs font-medium shadow-sm hover:bg-purple-50 transition-colors"
            style="min-width:unset; min-height:unset;"
          >
            <span class="text-base">⬅️</span> <span>{{ $t('productDetails.home') }}</span>
          </router-link>
        </div>
        
        <!-- Title centered -->
        <div class="w-full text-center">
          <h1 class="text-2xl sm:text-4xl font-extrabold inline-flex items-center justify-center">
            <span class="text-purple-600 mr-2">💜</span>
            <span class="bg-gradient-to-r from-purple-700 to-pink-500 bg-clip-text text-transparent">
              {{ $t('wishlist.title') }}
            </span>
          </h1>
          <p class="mt-2 text-gray-600 text-sm sm:text-base">
            {{ $t('wishlist.addItems') }}
          </p>
        </div>
      </div>

      <!-- 🔐 Not Authenticated -->
      <div v-if="!authStore.apiKey" class="bg-white/80 backdrop-blur-md rounded-xl shadow-xl p-4 sm:p-6 max-w-lg mx-auto text-center">
        <span class="text-4xl sm:text-5xl">🔒</span>
        <h3 class="mt-4 text-lg sm:text-xl font-semibold text-gray-800">{{ $t('productDetails.loginRequired') }}</h3>
        <p class="mt-2 text-gray-600 text-sm sm:text-base">
          {{ $t('products.loginRequired') }}
        </p>
        <router-link 
          to="/login" 
          class="mt-4 inline-block px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-medium rounded-xl shadow-md hover:shadow-lg transition duration-300 transform hover:-translate-y-1 text-sm sm:text-base w-full sm:w-auto"
        >
          {{ $t('auth.login') }}
        </router-link>
      </div>

      <!-- ⏳ Loading -->
      <div v-else-if="wishlistStore.loading" class="flex justify-center items-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 sm:h-16 sm:w-16 border-t-2 border-b-2 border-purple-600"></div>
      </div>

      <!-- ❌ Empty Wishlist -->
      <div v-else-if="wishlist.length === 0" class="bg-white/80 backdrop-blur-md rounded-xl shadow-xl p-6 sm:p-8 max-w-lg mx-auto text-center">
        <span class="text-4xl sm:text-5xl">💔</span>
        <h3 class="mt-4 text-lg sm:text-xl font-semibold text-gray-800">{{ $t('wishlist.empty') }}</h3>
        <p class="mt-2 text-gray-600 text-sm sm:text-base">
          {{ $t('wishlist.addItems') }}
        </p>
        <button 
          @click="goToHomeAndScrollToProducts" 
          class="mt-4 inline-block px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-medium rounded-xl shadow-md hover:shadow-lg transition duration-300 transform hover:-translate-y-1 text-sm sm:text-base w-full sm:w-auto"
        >
          {{ $t('products.discover') }}
        </button>
      </div>

      <!-- ✅ Wishlist Grid -->
      <div v-else>
        <!-- Wishlist Stats -->
        <div class="bg-white/70 backdrop-blur-md rounded-xl shadow-md p-3 sm:p-4 mb-6 flex flex-wrap gap-3 sm:gap-4 justify-center sm:justify-between items-center">
          <p class="font-medium text-gray-700 text-sm sm:text-base">
            <span class="text-purple-600 font-bold">{{ wishlist.length }}</span> {{ $t('products.found') }}
          </p>
          
          <!-- Sort options -->
          <div class="flex gap-2 items-center">
            <span class="text-xs sm:text-sm text-gray-600">{{ $t('products.sortBy') }}:</span>
            <select 
              class="block px-2 sm:px-3 py-1.5 sm:py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-xs sm:text-sm"
              v-model="sortOption"
            >
              <option value="newest">{{ $t('products.newest') }}</option>
              <option value="priceAsc">{{ $t('products.priceAsc') }}</option>
              <option value="priceDesc">{{ $t('products.priceDesc') }}</option>
            </select>
          </div>
        </div>
        
        <!-- Product Grid -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          <div 
            v-for="product in sortedWishlist" 
            :key="product.id" 
            class="bg-white rounded-xl shadow-md overflow-hidden group transition-all duration-300 hover:shadow-xl hover:-translate-y-2"
          >
            <div class="relative overflow-hidden h-40 sm:h-48">
              <img 
                :src="product.imageUrls.length ? product.imageUrls[0] : '/default-product.jpg'" 
                alt="Image Produit"
                class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
              />
              
              <!-- Floating Actions -->
              <div class="absolute top-2 sm:top-3 right-2 sm:right-3 flex flex-col gap-2">
                <button 
                  @click="wishlistStore.removeFromWishlist(product.id)"
                  class="p-1.5 sm:p-2 bg-white/80 backdrop-blur-sm hover:bg-red-100 text-red-500 rounded-full shadow transition-colors"
                  :title="$t('products.removeFromWishlist')"
                >
                  <span class="text-base sm:text-lg">❤️</span>
                </button>
              </div>
              
              <!-- Price tag -->
              <div class="absolute bottom-2 sm:bottom-3 left-2 sm:left-3">
                <div class="bg-gradient-to-r from-purple-600 to-pink-500 text-white px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm font-bold shadow-md">
                  {{ product.price }} TND
                </div>
              </div>
            </div>
            
            <div class="p-3 sm:p-4">
              <div class="flex justify-between items-start">
                <h3 class="text-base sm:text-lg font-semibold text-gray-800 line-clamp-2 group-hover:text-purple-700 transition-colors">
                  {{ product.name }}
                </h3>
              </div>
              
              <div class="mt-2 flex justify-between items-center">
                <p class="text-xs sm:text-sm text-gray-500">
                  <span class="text-xs bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full">
                    {{ product.entreprise.name }}
                  </span>
                </p>
              </div>
              
              <router-link 
                :to="`/product/${encodeURIComponent(product.name.toLowerCase().replace(/\s+/g, '-'))}-${product.id}`" 
                class="mt-3 sm:mt-4 block w-full text-center py-1.5 sm:py-2 bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-xs sm:text-sm font-medium rounded-lg shadow-sm hover:from-indigo-600 hover:to-purple-600 transition-all"
              >
                {{ $t('products.viewDetails') }}
              </router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>


<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useWishlistStore } from '@/stores/wishlistStore'
import { useAuthStore } from '@/stores/authStore'
import { useRouter } from 'vue-router'
import { toast } from 'vue3-toastify'
import { useI18n } from 'vue-i18n'

const wishlistStore = useWishlistStore()
const authStore = useAuthStore()
const router = useRouter()
const { wishlist, loading } = storeToRefs(wishlistStore)
const { apiKey } = storeToRefs(authStore)
const { t } = useI18n()

// Sorting options
const sortOption = ref('newest')

// Function to navigate to home and scroll to products section
const goToHomeAndScrollToProducts = () => {
  router.push('/').then(() => {
    // Wait for navigation to complete
    setTimeout(() => {
      // Try to find filter or product grid section elements
      const filterSection = document.querySelector('.filter, [class*="filter"], .bg-white\\/70');
      const productGrid = document.querySelector('.grid-cols-1, .grid, [class*="grid"]');
      const searchInput = document.querySelector('input[placeholder*="Search"]');
      
      if (filterSection) {
        // Scroll to the filter section
        filterSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (productGrid) {
        // Scroll to product grid if filter section not found
        productGrid.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (searchInput) {
        // Scroll to search input if nothing else found
        searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        // If no specific elements found, scroll to an estimated position that would show filters and products
        window.scrollTo({
          top: window.innerHeight * 1.5, // Scroll 1.5 viewport heights down
          behavior: 'smooth'
        });
      }
    }, 800); // Increased delay to ensure page has fully loaded with all components
  });
}

// Computed sorted wishlist
const sortedWishlist = computed(() => {
  if (!wishlist.value.length) return []
  
  const sortedList = [...wishlist.value]
  
  switch (sortOption.value) {
    case 'priceAsc':
      return sortedList.sort((a, b) => a.price - b.price)
    case 'priceDesc':
      return sortedList.sort((a, b) => b.price - a.price)
    case 'newest':
    default:
      // Assuming the items are already sorted by newest in the store
      return sortedList
  }
})

onMounted(() => {
  // Check if user is restricted from using wishlist
  if (authStore.isRestrictedFromPurchasing) {
    toast.error(t('products.restrictedFromWishlist'), {
      position: 'top-right',
      autoClose: 5000,
    });
    router.push('/');
    return;
  }

  if (apiKey.value) {
    wishlistStore.fetchWishlist()
  }
})
</script>

<style scoped>
/* Prevent horizontal scrolling */
html, body {
  overflow-x: hidden;
  width: 100%;
  position: relative;
}

/* Responsive styles */
@media (max-width: 640px) {
  .container {
    padding-left: 0.75rem;
    padding-right: 0.75rem;
  }
}

/* Improve touch targets on mobile */
@media (max-width: 768px) {
  button, a {
    min-height: 44px;
  }
}

/* Ensure proper spacing on mobile */
@media (max-width: 640px) {
  .space-y-6 > * + * {
    margin-top: 1rem;
  }
}

/* Line clamp for product titles */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Animation for hover effects */
.transition-transform {
  transition-property: transform;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 300ms;
}
</style>