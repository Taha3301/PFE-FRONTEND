<template>
<div class="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900 overflow-x-hidden">
  <!-- Navigation Bar -->
  <div class="sticky top-0 z-50 bg-gradient-to-r from-indigo-900/95 to-purple-900/95 backdrop-blur-md border-b border-indigo-700/50 shadow-xl">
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
        
        <div class="flex gap-3">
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

  <!-- Main Content -->
  <div class="container mx-auto px-4 py-8 max-w-full">
    <!-- Loading State -->
    <div v-if="loading" class="flex justify-center items-center h-64">
      <div class="animate-spin h-12 w-12 border-4 border-fuchsia-500 border-t-transparent rounded-full"></div>
    </div>

    <!-- Entreprise Content -->
    <div v-else-if="entreprise" class="space-y-6 sm:space-y-8">
      <!-- Entreprise Header -->
      <div class="bg-gradient-to-br from-indigo-900/80 to-purple-900/80 rounded-xl p-4 sm:p-6 shadow-2xl border border-indigo-700/50 backdrop-blur-sm">
        <div class="flex flex-col md:flex-row items-start md:items-center gap-4 sm:gap-6">
          <div class="flex-shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden bg-gradient-to-r from-indigo-800 to-purple-800 flex items-center justify-center text-indigo-200">
            <img 
              v-if="entreprise.logoUrl && entreprise.logoUrl !== '/public/default-enterprise-logo.png'" 
              :src="entreprise.logoUrl" 
              :alt="`${entreprise.name} Logo`"
              class="w-full h-full object-cover"
              @error="handleLogoError"
            />
            <font-awesome-icon v-else :icon="['fas', 'building']" class="text-3xl sm:text-4xl" />
          </div>
          
          <div class="flex-1">
            <h1 class="text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-100 to-fuchsia-100">{{ entreprise.name }}</h1>
            
            <div class="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4 mt-2 text-indigo-300 text-sm sm:text-base">
              <div class="flex items-center gap-2">
                <font-awesome-icon :icon="['fas', 'star']" class="text-amber-400" />
                <span>{{ sellerRating.toFixed(1) }} / 5</span>
                <span>({{ totalRatings }} reviews)</span>
              </div>
              
              <div class="flex items-center gap-2">
                <font-awesome-icon :icon="['fas', 'box']" class="text-fuchsia-400" />
                <span>{{ totalProducts }} {{ $t('entrepriseDetails.products') }}</span>
              </div>
              
              <div class="flex items-center gap-2">
                <font-awesome-icon :icon="['fas', 'calendar']" class="text-indigo-400" />
                <span>Member since {{ formatDate(entreprise.createdAt) }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Entreprise Details -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        <!-- Description & Contact -->
        <div class="lg:col-span-2 space-y-6">
          <!-- Entreprise Info -->
          <div class="bg-gradient-to-br from-indigo-900/80 to-purple-900/80 rounded-xl p-4 sm:p-6 shadow-2xl border border-indigo-700/50 backdrop-blur-sm">
            <h2 class="text-lg sm:text-xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-indigo-100 to-fuchsia-100 mb-4 flex items-center gap-2">
              <font-awesome-icon :icon="['fas', 'info-circle']" class="text-fuchsia-400" />
              {{ $t('entrepriseDetails.aboutSeller') }}
            </h2>
            
            <p v-if="entreprise.description" class="text-indigo-300 leading-relaxed mb-6 text-sm sm:text-base">
              {{ entreprise.description }}
            </p>
            <p v-else class="text-indigo-300 leading-relaxed mb-6 italic text-sm sm:text-base">
              No description available for this seller.
            </p>
            
            <div class="space-y-3 sm:space-y-4">
              <div v-if="entreprise.address" class="flex items-start gap-3">
                <font-awesome-icon :icon="['fas', 'map-marker-alt']" class="text-fuchsia-400 mt-1" />
                <span class="text-indigo-300 text-sm sm:text-base">{{ entreprise.address }}</span>
              </div>
              
              <div class="flex items-start gap-3">
                <font-awesome-icon :icon="['fas', 'envelope']" class="text-fuchsia-400 mt-1" />
                <span class="text-indigo-300 text-sm sm:text-base">{{ entreprise.email }}</span>
              </div>
              
              <div v-if="entreprise.phone" class="flex items-start gap-3">
                <font-awesome-icon :icon="['fas', 'phone']" class="text-fuchsia-400 mt-1" />
                <span class="text-indigo-300 text-sm sm:text-base">{{ entreprise.phone }}</span>
              </div>
            </div>
          </div>
          
          <!-- Owner Info -->
          <div v-if="owner" class="bg-gradient-to-br from-indigo-900/80 to-purple-900/80 rounded-xl p-4 sm:p-6 shadow-2xl border border-indigo-700/50 backdrop-blur-sm">
            <h2 class="text-lg sm:text-xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-indigo-100 to-fuchsia-100 mb-4 flex items-center gap-2">
              <font-awesome-icon :icon="['fas', 'user-tie']" class="text-fuchsia-400" />
              {{ $t('entrepriseDetails.owner') }}
            </h2>
            
            <div class="flex items-center gap-4">
              <div class="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-r from-indigo-800 to-purple-800 flex items-center justify-center text-indigo-200">
                <font-awesome-icon :icon="['fas', 'user']" />
              </div>
              
              <div>
                <p class="font-medium text-indigo-100 text-sm sm:text-base">{{ owner.fullName }}</p>
                <p class="text-indigo-300 text-xs sm:text-sm">{{ owner.email }}</p>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Actions & Stats -->
        <div class="space-y-6">
          <!-- Follow/Unfollow Button and Stats -->
          <div class="bg-gradient-to-br from-indigo-900/80 to-purple-900/80 rounded-xl p-4 sm:p-6 shadow-2xl border border-indigo-700/50 backdrop-blur-sm">
            <h2 class="text-lg sm:text-xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-indigo-100 to-fuchsia-100 mb-4 flex items-center gap-2">
              <font-awesome-icon :icon="['fas', 'star']" class="text-fuchsia-400" />
              {{ $t('entrepriseDetails.actions') }}
            </h2>
            
            <!-- Follow/Unfollow Button -->
            <div v-if="authStore.isAuthenticated" class="mb-4">
              <button 
                @click="toggleFollowStatus"
                :disabled="isToggling"
                class="w-full py-2.5 sm:py-3 px-4 sm:px-6 rounded-lg transition-all flex items-center justify-center gap-2 shadow-lg text-sm sm:text-base"
                :class="[
                  entreprise.isFollowedByCurrentUser 
                    ? 'bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 text-white' 
                    : 'bg-gradient-to-r from-indigo-600 to-fuchsia-600 hover:from-indigo-700 hover:to-fuchsia-700 text-white'
                ]"
              >
                <font-awesome-icon 
                  :icon="['fas', entreprise.isFollowedByCurrentUser ? 'user-minus' : 'user-plus']" 
                  class="text-white"
                />
                <span>{{ entreprise.isFollowedByCurrentUser ? $t('enterprise.unfollow') : $t('enterprise.follow') }}</span>
                <font-awesome-icon 
                  v-if="isToggling" 
                  :icon="['fas', 'spinner']" 
                  class="animate-spin ml-2" 
                />
              </button>
            </div>
            
            <!-- Login to Follow Message -->
            <div v-else class="mb-4">
              <router-link 
                to="/login" 
                class="w-full py-2.5 sm:py-3 px-4 sm:px-6 bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white rounded-lg hover:from-indigo-700 hover:to-fuchsia-700 transition-all flex items-center justify-center gap-2 shadow-lg text-sm sm:text-base"
              >
                <font-awesome-icon :icon="['fas', 'sign-in-alt']" />
                <span>{{ $t('enterprise.loginToFollow') }}</span>
              </router-link>
            </div>
            
            <!-- Followers Count -->
            <div class="flex items-center gap-3 mt-4 px-3 sm:px-4 py-2.5 sm:py-3 bg-indigo-900/50 rounded-lg">
              <font-awesome-icon :icon="['fas', 'users']" class="text-fuchsia-400" />
              <div>
                <div class="text-indigo-100 font-medium text-sm sm:text-base">{{ $t('enterprise.followers') }}</div>
                <div v-if="entreprise.followerCount > 0" class="text-indigo-300 text-xs sm:text-sm">
                  {{ entreprise.followerCount }} {{ entreprise.followerCount === 1 ? $t('common.person') : $t('common.people') }}
                </div>
                <div v-else class="text-indigo-300 text-xs sm:text-sm">{{ $t('enterprise.noFollowers') }}</div>
              </div>
            </div>
            
            <!-- View Products Button -->
            <button 
              @click="router.push(`/entreprise/${id}/products`)"
              class="w-full py-2.5 sm:py-3 px-4 sm:px-6 mt-4 bg-gradient-to-r from-indigo-700 to-purple-800 text-indigo-100 rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all flex items-center justify-center gap-2 border border-indigo-600/50 shadow-lg text-sm sm:text-base"
            >
              <font-awesome-icon :icon="['fas', 'box']" />
              <span>{{ $t('enterprise.viewProducts') }}</span>
            </button>
          </div>
          
          <!-- Stats -->
          <div class="bg-gradient-to-br from-indigo-900/80 to-purple-900/80 rounded-xl p-4 sm:p-6 shadow-2xl border border-indigo-700/50 backdrop-blur-sm">
            <h3 class="text-base sm:text-lg font-semibold text-transparent bg-clip-text bg-gradient-to-r from-indigo-100 to-fuchsia-100 mb-4">{{ $t('entrepriseDetails.sellerPerformance') }}</h3>
            
            <div class="space-y-4">
              <!-- Rating Breakdown -->
              <div>
                <div class="flex justify-between items-center text-indigo-300 mb-1 text-sm sm:text-base">
                  <span>{{ $t('entrepriseDetails.overallRating') }}</span>
                  <div class="flex items-center gap-1">
                    <span class="text-amber-400">★</span>
                    <span>{{ sellerRating.toFixed(1) }}</span>
                  </div>
                </div>
                <div class="w-full h-2 bg-indigo-800/50 rounded-full overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-amber-500 to-amber-400" :style="`width: ${sellerRating * 20}%`"></div>
                </div>
              </div>
              
              <!-- Stats Cards -->
              <div class="grid grid-cols-2 gap-3">
                <div class="p-3 rounded-lg bg-gradient-to-br from-indigo-800/50 to-purple-800/50">
                  <div class="text-2xl sm:text-3xl font-semibold text-indigo-100">{{ totalProducts }}</div>
                  <div class="text-xs text-indigo-400">{{ $t('entrepriseDetails.products') }}</div>
                </div>
                
                <div class="p-3 rounded-lg bg-gradient-to-br from-indigo-800/50 to-purple-800/50">
                  <div class="text-2xl sm:text-3xl font-semibold text-indigo-100">{{ totalRatings }}</div>
                  <div class="text-xs text-indigo-400">{{ $t('entrepriseDetails.totalReviews') }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Not Found -->
    <div v-else class="text-center py-12">
      <h2 class="text-xl sm:text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-indigo-100 to-fuchsia-100">{{ $t('entrepriseDetails.notFound') }}</h2>
      <p class="text-indigo-300 mt-2 text-sm sm:text-base">{{ $t('entrepriseDetails.notFoundMessage') }}</p>
      <button @click="router.push('/')" class="mt-6 px-4 sm:px-5 py-2 sm:py-2.5 bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white rounded-lg hover:from-fuchsia-500 hover:to-pink-500 transition-all shadow-lg text-sm sm:text-base">
        {{ $t('common.returnToHome') }}
      </button>
    </div>
  </div>
</div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api, formatImageUrl } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import { useReviewStore } from '@/stores/reviewStore';
import { toast } from 'vue3-toastify';
import { useChatStore } from '@/stores/chatStore';
import { useEnterpriseFollowStore } from '@/stores/enterpriseFollowStore';

