<template>
  <div class="min-h-screen bg-gray-50 flex flex-col">
    <div class="flex-grow flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div class="max-w-md w-full space-y-8 bg-white p-8 rounded-lg shadow-md">
        <div class="text-center">
          <h2 class="text-3xl font-extrabold text-gray-900 mb-2">{{ $t('unsubscribe.title') }}</h2>
          <p class="text-gray-600" v-if="!isProcessed">{{ $t('unsubscribe.processing') }}</p>
        </div>
        
        <!-- Loading State -->
        <div v-if="isLoading" class="flex justify-center">
          <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-500"></div>
        </div>
        
        <!-- Error State -->
        <div v-if="error" class="bg-red-50 border-l-4 border-red-500 p-4 mb-4">
          <div class="flex">
            <div class="flex-shrink-0">
              <svg class="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd" />
              </svg>
            </div>
            <div class="ml-3">
              <p class="text-sm text-red-700">{{ error }}</p>
            </div>
          </div>
        </div>
        
        <!-- Success State -->
        <div v-if="isProcessed && !error" class="text-center">
          <div class="rounded-full h-24 w-24 bg-green-100 flex items-center justify-center mx-auto mb-4">
            <svg class="h-12 w-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
            </svg>
          </div>
          <h3 class="text-xl font-medium text-gray-900 mb-2">{{ $t('unsubscribe.success.title') }}</h3>
          <p class="text-gray-600 mb-6">{{ $t('unsubscribe.success.message') }}</p>
          <button @click="resubscribe" class="inline-flex items-center justify-center px-5 py-3 border border-transparent text-base font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700">
            <span class="mr-2">🔁</span> {{ $t('unsubscribe.subscribeAgain') }}
          </button>
        </div>
      </div>
    </div>
    <footer class="bg-white py-6 text-center text-gray-500 text-sm">
      &copy; {{ new Date().getFullYear() }} Soukify. {{ $t('unsubscribe.footer.rights') }}
    </footer>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { api } from '@/services/api';
import { toast } from 'vue3-toastify';
import { useI18n } from 'vue-i18n';

const route = useRoute();
const router = useRouter();
const { t } = useI18n();

const isLoading = ref(true);
const isProcessed = ref(false);
const error = ref('');

onMounted(async () => {
  const email = route.query.email as string;
  
  if (!email) {
    error.value = t('unsubscribe.errors.noEmail');
    isLoading.value = false;
    isProcessed.value = true;
    return;
  }
  
  try {
    // Send unsubscribe request to the API
    await api.post(`/newsletter/unsubscribe?email=${encodeURIComponent(email)}`);
    
    // Update state to show success
    isProcessed.value = true;
    isLoading.value = false;
  } catch (err: any) {
    // Handle error
    isProcessed.value = true;
    isLoading.value = false;
    
    if (err.response && err.response.data && err.response.data.message) {
      error.value = err.response.data.message;
    } else {
      error.value = t('unsubscribe.errors.general');
    }
    
    toast.error(error.value, {
      position: "top-center",
      autoClose: 5000,
    });
  }
});

// Function to redirect to homepage with newsletter section highlighted
const resubscribe = () => {
  // Navigate to the homepage with the newsletter hash
  router.push({ path: '/', hash: '#newsletter' }).then(() => {
    // Wait for navigation to complete and DOM to update
    setTimeout(() => {
      // Find the newsletter section and input field
      const newsletterSection = document.getElementById('newsletter');
      const emailInput = newsletterSection?.querySelector('input[type="email"]');
      
      if (newsletterSection) {
        // Scroll to the newsletter section
        newsletterSection.scrollIntoView({ behavior: 'smooth' });
        
        // Add a highlight effect to the newsletter section
        newsletterSection.classList.add('highlight-section');
        
        // Focus and highlight the email input if found
        if (emailInput) {
          emailInput.focus();
          // Add a temporary highlight class to the input
          emailInput.classList.add('highlight-input');
          
          // Remove highlight classes after animation completes
          setTimeout(() => {
            newsletterSection.classList.remove('highlight-section');
            emailInput.classList.remove('highlight-input');
          }, 2000);
        }
      }
    }, 500); // Small delay to ensure the DOM is ready
  });
};
</script>

<style>
/* Highlight animation for the newsletter section */
@keyframes pulse-border {
  0% { box-shadow: 0 0 0 0 rgba(79, 70, 229, 0.4); }
  70% { box-shadow: 0 0 0 10px rgba(79, 70, 229, 0); }
  100% { box-shadow: 0 0 0 0 rgba(79, 70, 229, 0); }
}

.highlight-section {
  animation: pulse-border 1.5s ease-out infinite;
}

/* Highlight animation for the input field */
.highlight-input {
  border-color: #4f46e5 !important;
  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.3) !important;
  transition: all 0.3s ease;
}
</style> 