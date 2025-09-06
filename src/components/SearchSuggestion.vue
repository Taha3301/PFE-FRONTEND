<template>
  <div 
    v-if="suggestions.length > 0" 
    class="absolute top-full left-0 mt-2 w-full bg-white rounded-xl shadow-2xl overflow-hidden z-[1000] border border-indigo-100 animate-fadeIn"
  >
    <ul class="divide-y divide-gray-100 max-h-[70vh] overflow-y-auto">
      <li 
        v-for="suggestion in suggestions" 
        :key="suggestion.id" 
        class="p-3 hover:bg-indigo-50 transition-colors cursor-pointer transform hover:scale-[1.01] duration-150"
        @click="selectSuggestion(suggestion)"
      >
        <div class="flex items-center gap-3">
          <!-- Product Image -->
          <div class="flex-shrink-0">
            <img 
              :src="formatImageUrl(suggestion.imageUrl)" 
              :alt="suggestion.name"
              class="w-12 h-12 object-cover rounded-md shadow-sm transition-transform hover:scale-105 duration-300"
              @error="$event.target.src = '/default-product.jpg'"
            />
          </div>
          
          <!-- Product Details -->
          <div class="flex-1 min-w-0">
            <div class="flex flex-col">
              <!-- Product Name -->
              <h4 class="text-indigo-800 font-medium truncate">{{ suggestion.name }}</h4>
              
              <!-- Category & Entreprise badges -->
              <div class="flex gap-2 mt-1 flex-wrap">
                <span 
                  v-if="suggestion.category" 
                  class="bg-purple-100 text-purple-800 text-xs px-2 py-0.5 rounded-full truncate max-w-[150px]"
                >
                  {{ suggestion.category.name }}
                </span>
                <span 
                  v-if="suggestion.entreprise" 
                  class="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full truncate max-w-[150px]"
                >
                  {{ suggestion.entreprise.name }}
                </span>
              </div>
            </div>
          </div>
          
          <!-- Price -->
          <div class="flex-shrink-0 text-right">
            <span class="font-medium text-indigo-700">
              {{ formatPrice(suggestion.price) }}
            </span>
            <span 
              v-if="suggestion.discount" 
              class="block text-xs text-red-500 font-semibold"
            >
              -{{ suggestion.discount }}%
            </span>
          </div>
        </div>
      </li>
    </ul>
    
    <!-- Footer with "View all results" link -->
    <div class="p-2 bg-indigo-50 border-t border-indigo-100">
      <button 
        @click="viewAllResults"
        class="w-full text-center py-1.5 text-sm font-medium text-indigo-700 hover:text-indigo-900 transition-colors flex items-center justify-center gap-1"
      >
        Voir tous les résultats
        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { formatImageUrl } from '@/services/api';
import { useRouter } from 'vue-router';

// Props
interface SuggestionItem {
  id: string;
  name: string;
  price: number;
  discount?: number;
  imageUrl?: string;
  category?: {
    id: number;
    name: string;
  };
  entreprise?: {
    id: number;
    name: string;
  };
}

const props = defineProps<{
  suggestions: SuggestionItem[];
}>();

// Emits
const emit = defineEmits<{
  (e: 'select', suggestion: SuggestionItem): void;
  (e: 'viewAll'): void;
}>();

// Router
const router = useRouter();

// Methods
const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'TND',
    minimumFractionDigits: 2
  }).format(price);
};

const selectSuggestion = (suggestion: SuggestionItem) => {
  console.log('Emitting selected suggestion:', suggestion);
  emit('select', suggestion);
  
  // Don't navigate here, let the parent component handle navigation
  // This prevents potential conflict if both components try to navigate
};

const viewAllResults = () => {
  emit('viewAll');
};
</script>

<style scoped>
/* Optional custom scrollbar styles */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* Animation for fading in */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-fadeIn {
  animation: fadeIn 0.2s ease-out forwards;
}
</style> 