// Route setup
const route = useRoute();
const router = useRouter();
const id = ref(route.params.id as string);

// Stores
const authStore = useAuthStore();
const reviewStore = useReviewStore();
const chatStore = useChatStore();
const enterpriseFollowStore = useEnterpriseFollowStore();

// State
const loading = ref(true);
const entreprise = ref<any>(null);
const owner = ref<any>(null);
const entrepriseProducts = ref<any[]>([]);
const sellerRating = ref(0);
const totalRatings = ref(0);
const totalProducts = ref(0);
const isToggling = ref(false);

// Computed
const isAuthenticated = computed(() => !!authStore.apiKey);

// Functions
const fetchEntrepriseData = async () => {
  try {
    loading.value = true;
    
    // Fetch entreprise data
    const entrepriseResponse = await api.get(`/entreprises/${id.value}`);
    entreprise.value = entrepriseResponse.data;
    
    // Fetch owner data if available
    if (entreprise.value.entrepriseAdmins && entreprise.value.entrepriseAdmins.$values) {
      const ownerAdmin = entreprise.value.entrepriseAdmins.$values.find((admin: any) => admin.isOwner);
      if (ownerAdmin) {
        const ownerResponse = await api.get(`/auth/users/${ownerAdmin.userId}`);
        owner.value = ownerResponse.data;
      }
    }
    
    // Fetch products for this entreprise
    const productsResponse = await api.get(`/product/enterprise/${id.value}`);
    if (productsResponse.data && productsResponse.data.$values) {
      // Store all products from API response
      entrepriseProducts.value = productsResponse.data.$values;
      
      // Debug: Log the first product to see its structure
      if (entrepriseProducts.value.length > 0) {
        console.log('Product structure sample:', entrepriseProducts.value[0]);
      }
      
      // Set default count to all products
      totalProducts.value = entrepriseProducts.value.length;
      
      // Log total products received
      console.log(`Total products received from API: ${totalProducts.value}`);
      
      // Only show active products in the featured section if we can determine active status
      const featuredProducts = [...entrepriseProducts.value];
      
      // Calculate seller rating based on product ratings
      let totalRatingSum = 0;
      let ratedProductsCount = 0;
      
      // Fetch ratings for each product
      for (const product of entrepriseProducts.value) {
        try {
          const reviewData = await reviewStore.fetchProductReviews(product.id);
          if (reviewData) {
            product.rating = reviewData.averageRating;
            product.reviewCount = reviewData.reviews.$values.length;
            
            if (reviewData.averageRating > 0) {
              totalRatingSum += reviewData.averageRating;
              ratedProductsCount++;
              totalRatings.value += reviewData.reviews.$values.length;
            }
          }
        } catch (error) {
          console.error(`Error fetching reviews for product ${product.id}:`, error);
        }
      }
      
      // Calculate overall seller rating
      sellerRating.value = ratedProductsCount > 0 ? totalRatingSum / ratedProductsCount : 0;
    }
  } catch (error) {
    console.error('Error fetching entreprise data:', error);
    toast.error('Failed to load entreprise data');
  } finally {
    loading.value = false;
  }
};

