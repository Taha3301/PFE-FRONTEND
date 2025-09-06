<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import { api, filterApi } from '@/services/api';
import { smartFilterService } from '@/services/smartFilterService';
import { useRoute } from 'vue-router';

const props = defineProps<{
  categoryId?: number;
  domainId?: number;
}>();

const emit = defineEmits<{
  (e: 'filter', filters: any): void;
}>();

const route = useRoute();

// Translation map for filter labels
const translateFilterLabel = (key: string): string => {
  const translations = {
    'Prix': 'Price',
    'Marque': 'Brand',
    'Taille': 'Size',
    'Poids': 'Weight',
    'Discount': 'Discount',
    'Couleur': 'Color',
    'Matière': 'Material',
    'Capacité': 'Capacity',
    'Hauteur': 'Height',
    'Largeur': 'Width',
    'Longueur': 'Length',
    'Puissance': 'Power',
    'Résolution': 'Resolution',
    'Connectivité': 'Connectivity',
    'Qualité': 'Quality',
    'Épaisseur': 'Thickness',
    'Volume': 'Volume'
  };
  
  return translations[key] || key;
};

// Filter data from API
const filters = ref<{
  staticFilters: Record<string, string[]>;
  dynamicFilters: Record<string, string[]>;
}>({
  staticFilters: {},
  dynamicFilters: {}
});

// User's selected filter values
const selectedFilters = ref<Record<string, string>>({});

// Price range filter
const priceRange = ref({
  min: 0,
  max: 10000,
  current: {
    min: 0,
    max: 10000
  }
});

const loading = ref(false);
const error = ref<string | null>(null);
const openSection = ref<string | null>(null);

// Price range state and handlers
const isDragging = ref(null);
const sliderRef = ref(null);

// Filtered dropdown options
const searchInputs = ref<Record<string, string>>({});
const filteredOptions = ref<Record<string, string[]>>({});

// Filter dropdown options based on search input
const filterDropdownOptions = (key: string, options: any) => {
  if (!options) return [];
  
  // Handle possible complex data structures
  let processedOptions = [];
  
  // Case 1: Direct array
  if (Array.isArray(options)) {
    processedOptions = options;
  }
  // Case 2: Object with $values array property
  else if (options && options.$values && Array.isArray(options.$values)) {
    processedOptions = options.$values;
  }
  // Case 3: Check if we have an array of objects with key/value pairs
  else if (typeof options === 'object') {
    // For dynamic filters coming from ProductCharacteristics
    // Extract unique values where the key matches
    processedOptions = Object.values(options)
      .filter(item => item && typeof item === 'object' && item.key === key)
      .map(item => item.value);
  }
  
  // Ensure we have a flat array of strings
  processedOptions = processedOptions.map(option => 
    typeof option === 'object' && option.value ? option.value : String(option)
  );
  
  // Now continue with the filtering
  const searchTerm = searchInputs.value[key]?.toLowerCase() || '';
  
  if (!searchTerm) {
    filteredOptions.value[key] = processedOptions;
    return processedOptions;
  }
  
  const filtered = processedOptions.filter(option => 
    String(option).toLowerCase().includes(searchTerm)
  );
  
  filteredOptions.value[key] = filtered;
  return filtered;
};

// Toggle filter sections
const toggleSection = (section: string) => {
  // If we're closing the section, do nothing with search inputs
  if (openSection.value === section) {
    openSection.value = null;
    return;
  }
  
  // Clear any existing search when opening a new section
  Object.keys(searchInputs.value).forEach(key => {
    searchInputs.value[key] = '';
  });
  
  // Open the new section
  openSection.value = section;
};

