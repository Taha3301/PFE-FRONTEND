<template>
  <div class="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
    <!-- Page Header -->
    <div class="sticky top-0 z-50 bg-gradient-to-r from-indigo-900/95 to-purple-900/95 backdrop-blur-md border-b border-indigo-700/50 shadow-xl">
      <div class="container mx-auto px-4 sm:px-6 py-3 sm:py-4">
        <div class="flex justify-between items-center">
          <div class="flex items-center gap-2 sm:gap-3">
            <h1 class="text-xl sm:text-2xl font-bold text-white">{{ $t('enterprise.followedEnterprises') }}</h1>
          </div>
          
          <div class="flex gap-2 sm:gap-3">
            <router-link to="/" 
                        class="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 bg-gradient-to-r from-indigo-800 to-purple-800 text-indigo-100 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all group border border-indigo-600/50 shadow-lg text-sm sm:text-base">
              <font-awesome-icon :icon="['fas', 'home']" 
                                class="text-indigo-300" />
              <span>{{ $t('common.home') }}</span>
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="container mx-auto px-4 sm:px-6 py-6 sm:py-8">
      <!-- Loading State -->
      <div v-if="loading" class="flex justify-center items-center h-48 sm:h-64">
        <div class="animate-spin h-10 w-10 sm:h-12 sm:w-12 border-4 border-fuchsia-500 border-t-transparent rounded-full"></div>
      </div>

      <!-- Empty State -->
      <div v-else-if="followedEnterprises.length === 0" class="bg-gradient-to-br from-indigo-900/80 to-purple-900/80 rounded-xl p-6 sm:p-8 shadow-2xl border border-indigo-700/50 backdrop-blur-sm text-center">
        <font-awesome-icon :icon="['fas', 'building']" class="text-4xl sm:text-5xl text-indigo-300 mb-3 sm:mb-4" />
        <h2 class="text-xl sm:text-2xl font-bold text-white mb-2">{{ $t('enterprise.noFollowedEnterprises') }}</h2>
        <p class="text-indigo-300 mb-4 sm:mb-6 text-sm sm:text-base">{{ $t('enterprise.noFollowedEnterprises') }}</p>
        <router-link to="/?openEnterprisesDropdown=true" class="inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-indigo-600 to-fuchsia-600 text-white rounded-lg hover:from-indigo-700 hover:to-fuchsia-700 transition-all shadow-lg text-sm sm:text-base">
          <font-awesome-icon :icon="['fas', 'search']" />
          <span>{{ $t('enterprise.browseEnterprises') }}</span>
        </router-link>
      </div>

      <!-- Enterprise Grid -->
      <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <div v-for="enterprise in followedEnterprises" :key="enterprise.id" 
             class="bg-gradient-to-br from-indigo-900/80 to-purple-900/80 rounded-xl p-4 sm:p-6 shadow-2xl border border-indigo-700/50 backdrop-blur-sm">
          
          <!-- Enterprise Header -->
          <div class="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
            <div class="flex-shrink-0 w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gradient-to-r from-indigo-800 to-purple-800 flex items-center justify-center text-indigo-200">
              <font-awesome-icon :icon="['fas', 'building']" class="text-xl sm:text-2xl" />
            </div>
            
            <div class="flex-1 min-w-0">
              <h3 class="text-lg sm:text-xl font-bold text-white truncate">{{ enterprise.name }}</h3>
              <p class="text-indigo-300 text-xs sm:text-sm">{{ enterprise.followerCount }} {{ enterprise.followerCount === 1 ? 'follower' : 'followers' }}</p>
            </div>
          </div>
          
          <!-- Enterprise Details -->
          <div class="space-y-1.5 sm:space-y-2 mb-3 sm:mb-4">
            <div class="flex items-start gap-2">
              <font-awesome-icon :icon="['fas', 'envelope']" class="text-fuchsia-400 mt-1 text-sm sm:text-base" />
              <span class="text-indigo-300 text-sm sm:text-base truncate">{{ enterprise.email }}</span>
            </div>
            
            <div v-if="enterprise.phone" class="flex items-start gap-2">
              <font-awesome-icon :icon="['fas', 'phone']" class="text-fuchsia-400 mt-1 text-sm sm:text-base" />
              <span class="text-indigo-300 text-sm sm:text-base">{{ enterprise.phone }}</span>
            </div>
            
            <div v-if="enterprise.address" class="flex items-start gap-2">
              <font-awesome-icon :icon="['fas', 'map-marker-alt']" class="text-fuchsia-400 mt-1 text-sm sm:text-base" />
              <span class="text-indigo-300 text-sm sm:text-base line-clamp-2">{{ enterprise.address }}</span>
            </div>
          </div>
          
          <!-- Action Buttons -->
          <div class="flex flex-col gap-2 sm:gap-3 mt-3 sm:mt-4">
            <router-link :to="`/entreprise/${enterprise.id}`" 
                        class="w-full py-2 sm:py-2.5 bg-gradient-to-r from-indigo-600 to-purple-700 text-white rounded-lg hover:from-indigo-700 hover:to-purple-800 transition-all flex items-center justify-center gap-2 shadow-lg text-sm sm:text-base">
              <font-awesome-icon :icon="['fas', 'building']" />
              <span>{{ $t('enterprise.viewProfile') }}</span>
            </router-link>
            
            <router-link :to="`/entreprise/${enterprise.id}/products`" 
                        class="w-full py-2 sm:py-2.5 bg-gradient-to-r from-indigo-700 to-purple-800 text-indigo-100 rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all flex items-center justify-center gap-2 border border-indigo-600/50 shadow-lg text-sm sm:text-base">
              <font-awesome-icon :icon="['fas', 'box']" />
              <span>{{ $t('enterprise.viewProducts') }}</span>
            </router-link>
            
            <button 
              @click="unfollowEnterprise(enterprise.id)" 
              :disabled="unfollowingId === enterprise.id"
              class="w-full py-2 sm:py-2.5 bg-gradient-to-r from-pink-600 to-pink-700 text-white rounded-lg hover:from-pink-700 hover:to-pink-800 transition-all flex items-center justify-center gap-2 shadow-lg text-sm sm:text-base"
            >
              <font-awesome-icon v-if="unfollowingId === enterprise.id" :icon="['fas', 'spinner']" class="animate-spin" />
              <font-awesome-icon v-else :icon="['fas', 'user-minus']" />
              <span>{{ $t('enterprise.unfollow') }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, inject } from 'vue';
