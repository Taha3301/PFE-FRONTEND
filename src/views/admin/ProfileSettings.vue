<template>
  <AdminLayout>
    <div class="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 p-6">
      <div class="container mx-auto max-w-6xl">
        <!-- Loading state -->
        <div v-if="loading" class="flex justify-center items-center py-20">
          <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
        </div>

        <!-- Error state -->
        <div v-else-if="error" class="bg-red-900/30 border border-red-700 text-red-300 px-4 py-3 rounded relative mb-6" role="alert">
          <strong class="font-bold">{{ $t('common.error') }}</strong>
          <span class="block sm:inline"> {{ error }}</span>
        </div>
        
        <!-- Settings Layout with Sidebar and Content -->
        <div v-else class="flex flex-col md:flex-row gap-8">
          <!-- Settings Menu (Sidebar) -->
          <div class="w-full md:w-64 flex-shrink-0">
            <div class="bg-gray-800 rounded-lg shadow-md overflow-hidden border border-gray-700">
              <div class="bg-gradient-to-r from-purple-600 to-indigo-600 p-4">
                <h3 class="text-lg font-medium text-white">{{ $t('adminProfile.settingsMenu') }}</h3>
              </div>
              <nav class="divide-y divide-gray-700">
                <button 
                  v-for="(item, index) in settingsMenu" 
                  :key="index"
                  @click="activeMenu = item.id"
                  class="w-full px-4 py-3 flex items-center gap-3 text-left transition-colors"
                  :class="activeMenu === item.id ? 'bg-indigo-900/50 text-indigo-300' : 'text-gray-300 hover:bg-gray-700'"
                >
                  <font-awesome-icon :icon="item.icon" class="w-5 h-5" :class="activeMenu === item.id ? 'text-indigo-300' : 'text-gray-400'" />
                  <span>{{ item.label }}</span>
                </button>
              </nav>
            </div>
          </div>
          
          <!-- Settings Content -->
          <div class="flex-1 bg-gray-800 rounded-lg shadow-md p-6 border border-gray-700">
            <!-- Success notification -->
            <div v-if="successMessage" class="bg-green-900/30 border border-green-700 text-green-300 px-4 py-3 rounded relative mb-6" role="alert">
              <span class="block sm:inline">{{ successMessage }}</span>
              <button @click="successMessage = ''" class="absolute top-0 bottom-0 right-0 px-4 py-3">
                <font-awesome-icon :icon="['fas', 'times']" />
              </button>
            </div>

            <!-- Personal Information -->
            <div v-if="activeMenu === 'personal'" class="space-y-6">
              <h2 class="text-2xl font-semibold text-indigo-300 border-b border-gray-700 pb-3">{{ $t('adminProfile.personalInfo') }}</h2>
              <form @submit.prevent="updateProfile" class="space-y-6">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label class="block text-sm font-medium text-gray-300 mb-1">{{ $t('adminProfile.fullName') }}</label>
                    <input 
                      type="text" 
                      v-model="userProfile.fullName" 
                      class="w-full bg-gray-700 border border-gray-600 text-gray-200 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-3 transition-all duration-200 ease-in-out"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-300 mb-1">{{ $t('adminProfile.email') }}</label>
                    <input 
                      type="email" 
                      v-model="userProfile.email" 
                      class="w-full bg-gray-700 border border-gray-600 text-gray-200 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-3"
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-300 mb-1">{{ $t('adminProfile.phone') }}</label>
                    <input 
                      type="tel" 
                      v-model="userProfile.phoneNumber" 
                      class="w-full bg-gray-700 border border-gray-600 text-gray-200 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-3"
                    />
                  </div>
                </div>

                <button 
                  type="submit" 
                  class="mt-6 px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all duration-300"
                  :disabled="isSubmitting"
                >
                  <span v-if="isSubmitting" class="inline-block animate-spin mr-2">⟳</span>
                  {{ isSubmitting ? $t('adminProfile.saving') : $t('adminProfile.saveChanges') }}
                </button>
              </form>
            </div>
            
            <!-- Security Settings -->
            <div v-if="activeMenu === 'security'" class="space-y-6">
              <h2 class="text-2xl font-semibold text-indigo-300 border-b border-gray-700 pb-3">{{ $t('adminProfile.securitySettings') }}</h2>
              <div class="space-y-6">
                <div>
                  <h3 class="text-lg font-medium text-gray-200 mb-3">{{ $t('adminProfile.updatePassword') }}</h3>
                  <form @submit.prevent="updatePassword" class="space-y-4">
                    <div>
                      <label class="block text-sm font-medium text-gray-300 mb-1">{{ $t('adminProfile.currentPassword') }}</label>
                      <div class="relative">
                        <input 
                          :type="showCurrentPassword ? 'text' : 'password'" 
                          v-model="passwordForm.currentPassword" 
                          required 
                          class="w-full bg-gray-700 border border-gray-600 text-gray-200 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-3"
                        />
                        <button 
                          type="button"
                          @click="showCurrentPassword = !showCurrentPassword" 
                          class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-300"
                        >
                          <font-awesome-icon :icon="['fas', showCurrentPassword ? 'eye-slash' : 'eye']" />
                        </button>
                      </div>
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-gray-300 mb-1">{{ $t('adminProfile.newPassword') }}</label>
                      <div class="relative">
                        <input 
                          :type="showNewPassword ? 'text' : 'password'" 
                          v-model="passwordForm.newPassword" 
                          required 
                          class="w-full bg-gray-700 border border-gray-600 text-gray-200 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-3"
                        />
                        <button 
                          type="button"
                          @click="showNewPassword = !showNewPassword" 
                          class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-300"
                        >
                          <font-awesome-icon :icon="['fas', showNewPassword ? 'eye-slash' : 'eye']" />
                        </button>
                      </div>
                    </div>
                    <div>
                      <label class="block text-sm font-medium text-gray-300 mb-1">{{ $t('adminProfile.confirmPassword') }}</label>
                      <div class="relative">
                        <input 
                          :type="showConfirmPassword ? 'text' : 'password'" 
                          v-model="passwordConfirm" 
                          required 
                          class="w-full bg-gray-700 border border-gray-600 text-gray-200 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block p-3"
                        />
                        <button 
                          type="button"
                          @click="showConfirmPassword = !showConfirmPassword" 
                          class="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-300"
                        >
                          <font-awesome-icon :icon="['fas', showConfirmPassword ? 'eye-slash' : 'eye']" />
                        </button>
                      </div>
                      <p v-if="passwordMismatch" class="text-red-400 text-sm mt-1">
                        {{ $t('adminProfile.passwordMismatch') }}
                      </p>
                    </div>
                    <button 
                      type="submit" 
                      class="mt-6 px-8 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all duration-300"
                      :disabled="isSubmitting || passwordMismatch"
                    >
                      <span v-if="isSubmitting" class="inline-block animate-spin mr-2">⟳</span>
                      {{ isSubmitting ? $t('adminProfile.updating') : $t('adminProfile.updatePassword') }}
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import AdminLayout from '@/layouts/AdminLayout.vue';
import { useAuthStore } from '@/stores/authStore';
import { useRouter } from 'vue-router';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { library } from '@fortawesome/fontawesome-svg-core';
import { api } from '@/services/api';
import { useI18n } from 'vue-i18n';
import { 
  faUser, 
  faLock, 
  faTimes, 
  faShield,
  faEye,
  faEyeSlash
} from '@fortawesome/free-solid-svg-icons';