// ✅ Fetch available filters from the new endpoint
const fetchFilters = async () => {
  loading.value = true;
  error.value = null;
  
  try {
    // Build query parameters
    const params: Record<string, any> = {};
    
    // First priority: use props if provided (from parent component)
    // This is the cleanest approach since Props should already have the correct IDs
    let domainIdValue = props.domainId;
    let categoryIdValue = props.categoryId;
    
    // Log the source of our IDs for debugging
    if (domainIdValue !== undefined) {
      console.log(`Using domainId from props: ${domainIdValue}`);
    }
    
    if (categoryIdValue !== undefined) {
      console.log(`Using categoryId from props: ${categoryIdValue}`);
    }
    
    // Only add parameters if they're valid numbers
    if (domainIdValue !== undefined && !isNaN(Number(domainIdValue))) {
      params.domainId = Number(domainIdValue);
      console.log(`✅ Using domainId: ${params.domainId}`);
    }

    if (categoryIdValue !== undefined && !isNaN(Number(categoryIdValue))) {
      params.categoryId = Number(categoryIdValue);
      console.log(`✅ Using categoryId: ${params.categoryId}`);
    }
    
    // Add search query parameter if present in the route
    if (route.query.search) {
      params.search = route.query.search.toString();
      console.log(`Using search parameter: ${params.search}`);
    }
    
    // Debug log to see if we have any valid parameters
    if (Object.keys(params).length === 0) {
      console.warn('No valid domainId, categoryId, or search provided for filters');
      // Just return empty filters
      filters.value = {
        staticFilters: {},
        dynamicFilters: {}
      };
      loading.value = false;
      return;
    } else {
      console.log(`Fetching filters with params:`, params);
    }
    
    // Get static filters from the existing API for backward compatibility
    console.log(`Making API request to filters endpoint with params:`, params); 
    const staticResponse = await filterApi.getFilters(params);
    
    // Get dynamic filters from the new smart filter API
    let dynamicFilters = {};
    if (params.categoryId) {
      try {
        console.log(`Making API request to smart filter endpoint with categoryId:`, params.categoryId);
        const dynamicResponse = await smartFilterService.getClientFilters({ categoryId: params.categoryId });
        console.log("Dynamic filters response:", dynamicResponse);
        
        // Handle both direct object or object with $values
        if (dynamicResponse) {
          // Extract the actual filters, handling various possible formats
          if (dynamicResponse.$values) {
            dynamicFilters = dynamicResponse.$values;
          } else {
            dynamicFilters = dynamicResponse;
          }
        }
      } catch (error) {
        console.error("Failed to fetch dynamic filters:", error);
      }
    }
    
    // Process and clean filter data
    const responseData = staticResponse.data;
    console.log("Raw filter response:", responseData);
    
    // Ensure we have valid data structure
    const cleanedFilters = {
      staticFilters: {},
      dynamicFilters: {}
    };
    
    // Process static filters - exclude any system properties (starting with $ or _)
    if (responseData.staticFilters && typeof responseData.staticFilters === 'object') {
      // Handle case when staticFilters is an object with nested objects
      Object.entries(responseData.staticFilters).forEach(([key, values]) => {
        // Skip system property keys
        if (key.startsWith('$') || key.startsWith('_')) {
          return;
        }
        
        // If values is an array, use it directly
        if (Array.isArray(values)) {
          cleanedFilters.staticFilters[key] = values;
        } 
        // If values is an object with $values property that is an array, use that
        else if (values && typeof values === 'object') {
          // Check if this is an object with a $values property
          if (values.$values && Array.isArray(values.$values)) {
            cleanedFilters.staticFilters[key] = values.$values;
          }
          // Otherwise try to extract other array values
          else {
            const arrayValue = Object.entries(values)
              .filter(([k, v]) => Array.isArray(v) && !k.startsWith('$') && !k.startsWith('_'))
              .map(([k, v]) => v)[0];
            
            if (arrayValue) {
              cleanedFilters.staticFilters[key] = arrayValue;
            }
          }
        }
      });
    }
    
    // Process dynamic filters
    if (dynamicFilters && typeof dynamicFilters === 'object') {
      // If we have a complex nested structure, we need to process it differently
      // Extract unique characteristic keys from products
      const characteristicsByKey = {};
      
      // Check if we have products that contain characteristics
      if (responseData.products && responseData.products.$values) {
        // Process each product
        responseData.products.$values.forEach(product => {
          // Skip products without characteristics
          if (!product.characteristics || !product.characteristics.$values) return;
          
          // Process each characteristic
          product.characteristics.$values.forEach(char => {
            if (!char.key || !char.value) return;
            
            // Initialize array for this key if it doesn't exist
            if (!characteristicsByKey[char.key]) {
              characteristicsByKey[char.key] = [];
            }
            
            // Add value if not already in the array
            if (!characteristicsByKey[char.key].includes(char.value)) {
              characteristicsByKey[char.key].push(char.value);
            }
          });
        });
        
        // Only keep keys with more than one distinct value
        Object.keys(characteristicsByKey).forEach(key => {
          if (characteristicsByKey[key].length > 1) {
            cleanedFilters.dynamicFilters[key] = characteristicsByKey[key];
          }
        });
      }
      else {
        // Handle simple object structure
        Object.entries(dynamicFilters).forEach(([key, values]) => {
          // Skip system property keys
          if (key.startsWith('$') || key.startsWith('_')) {
            return;
          }
          
          // If values is an array, use it directly
          if (Array.isArray(values)) {
            cleanedFilters.dynamicFilters[key] = values;
          }
          // Handle nested $values array
          else if (values && typeof values === 'object' && values.$values) {
            cleanedFilters.dynamicFilters[key] = values.$values;
          }
        });
      }
    }
    
    // Special case for Price which may be nested deeper
    if (responseData.staticFilters && 
        responseData.staticFilters.Price && 
        typeof responseData.staticFilters.Price === 'object' && 
        !Array.isArray(responseData.staticFilters.Price) &&
        !cleanedFilters.staticFilters['Price']) {
      
      console.log("Special handling for Price object:", responseData.staticFilters.Price);
      
      // Try to extract values
      if (responseData.staticFilters.Price.$values && 
          Array.isArray(responseData.staticFilters.Price.$values)) {
        cleanedFilters.staticFilters['Price'] = responseData.staticFilters.Price.$values;
      }
      else {
        // Try to find any array inside the Price object
        const priceKeys = Object.keys(responseData.staticFilters.Price)
          .filter(k => !k.startsWith('$') && !k.startsWith('_'));
        
        if (priceKeys.length > 0) {
          // Use the first property as values
          const key = priceKeys[0];
          const value = responseData.staticFilters.Price[key];
          
          if (Array.isArray(value)) {
            cleanedFilters.staticFilters['Price'] = value;
          }
          // Or if it's a simple value, make an array of it
          else if (value !== undefined && value !== null) {
            cleanedFilters.staticFilters['Price'] = [value.toString()];
          }
        }
      }
    }
    
    // Store the cleaned filter data
    filters.value = cleanedFilters;
    console.log("Processed filters:", {
      staticFiltersCount: Object.keys(cleanedFilters.staticFilters).length,
      dynamicFiltersCount: Object.keys(cleanedFilters.dynamicFilters).length,
      staticFilters: cleanedFilters.staticFilters,
      dynamicFilters: cleanedFilters.dynamicFilters
    });
    
    // Initialize filteredOptions with all available options
    Object.entries(cleanedFilters.staticFilters).forEach(([key, values]) => {
      if (Array.isArray(values)) {
        filteredOptions.value[key] = [...values];
      }
    });
    
    Object.entries(cleanedFilters.dynamicFilters).forEach(([key, values]) => {
      if (Array.isArray(values)) {
        filteredOptions.value[key] = [...values];
      }
    });
    
    // Set price range if Price filter exists
    if (cleanedFilters.staticFilters['Price'] && Array.isArray(cleanedFilters.staticFilters['Price']) && cleanedFilters.staticFilters['Price'].length > 0) {
      try {
        // Extract numeric values from prices
        const priceValues = cleanedFilters.staticFilters['Price']
          .map(price => parseFloat(price.toString().replace(/[^\d.-]/g, '')))
          .filter(price => !isNaN(price));
        
        if (priceValues.length > 0) {
          const minPrice = Math.min(...priceValues);
          const maxPrice = Math.max(...priceValues);
          
          console.log(`Setting price range from actual prices: ${minPrice} - ${maxPrice}`);
          
          // Only update if we have valid values
          if (!isNaN(minPrice) && !isNaN(maxPrice) && minPrice < maxPrice) {
            priceRange.value.min = Math.floor(minPrice);
            priceRange.value.max = Math.ceil(maxPrice);
            priceRange.value.current.min = Math.floor(minPrice);
            priceRange.value.current.max = Math.ceil(maxPrice);
          }
        }
      } catch (error) {
        console.error("Error setting price range:", error);
      }
    } else if (route.query.search) {
      // For search results without specific price data, set a reasonable price range
      // This ensures users have at least price filtering for search results
      console.log("Setting default price range for search results");
      priceRange.value.min = 0;
      priceRange.value.max = 5000;
      priceRange.value.current.min = 0;
      priceRange.value.current.max = 5000;
      
      // Add a basic Price filter for search results
      if (Object.keys(cleanedFilters.staticFilters).length === 0) {
        cleanedFilters.staticFilters['Price'] = ['0', '5000'];
        filters.value = cleanedFilters;
      }
    }
    
    // Reset selected filters when filter options change
    selectedFilters.value = {};
    
    // Open price filter by default if available
    if (Object.keys(filters.value.staticFilters).length > 0 || 
        Object.keys(filters.value.dynamicFilters).length > 0) {
      openSection.value = 'price';
    }
  } catch (error) {
    console.error("Error fetching filters:", error);
    error.value = "Failed to load filters. Please try again.";
  } finally {
    loading.value = false;
  }
};