import { useRouter } from 'vue-router';
import { useEnterpriseFollowStore } from '@/stores/enterpriseFollowStore';
import { useAuthStore } from '@/stores/authStore';
import { toast } from 'vue3-toastify';
import { useI18n } from 'vue-i18n';

// i18n setup
const { t } = useI18n();

// Router setup
const router = useRouter();

// Stores
const enterpriseFollowStore = useEnterpriseFollowStore();
const authStore = useAuthStore();

// State
const loading = ref(true);
const unfollowingId = ref<string | null>(null);

// Access the enterprise dropdown state from the global provide/inject feature
const openNavbarEnterpriseDropdown = inject('openEnterpriseDropdown', () => {});

// Initialize followedEnterprises as an empty array
const followedEnterprises = ref<any[]>([]);

// Method to open the enterprise dropdown from navbar
const openEnterpriseDropdown = () => {
  console.log('FollowedEnterprises: openEnterpriseDropdown called');
  openNavbarEnterpriseDropdown();
  console.log('FollowedEnterprises: after calling openNavbarEnterpriseDropdown');
};

// Methods
const fetchFollowedEnterprises = async () => {
  try {
    loading.value = true;
    await enterpriseFollowStore.fetchFollowedEnterprises();
    
    // Update the local ref with data from the store
    followedEnterprises.value = [...enterpriseFollowStore.followedEnterprises];
    console.log('Followed enterprises loaded:', followedEnterprises.value);
  } catch (error) {
    console.error('Error fetching followed enterprises:', error);
    toast.error(t('errors.somethingWentWrong'));
  } finally {
    loading.value = false;
  }
};

const unfollowEnterprise = async (enterpriseId: string) => {
  try {
    unfollowingId.value = enterpriseId;
    await enterpriseFollowStore.unfollowEnterprise(enterpriseId);
    
    // Update the local list by filtering out the unfollowed enterprise
    followedEnterprises.value = followedEnterprises.value.filter(
      enterprise => enterprise.id !== enterpriseId
    );
  } catch (error) {
    console.error('Error unfollowing enterprise:', error);
  } finally {
    unfollowingId.value = null;
  }
};

// Authentication check - using a watcher to handle async loading of auth state

// Check authentication
// First check - runs immediately
if (!authStore.isAuthenticated && !authStore.isLoading) {
  router.push('/login');
  toast.info(t('auth.loginRequired'));
}

// Second check - handle case where auth state loads after component mounts
watch(() => authStore.isAuthenticated, (isAuthenticated) => {
  if (!isAuthenticated && !authStore.isLoading) {
    router.push('/login');
    toast.info(t('auth.loginRequired'));
  }
});

// Only fetch data when user is authenticated
watch(() => authStore.isAuthenticated, (isAuthenticated) => {
  if (isAuthenticated) {
    fetchFollowedEnterprises();
  }
}, { immediate: true });

// Lifecycle - removed in favor of the watch approach
// onMounted(() => {
//   fetchFollowedEnterprises();
// });
</script>

<style scoped>
.animate-pulse-slow {
  animation: pulse 3s infinite;
}

.animate-bounce-slow {
  animation: bounce 2s infinite;
}

@keyframes pulse {
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.8;
    transform: scale(1.05);
  }
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-5px);
  }
}
</style> 