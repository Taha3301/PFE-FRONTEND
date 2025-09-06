<template>
  <div v-if="isAuthenticated" class="fixed z-[9998] bottom-24 right-4 md:right-6">
    <div 
      @click="toggleNotifications" 
      class="relative w-12 h-12 flex items-center justify-center rounded-full bg-gradient-to-r from-indigo-700 to-purple-700 hover:from-indigo-600 hover:to-purple-600 text-white shadow-lg cursor-pointer transition-transform transform hover:scale-105 group animate-bounce-subtle"
      aria-label="Notifications"
    >
      <font-awesome-icon :icon="['fas', 'bell']" class="text-xl" />
      
      <!-- Unread Count Badge -->
      <span 
        v-if="unreadCount > 0" 
        class="absolute -top-1 -right-1 flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-red-500 rounded-full"
      >
        {{ unreadCount > 9 ? '9+' : unreadCount }}
      </span>
    </div>
    
    <!-- Notifications Panel -->
    <transition 
      name="slide-up"
      enter-active-class="transform transition duration-300 ease-out"
      enter-from-class="translate-y-10 opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transform transition duration-200 ease-in"
      leave-from-class="translate-y-0 opacity-100"
      leave-to-class="translate-y-10 opacity-0"
    >
      <div 
        v-if="showNotifications" 
        class="absolute bottom-16 right-0 w-80 bg-gradient-to-br from-indigo-900/95 to-purple-900/95 backdrop-blur-md rounded-lg shadow-xl border border-indigo-700/50 transform transition-all"
      >
        <div class="flex items-center justify-between p-4 border-b border-indigo-700/50">
          <h3 class="text-lg font-semibold text-white">{{ $t('notifications.title') }}</h3>
          <button 
            v-if="notificationStore.notifications.length > 0" 
            @click.stop="markAllAsRead" 
            class="text-sm text-indigo-300 hover:text-white"
          >
            {{ $t('notifications.markAllRead') }}
          </button>
        </div>
        
        <div class="max-h-72 overflow-y-auto scrollbar-thin scrollbar-thumb-indigo-600 scrollbar-track-indigo-900/30">
          <!-- Loading State -->
          <div v-if="notificationStore.loading" class="flex justify-center items-center p-4">
            <div class="animate-spin h-6 w-6 border-2 border-indigo-300 border-t-transparent rounded-full"></div>
          </div>
          
          <!-- No Notifications State -->
          <div v-else-if="notificationStore.notifications.length === 0" class="p-4 text-center text-indigo-300">
            {{ $t('notifications.empty') }}
          </div>
          
          <!-- Notification List -->
          <template v-else>
            <div 
              v-for="notification in notificationStore.notifications" 
              :key="notification.id"
              class="p-4 border-b border-indigo-700/50 hover:bg-indigo-800/30 transition-colors cursor-pointer"
              :class="{ 'bg-indigo-800/20': !notification.isRead }"
              @click="viewNotification(notification)"
            >
              <div class="flex items-start">
                <!-- Icon based on notification type -->
                <div class="mr-3 text-xl flex-shrink-0" :class="getNotificationTypeColor(notification.type)">
                  <font-awesome-icon :icon="getNotificationTypeIcon(notification.type)" />
                </div>
                
                <!-- Notification Content -->
                <div class="flex-1 min-w-0">
                  <p class="text-sm text-indigo-100 mb-1 break-words">
                    <span v-if="notification.type === 'new_product'">🚀 </span>
                    <span v-else-if="notification.type === 'price_change'">💰 </span>
                    <span v-else-if="notification.type === 'back_in_stock'">✅ </span>
                    <template v-if="notification.type === 'new_product'">
                      {{ formatNewProductNotification(notification.message) }}
                    </template>
                    <template v-else>
                      {{ notification.message }}
                    </template>
                  </p>
                  <p class="text-xs text-indigo-400">{{ formatDate(notification.createdAt) }}</p>
                </div>
                
                <!-- Unread indicator dot -->
                <div v-if="!notification.isRead" class="w-2 h-2 bg-indigo-500 rounded-full mt-2 flex-shrink-0"></div>
              </div>
            </div>
          </template>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, onUnmounted } from 'vue';
import { useNotificationStore, type Notification } from '@/stores/notificationStore';
import { useAuthStore } from '@/stores/authStore';
import { useRouter } from 'vue-router';
import { formatDistanceToNow } from 'date-fns';
import { useI18n } from 'vue-i18n';

const notificationStore = useNotificationStore();
const authStore = useAuthStore();
const router = useRouter();
const { t } = useI18n();

const showNotifications = ref(false);
const unreadCount = computed(() => notificationStore.unreadCount);
const isAuthenticated = computed(() => authStore.isAuthenticated);

