<script setup>
import Menu from '@/views/client/Menu.vue'
import Footer from '@/components/Footer.vue'
import Chat from '@/components/Chat.vue'
import FloatingNotificationBell from '@/components/FloatingNotificationBell.vue'
import { useRoute } from 'vue-router'
import { computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/authStore'
import { useChatStore } from '@/stores/chatStore'
import { useNotificationStore } from '@/stores/notificationStore'

const route = useRoute()
const authStore = useAuthStore()
const chatStore = useChatStore()
const notificationStore = useNotificationStore()

// Layout control
const hideLayout = computed(() => route.meta.hideLayout === true)
const isAdmin = computed(() => authStore.user?.role === 'Admin')
const isAdminLayout = computed(() => route.meta.layout === 'admin')

// Final decision: hide layout if either meta or admin
const shouldHideLayout = computed(() => hideLayout.value)

// Add logic for no top padding on product pages
const noTopPadding = computed(() =>
  route.path.startsWith('/product') // match `/product/test`, `/product/slug`, etc.
)
const isHomePage = computed(() => route.path === '/')
const isLoginPage = computed(() => route.path === '/login' || route.path === '/signup')

const containerClasses = computed(() => {
  return [
    'min-h-screen flex flex-col',
    (isHomePage.value || isLoginPage.value)
      ? 'bg-white'
      : 'bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900'
  ]
})


onMounted(async () => {
  if (authStore.isAuthenticated) {
    try {
      console.log('🔄 Initializing chat from App.vue...')
      await chatStore.initializeChat()
      console.log('✅ Chat initialized successfully in App.vue')
      
      // Load and display unread notifications
      console.log('🔔 Loading unread notifications...')
      await notificationStore.showUnreadNotifications()
      console.log('✅ Unread notifications loaded')
    } catch (error) {
      console.error('❌ Failed to initialize app services:', error)
    }
  } else {
    console.log('⚠️ Not initializing services - user not authenticated')
  }
})

</script>



<template>
  <div :class="containerClasses">
    <Menu v-if="!shouldHideLayout" />
    <main class="flex-grow" :class="{ 'pt-20': !shouldHideLayout && !noTopPadding && !isHomePage }">
      <router-view />
    </main>
    <Footer v-if="!shouldHideLayout" />
    <FloatingNotificationBell v-if="!shouldHideLayout && !isAdminLayout" />
    <Chat v-if="!shouldHideLayout && !isAdminLayout" />
  </div>
</template>

