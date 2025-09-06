<template>
  <transition name="modal">
    <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center overflow-hidden">
      <!-- Backdrop with blur effect -->
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="$emit('close')"></div>
      
      <!-- Modal container with padding and max-height -->
      <div class="relative w-full h-full sm:h-auto sm:max-h-[90vh] sm:w-auto sm:max-w-md px-0.5 py-0.5 sm:px-4 sm:py-4 flex items-center justify-center">
        <!-- Modal content -->
        <div 
          class="relative bg-white dark:bg-gray-800 rounded-lg sm:rounded-2xl shadow-2xl overflow-hidden w-full h-full sm:h-auto max-h-[95vh] transform transition-all duration-500 flex flex-col"
          :class="[animationClass]"
        >
          <!-- Close X button -->
          <button 
            @click="$emit('close')" 
            class="absolute top-2 right-2 z-20 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors duration-200"
          >
            <svg class="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <!-- Gradient header - sticky so it stays at top during scroll -->
          <div class="text-white text-center relative overflow-hidden p-2 sm:p-6 bg-gradient-to-r from-indigo-500 to-purple-600 flex-shrink-0">
            <!-- Animated particles background -->
            <div class="absolute inset-0 overflow-hidden">
              <div v-for="i in 20" :key="i" class="particle"></div>
            </div>
            
            <!-- Content -->
            <div class="relative z-10">
              <div class="mb-0.5 sm:mb-3 mx-auto flex justify-center">
                <span class="text-xl sm:text-4xl">💼</span>
              </div>
              <h3 class="text-base sm:text-2xl font-bold mb-0.5 sm:mb-2">{{ $t('taxInfo.title') }}</h3>
              <p class="text-[10px] sm:text-base text-white/90">{{ $t('taxInfo.subtitle') }}</p>
            </div>
          </div>
          
          <!-- Scrollable modal body -->
          <div class="p-2 sm:p-6 bg-white dark:bg-gray-800 overflow-y-auto flex-grow">
            <p class="text-gray-700 dark:text-gray-300 mb-2 sm:mb-4 text-[11px] sm:text-base">
              {{ $t('taxInfo.description') }}
            </p>
            
            <div class="mb-3 sm:mb-5 p-1.5 sm:p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
              <h4 class="font-medium text-xs sm:text-lg mb-1 sm:mb-2 text-indigo-600 dark:text-indigo-400">{{ $t('taxInfo.howItWorks') }}</h4>
              <ul class="space-y-1 sm:space-y-2 text-gray-600 dark:text-gray-300 text-[11px] sm:text-base">
                <li class="flex items-start">
                  <span class="text-indigo-500 mr-1 sm:mr-2 flex-shrink-0">•</span>
                  <span>{{ $t('taxInfo.point1') }}</span>
                </li>
                <li class="flex items-start">
                  <span class="text-indigo-500 mr-1 sm:mr-2 flex-shrink-0">•</span>
                  <span>{{ $t('taxInfo.point2') }}</span>
                </li>
              </ul>
            </div>
            
            <!-- Contact section -->
            <div class="mb-3 sm:mb-5 text-center">
              <p class="text-gray-600 dark:text-gray-400 text-[10px] sm:text-sm">{{ $t('taxInfo.questions') }}</p>
              <router-link 
                to="/contact" 
                class="inline-block mt-1 sm:mt-2 text-indigo-600 dark:text-indigo-400 hover:underline font-medium text-[11px] sm:text-base"
                @click="$emit('close')"
              >
                {{ $t('taxInfo.contactUs') }} →
              </router-link>
            </div>
          </div>
          
          <!-- Close button - in its own container to stay at bottom -->
          <div class="p-2 sm:p-6 pt-0 sm:pt-0 bg-white dark:bg-gray-800 flex-shrink-0">
            <button 
              @click="$emit('close')" 
              class="w-full py-1.5 sm:py-3 rounded-md sm:rounded-xl font-medium text-white transition-all duration-300 transform hover:scale-105 shadow-lg bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-[11px] sm:text-base"
            >
              {{ $t('taxInfo.close') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </transition>
</template>

<script setup>
import { defineProps, defineEmits, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false
  }
});

defineEmits(['close']);

const animationClass = ref('');

onMounted(() => {
  // Add animation class after a small delay for entrance effect
  setTimeout(() => {
    animationClass.value = 'scale-100 opacity-100';
  }, 10);
});
</script>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.5s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

/* Animation for modal itself */
.transform {
  transform: scale(0.95);
  opacity: 0;
  transition: transform 0.5s cubic-bezier(0.19, 1, 0.22, 1), 
              opacity 0.5s cubic-bezier(0.19, 1, 0.22, 1);
}

.scale-100 {
  transform: scale(1);
}

.opacity-100 {
  opacity: 1;
}

/* Floating particles animation */
.particle {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.3);
  pointer-events: none;
}

@keyframes float {
  0% { transform: translateY(0) rotate(0deg); opacity: 0; }
  50% { opacity: 1; }
  100% { transform: translateY(-120px) rotate(360deg); opacity: 0; }
}

.particle {
  width: 10px;
  height: 10px;
  animation: float 15s infinite linear;
}

.particle:nth-child(1) { left: 10%; width: 12px; height: 12px; animation-delay: 0s; }
.particle:nth-child(2) { left: 20%; width: 8px; height: 8px; animation-delay: 1s; animation-duration: 10s; }
.particle:nth-child(3) { left: 30%; width: 10px; height: 10px; animation-delay: 2s; }
.particle:nth-child(4) { left: 40%; width: 15px; height: 15px; animation-delay: 0.5s; animation-duration: 18s; }
.particle:nth-child(5) { left: 50%; width: 7px; height: 7px; animation-delay: 4s; }
.particle:nth-child(6) { left: 60%; width: 11px; height: 11px; animation-delay: 2s; animation-duration: 12s; }
.particle:nth-child(7) { left: 70%; width: 9px; height: 9px; animation-delay: 6s; }
.particle:nth-child(8) { left: 80%; width: 14px; height: 14px; animation-delay: 1s; animation-duration: 15s; }
.particle:nth-child(9) { left: 90%; width: 6px; height: 6px; animation-delay: 3s; }
.particle:nth-child(10) { left: 95%; width: 13px; height: 13px; animation-delay: 7s; }
.particle:nth-child(11) { left: 15%; width: 10px; height: 10px; animation-delay: 5s; }
.particle:nth-child(12) { left: 25%; width: 8px; height: 8px; animation-delay: 3.5s; animation-duration: 14s; }
.particle:nth-child(13) { left: 35%; width: 12px; height: 12px; animation-delay: 4.5s; }
.particle:nth-child(14) { left: 45%; width: 9px; height: 9px; animation-delay: 6.5s; animation-duration: 16s; }
.particle:nth-child(15) { left: 55%; width: 11px; height: 11px; animation-delay: 8s; }
.particle:nth-child(16) { left: 65%; width: 7px; height: 7px; animation-delay: 2.5s; animation-duration: 13s; }
.particle:nth-child(17) { left: 75%; width: 13px; height: 13px; animation-delay: 5.5s; }
.particle:nth-child(18) { left: 85%; width: 6px; height: 6px; animation-delay: 7.5s; animation-duration: 11s; }
.particle:nth-child(19) { left: 5%; width: 9px; height: 9px; animation-delay: 0.7s; }
.particle:nth-child(20) { left: 88%; width: 12px; height: 12px; animation-delay: 3.7s; animation-duration: 17s; }
</style> 