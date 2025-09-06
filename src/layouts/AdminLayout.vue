<template>
  <div class="flex min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 relative">
    <!-- Overlay for Mobile -->
    <div
      v-if="!isDesktop && isSidebarOpen"
      @click="isSidebarOpen = false"
      class="fixed inset-0 bg-black bg-opacity-70 z-30"
    ></div>

    <!-- Sidebar -->
    <aside
      :class="[
        'bg-gray-800 w-64 p-4 space-y-4 fixed top-0 left-0 h-full shadow-lg transform transition-transform duration-300 ease-in-out z-40 border-r border-gray-700',
        isSidebarOpen || isDesktop ? 'translate-x-0' : '-translate-x-full'
      ]"
    >
      <h2 class="text-xl font-bold bg-gradient-to-r from-purple-500 to-indigo-500 bg-clip-text text-transparent mb-4">
        {{ entrepriseName }}
        <div class="mt-1">{{ $t('adminPanel.title') }}</div>
      </h2>
      <div class="text-gray-300 mb-4">
        <span class="text-sm">{{ $t('adminPanel.welcome') }},</span>
        <br>
        <span class="font-semibold">{{ authStore.user?.fullName || 'Admin' }}</span>
        <div class="text-xs text-blue-400 mt-1">{{ isOwner ? $t('adminPanel.owner') : (isEntrepriseAdmin ? $t('adminPanel.enterpriseAdmin') : (isAdmin ? $t('adminPanel.admin') : $t('adminPanel.user'))) }}</div>
      </div>
      <nav class="space-y-2">
        <router-link to="/" class="block p-2 rounded text-gray-300 hover:bg-gray-700 hover:text-white" active-class="bg-indigo-900/50 text-indigo-300">
          🏠 {{ $t('adminPanel.pages.home') }}
        </router-link>
        <router-link to="/entreprise-admin-products" class="block p-2 rounded text-gray-300 hover:bg-gray-700 hover:text-white" active-class="bg-indigo-900/50 text-indigo-300">📦 {{ $t('adminPanel.pages.products') }}</router-link>
        <router-link 
          v-if="isEntrepriseAdmin || isAdmin || isOwner"
          to="/enterprise/quotes" 
          class="block p-2 rounded text-gray-300 hover:bg-gray-700 hover:text-white" 
          active-class="bg-indigo-900/50 text-indigo-300"
        >
          📝 {{ $t('adminPanel.pages.quotes') }}
        </router-link>
        <router-link
          v-if="isOwner"
          to="/entreprise-owner-dashboard"
          class="block p-2 rounded text-gray-300 hover:bg-gray-700 hover:text-white"
          active-class="bg-indigo-900/50 text-indigo-300"
        >
          👥 {{ $t('adminPanel.pages.admins') }}
        </router-link>
        <router-link 
          v-if="isEntrepriseAdmin || isAdmin || isOwner"
          to="/entreprise-bank-transfers" 
          class="block p-2 rounded text-gray-300 hover:bg-gray-700 hover:text-white" 
          active-class="bg-indigo-900/50 text-indigo-300"
        >
          💸 {{ $t('adminPanel.pages.bankTransfers') }}
        </router-link>
        <router-link to="/admin-chat" class="block p-2 rounded text-gray-300 hover:bg-gray-700 hover:text-white" active-class="bg-indigo-900/50 text-indigo-300">
          💬 {{ $t('adminPanel.pages.messages') }}
          <span v-if="chatStore.unreadCount > 0" class="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-1">
            {{ chatStore.unreadCount }}
          </span>
        </router-link>
        <router-link to="/invoices-admin" class="block p-2 rounded text-gray-300 hover:bg-gray-700 hover:text-white" active-class="bg-indigo-900/50 text-indigo-300">📄 {{ $t('adminPanel.pages.invoices') }}</router-link>
      </nav>

      <!-- Language Switcher -->
      <div class="mt-4 border-t border-gray-700 pt-4">
        <div class="flex items-center justify-between text-gray-300">
          <span class="text-sm">{{ $t('common.language') }}</span>
          <div class="flex space-x-2">
            <button 
              @click="changeLanguage('en')" 
              :class="[
                'px-2 py-1 text-xs rounded', 
                currentLanguage === 'en' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              ]"
            >
              EN
            </button>
            <button 
              @click="changeLanguage('fr')" 
              :class="[
                'px-2 py-1 text-xs rounded', 
                currentLanguage === 'fr' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              ]"
            >
              FR
            </button>
          </div>
        </div>
      </div>

      <!-- Sticky Settings Menu at Bottom -->
      <div class="absolute bottom-4 left-4 right-4">
        <details class="w-full bg-gray-700 rounded-lg overflow-hidden shadow-md">
          <summary class="cursor-pointer p-3 font-semibold text-gray-300 hover:bg-gray-600 flex justify-between items-center">
            ⚙️ {{ $t('adminPanel.settings') }}
            <svg class="w-4 h-4 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </summary>
          <div class="flex flex-col items-start px-4 py-2 space-y-2">
            <router-link to="/profile" class="text-sm text-gray-300 hover:text-blue-600">👤 {{ $t('adminPanel.pages.profile') }}</router-link>
            <button
              @click="logout"
              class="text-sm text-red-600 font-medium hover:text-red-700"
            >
              🚪 {{ $t('adminPanel.pages.logout') }}
            </button>
          </div>
        </details>
      </div>
    </aside>

    <!-- Page Content -->
    <div class="flex-1 ml-0 md:ml-64 w-full">
      <!-- Topbar (mobile only) -->
      <header class="bg-gray-800 shadow p-4 flex justify-between items-center md:hidden sticky top-0 z-30">
        <button @click="isSidebarOpen = !isSidebarOpen" class="text-blue-600 focus:outline-none">
          <svg class="w-7 h-7" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M3 5h14a1 1 0 010 2H3a1 1 0 010-2zm0 5h14a1 1 0 010 2H3a1 1 0 010-2zm0 5h14a1 1 0 010 2H3a1 1 0 010-2z" clip-rule="evenodd"/>
          </svg>
        </button>
        <span class="text-lg font-semibold bg-gradient-to-r from-purple-500 to-indigo-500 bg-clip-text text-transparent">{{ $t('adminPanel.title') }}</span>
      </header>

      <main class="p-4 md:p-6">
        <slot />
      </main>
    </div>

    <!-- Session Expired Modal -->
    <div v-if="warningVisible" class="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div class="bg-white p-6 rounded-lg shadow-lg text-center max-w-sm w-full">
        <h2 class="text-xl font-semibold text-red-600">⚠️ {{ $t('adminPanel.sessionExpired') }}</h2>
        <p class="text-gray-700 mt-2">{{ $t('adminPanel.securityMessage') }}</p>
        <button
          @click="forceLogout"
          class="mt-4 bg-gradient-to-r from-blue-500 to-indigo-600 text-white px-4 py-2 rounded hover:from-blue-600 hover:to-indigo-700 w-full"
        >
          {{ $t('adminPanel.loginAgain') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import { useAuthStore } from '@/stores/authStore'
import { useChatStore } from '@/stores/chatStore'
import { useRouter } from 'vue-router'
import { useSessionTimeout } from '@/composables/useSessionTimeout'
import { api } from '@/services/api'
import { useI18n } from 'vue-i18n'

const router = useRouter()
const authStore = useAuthStore()
const chatStore = useChatStore()
const { locale } = useI18n()

const currentLanguage = computed(() => locale.value)
const isOwner = computed(() => authStore.user?.isOwner === true)
const isAdmin = computed(() => authStore.user?.role === 'Admin')
const isEntrepriseAdmin = computed(() => authStore.user?.role === 'EntrepriseAdmin')
const isSidebarOpen = ref(false)
const isDesktop = ref(window.innerWidth >= 768)
const entrepriseName = ref('')

const changeLanguage = (lang) => {
  locale.value = lang
  localStorage.setItem('language', lang)
  document.querySelector('html')?.setAttribute('lang', lang)
}

const fetchEntrepriseName = async () => {
  if (authStore.user?.entrepriseId) {
    try {
      const response = await api.get(`/entreprises/${authStore.user.entrepriseId}`)
      entrepriseName.value = response.data.name
    } catch (error) {
      console.error('Error fetching enterprise name:', error)
      entrepriseName.value = 'Enterprise'
    }
  }
}

const handleResize = () => {
  isDesktop.value = window.innerWidth >= 768
  if (isDesktop.value) isSidebarOpen.value = true
}

const logout = () => {
  authStore.logout()
  localStorage.removeItem("apiKey")
  router.push('/login')
}

// ⏱ Auto Logout Session
const { warningVisible, forceLogout, init } = useSessionTimeout(15) // 15 min
onMounted(() => {
  handleResize()
  window.addEventListener('resize', handleResize)
  init(logout) // 🔐 Auto logout
  fetchEntrepriseName()
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
/* Optional smooth styles */
details[open] summary svg {
  transform: rotate(180deg);
  transition: transform 0.3s ease;
}
</style>
