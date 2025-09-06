<template>
  <div
    :class="[
      'fixed left-0 top-0 h-screen shadow-xl transition-transform duration-300 ease-in-out z-50',
      isOpen ? 'translate-x-0' : '-translate-x-full'
    ]"
    class="w-64 flex flex-col bg-gradient-to-b from-gray-900 to-gray-800 overflow-hidden"
  >
    <!-- Logo Section -->
    <div class="p-6 border-b border-gray-700">
      <div class="flex items-center justify-between">
        <div class="text-2xl font-bold tracking-wider">
          <span class="bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 bg-clip-text text-transparent animate-gradient-x">SOUKIFY</span>
        </div>
        <!-- Language Selector -->
        <div class="relative">
          <button 
            @click="toggleLanguageDropdown" 
            class="flex items-center space-x-1 text-gray-300 hover:text-white transition-colors"
          >
            <span class="text-sm">{{ currentLanguage.toUpperCase() }}</span>
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" :class="{'rotate-180': showLanguageDropdown}" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
            </svg>
          </button>
          
          <div v-if="showLanguageDropdown" class="absolute right-0 mt-2 w-24 bg-gray-800 rounded-lg shadow-lg z-50 animate-fadeIn">
            <div class="p-1">
              <button 
                v-for="lang in availableLanguages" 
                :key="lang.code"
                @click="changeLanguage(lang.code)"
                class="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 hover:text-white rounded transition-colors flex items-center space-x-2"
                :class="{'bg-gray-700': currentLanguage === lang.code}"
              >
                <span>{{ lang.name }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Navigation -->
    <nav class="px-4 flex-grow overflow-y-auto scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">
      <!-- Home Link -->
      <router-link
        to="/"
        class="flex items-center space-x-3 text-gray-300 hover:text-white hover:bg-gray-700 py-2 px-3 rounded-lg transition-all duration-300 transform hover:translate-x-1 mb-4"
      >
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
          <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
        </svg>
        <span>{{ $t('sidebar.home') }}</span>
      </router-link>

      <!-- Dashboards Section -->
      <div class="mb-6">
        <h3 class="text-xs font-semibold bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent uppercase tracking-wider mb-3">
          {{ $t('sidebar.dashboards') }}
        </h3>
        <div class="space-y-2">
          <router-link
            to="/dashboard"
            class="flex items-center space-x-3 text-gray-300 hover:text-white hover:bg-gray-700 py-2 px-3 rounded-lg transition-all duration-300 transform hover:translate-x-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
            </svg>
            <span>{{ $t('sidebar.ecommerce') }}</span>
          </router-link>
        
        </div>
      </div>

      <!-- Apps Section -->
      <div class="mb-6">
        <h3 class="text-xs font-semibold bg-gradient-to-r from-purple-400 to-indigo-400 bg-clip-text text-transparent uppercase tracking-wider mb-3">
          {{ $t('sidebar.apps') }}
        </h3>
        <div class="space-y-2">
          <router-link
            to="/enterprises"
            class="flex items-center space-x-3 text-gray-300 hover:text-white hover:bg-gray-700 py-2 px-3 rounded-lg transition-all duration-300 transform hover:translate-x-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M4 4a2 2 0 012-2h8a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 0h8v12H6V4z" clip-rule="evenodd" />
              <path d="M8 7a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1zm0 4a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
            </svg>
            <span>{{ $t('sidebar.enterprises') }}</span>
          </router-link>
          
          <!-- Admin Management - Only for Admin users -->
          <router-link
            v-if="authStore.user?.role === 'Admin'"
            to="/admin-management"
            class="flex items-center space-x-3 text-gray-300 hover:text-white hover:bg-gray-700 py-2 px-3 rounded-lg transition-all duration-300 transform hover:translate-x-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clip-rule="evenodd" />
            </svg>
            <span>{{ $t('sidebar.adminManagement') }}</span>
          </router-link>
          
          <!-- Domain & Category Management - Only for Admin users -->
          <router-link
            v-if="authStore.user?.role === 'Admin'"
            to="/domain-category-management"
            class="flex items-center space-x-3 text-gray-300 hover:text-white hover:bg-gray-700 py-2 px-3 rounded-lg transition-all duration-300 transform hover:translate-x-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M2 5a2 2 0 012-2h12a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V5zm3 1h10v8H5V6zm6 6a1 1 0 100-2 1 1 0 000 2z" clip-rule="evenodd" />
            </svg>
            <span>{{ $t('sidebar.domainsCategories') }}</span>
          </router-link>
          
          <router-link
            to="/user"
            class="flex items-center space-x-3 text-gray-300 hover:text-white hover:bg-gray-700 py-2 px-3 rounded-lg transition-all duration-300 transform hover:translate-x-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M2 5a2 2 0 012-2h8a2 2 0 012 2v10a2 2 0 002 2H4a2 2 0 01-2-2V5zm3 1h6v4H5V6zm6 6H5v2h6v-2z" clip-rule="evenodd" />
            </svg>
            <span>{{ $t('sidebar.users') }}</span>
          </router-link>
          
          <!-- Add new link for Advertisement Management -->
          <router-link
            to="/advertisement-management"
            class="flex items-center space-x-3 text-gray-300 hover:text-white hover:bg-gray-700 py-2 px-3 rounded-lg transition-all duration-300 transform hover:translate-x-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clip-rule="evenodd" />
            </svg>
            <span>{{ $t('sidebar.advertisement') }}</span>
          </router-link>
          
          <!-- Add new link for Ad Requests Management -->
          <router-link
            to="/admin/ad-requests"
            class="flex items-center space-x-3 text-gray-300 hover:text-white hover:bg-gray-700 py-2 px-3 rounded-lg transition-all duration-300 transform hover:translate-x-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd" />
            </svg>
            <span>{{ $t('sidebar.adRequests') }}</span>
          </router-link>
          
          <!-- Add new link for Commission Logs - Only for Admin users -->
          <router-link
            v-if="authStore.user?.role === 'Admin'"
            to="/admin-commission"
            class="flex items-center space-x-3 text-gray-300 hover:text-white hover:bg-gray-700 py-2 px-3 rounded-lg transition-all duration-300 transform hover:translate-x-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd" />
            </svg>
            <span>{{ $t('sidebar.commissionLogs') }}</span>
          </router-link>
          
          <!-- Add link for Enterprise Commission Manager - Only for Admin users -->
          <router-link
            v-if="authStore.user?.role === 'Admin'"
            to="/enterprise-commission"
            class="flex items-center space-x-3 text-gray-300 hover:text-white hover:bg-gray-700 py-2 px-3 rounded-lg transition-all duration-300 transform hover:translate-x-1"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clip-rule="evenodd" />
            </svg>
            <span>{{ $t('sidebar.commissionRates') }}</span>
          </router-link>
       
        </div>
      </div>
    </nav>

    <!-- User Actions Section -->
    <div class="p-4 border-t border-gray-700">
      <!-- User Info -->
      <div class="mb-4 text-center">
        <div class="text-gray-300">
          <span class="text-sm">{{ $t('sidebar.loggedInAs') }}</span>
          <div class="font-semibold text-indigo-400">{{ authStore.user?.fullName || $t('sidebar.admin') }}</div>
        </div>
      </div>
      <!-- Settings Dropdown -->
      <div class="relative">
        <button
          @click="togglePasswordDropdown"
          class="w-full flex items-center justify-between text-gray-300 hover:text-white hover:bg-gray-700 py-2 px-4 rounded-lg transition-all duration-300"
        >
          <div class="flex items-center space-x-2">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clip-rule="evenodd" />
            </svg>
            <span>{{ $t('sidebar.settings') }}</span>
          </div>
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" :class="{'rotate-180': showPasswordDropdown}" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
          </svg>
        </button>
        
        <!-- Dropdown Content -->
        <div v-if="showPasswordDropdown" class="mt-2 w-full bg-gray-800 rounded-lg shadow-lg animate-fadeIn">
          <!-- Options -->
          <div class="p-2">
            <!-- Change Password Section -->
            <div class="mb-2">
              <button 
                @click="togglePasswordForm" 
                class="w-full flex items-center justify-between text-gray-300 hover:bg-gray-700 py-2 px-3 rounded transition-colors text-sm"
              >
                <div class="flex items-center space-x-2">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd" />
                  </svg>
                  <span>{{ $t('sidebar.changePassword') }}</span>
                </div>
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" :class="{'rotate-180': showPasswordForm}" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
                </svg>
              </button>
              
              <!-- Password Form (Collapsible) -->
              <div v-if="showPasswordForm" class="mt-2 px-3 pb-2 animate-fadeIn">
                <form @submit.prevent="updatePassword" class="space-y-3">
                  <div>
                    <input 
                      type="password" 
                      v-model="passwordForm.currentPassword" 
                      :placeholder="$t('sidebar.currentPassword')"
                      required 
                      class="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2 text-sm" 
                    />
                  </div>
                  <div>
                    <input 
                      type="password" 
                      v-model="passwordForm.newPassword" 
                      :placeholder="$t('sidebar.newPassword')"
                      required 
                      class="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2 text-sm" 
                    />
                  </div>
                  <div>
                    <input 
                      type="password" 
                      v-model="passwordConfirm" 
                      :placeholder="$t('sidebar.confirmNewPassword')"
                      required 
                      class="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2 text-sm" 
                    />
                    <p v-if="passwordMismatch" class="text-red-500 text-xs mt-1">
                      {{ $t('sidebar.passwordMismatch') }}
                    </p>
                  </div>
                  <div v-if="passwordError" class="text-red-500 text-xs mt-1">
                    {{ passwordError }}
                  </div>
                  <div v-if="passwordSuccess" class="text-green-500 text-xs mt-1">
                    {{ passwordSuccess }}
                  </div>
                  <button 
                    type="submit" 
                    class="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg hover:from-blue-600 hover:to-indigo-700 transition-all duration-300 text-sm relative overflow-hidden"
                    :disabled="isPasswordSubmitting || passwordMismatch"
                  >
                    <span v-if="isPasswordSubmitting" class="inline-block animate-spin mr-1">⟳</span>
                    <span class="relative z-10">{{ isPasswordSubmitting ? $t('sidebar.updating') : $t('sidebar.updatePassword') }}</span>
                    <span class="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-700 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-300"></span>
                  </button>
                </form>
              </div>
            </div>
            
            <!-- Divider -->
            <div class="border-t border-gray-700 my-2"></div>
            
            <!-- Disconnect Option -->
            <button
              @click="handleDisconnect"
              class="w-full flex items-center space-x-2 text-red-400 hover:bg-gray-700 py-2 px-3 rounded transition-colors text-sm"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 001 1h12a1 1 0 001-1V7.414l-5-5H3zm7 8a1 1 0 10-2 0v3a1 1 0 102 0v-3zm-1-5a1 1 0 011 1v3a1 1 0 11-2 0V7a1 1 0 011-1z" clip-rule="evenodd" />
              </svg>
              <span>{{ $t('sidebar.disconnect') }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineProps, ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/authStore'
import { useI18n } from 'vue-i18n'
import axios from 'axios'

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false
  }
})

