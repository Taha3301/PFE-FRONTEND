import { defineStore } from 'pinia';
import { api } from '@/services/api';
import { useToast } from 'vue-toastification';
import { useI18n } from 'vue-i18n';
import { ref, computed } from 'vue';
import { useAuthStore } from './authStore';

export interface Notification {
  id: string;
  type: string;
  message: string;
  entrepriseId?: string;
  productId?: string;
  createdAt: string;
  isRead: boolean;
}

export const useNotificationStore = defineStore('notification', () => {
  const toast = useToast();
  const i18n = useI18n();
  const authStore = useAuthStore();
  
  const notifications = ref<Notification[]>([]);
  const unreadCount = computed(() => notifications.value.filter(n => !n.isRead).length);
  const loading = ref(false);
  
  // Fetch all notifications
  const fetchNotifications = async () => {
    if (!authStore.isAuthenticated) return;
    
    loading.value = true;
    try {
      const response = await api.get('/notifications');
      // Check if the response.data has a $values property (common format from .NET APIs)
      if (response.data && response.data.$values) {
        notifications.value = response.data.$values;
      } else {
        notifications.value = response.data || [];
      }
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
      notifications.value = []; // Ensure we always have an array even on error
    } finally {
      loading.value = false;
    }
  };
  
  // Fetch only unread notifications
  const fetchUnreadNotifications = async () => {
    if (!authStore.isAuthenticated) return;
    
    loading.value = true;
    try {
      const response = await api.get('/notifications/unread');
      // Check if the response.data has a $values property (common format from .NET APIs)
      if (response.data && response.data.$values) {
        notifications.value = response.data.$values;
      } else {
        notifications.value = response.data || [];
      }
    } catch (error) {
      console.error('Failed to fetch unread notifications:', error);
      notifications.value = []; // Ensure we always have an array even on error
    } finally {
      loading.value = false;
    }
  };
  
  // Mark a notification as read
  const markAsRead = async (id: string) => {
    try {
      await api.put(`/notifications/mark-read/${id}`);
      const notification = notifications.value.find(n => n.id === id);
      if (notification) {
        notification.isRead = true;
      }
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  };
  
  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      await api.put('/notifications/mark-all-read');
      notifications.value.forEach(notification => {
        notification.isRead = true;
      });
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  };
  
  // Display unread notifications as toasts
  const showUnreadNotifications = async () => {
    if (!authStore.isAuthenticated) return;
    
    try {
      const response = await api.get('/notifications/unread');
      // Check if the response.data has a $values property (common format from .NET APIs)
      let unreadNotifications: Notification[] = [];
      if (response.data && response.data.$values) {
        unreadNotifications = response.data.$values;
      } else {
        unreadNotifications = response.data || [];
      }
      
      if (unreadNotifications.length > 0) {
        unreadNotifications.forEach(notification => {
          toast.info(notification.message, {
            timeout: 5000,
            closeOnClick: true,
            pauseOnFocusLoss: true,
            pauseOnHover: true,
            draggable: true,
            draggablePercent: 0.6,
            showCloseButtonOnHover: false,
            hideProgressBar: false,
            closeButton: "button",
            icon: true,
            rtl: false,
            onClick: () => {
              if (notification.productId) {
                window.location.href = `/product/${notification.productId}`;
              } else if (notification.entrepriseId) {
                window.location.href = `/entreprise/${notification.entrepriseId}`;
              }
              markAsRead(notification.id);
            }
          });
        });
      }
    } catch (error) {
      console.error('Failed to show unread notifications:', error);
    }
  };
  
  return {
    notifications,
    unreadCount,
    loading,
    fetchNotifications,
    fetchUnreadNotifications,
    markAsRead,
    markAllAsRead,
    showUnreadNotifications
  };
}); 