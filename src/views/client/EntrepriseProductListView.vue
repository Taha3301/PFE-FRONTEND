<template>
  <div class="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 py-8 overflow-x-hidden">
    <!-- Navigation Bar -->
    <div class="sticky top-0 z-50 bg-gradient-to-r from-indigo-900/95 to-purple-900/95 backdrop-blur-md border-b border-indigo-700/50 shadow-xl mb-6">
      <div class="container mx-auto px-4 py-4">
        <div class="flex flex-wrap justify-between items-center gap-3">
          <div class="flex gap-3">
            <button @click="router.go(-1)" 
                    class="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-800 to-purple-800 text-indigo-100 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all group border border-indigo-600/50 shadow-lg">
              <font-awesome-icon :icon="['fas', 'arrow-left']" 
                                class="text-indigo-300 group-hover:-translate-x-1 transition-transform" />
              <span>{{ $t('common.back') }}</span>
            </button>
          </div>
          
          <div class="flex gap-3 flex-wrap">
            <router-link :to="`/entreprise/${id}`" 
                        class="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-800 to-purple-800 text-indigo-100 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all group border border-indigo-600/50 shadow-lg">
              <font-awesome-icon :icon="['fas', 'building']" 
                                class="text-indigo-300" />
              <span>{{ $t('productDetails.viewProfile') }}</span>
            </router-link>
            
            <router-link to="/" 
                        class="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-800 to-purple-800 text-indigo-100 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all group border border-indigo-600/50 shadow-lg">
              <font-awesome-icon :icon="['fas', 'home']" 
                                class="text-indigo-300" />
              <span>{{ $t('common.home') }}</span>
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <div class="container mx-auto px-4 max-w-full">
      <!-- Page Header -->
      <div class="mb-8 text-center">
        <h1 v-if="entreprise" class="text-2xl sm:text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-100 to-fuchsia-100 mb-2">
          {{ entreprise.name }} {{ $t('entrepriseDetails.products') }}
        </h1>
        <p class="text-indigo-300 max-w-2xl mx-auto px-2 text-sm sm:text-base">
          {{ $t('products.discover') }} {{ entreprise ? `${$t('productDetails.from')} ${entreprise.name}` : '' }}
        </p>
      </div>

      <!-- Filters Panel -->
      <div class="bg-gradient-to-br from-indigo-900/80 to-purple-900/80 rounded-xl p-3 shadow-xl border border-indigo-700/50 backdrop-blur-sm mb-4">
        <div class="flex flex-wrap gap-3 items-center">
          <!-- Price Filter Dropdown -->
          <div class="relative w-full sm:w-auto sm:min-w-[120px]">
            <select v-model="filters.priceRange" 
                    class="w-full bg-indigo-800/70 border border-indigo-700 rounded-lg px-3 py-1.5 text-indigo-100 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-fuchsia-500 cursor-pointer">
              <option value="all">{{ $t('components.productList.allPrices') }}</option>
              <option value="0-50">< 50 Dt</option>
              <option value="50-100">50 Dt - 100 Dt</option>
              <option value="100-200">100 Dt - 200 Dt</option>
              <option value="200-500">200 Dt - 500 Dt</option>
              <option value="500+">500 Dt +</option>
            </select>
            <div class="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
              <font-awesome-icon :icon="['fas', 'chevron-down']" class="text-indigo-400 text-xs" />
            </div>
          </div>
          
          <!-- Stock Status Dropdown -->
          <div class="relative w-full sm:w-auto sm:min-w-[120px]">
            <select v-model="filters.stockStatus" 
                    class="w-full bg-indigo-800/70 border border-indigo-700 rounded-lg px-3 py-1.5 text-indigo-100 text-sm appearance-none focus:outline-none focus:ring-1 focus:ring-fuchsia-500 cursor-pointer">
              <option value="all">{{ $t('components.productList.allStock') }}</option>
              <option value="in-stock">{{ $t('products.inStock') }}</option>
              <option value="out-of-stock">{{ $t('products.outOfStock') }}</option>
            </select>
            <div class="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
              <font-awesome-icon :icon="['fas', 'chevron-down']" class="text-indigo-400 text-xs" />
            </div>
          </div>
          
          <!-- Filter Button -->
          <button @click="applyFilters" 
                  class="w-full sm:w-auto py-1.5 px-3 bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white text-sm rounded-lg hover:from-fuchsia-500 hover:to-pink-500 transition-all border border-fuchsia-700/50 shadow-lg flex items-center justify-center gap-1.5">
            <font-awesome-icon :icon="['fas', 'filter']" class="text-xs" />
            <span>{{ $t('components.productList.apply') }}</span>
          </button>

          <!-- Filtered Products Count -->
          <div class="w-full sm:w-auto sm:ml-auto text-center sm:text-left">
            <p class="text-indigo-300 text-sm">
              {{ filteredProducts.length }} {{ $t('products.found') }}
            </p>
          </div>
        </div>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="flex flex-col items-center justify-center py-12">
        <div class="animate-spin h-12 w-12 border-4 border-fuchsia-500 border-t-transparent rounded-full mb-4"></div>
        <p class="text-indigo-300">{{ $t('common.loading') }}</p>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="flex flex-col items-center justify-center py-12 text-center">
        <font-awesome-icon :icon="['fas', 'exclamation-circle']" class="text-red-400 text-5xl mb-4" />
        <h2 class="text-2xl font-semibold text-indigo-100 mb-2">{{ $t('common.error') }}</h2>
        <p class="text-indigo-300 mb-6">{{ error }}</p>
        <button @click="fetchProducts" class="bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white px-4 py-2 rounded-lg hover:opacity-90 transition-opacity">
          {{ $t('common.actions.retry') }}
        </button>
      </div>

      <!-- Products Grid -->
      <div v-if="filteredProducts.length > 0" id="company-products-section" class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        <div v-for="product in filteredProducts" :key="product.id" 
             class="bg-gradient-to-br from-indigo-900/80 to-purple-900/80 rounded-xl overflow-hidden shadow-2xl border border-indigo-700/50 backdrop-blur-sm group transition-all duration-300 hover:shadow-fuchsia-500/10 hover:-translate-y-1 relative">
          
          <!-- Product Image with direct link -->
          <router-link :to="`/product/${generateSlug(product.name)}-${product.id}`" class="block">
            <div class="relative aspect-square overflow-hidden">
              <img 
                :src="formatImageUrl(product.imageUrls ? product.imageUrls[0] : undefined)" 
                :alt="product.name"
                class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                @error="handleImageError($event)"
              />
              
              <!-- Discount Badge -->
              <div v-if="product.discount" 
                  class="absolute top-3 left-3 bg-gradient-to-r from-fuchsia-500 to-pink-500 text-white text-xs px-2 py-1 rounded-full">
                -{{ Math.round(product.discount) }}%
              </div>
              
              <!-- Stock Status Badge -->
              <div class="absolute bottom-3 left-3">
                <span v-if="product.stockQuantity > 0" class="bg-green-500/80 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm">
                  {{ $t('products.inStock') }}
                </span>
                <span v-else class="bg-red-500/80 text-white text-xs px-2 py-1 rounded-full backdrop-blur-sm">
                  {{ $t('products.outOfStock') }}
                </span>
              </div>
            </div>
          </router-link>
            
          <!-- Product Details with direct link -->
          <router-link :to="`/product/${generateSlug(product.name)}-${product.id}`" class="block p-4">
            <!-- Product Name -->
            <h3 class="font-medium text-indigo-100 truncate">{{ product.name }}</h3>
            
            <!-- Product Price -->
            <div class="flex items-baseline gap-2 mt-1">
              <span class="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 to-pink-400">
                {{ formatPrice(calculateDiscountedPrice(product)) }}
              </span>
              <span v-if="product.discount" class="text-sm text-indigo-400 line-through">
                {{ formatPrice(product.price) }}
              </span>
            </div>
            
            <!-- Product Rating -->
            <div class="flex items-center gap-1 mt-2">
              <span v-for="star in 5" :key="star" 
                    :class="star <= (product.rating || 0) ? 'text-amber-400' : 'text-indigo-700'">
                ★
              </span>
              <span class="ml-1 text-xs text-indigo-400">
                ({{ product.reviewCount || 0 }})
              </span>
            </div>
            
            <!-- Product Description -->
            <p class="mt-2 text-sm text-indigo-300 line-clamp-2">
              {{ product.description || $t('productDetails.noDescription') }}
            </p>
          </router-link>

          <!-- Action Buttons (visible on hover on desktop, always visible on mobile) -->
          <div class="absolute inset-0 bg-gradient-to-b from-indigo-900/0 via-indigo-900/60 to-indigo-900/90 pointer-events-none flex flex-col justify-end p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 md:block max-md:!opacity-100 max-md:!pointer-events-auto max-md:static max-md:bg-transparent max-md:p-0 max-md:mt-2 max-md:mb-4 max-md:px-4">
            <div class="flex flex-col gap-2 pointer-events-auto">
              <button 
                @click.prevent.stop="addToCart(product)" 
                :disabled="product.stockQuantity <= 0 || authStore.isRestrictedFromPurchasing"
                class="w-full py-2 bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white rounded-lg hover:from-fuchsia-500 hover:to-pink-500 transition-all border border-fuchsia-700/50 shadow-lg disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm">
                <font-awesome-icon :icon="['fas', 'shopping-cart']" />
                <span>{{ $t('products.addToCart') }}</span>
              </button>
              
              <button 
                @click.prevent.stop="toggleWishlist(product)" 
                :disabled="authStore.isRestrictedFromPurchasing || !authStore.isAuthenticated"
                class="w-full py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-500 hover:to-purple-500 transition-all border border-indigo-700/50 shadow-lg disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm">
                <font-awesome-icon :icon="isInWishlist(product.id) ? ['fas', 'heart'] : ['far', 'heart']" 
                                class="text-pink-300" />
                <span>{{ isInWishlist(product.id) ? $t('products.removeFromWishlist') : $t('products.addToWishlist') }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div v-else-if="!loading && !error" class="flex flex-col items-center justify-center py-12 text-center">
        <font-awesome-icon :icon="['fas', 'box-open']" class="text-indigo-400 text-5xl mb-4" />
        <h2 class="text-2xl font-semibold text-indigo-100 mb-2">{{ $t('components.productList.emptyState.title') }}</h2>
        <p class="text-indigo-300 mb-6">{{ $t('components.productList.emptyState.noCategoryOnly', { category: entreprise?.name || '' }) }}</p>
        <router-link to="/products" class="bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white px-4 py-2 rounded-lg hover:opacity-90 transition-opacity">
          {{ $t('cart.continueShopping') }}
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { api, formatImageUrl } from '@/services/api';
import { useReviewStore } from '@/stores/reviewStore';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { useWishlistStore } from '@/stores/wishlistStore';
import { toast } from 'vue3-toastify';
import 'vue3-toastify/dist/index.css';

// Route setup
const route = useRoute();
const router = useRouter();
const id = ref(route.params.id as string);
const i18n = useI18n();

// State
const loading = ref(true);
const error = ref<string | null>(null);
const products = ref<any[]>([]);
const entreprise = ref<any>(null);
const reviewStore = useReviewStore();
const authStore = useAuthStore();
const cartStore = useCartStore();
const wishlistStore = useWishlistStore();

// Filters
const filters = ref({
  priceRange: 'all',
  stockStatus: 'all'
});

// Filtered products
const filteredProducts = computed(() => {
  return products.value.filter(product => {
    const price = calculateDiscountedPrice(product);
    
    // Price range filter
    let priceInRange = true;
    if (filters.value.priceRange !== 'all') {
      const [min, max] = filters.value.priceRange.split('-');
      if (min && max) {
        priceInRange = price >= Number(min) && price <= Number(max);
      } else if (min === '500+') {
        priceInRange = price >= 500;
      }
    }
    
    // Use stockQuantity property for stock filtering
    const stockQuantity = product.stockQuantity !== undefined ? product.stockQuantity : 0;
    
    const stockMatch = filters.value.stockStatus === 'all' || 
                      (filters.value.stockStatus === 'in-stock' && stockQuantity > 0) ||
                      (filters.value.stockStatus === 'out-of-stock' && stockQuantity <= 0);
    
    return priceInRange && stockMatch;
  });
});

// Fetch products for this entreprise
const fetchProducts = async () => {
  try {
    loading.value = true;
    error.value = null;
    
    // Fetch enterprise info first
    const entrepriseResponse = await api.get(`/entreprises/${id.value}`);
    entreprise.value = entrepriseResponse.data;
    
    // Fetch products for this entreprise
    const productsResponse = await api.get(`/product/enterprise/${id.value}`);
    
    if (productsResponse.data && productsResponse.data.$values) {
      // Assign products
      products.value = productsResponse.data.$values;
      
      // Detailed debug log for the first product to understand all available fields
      if (products.value.length > 0) {
        console.log('First product full data:', products.value[0]);
        
        // Extract all quantity-related fields to identify the correct one
        const quantityFields = {};
        for (const key in products.value[0]) {
          if (key.toLowerCase().includes('quant') || key.toLowerCase().includes('stock')) {
            quantityFields[key] = products.value[0][key];
          }
        }
        console.log('Stock-related fields:', quantityFields);
      }
      
      // Log summary of all products
      console.log('Products data:', products.value.map(p => ({
        id: p.id,
        name: p.name,
        price: p.price,
        stockQuantity: p.stockQuantity,
        quantity: p.quantity,
        stock: p.stock,
        inStock: p.inStock
      })));
      
      // Set max price filter based on highest product price
      if (products.value.length > 0) {
        const maxProductPrice = Math.max(...products.value.map(p => p.price));
        filters.value.maxPrice = Math.ceil(maxProductPrice);
      }
      
      // Fetch ratings for each product
      for (const product of products.value) {
        try {
          const reviewData = await reviewStore.fetchProductReviews(product.id);
          if (reviewData) {
            product.rating = reviewData.averageRating;
            product.reviewCount = reviewData.reviews.$values.length;
          }
        } catch (error) {
          console.error(`Error fetching reviews for product ${product.id}:`, error);
        }
      }
      
      console.log(`Loaded ${products.value.length} products for enterprise ${id.value}`);
    } else {
      products.value = [];
    }
  } catch (err: any) {
    console.error('Error fetching enterprise products:', err);
    error.value = err.message || i18n.t('entrepriseProducts.failedToLoad').toString();
  } finally {
    loading.value = false;
  }
};

// Format price with currency
const formatPrice = (price: number) => {
  return price.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' Dt';
};

// Calculate discounted price
const calculateDiscountedPrice = (product: any) => {
  if (!product.discount) return product.price;
  return product.price * (1 - product.discount / 100);
};

// Check if a product is in the wishlist
const isInWishlist = (productId: string) => {
  return wishlistStore.items?.some?.(item => item.id === productId) || false;
};

// Add to cart functionality
const addToCart = async (product: any) => {
  if (authStore.isRestrictedFromPurchasing) {
    toast.error(i18n.t('productDetails.restrictedFromPurchase'), {
      position: "top-center",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true
    });
    return;
  }
  
  if (product.stockQuantity <= 0) {
    toast.error(i18n.t('products.outOfStockMessage'), {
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
    await cartStore.addToCart(product.id, 1);
  } catch (error) {
    console.error('Failed to add product to cart:', error);
  }
};

// Toggle wishlist functionality
const toggleWishlist = async (product: any) => {
  if (!authStore.isAuthenticated) {
    toast.info(i18n.t('productDetails.loginRequired'), {
      position: "top-center",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true
    });
    return;
  }
  
  if (authStore.isRestrictedFromPurchasing) {
    toast.error(i18n.t('productDetails.restrictedFromWishlist'), {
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
    if (isInWishlist(product.id)) {
      await wishlistStore.removeFromWishlist(product.id);
      toast.success(i18n.t('products.removeFromWishlistSuccess'), {
        position: "top-center",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true
      });
    } else {
      await wishlistStore.addToWishlist(product.id);
      toast.success(i18n.t('products.addToWishlistSuccess'), {
        position: "top-center",
        autoClose: 3000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true
      });
    }
  } catch (error) {
    console.error('Failed to update wishlist:', error);
    toast.error(i18n.t('products.wishlistError'), {
      position: "top-center",
      autoClose: 3000,
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true
    });
  }
};

// Apply filters
const applyFilters = () => {
  // No need to do anything as the computed property automatically updates
  toast.info(i18n.t('components.productList.filtersApplied'), {
    position: "top-center",
    autoClose: 1500,
    hideProgressBar: true,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true
  });
};

// Reset filters
const resetFilters = () => {
  filters.value = {
    priceRange: 'all',
    stockStatus: 'all'
  };
  
  toast.info(i18n.t('components.productList.filtersReset'), {
    position: "top-center",
    autoClose: 1500,
    hideProgressBar: true,
    closeOnClick: true,
    pauseOnHover: true,
    draggable: true
  });
};

// Handle image error
const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement;
  img.src = '/default-product.jpg';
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

// Add this function to handle scrolling to products section
const checkScrollToProducts = () => {
  // Check if we need to scroll to products section
  const shouldScroll = localStorage.getItem('scrollToProducts') === 'true';
  const urlCompanyId = route.params.id as string;
  const storedCompanyId = localStorage.getItem('scrollToProductsCompanyId');
  
  // Only proceed if we're on the correct company page
  if (shouldScroll && urlCompanyId && urlCompanyId === storedCompanyId) {
    // Check if the timestamp is recent (within the last 30 seconds)
    const timestamp = parseInt(localStorage.getItem('scrollToProductsTimestamp') || '0');
    const isRecent = Date.now() - timestamp < 30000; // 30 seconds
    
    if (isRecent) {
      // Remove the flags from localStorage
      localStorage.removeItem('scrollToProducts');
      localStorage.removeItem('scrollToProductsTimestamp');
      localStorage.removeItem('scrollToProductsCompanyId');
      
      // Use a more reliable approach with multiple attempts
      const scrollAttempts = [100, 500, 1000, 2000]; // Try at different times
      
      scrollAttempts.forEach(delay => {
        setTimeout(() => {
          const productsSection = document.querySelector('#company-products-section');
          if (productsSection) {
            console.log(`Scrolling to products section after ${delay}ms`);
            
            // Use both approaches for better browser compatibility
            productsSection.scrollIntoView({ behavior: 'smooth' });
            
            // Also use window.scrollTo as a fallback
            const rect = productsSection.getBoundingClientRect();
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
            const targetY = rect.top + scrollTop - 100; // 100px offset from top
            
            window.scrollTo({
              top: targetY,
              behavior: 'smooth'
            });
          }
        }, delay);
      });
    } else {
      // Clear old flags if they're too old
      localStorage.removeItem('scrollToProducts');
      localStorage.removeItem('scrollToProductsTimestamp');
      localStorage.removeItem('scrollToProductsCompanyId');
    }
  }
};

// Lifecycle hooks
onMounted(() => {
  // Initialize the wishlist if authenticated
  if (authStore.isAuthenticated) {
    wishlistStore.fetchWishlist().catch(error => {
      console.error('Failed to load wishlist:', error);
    });
  }
  
  fetchProducts();
  
  // Check if we need to scroll to products section
  checkScrollToProducts();
});

// Watch for changes in route params (entreprise ID)
watch(() => route.params.id, (newId, oldId) => {
  if (newId !== oldId) {
    id.value = newId as string;
    fetchProducts();
  }
}, { immediate: false });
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

/* Add smooth transitions */
.grid {
  transition: all 0.3s ease-in-out;
}

/* Improve touch targets on mobile */
@media (max-width: 768px) {
  button, a, select {
    min-height: 44px;
  }
  
  .py-2 {
    padding-top: 0.625rem;
    padding-bottom: 0.625rem;
  }
}

/* Ensure images don't cause overflow */
img {
  max-width: 100%;
  height: auto;
}

/* Improve filter layout on mobile */
@media (max-width: 640px) {
  .filters-panel {
    padding: 0.75rem;
  }
  
  select, button {
    width: 100%;
  }
}

/* Ensure proper spacing on mobile */
@media (max-width: 640px) {
  .product-card {
    margin: 0.5rem 0;
  }
  
  .action-buttons {
    padding: 0.75rem;
  }
}
</style> 