// ✅ Apply filters
const applyFilters = () => {
  // Get non-empty filter values
  const filterParams: Record<string, any> = {};
  const filterValues: Record<string, string> = {};
  
  // Add domain and category IDs
  if (props.domainId) filterParams.domainId = props.domainId;
  if (props.categoryId) filterParams.categoryId = props.categoryId;
  
  // Preserve search query if it exists in the route
  if (route.query.search) {
    filterParams.searchQuery = route.query.search.toString();
  }
  
  // Add price range values
  // Always include price range if the current values differ from the default range
  if (priceRange.value.current.min > priceRange.value.min) {
    filterParams.minPrice = priceRange.value.current.min;
  }
  
  if (priceRange.value.current.max < priceRange.value.max) {
    filterParams.maxPrice = priceRange.value.current.max;
  }
  
  // Add selected filter values (both static and dynamic) to the filters object
  Object.entries(selectedFilters.value).forEach(([key, value]) => {
    if (value) {
      // Special handling for Discount filter
      if (key === 'Discount') {
        // For the Discount filter, we handle it differently
        filterParams.discountValue = parseInt(value);
        console.log(`Adding discount filter with value: ${value} (as number: ${filterParams.discountValue})`);
      } else {
        // Regular filters go into the filters object
        filterValues[key] = value;
        console.log(`Adding filter: ${key} = ${value}`);
      }
    }
  });
  
  // Only add the filters object if there are filter values
  if (Object.keys(filterValues).length > 0) {
    filterParams.filters = filterValues;
  }
  
  console.log("Applying filters with parameters:", {
    filterParams,
    searchQuery: route.query.search,
    currentPriceRange: {
      min: priceRange.value.current.min,
      max: priceRange.value.current.max
    },
    appliedFilters: filterValues,
    availableStaticFilters: Object.keys(filters.value.staticFilters),
    availableDynamicFilters: Object.keys(filters.value.dynamicFilters)
  });
  
  emit('filter', filterParams);
};

