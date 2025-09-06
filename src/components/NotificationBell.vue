<template>
  <div class="relative inline-block">
    <!-- Notification Bell Button -->
    <button 
      @click="toggleDropdown" 
      class="relative p-2 text-indigo-100 hover:text-white focus:outline-none"
      aria-label="Notifications"
    >
      <font-awesome-icon :icon="['fas', 'bell']" class="text-xl" />
      
      <!-- Unread Count Badge -->
      <span 
        v-if="unreadCount > 0" 
        class="absolute top-0 right-0 flex items-center justify-center w-5 h-5 text-xs font-bold text-white bg-red-500 rounded-full"
      >
        {{ unreadCount > 9 ? '9+' : unreadCount }}
      </span>
    </button>
    
    <!-- Notifications Dropdown -->
    <div 
      v-if="isOpen" 
      class="absolute right-0 z-50 w-80 mt-2 origin-top-right bg-gradient-to-br from-indigo-900/95 to-purple-900/95 border border-indigo-700/50 backdrop-blur-md rounded-md shadow-lg"
      @click.outside="isOpen = false"
    >
      <div class="flex items-center justify-between p-4 border-b border-indigo-700/50">
        <h3 class="text-lg font-semibold text-white">{{ $t('notifications.title') }}</h3>
        <button 
          v-if="notificationStore.notifications.length > 0" 
          @click="markAllAsRead" 
          class="text-sm text-indigo-300 hover:text-white"
        >
          {{ $t('notifications.markAllRead') }}
        </button>
      </div>
      
      <div class="max-h-80 overflow-y-auto">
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
              <div class="mr-3 text-xl" :class="getNotificationTypeColor(notification.type)">
                <font-awesome-icon :icon="getNotificationTypeIcon(notification.type)" />
              </div>
              
              <!-- Notification Content -->
              <div class="flex-1">
                <p class="text-sm text-indigo-100 mb-1">{{ notification.message }}</p>
                <p class="text-xs text-indigo-400">{{ formatDate(notification.createdAt) }}</p>
              </div>
              
              <!-- Unread indicator dot -->
              <div v-if="!notification.isRead" class="w-2 h-2 bg-indigo-500 rounded-full mt-2"></div>
            </div>
          </div>
        </template>
      </div>
      
      <!-- Footer -->
      <div class="p-3 text-center border-t border-indigo-700/50">
        <button 
          @click="viewAllNotifications" 
          class="text-sm text-indigo-300 hover:text-white"
        >
          {{ $t('notifications.viewAll') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch, computed } from 'vue';
import { useNotificationStore, type Notification } from '@/stores/notificationStore';
import { useAuthStore } from '@/stores/authStore';
import { useRouter } from 'vue-router';
import { formatDistanceToNow } from 'date-fns';

const notificationStore = useNotificationStore();
const authStore = useAuthStore();
const router = useRouter();

const isOpen = ref(false);
const unreadCount = computed(() => notificationStore.unreadCount);

// Toggle dropdown visibility
const toggleDropdown = () => {
  isOpen.value = !isOpen.value;
  
  // Fetch notifications when opening the dropdown
  if (isOpen.value) {
    notificationStore.fetchNotifications();
  }
};

// Mark all notifications as read
const markAllAsRead = async () => {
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

// Handle notification click
const viewNotification = (notification: Notification) => {
  // Mark notification as read
  notificationStore.markAsRead(notification.id);
  
  // Navigate based on notification type
  if (notification.productId) {
    router.push(`/product/${notification.productId}`);
  } else if (notification.entrepriseId) {
    router.push(`/entreprise/${notification.entrepriseId}`);
  }
  
  // Close dropdown
  isOpen.value = false;
};

// View all notifications
const viewAllNotifications = () => {
  // This could navigate to a dedicated notifications page
  console.log('View all notifications');
  isOpen.value = false;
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

// Fetch notifications on mount if user is authenticated
onMounted(() => {
  if (authStore.isAuthenticated) {
    notificationStore.fetchNotifications();
    
    // Show unread notifications as toasts
    notificationStore.showUnreadNotifications();
  }
});

// Watch for auth state changes
watch(() => authStore.isAuthenticated, (isAuthenticated) => {
  if (isAuthenticated) {
    notificationStore.fetchNotifications();
  }
});
</script>

<style scoped>
/* Add any component-specific styles here */
</style> 