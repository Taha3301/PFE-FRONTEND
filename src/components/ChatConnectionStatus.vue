<template>
  <div>
    <!-- Connection Status Banner -->
    <div v-if="showStatus || hasError" 
         :class="[
           'p-2 text-sm text-center border-b flex items-center justify-center gap-2',
           hasError 
             ? 'bg-red-50 text-red-800 border-red-100' 
             : !chatStore.isConnected 
               ? 'bg-yellow-50 text-yellow-800 border-yellow-100 animate-pulse' 
               : 'bg-green-50 text-green-800 border-green-100'
         ]">
      
      <!-- Loading spinner for connecting state -->
      <svg v-if="!chatStore.isConnected && !hasError" class="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
      </svg>
      
      <!-- Error icon -->
      <svg v-if="hasError" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
      
      <!-- Success icon -->
      <svg v-if="chatStore.isConnected && !hasError && showStatus" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
      </svg>
      
      <!-- Status message -->
      <span v-if="!chatStore.isConnected && !hasError">
        Connecting to chat server...
      </span>
      <span v-else-if="hasError">
        {{ errorMessage }} 
        <button 
          @click="refreshConnection" 
          class="underline hover:text-red-700 font-medium ml-1"
          :disabled="isRefreshing"
        >
          {{ isRefreshing ? 'Refreshing...' : 'Refresh connection' }}
        </button>
      </span>
      <span v-else-if="showStatus">
        Connected to chat server
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue';
import { useChatStore } from '@/stores/chatStore';
import { useAuthStore } from '@/stores/authStore';

const props = defineProps({
  // Whether to always show the status banner even when connected
  showStatus: {
    type: Boolean,
    default: false
  },
  // Custom error message to display
  errorMessage: {
    type: String,
    default: 'Connection error. Please refresh.'
  }
});

const chatStore = useChatStore();
const authStore = useAuthStore();
const hasError = ref(false);
const errorDetails = ref('');
const isRefreshing = ref(false);
const statusTimer = ref<number | null>(null);

// Show connection status for a few seconds after connection changes
const showConnectionSuccess = ref(false);

// Setup error detection from console errors
const originalConsoleError = console.error;
console.error = function(...args) {
  // Call original console.error
  originalConsoleError.apply(console, args);
  
  // Check for relevant errors
  const errorString = args.join(' ');
  if (
    errorString.includes('Invalid API key') || 
    errorString.includes('Connection error') ||
    errorString.includes('An unexpected error occurred invoking')
  ) {
    hasError.value = true;
    errorDetails.value = errorString;
  }
};

// Restore console.error on component unmount
onUnmounted(() => {
  console.error = originalConsoleError;
  if (statusTimer.value !== null) {
    clearTimeout(statusTimer.value);
  }
});

// Watch connection status changes
watch(() => chatStore.isConnected, (isConnected) => {
  if (isConnected) {
    // Reset error state when successfully connected
    hasError.value = false;
    errorDetails.value = '';
    
    // Show success message briefly
    showConnectionSuccess.value = true;
    
    // Clear any existing timer
    if (statusTimer.value !== null) {
      clearTimeout(statusTimer.value);
    }
    
    // Hide success message after a few seconds
    statusTimer.value = window.setTimeout(() => {
      showConnectionSuccess.value = false;
    }, 3000);
  }
});

// Function to refresh the connection
const refreshConnection = async () => {
  try {
    isRefreshing.value = true;
    await chatStore.refreshConnection();
    hasError.value = false;
    errorDetails.value = '';
  } catch (error) {
    console.error('Failed to refresh connection:', error);
    hasError.value = true;
    errorDetails.value = error instanceof Error ? error.message : 'Unknown error';
  } finally {
    isRefreshing.value = false;
  }
};
</script> 