// ✅ Reset filters
const resetFilters = () => {
  // Reset selectedFilters
  selectedFilters.value = {};
  
  // Reset price range
  priceRange.value.current.min = priceRange.value.min;
  priceRange.value.current.max = priceRange.value.max;
  
  // Apply reset filters
  applyFilters();
};

// ✅ Check if any filters are active
const hasActiveFilters = computed(() => {
  const hasSelectedFilters = Object.values(selectedFilters.value).some(value => value !== '');
  const hasPriceFilter = priceRange.value.current.min > priceRange.value.min || 
                          priceRange.value.current.max < priceRange.value.max;
  
  return hasSelectedFilters || hasPriceFilter;
});

// Count available filter categories
const filterCount = computed(() => {
  return Object.keys(filters.value.staticFilters).length + 
         Object.keys(filters.value.dynamicFilters).length;
});

// Check if in development mode
const isDevelopment = computed(() => {
  // Use a safe way to check development mode
  return import.meta.env.DEV || false;
});

// ✅ Watch for domain or category changes
watch(() => [props.categoryId, props.domainId], () => {
  console.log(`Domain/Category changed. Fetching new filters.`);
  fetchFilters();
}, { immediate: true });

// ✅ Initialize on mount
onMounted(() => {
  fetchFilters();
});

// Handler for starting dragging
const startDrag = (thumbPosition) => {
  isDragging.value = thumbPosition;
  document.addEventListener('mousemove', onDrag);
  document.addEventListener('mouseup', stopDrag);
  document.addEventListener('touchmove', onDrag);
  document.addEventListener('touchend', stopDrag);
};

// Handler for dragging process
const onDrag = (event) => {
  if (!isDragging.value || !sliderRef.value) return;
  
  // Get slider element dimensions
  const sliderRect = sliderRef.value.getBoundingClientRect();
  const sliderWidth = sliderRect.width;
  
  // Get X position (mouse or touch)
  let clientX;
  if (event.touches && event.touches.length > 0) {
    clientX = event.touches[0].clientX;
  } else {
    clientX = event.clientX;
  }
  
  // Calculate position relative to slider
  const offsetX = clientX - sliderRect.left;
  let percentage = Math.min(Math.max(offsetX / sliderWidth, 0), 1);
  
  // Calculate the price value based on percentage
  const priceValue = Math.round(priceRange.value.min + percentage * (priceRange.value.max - priceRange.value.min));
  
  // Update min or max based on which thumb is being dragged
  if (isDragging.value === 'min') {
    if (priceValue < priceRange.value.current.max) {
      priceRange.value.current.min = priceValue;
    }
  } else if (isDragging.value === 'max') {
    if (priceValue > priceRange.value.current.min) {
      priceRange.value.current.max = priceValue;
    }
  }
};

// Handler for stopping drag
const stopDrag = () => {
  isDragging.value = null;
  document.removeEventListener('mousemove', onDrag);
  document.removeEventListener('mouseup', stopDrag);
  document.removeEventListener('touchmove', onDrag);
  document.removeEventListener('touchend', stopDrag);
};

// Clean up event listeners on component unmount
onUnmounted(() => {
  document.removeEventListener('mousemove', onDrag);
  document.removeEventListener('mouseup', stopDrag);
  document.removeEventListener('touchmove', onDrag);
  document.removeEventListener('touchend', stopDrag);
});

