<template>
  <div v-if="isOpen" class="fixed inset-0 z-[9999] overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
    <!-- Background overlay -->
    <div class="fixed inset-0 bg-black bg-opacity-75 transition-opacity backdrop-blur-sm" @click="closeModal"></div>

    <!-- Modal panel -->
    <div class="flex min-h-screen items-center justify-center p-4 text-center sm:p-0">
      <div 
        class="relative transform overflow-hidden rounded-lg bg-white text-left shadow-xl transition-all sm:my-8 sm:w-full sm:max-w-3xl"
        @click.stop
      >
        <!-- Close button -->
        <button 
          @click="closeModal" 
          class="absolute top-4 right-4 text-gray-400 hover:text-gray-500 focus:outline-none z-10"
        >
          <span class="sr-only">Close</span>
          <svg class="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        <!-- Modal content -->
        <div class="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
          <div class="sm:flex sm:items-start">
            <div class="mt-3 text-center sm:mt-0 sm:text-left w-full">
              <!-- Ad image -->
              <div v-if="ad.imageUrl" class="w-full flex justify-center mb-6">
                <img 
                  :src="ad.imageUrl" 
                  :alt="ad.title" 
                  class="max-h-[300px] object-contain rounded-lg shadow-md hover:scale-105 transition-transform duration-300"
                  @error="handleImageError"
                />
              </div>

              <!-- Ad title -->
              <h3 class="text-2xl font-bold text-gray-900 mb-3 pb-2 border-b border-gray-200" id="modal-title">
                {{ t(ad.title) }}
              </h3>

              <!-- Ad description -->
              <div class="mt-4">
                <h4 class="text-md font-medium text-gray-700 mb-2">Description:</h4>
                <div class="textarea-container w-full">
                  <div class="w-full h-[120px] sm:h-[150px] md:h-[180px] overflow-y-auto overflow-x-hidden p-4 bg-gray-50 rounded-lg border border-gray-200 shadow-inner relative textarea-like">
                    <p class="text-base text-gray-600 whitespace-pre-wrap break-words pb-2">
                      {{ t(ad.description) }}
                    </p>
                    <!-- Faux resize handle for textarea appearance -->
                    <div class="absolute bottom-0.5 right-0.5 w-3 h-3 pointer-events-none opacity-20">
                      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="22 12 18 12 18 16 22 16"></polyline>
                        <polyline points="16 18 16 22 12 22 12 18"></polyline>
                        <polyline points="22 16 22 22 16 22"></polyline>
                      </svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Modal footer -->
        <div class="bg-gray-50 px-4 py-3 sm:flex sm:flex-row-reverse sm:px-6">
          <button 
            @click="navigateToAdLink" 
            :style="{ backgroundColor: ad.buttonColorHex || '#ec4899' }"
            class="inline-flex w-full justify-center rounded-md px-3 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-90 sm:ml-3 sm:w-auto"
          >
            {{ t(ad.buttonText) || 'View Offers' }}
          </button>
          <button 
            @click="closeModal" 
            class="mt-3 inline-flex w-full justify-center rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 sm:mt-0 sm:w-auto"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { defineProps, defineEmits } from 'vue';
import { useI18n } from 'vue-i18n';

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false
  },
  ad: {
    type: Object,
    required: true
  }
});

const emit = defineEmits(['close', 'navigate']);

const { t } = useI18n();

const closeModal = () => {
  emit('close');
};

const navigateToAdLink = () => {
  emit('navigate');
  closeModal();
};

const handleImageError = (event) => {
  const target = event.target;
  target.src = '/default-product.jpg';
};
</script>