const router = useRouter()
const authStore = useAuthStore()
const { t, locale } = useI18n()

// Language selector
const showLanguageDropdown = ref(false)
const availableLanguages = [
  { code: 'en', name: 'English' },
  { code: 'fr', name: 'Français' }
]
const currentLanguage = computed(() => locale.value)

const toggleLanguageDropdown = () => {
  showLanguageDropdown.value = !showLanguageDropdown.value
}

const changeLanguage = (langCode) => {
  locale.value = langCode
  localStorage.setItem('language', langCode)
  showLanguageDropdown.value = false
}

// Password change functionality
const showPasswordDropdown = ref(false)
const showPasswordForm = ref(false)
const passwordForm = ref({
  currentPassword: '',
  newPassword: ''
})
const passwordConfirm = ref('')
const passwordError = ref('')
const passwordSuccess = ref('')
const isPasswordSubmitting = ref(false)

const togglePasswordDropdown = () => {
  showPasswordDropdown.value = !showPasswordDropdown.value
  if (!showPasswordDropdown.value) {
    // Reset password form when closing dropdown
    showPasswordForm.value = false
  }
}

const togglePasswordForm = () => {
  showPasswordForm.value = !showPasswordForm.value
}

// Computed property to check if passwords match
const passwordMismatch = computed(() => {
  if (passwordForm.value.newPassword && passwordConfirm.value) {
    return passwordForm.value.newPassword !== passwordConfirm.value
  }
  return false
})