// Add watchers for price range and selected filters
watch([
  () => priceRange.value.current.min,
  () => priceRange.value.current.max
], () => {
  // Debounce to avoid too many API calls while sliding
  if (debounceTimer.value) clearTimeout(debounceTimer.value);
  debounceTimer.value = setTimeout(() => {
    applyFilters();
  }, 500); // Wait 500ms after user stops changing values
}, { deep: true });

// Watch for changes in selected filters
watch(() => selectedFilters.value, () => {
  // Apply immediately when selecting from dropdowns
  applyFilters();
}, { deep: true });

// Add a debounce timer ref
const debounceTimer = ref(null);

// Add transition methods for animation
const startTransition = (el) => {
  el.style.height = 'auto';
  const height = el.scrollHeight;
  el.style.height = '0px';
  // Force repaint
  el.offsetHeight; 
  el.style.height = height + 'px';
};

const endTransition = (el) => {
  el.style.height = '';
};

// Helper to preselect first option in filter dropdowns
const preselectFirstOptions = () => {
  // Process static filters
  if (filters.value.staticFilters) {
    Object.entries(filters.value.staticFilters).forEach(([key, values]) => {
      // Skip Price filter and any empty filter lists
      if (key !== 'Price' && Array.isArray(values) && values.length > 0) {
        // Only preselect if not already selected - set to empty string to default to "All {key}"
        if (!selectedFilters.value[key]) {
          selectedFilters.value[key] = '';
          console.log(`Set ${key} filter to "All ${key}"`);
        }
      }
    });
  }
  
  // Process dynamic filters
  if (filters.value.dynamicFilters) {
    Object.entries(filters.value.dynamicFilters).forEach(([key, values]) => {
      if (Array.isArray(values) && values.length > 0) {
        // Only preselect if not already selected - set to empty string to default to "All {key}"
        if (!selectedFilters.value[key]) {
          selectedFilters.value[key] = '';
          console.log(`Set ${key} filter to "All ${key}"`);
        }
      }
    });
  }
};

// Watch for changes in filters to preselect first options
watch(() => filters.value, () => {
  // Skip if there are already selected filters
  if (Object.keys(selectedFilters.value).length === 0) {
    preselectFirstOptions();
  }
}, { deep: true });

// Toggle a specific filter value
const toggleFilter = (key: string, value: string) => {
  if (selectedFilters[key] === value) {
    // Uncheck if already selected
    selectedFilters[key] = '';
  } else {
    // Select if not already selected
    selectedFilters[key] = value;
  }
  
  // Apply filters whenever a selection changes
  applyFilters();
};
</script>