<style scoped>
/* Modal animations */
.fixed.inset-0.bg-black {
  animation: fadeIn 0.2s ease-out forwards;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.relative.transform {
  animation: slideIn 0.3s ease-out forwards;
}

@keyframes slideIn {
  from { 
    opacity: 0;
    transform: scale(0.95) translateY(10px);
  }
  to { 
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

/* Custom scrollbar for the description */
.max-h-\[200px\].overflow-y-auto {
  scrollbar-width: thin;
  scrollbar-color: rgba(107, 114, 128, 0.5) rgba(243, 244, 246, 0.7);
}

.max-h-\[200px\].overflow-y-auto::-webkit-scrollbar {
  width: 6px;
}

.max-h-\[200px\].overflow-y-auto::-webkit-scrollbar-track {
  background: rgba(243, 244, 246, 0.7);
  border-radius: 8px;
}

.max-h-\[200px\].overflow-y-auto::-webkit-scrollbar-thumb {
  background-color: rgba(107, 114, 128, 0.5);
  border-radius: 8px;
  border: 2px solid transparent;
}

/* Custom scrollbar for the description */
.scroll-container {
  scrollbar-width: thin;
  scrollbar-color: rgba(107, 114, 128, 0.5) rgba(243, 244, 246, 0.7);
  transition: all 0.2s ease;
}

.scroll-container:hover {
  border-color: rgba(165, 180, 252, 0.5);
  box-shadow: inset 0 2px 4px 0 rgba(0, 0, 0, 0.06);
}

.scroll-container::-webkit-scrollbar {
  width: 6px;
}

.scroll-container::-webkit-scrollbar-track {
  background: rgba(243, 244, 246, 0.7);
  border-radius: 8px;
}

.scroll-container::-webkit-scrollbar-thumb {
  background-color: rgba(107, 114, 128, 0.5);
  border-radius: 8px;
  border: 2px solid transparent;
}

.scroll-container::-webkit-scrollbar-thumb:hover {
  background-color: rgba(107, 114, 128, 0.7);
}

/* Textarea-like container styling */
.textarea-container div {
  scrollbar-width: thin;
  scrollbar-color: rgba(107, 114, 128, 0.5) rgba(243, 244, 246, 0.7);
  transition: all 0.2s ease;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05);
}

.textarea-container div:hover {
  border-color: rgba(99, 102, 241, 0.4);
}

.textarea-container div::-webkit-scrollbar {
  width: 8px;
  height: 0; /* Hide horizontal scrollbar */
}

.textarea-container div::-webkit-scrollbar-track {
  background: rgba(243, 244, 246, 0.7);
  border-radius: 0;
}

.textarea-container div::-webkit-scrollbar-thumb {
  background-color: rgba(107, 114, 128, 0.5);
  border-radius: 20px;
  border: 2px solid rgba(243, 244, 246, 0.7);
}

.textarea-container div::-webkit-scrollbar-thumb:hover {
  background-color: rgba(79, 70, 229, 0.6);
}

/* Textarea-like text */
.textarea-container p {
  min-height: 100%;
}

/* Textarea-like container styling */
.textarea-like {
  scrollbar-width: thin;
  scrollbar-color: rgba(107, 114, 128, 0.5) rgba(243, 244, 246, 0.7);
  transition: all 0.2s ease;
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.05);
  font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif;
}

.textarea-like:focus-within {
  border-color: rgba(99, 102, 241, 0.4);
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1), inset 0 1px 2px rgba(0, 0, 0, 0.05);
  outline: none;
}

.textarea-like:hover {
  border-color: rgba(99, 102, 241, 0.4);
}

.textarea-like::-webkit-scrollbar {
  width: 8px;
  height: 0; /* Hide horizontal scrollbar */
}

.textarea-like::-webkit-scrollbar-track {
  background: rgba(243, 244, 246, 0.7);
  border-radius: 0;
}

.textarea-like::-webkit-scrollbar-thumb {
  background-color: rgba(107, 114, 128, 0.5);
  border-radius: 20px;
  border: 2px solid rgba(243, 244, 246, 0.7);
}

.textarea-like::-webkit-scrollbar-thumb:hover {
  background-color: rgba(79, 70, 229, 0.6);
}

/* Make scrollbar more visible when container is active */
.textarea-like:active::-webkit-scrollbar-thumb,
.textarea-like:focus-within::-webkit-scrollbar-thumb {
  background-color: rgba(99, 102, 241, 0.6);
}
</style> 