// Toggle notification panel
const toggleNotifications = () => {
  showNotifications.value = !showNotifications.value;
  
  if (showNotifications.value) {
    notificationStore.fetchNotifications();
    document.addEventListener('click', handleOutsideClick);
  } else {
    document.removeEventListener('click', handleOutsideClick);
  }
};

// Close notifications panel when clicking outside
const handleOutsideClick = (event: MouseEvent) => {
  const target = event.target as HTMLElement;
  if (!target.closest('.fixed.z-\\[9998\\].bottom-24')) {
    showNotifications.value = false;
    document.removeEventListener('click', handleOutsideClick);
  }
};

// Mark all notifications as read
const markAllAsRead = async (event: Event) => {
  event.stopPropagation();
  await notificationStore.markAllAsRead();
};

// Format notification date
const formatDate = (dateString: string) => {
  try {
    return formatDistanceToNow(new Date(dateString), { addSuffix: true });
  } catch (error) {
    return dateString;
  }
};

// Format new product notification message using i18n
const formatNewProductNotification = (message: string) => {
  // The backend sends message in the format "{enterpriseName}: {productName}"
  if (message && message.includes(':')) {
    // Split the message into enterprise name and product name
    const parts = message.split(':');
    
    if (parts.length >= 2) {
      const enterpriseName = parts[0].trim();
      // Join the rest back together in case product name contains colons
      const productName = parts.slice(1).join(':').trim();
      
      // Use i18n for the action text
      return `${enterpriseName} ${t('notifications.addedNewProduct')}: ${productName}`;
    }
  }
  
  // Fallback to original message if format is not as expected
  return message;
};

// Handle notification click
const viewNotification = (notification: Notification) => {
  // Mark notification as read
  notificationStore.markAsRead(notification.id);
  
  // Navigate based on notification type
  if (notification.type === 'new_product' && notification.productId) {
    // For new product notifications, navigate to the full product page with slug-id format
    const productSlug = notification.message
      ? notification.message.split(':')[1]?.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'product'
      : 'product';
    router.push(`/product/${productSlug}-${notification.productId}`);
  } else if (notification.productId) {
    router.push(`/product/${notification.productId}`);
  } else if (notification.entrepriseId) {
    router.push(`/entreprise/${notification.entrepriseId}`);
  }
  
  // Close notifications panel
  showNotifications.value = false;
};

// Get icon based on notification type
const getNotificationTypeIcon = (type: string) => {
  switch (type) {
    case 'new_product':
      return ['fas', 'box'];
    case 'price_change':
      return ['fas', 'tag'];
    case 'back_in_stock':
      return ['fas', 'check-circle'];
    default:
      return ['fas', 'bell'];
  }
};

// Get color based on notification type
const getNotificationTypeColor = (type: string) => {
  switch (type) {
    case 'new_product':
      return 'text-green-400';
    case 'price_change':
      return 'text-amber-400';
    case 'back_in_stock':
      return 'text-teal-400';
    default:
      return 'text-indigo-400';
  }
};

// Fetch notifications on mount
onMounted(() => {
  if (isAuthenticated.value) {
    notificationStore.fetchNotifications();
  }
});

// Clean up event listeners on unmount
onUnmounted(() => {
  document.removeEventListener('click', handleOutsideClick);
});

// Watch for auth state changes
watch(() => authStore.isAuthenticated, (isAuth) => {
  if (isAuth) {
    notificationStore.fetchNotifications();
  } else {
    showNotifications.value = false;
  }
});
</script>

<style scoped>
/* Subtle bounce animation for the bell */
@keyframes bounce-subtle {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}

.animate-bounce-subtle {
  animation: bounce-subtle 3s ease-in-out infinite;
}

/* When there are unread notifications, animate more eagerly */
@keyframes bounce-attention {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-6px) scale(1.05); }
}

.animate-bounce-attention {
  animation: bounce-attention 2s ease-in-out infinite;
}

/* Custom scrollbar styling */
.scrollbar-thin::-webkit-scrollbar {
  width: 5px;
}

.scrollbar-thin::-webkit-scrollbar-track {
  background: rgba(79, 70, 229, 0.1);
  border-radius: 10px;
}

.scrollbar-thin::-webkit-scrollbar-thumb {
  background: rgba(124, 58, 237, 0.6);
  border-radius: 10px;
}

.scrollbar-thin::-webkit-scrollbar-thumb:hover {
  background: rgba(139, 92, 246, 0.8);
}

/* For Firefox */
.scrollbar-thin {
  scrollbar-width: thin;
  scrollbar-color: rgba(124, 58, 237, 0.6) rgba(79, 70, 229, 0.1);
}
</style> 