<template>
  <div class="smart-filter rounded-lg overflow-hidden shadow-lg">
    <!-- Filter Header -->
    <div class="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-t-lg p-4">
      <div class="flex justify-between items-center">
        <div>
          <h3 class="text-xl font-bold text-white">Smart Filters</h3>
          <small class="text-indigo-200">Filters apply automatically</small>
        </div>
        <button 
          v-if="hasActiveFilters"
          @click="resetFilters" 
          class="text-sm text-white hover:text-gray-200 flex items-center gap-1 bg-indigo-700 hover:bg-indigo-800 px-3 py-1 rounded-md transition-colors"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
          Reset All
        </button>
      </div>
    </div>
    
    <!-- Filter Body -->
    <div class="bg-white shadow-md divide-y divide-gray-200">
      <!-- Loading State -->
      <div v-if="loading" class="p-4 text-center">
        <div class="animate-spin inline-block w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full"></div>
        <p class="mt-2 text-gray-600">Loading filters...</p>
      </div>
      
      <!-- Error State -->
      <div v-else-if="error" class="p-4 text-center">
        <div class="text-red-600 mb-2">
          <svg class="w-6 h-6 inline-block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p class="text-gray-600">{{ error }}</p>
      </div>
      
      <!-- No Filters Available Message -->
      <div v-else-if="filterCount === 0" class="p-6 text-center">
        <div v-if="route.query.search" class="bg-indigo-50 p-4 rounded-lg">
          <div class="text-indigo-600 font-medium mb-2">Using search: "{{ route.query.search }}"</div>
          <div class="text-gray-600 mb-3">
            Currently, search results only support basic price filtering. 
            The backend API needs an update to extract all product characteristics for search results.
          </div>
          <div class="text-sm text-gray-500">
            <p>Try browsing by category to access all filter options.</p>
          </div>
        </div>
        <div v-else class="text-gray-500 mb-4">No filters available for this category.</div>
      </div>
      
      <!-- Filter Content -->
      <template v-else>
        <!-- Price Range Filter -->
        <div class="filter-section">
          <button @click="toggleSection('price')" class="w-full px-4 py-3 flex justify-between items-center hover:bg-indigo-50 transition-colors duration-200">
            <span class="font-medium flex items-center">
              <svg class="w-5 h-5 mr-2 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              Price Range
            </span>
            <svg :class="{'rotate-180 text-indigo-600': openSection === 'price', 'text-gray-500': openSection !== 'price'}" class="w-5 h-5 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          <transition 
            name="slide-fade"
            @enter="startTransition"
            @after-enter="endTransition"
            @before-leave="startTransition"
            @after-leave="endTransition"
          >
            <div v-if="openSection === 'price'" class="p-4 bg-indigo-50">
              <!-- Price Range Slider -->
              <div class="mb-4">
                <div class="relative h-2 bg-gray-200 rounded-full my-6" ref="sliderRef">
                  <!-- Track -->
                  <div class="absolute h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full" 
                       :style="{
                         left: `${Math.max(0, ((priceRange.current.min - priceRange.min) / (priceRange.max - priceRange.min)) * 100)}%`,
                         right: `${Math.max(0, 100 - ((priceRange.current.max - priceRange.min) / (priceRange.max - priceRange.min)) * 100)}%`
                       }">
                  </div>
                  
                  <!-- Left Thumb -->
                  <div class="absolute w-5 h-5 bg-white border-2 border-indigo-500 rounded-full top-1/2 transform -translate-y-1/2 cursor-grab slider-thumb"
                       :style="{left: `${((priceRange.current.min - priceRange.min) / (priceRange.max - priceRange.min)) * 100}%`}"
                       @mousedown.prevent="startDrag('min')"
                       @touchstart.prevent="startDrag('min')">
                  </div>
                  
                  <!-- Right Thumb -->
                  <div class="absolute w-5 h-5 bg-white border-2 border-indigo-500 rounded-full top-1/2 transform -translate-y-1/2 cursor-grab slider-thumb"
                       :style="{left: `${((priceRange.current.max - priceRange.min) / (priceRange.max - priceRange.min)) * 100}%`}"
                       @mousedown.prevent="startDrag('max')"
                       @touchstart.prevent="startDrag('max')">
                  </div>
                </div>
              </div>
              
              <!-- Input fields for exact values -->
              <div class="flex justify-between gap-4">
                <div class="flex-1 relative">
                  <input
                    type="number"
                    v-model.number="priceRange.current.min"
                    class="w-full px-4 py-3 border-2 border-indigo-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-400 bg-white shadow-sm transition-all duration-200 hover:border-indigo-400"
                    :min="priceRange.min"
                    :max="priceRange.current.max"
                    placeholder="Min"
                    @input="priceRange.current.min = Math.max(priceRange.min, Math.min(priceRange.current.min, priceRange.current.max))"
                  />
                  <span class="absolute right-4 top-1/2 transform -translate-y-1/2 text-indigo-500 font-medium text-sm">DT</span>
                </div>
                <div class="flex items-center">
                  <div class="w-6 h-0.5 bg-indigo-400 rounded"></div>
                </div>
                <div class="flex-1 relative">
                  <input
                    type="number"
                    v-model.number="priceRange.current.max"
                    class="w-full px-4 py-3 border-2 border-indigo-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-400 bg-white shadow-sm transition-all duration-200 hover:border-indigo-400"
                    :min="priceRange.current.min"
                    :max="priceRange.max"
                    placeholder="Max"
                    @input="priceRange.current.max = Math.min(priceRange.max, Math.max(priceRange.current.max, priceRange.current.min))"
                  />
                  <span class="absolute right-4 top-1/2 transform -translate-y-1/2 text-indigo-500 font-medium text-sm">DT</span>
                </div>
              </div>
              
              <!-- Price filter status indicator -->
              <div v-if="priceRange.current.min > priceRange.min || priceRange.current.max < priceRange.max" 
                   class="mt-2 text-center">
                <small class="text-gray-500 block">
                  <span class="inline-flex items-center">
                    <svg class="w-3 h-3 text-purple-500 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                    </svg>
                    Price filter applied
                  </span>
                </small>
              </div>
            </div>
          </transition>
        </div>
        
        <!-- Static Filters (Product fields) -->
        <template v-if="filters.staticFilters && Object.keys(filters.staticFilters).length > 0">
          <div v-for="(values, key) in filters.staticFilters" :key="`static-${key}`" class="filter-section">
            <!-- Skip system properties and Price filter (since we already show Price Range) -->
            <template v-if="!key.startsWith('$') && !key.startsWith('_') && key !== 'Price'">
              <button @click="toggleSection(key)" class="w-full px-4 py-3 flex justify-between items-center hover:bg-indigo-50 transition-colors duration-200">
                <span class="font-medium flex items-center">
                  <svg class="w-5 h-5 mr-2 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
                  </svg>
                  {{ translateFilterLabel(key) }}
                </span>
                <svg :class="{'rotate-180 text-indigo-600': openSection === key, 'text-gray-500': openSection !== key}" class="w-5 h-5 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              <transition 
                name="slide-fade"
                @enter="startTransition"
                @after-enter="endTransition"
                @before-leave="startTransition"
                @after-leave="endTransition"
              >
                <div v-if="openSection === key" class="p-4 bg-indigo-50">
                  <div class="relative filter-dropdown">
                    <!-- Search input -->
                    <div class="mb-2">
                      <div class="relative">
                        <input
                          type="text"
                          v-model="searchInputs[key]"
                          placeholder="Search..."
                          class="w-full pl-9 pr-4 py-2 border-2 border-indigo-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-400 bg-white shadow-sm transition-all duration-200"
                        />
                        <div class="absolute left-2 top-1/2 transform -translate-y-1/2 text-indigo-500">
                          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                          </svg>
                        </div>
                      </div>
                    </div>
                    
                    <!-- Custom scrollable dropdown with options -->
                    <div class="relative">
                      <div 
                        class="max-h-40 overflow-y-auto border-2 border-indigo-300 rounded-lg bg-white shadow-sm custom-scrollbar"
                      >
                        <div 
                          class="p-2 border-b border-indigo-100 cursor-pointer hover:bg-indigo-50 transition-colors"
                          :class="{ 'bg-indigo-100': selectedFilters[key] === '' }"
                          @click="selectedFilters[key] = ''"
                        >
                          All {{ translateFilterLabel(key) }}
                        </div>
                        <div 
                          v-for="value in filterDropdownOptions(key, values)" 
                          :key="value" 
                          class="p-2 border-b border-indigo-100 cursor-pointer hover:bg-indigo-50 transition-colors"
                          :class="{ 'bg-indigo-100': selectedFilters[key] === value }"
                          @click="selectedFilters[key] = value"
                        >
                          {{ typeof value === 'string' ? value : JSON.stringify(value) }}
                        </div>
                        <!-- Empty state when no search results -->
                        <div v-if="filterDropdownOptions(key, values).length === 0" class="no-results">
                          No matching options found
                        </div>
                      </div>
                    </div>
                  </div>
                  <small class="text-gray-500 mt-2 block" v-if="selectedFilters[key]">
                    <span class="inline-flex items-center">
                      <svg class="w-3 h-3 text-purple-500 mr-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                      </svg>
                      Filter applied: <span class="font-medium text-indigo-600">{{ selectedFilters[key] }}</span>
                    </span>
                  </small>
                </div>
              </transition>
            </template>
          </div>
        </template>
        
        <!-- Dynamic Filters (ProductCharacteristics) -->
        <template v-if="filters.dynamicFilters && Object.keys(filters.dynamicFilters).length > 0">
          <div v-for="(values, key) in filters.dynamicFilters" :key="`dynamic-${key}`" class="filter-section">
            <button @click="toggleSection(key)" class="w-full px-4 py-3 flex justify-between items-center hover:bg-indigo-50 transition-colors duration-200">
              <span class="font-medium flex items-center">
                <svg class="w-5 h-5 mr-2 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"></path>
                </svg>
                {{ translateFilterLabel(key) }}
              </span>
              <svg :class="{'rotate-180 text-indigo-600': openSection === key, 'text-gray-500': openSection !== key}" class="w-5 h-5 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            <transition 
              name="slide-fade"
              @enter="startTransition"
              @after-enter="endTransition"
              @before-leave="startTransition"
              @after-leave="endTransition"
            >
              <div v-if="openSection === key" class="p-4 bg-indigo-50">
                <div class="relative filter-dropdown">
                  <!-- Search input -->
                  <div class="mb-2">
                    <div class="relative">
                      <input
                        type="text"
                        v-model="searchInputs[key]"
                        placeholder="Search..."
                        class="w-full pl-9 pr-4 py-2 border-2 border-indigo-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-400 bg-white shadow-sm transition-all duration-200"
                      />
                      <div class="absolute left-2 top-1/2 transform -translate-y-1/2 text-indigo-500">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                      </div>
                    </div>
                  </div>
                  
                  <!-- Custom scrollable dropdown with options -->
                  <div class="relative">
                    <div 
                      class="max-h-40 overflow-y-auto border-2 border-indigo-300 rounded-lg bg-white shadow-sm custom-scrollbar"
                    >
                      <div 
                        class="p-2 border-b border-indigo-100 cursor-pointer hover:bg-indigo-50 transition-colors"
                        :class="{ 'bg-indigo-100': selectedFilters[key] === '' }"
                        @click="selectedFilters[key] = ''"
                      >
                        All {{ translateFilterLabel(key) }}
                      </div>
                      <div 
                        v-for="value in filterDropdownOptions(key, values)" 
                        :key="value" 
                        class="p-2 border-b border-indigo-100 cursor-pointer hover:bg-indigo-50 transition-colors"
                        :class="{ 'bg-indigo-100': selectedFilters[key] === value }"
                        @click="selectedFilters[key] = value"
                      >
                        {{ value }}
                      </div>
                      <!-- Empty state when no search results -->
                      <div v-if="filterDropdownOptions(key, values).length === 0" class="no-results">
                        No matching options found
                      </div>
                    </div>
                  </div>
                </div>
                <small class="text-gray-500 mt-2 block" v-if="selectedFilters[key]">
                  <span class="inline-flex items-center">
                    <svg class="w-3 h-3 text-purple-500 mr-1" fill="currentColor" viewBox="0 0 20 20">
                      <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
                    </svg>
                    Filter applied: <span class="font-medium text-indigo-600">{{ selectedFilters[key] }}</span>
                  </span>
                </small>
              </div>
            </transition>
          </div>
        </template>
      </template>
    </div>
  </div>
