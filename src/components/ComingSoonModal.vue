<template>
  <transition name="modal">
    <div v-if="isOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4">
      <!-- Backdrop with blur effect -->
      <div class="absolute inset-0 bg-black/50 backdrop-blur-sm" @click="$emit('close')"></div>
      
      <!-- Modal content -->
      <div 
        class="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl overflow-hidden w-full max-w-md transform transition-all duration-500"
        :class="[animationClass]"
      >
        <!-- Gradient header -->
        <div class="text-white text-center relative overflow-hidden p-6"
             :class="getHeaderClass()">
          <!-- Animated particles background -->
          <div class="absolute inset-0 overflow-hidden">
            <div v-for="i in 20" :key="i" class="particle"></div>
          </div>
          
          <!-- Content -->
          <div class="relative z-10">
            <div class="mb-3 mx-auto flex justify-center">
              <span class="text-4xl">{{ emoji }}</span>
            </div>
            <h3 class="text-2xl font-bold mb-2">{{ title || $t('comingSoon.defaultTitle') }}</h3>
            <p class="text-white/90">{{ description || $t('comingSoon.defaultDescription') }}</p>
          </div>
        </div>
        
        <!-- Modal body -->
        <div class="p-6 bg-white dark:bg-gray-800">
          <p class="text-gray-600 dark:text-gray-300 text-center mb-6">
            {{ message || $t('comingSoon.defaultMessage') }}
          </p>
          
          <!-- Call to action button -->
          <button 
            @click="$emit('close')" 
            class="w-full py-3 rounded-xl font-medium text-white transition-all duration-300 transform hover:scale-105 shadow-lg"
            :class="getButtonClass()"
          >
            {{ buttonText || $t('comingSoon.defaultButtonText') }}
          </button>
          
          <div class="text-center mt-4">
            <span 
              @click="$emit('close')" 
              class="text-sm text-gray-500 dark:text-gray-400 cursor-pointer hover:underline"
            >
              {{ $t('common.close') }}
            </span>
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
  },
  title: {
    type: String,
    default: ''
  },
  description: {
    type: String,
    default: ''
  },
  message: {
    type: String,
    default: ''
  },
  buttonText: {
    type: String,
    default: ''
  },
  color: {
    type: String,
    default: 'blue'
  },
  emoji: {
    type: String,
    default: '🚀'
  }
});

defineEmits(['close']);

const animationClass = ref('');

// Method to get proper header gradient class based on color prop
const getHeaderClass = () => {
  switch (props.color) {
    case 'orange':
      return 'bg-gradient-to-r from-orange-400 to-red-500';
    case 'green':
      return 'bg-gradient-to-r from-green-400 to-emerald-500';
    case 'blue':
      return 'bg-gradient-to-r from-blue-400 to-indigo-500';
    case 'purple':
      return 'bg-gradient-to-r from-purple-400 to-fuchsia-500';
    default:
      return 'bg-gradient-to-r from-blue-400 to-indigo-500';
  }
};

// Method to get proper button class based on color prop
const getButtonClass = () => {
  switch (props.color) {
    case 'orange':
      return 'bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700';
    case 'green':
      return 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700';
    case 'blue':
      return 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700';
    case 'purple':
      return 'bg-gradient-to-r from-purple-500 to-fuchsia-600 hover:from-purple-600 hover:to-fuchsia-700';
    default:
      return 'bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700';
  }
};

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