// Format price with currency
const formatPrice = (price: number) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR'
  }).format(price);
};

// Format date
const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

// Calculate discounted price
const calculateDiscountedPrice = (product: any) => {
  if (!product.discount) return product.price;
  return product.price * (1 - product.discount / 100);
};

// Open chat with seller
const openChatWithSeller = () => {
  if (!authStore.apiKey) {
    toast.info('Please login to chat with the seller');
    return;
  }
  
  // Check if the chat is already open
  const chatWindow = document.querySelector('.fixed.bottom-4.right-4.z-\\[9999\\] > div[class*="bg-gradient-to-br"]');
  if (chatWindow) {
    // Chat is already open, just set the enterprise
    selectEnterpriseInChat();
    return;
  }
  
  // Find the chat button using a more specific selector
  const chatButton = document.querySelector('.fixed.bottom-4.right-4.z-\\[9999\\] button');
  if (chatButton) {
    // First, click the chat button to open it
    chatButton.click();
    
    // After chat is opened, set the enterprise in the dropdown
    setTimeout(selectEnterpriseInChat, 500); // Wait for chat to fully open
  } else {
    console.error('Chat button not found');
    toast.error('Could not open the chat. Please try again or open it manually.');
  }
};

// Helper function to select the enterprise in the chat dropdown
const selectEnterpriseInChat = () => {
  const enterpriseSelect = document.querySelector('#enterprise-select');
  if (enterpriseSelect) {
    // Set the selected enterprise in the dropdown
    (enterpriseSelect as HTMLSelectElement).value = id.value;
    
    // Trigger the change event to load messages
    enterpriseSelect.dispatchEvent(new Event('change'));
    
    toast.success('Chat opened with ' + entreprise.value.name);
  } else {
    console.error('Enterprise select dropdown not found in chat component');
    toast.error('Could not select the enterprise. Please select it manually in the chat.');
  }
};