</template>

<style scoped>
.filter-section {
  border-bottom: 1px solid #eef2ff;
  transition: background-color 0.2s ease;
}

.filter-section:hover {
  background-color: rgba(238, 242, 255, 0.3);
}

.filter-section:last-child {
  border-bottom: none;
}

/* Price slider styling */
.absolute.w-4.h-4.bg-white.border-2.border-indigo-500 {
  transition: transform 0.2s;
  z-index: 10;
}

.absolute.w-4.h-4.bg-white.border-2.border-indigo-500:hover {
  transform: scale(1.2) translateY(-50%);
  border-color: #6366f1;
  box-shadow: 0 0 10px rgba(99, 102, 241, 0.4);
}

/* Enhanced slider thumb styling */
.slider-thumb {
  transition: transform 0.2s, border-color 0.2s, box-shadow 0.2s;
  z-index: 10;
}

.slider-thumb:hover, .slider-thumb:active {
  transform: scale(1.3) translateY(-40%);
  border-color: #6366f1;
  box-shadow: 0 0 12px rgba(99, 102, 241, 0.6);
}

/* Fix for drag cursor */
.cursor-grab:active {
  cursor: grabbing;
}

/* Animation for applied filter indicators */
.text-purple-500 {
  animation: pulse-subtle 2s infinite;
}