// Add icons to library
library.add(faUser, faLock, faTimes, faShield, faEye, faEyeSlash);

const router = useRouter();
const authStore = useAuthStore();
const { t, locale } = useI18n();

// State variables
const loading = ref(true);
const error = ref('');
const successMessage = ref('');
const isSubmitting = ref(false);
const activeMenu = ref('personal');

// Settings menu items - make reactive to language changes
const settingsMenu = computed(() => [
  { id: 'personal', label: t('adminProfile.personalInfo'), icon: ['fas', 'user'] },
  { id: 'security', label: t('adminProfile.securitySettings'), icon: ['fas', 'lock'] },
]);

// User profile data
const userProfile = ref({
  fullName: '',
  email: '',
  phoneNumber: ''
});

// Password change form
const passwordForm = ref({
  currentPassword: '',
  newPassword: ''
});
const passwordConfirm = ref('');

// Add password visibility toggles
const showCurrentPassword = ref(false);
const showNewPassword = ref(false);
const showConfirmPassword = ref(false);

// Computed properties
const passwordMismatch = computed(() => {
  return passwordForm.value.newPassword !== passwordConfirm.value && passwordConfirm.value !== '';
});

// Fetch user data
const fetchUserData = async () => {
  loading.value = true;
  try {
    // Determine which endpoint to use based on user role
    const endpoint = authStore.user?.role === 'Admin' 
      ? '/admin/profile' 
      : '/entreprise-admin/profile';
    
    const response = await api.get(endpoint);
    const userData = response.data;
    
    if (userData) {
      userProfile.value = {
        fullName: userData.fullName || '',
        email: userData.email || '',
        phoneNumber: userData.phoneNumber || '',
      };
    }
    
    loading.value = false;
  } catch (err) {
    console.error('Failed to fetch user data:', err);
    error.value = t('adminProfile.loadError');
    loading.value = false;
  }
};

// Update profile
const updateProfile = async () => {
  isSubmitting.value = true;
  
  try {
    // Determine which endpoint to use based on user role
    const endpoint = authStore.user?.role === 'Admin' 
      ? '/admin/profile' 
      : '/entreprise-admin/profile';
    
    // API call to update profile using the appropriate endpoint
    await api.put(endpoint, userProfile.value);
    
    successMessage.value = t('adminProfile.success');
    
    // Update the auth store data to reflect changes
    await authStore.fetchUserData();
    
    setTimeout(() => {
      successMessage.value = '';
    }, 3000);
  } catch (err) {
    console.error('Failed to update profile:', err);
    error.value = err.response?.data || t('adminProfile.updateError');
  } finally {
    isSubmitting.value = false;
  }
};

// Update password
const updatePassword = async () => {
  if (passwordMismatch.value) return;
  
  isSubmitting.value = true;
  
  try {
    // Determine which endpoint to use based on user role
    const endpoint = authStore.user?.role === 'Admin' 
      ? '/admin/password' 
      : '/entreprise-admin/password';
    
    // API call to update password using the appropriate endpoint
    await api.put(endpoint, passwordForm.value);
    
    successMessage.value = t('adminProfile.passwordSuccess');
    passwordForm.value = {
      currentPassword: '',
      newPassword: ''
    };
    passwordConfirm.value = '';
    
    setTimeout(() => {
      successMessage.value = '';
    }, 3000);
  } catch (err) {
    console.error('Failed to update password:', err);
    error.value = err.response?.data || t('adminProfile.passwordError');
  } finally {
    isSubmitting.value = false;
  }
};

// Initialize component
onMounted(() => {
  fetchUserData();
});
</script>

<style scoped>
.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style> 