// Toggle follow status
const toggleFollowStatus = async () => {
  if (!authStore.isAuthenticated) {
    toast.info(i18n.t('enterprise.loginToFollow'));
    return;
  }
  
  if (!entreprise.value || !entreprise.value.id) {
    toast.error(i18n.t('errors.somethingWentWrong'));
    return;
  }
  
  try {
    isToggling.value = true;
    
    // Use the enterprise follow store to toggle follow status
    const response = await enterpriseFollowStore.toggleFollowStatus(
      entreprise.value.id, 
      entreprise.value.isFollowedByCurrentUser
    );
    
    // Update local state with the response
    entreprise.value.isFollowedByCurrentUser = !entreprise.value.isFollowedByCurrentUser;
    
    // Update follower count
    if (entreprise.value.isFollowedByCurrentUser) {
      entreprise.value.followerCount++;
    } else if (entreprise.value.followerCount > 0) {
      entreprise.value.followerCount--;
    }
    
  } catch (error) {
    console.error('Error toggling follow status:', error);
    // Error toasts are handled in the store
  } finally {
    isToggling.value = false;
  }
};

// Handle logo image loading error
const handleLogoError = (event) => {
  // If logo image fails to load, replace with default building icon
  event.target.style.display = 'none';
  // Set a data attribute to show we've handled this error
  event.target.parentNode.setAttribute('data-error-handled', 'true');
};

// Lifecycle hooks
onMounted(() => {
  fetchEntrepriseData();
});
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
</style> 