// Function to update password
const updatePassword = async () => {
  if (passwordMismatch.value) return
  
  isPasswordSubmitting.value = true
  passwordError.value = ''
  passwordSuccess.value = ''
  
  try {
    await axios.put('http://localhost:5055/api/admin/password', {
      currentPassword: passwordForm.value.currentPassword,
      newPassword: passwordForm.value.newPassword
    }, {
      headers: {
        'accept': '*/*',
        'Content-Type': 'application/json',
        'X-API-KEY': authStore.apiKey
      }
    })
    
    passwordSuccess.value = t('sidebar.passwordUpdateSuccess')
    passwordForm.value = {
      currentPassword: '',
      newPassword: ''
    }
    passwordConfirm.value = ''
    
    setTimeout(() => {
      passwordSuccess.value = ''
      // Don't close the dropdown automatically
    }, 3000)
  } catch (err) {
    console.error('Error updating password:', err)
    if (err.response?.status === 401) {
      passwordError.value = t('sidebar.incorrectCurrentPassword')
    } else {
      passwordError.value = t('sidebar.unableToUpdatePassword')
    }
  } finally {
    isPasswordSubmitting.value = false
  }
}

const handleDisconnect = () => {
  authStore.logout()
  localStorage.removeItem("apiKey")
  router.push('/login')
}
</script>

<style scoped>
.animate-fadeIn {
  animation: fadeIn 0.2s ease-out;
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}

/* Add smooth hover effect for sidebar items */
a, button {
  position: relative;
  overflow: hidden;
}

a::after, button::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: 0;
  height: 2px;
  width: 0;
  background: linear-gradient(to right, #a855f7, #6366f1);
  transition: width 0.3s ease;
}

a:hover::after, button:hover::after {
  width: 100%;
}

/* Add glow effect on active links */
a.router-link-active {
  color: white;
  background: rgba(147, 51, 234, 0.1);
  position: relative;
}

a.router-link-active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  height: 100%;
  width: 3px;
  background: linear-gradient(to bottom, #a855f7, #6366f1);
  border-radius: 0 2px 2px 0;
}

/* Add custom scrollbar styling */
nav {
  scrollbar-width: thin;
  scrollbar-color: #4b5563 #1f2937;
}

nav::-webkit-scrollbar {
  width: 6px;
}

nav::-webkit-scrollbar-track {
  background: #1f2937;
}

nav::-webkit-scrollbar-thumb {
  background-color: #4b5563;
  border-radius: 3px;
}
</style>