@keyframes pulse-subtle {
  0% { opacity: 0.7; }
  50% { opacity: 1; }
  100% { opacity: 0.7; }
}

/* Custom select styling */
select {
  -webkit-appearance: none;
  -moz-appearance: none;
  appearance: none;
  background-image: none;
  overflow-y: auto;
  max-height: 200px;
}

/* Enhanced dropdown styling */
.filter-dropdown {
  position: relative;
  z-index: 20;
}

.filter-dropdown select {
  text-indent: 0.125rem;
  background-color: white;
  transition: all 0.25s ease-in-out;
}

.filter-dropdown select:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(99, 102, 241, 0.15);
}

.filter-dropdown select:focus {
  outline: none;
  box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.25);
  transform: translateY(-1px);
}

/* Style for dropdown items */
.filter-dropdown .custom-scrollbar > div {
  position: relative;
  padding-left: 10px;
  transition: background-color 0.15s ease, padding-left 0.15s ease;
}

.filter-dropdown .custom-scrollbar > div:hover {
  padding-left: 12px;
  background-color: #eef2ff;
}

.filter-dropdown .custom-scrollbar > div.bg-indigo-100 {
  background-color: #e0e7ff;
  border-left: 3px solid #6366f1;
  font-weight: 500;
  color: #4f46e5;
}

.filter-dropdown .pointer-events-none {
  transition: transform 0.2s ease;
}

.filter-dropdown select:focus + .pointer-events-none {
  transform: translateY(-1px);
}

/* Smooth transitions for filter sections */
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.3s ease;
  overflow: hidden;
}

.slide-fade-enter-from,
.slide-fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
  height: 0 !important;
}

/* Fix styling for input fields to hide spinner buttons in some browsers */
input[type="number"]::-webkit-inner-spin-button,
input[type="number"]::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
input[type="number"] {
  -moz-appearance: textfield;
}

@media (max-width: 768px) {
  .flex.justify-between.gap-4 {
    flex-direction: column;
    gap: 0.5rem;
  }
  
  .flex.items-center .w-6.h-0.5 {
    display: none;
  }
  
  .smart-filter {
    position: relative;
    z-index: 30; /* Ensure dropdowns are visible on mobile */
  }
  
  select {
    max-height: 150px;
  }
}

/* Custom scrollbar styling */
.custom-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: #818cf8 #e0e7ff;
}

.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: #e0e7ff;
  border-radius: 8px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #818cf8;
  border-radius: 8px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background-color: #6366f1;
}

/* Empty search results message */
.no-results {
  padding: 10px;
  text-align: center;
  color: #6b7280;
  font-style: italic;
}
</style> 