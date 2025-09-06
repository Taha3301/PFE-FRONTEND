<template>
  <div class="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 p-6 flex">
    <!-- Sidebar -->
    <AdminSidebar :is-open="sidebarOpen" />
    
    <!-- Main Content -->
    <div :class="{'ml-0': !sidebarOpen, 'ml-64': sidebarOpen}" class="flex-1 transition-all duration-300">
      <!-- Header -->
      <header class="flex justify-between items-center mb-6">
        <div class="flex items-center space-x-4">
          <button @click="toggleSidebar" class="text-gray-300 hover:text-white transition-all duration-200">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div>
            <h1 class="text-2xl font-bold bg-gradient-to-r from-purple-500 to-indigo-500 bg-clip-text text-transparent">
              {{ t('admin.productCommission.title') }}
            </h1>
            <div v-if="enterprise" class="text-gray-400 mt-1">
              {{ enterprise.name }} - {{ t('admin.productCommission.defaultRate') }}: {{ enterprise.commissionRatePercent?.toFixed(2) || '0.00' }}%
            </div>
          </div>
        </div>
        <div>
          <button 
            @click="goBack" 
            class="flex items-center space-x-2 text-gray-300 hover:text-white bg-gray-700 hover:bg-gray-600 px-4 py-2 rounded-lg transition-all"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clip-rule="evenodd" />
            </svg>
            <span>{{ t('admin.productCommission.backToEnterprises') }}</span>
          </button>
        </div>
      </header>

      <!-- Main Container -->
      <div class="bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700 hover:shadow-lg hover:shadow-purple-900/20 transition-all duration-300">
        <div class="max-w-7xl mx-auto">
          <!-- Sub Header -->
          <div class="mb-8 flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <p class="text-gray-400 mt-1">{{ t('admin.productCommission.subtitle') }}</p>
            </div>
            
            <div class="mt-4 md:mt-0 flex">
              <!-- Search input -->
              <div class="relative">
                <input 
                  v-model="searchQuery" 
                  type="text" 
                  :placeholder="t('admin.productCommission.searchPlaceholder')" 
                  class="bg-gray-700 text-white border border-gray-600 rounded-lg pl-10 pr-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Loading State -->
          <div v-if="loading" class="bg-gray-800 rounded-xl shadow-md p-8 text-center border border-gray-700">
            <div class="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-500 mx-auto"></div>
            <p class="text-gray-300 mt-4">{{ t('admin.productCommission.loadingProducts') }}</p>
          </div>
          
          <!-- Error State -->
          <div v-else-if="error" class="bg-gray-800 rounded-xl shadow-md p-8 text-center border border-gray-700">
            <div class="mb-6 bg-red-900 bg-opacity-30 inline-flex p-4 rounded-full border border-red-800">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 class="text-2xl font-semibold text-gray-200 mb-2">{{ t('admin.productCommission.errorLoadingData') }}</h2>
            <p class="text-gray-400 mb-6">{{ error }}</p>
            <button 
              @click="fetchProducts" 
              class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              {{ t('admin.productCommission.tryAgain') }}
            </button>
          </div>
          
          <!-- Empty State -->
          <div v-else-if="filteredProducts.length === 0" class="bg-gray-800 rounded-xl shadow-md p-12 text-center border border-gray-700">
            <div class="mb-6 bg-indigo-900 bg-opacity-30 inline-flex p-4 rounded-full border border-indigo-800">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <h2 class="text-2xl font-semibold text-gray-200 mb-2">{{ t('admin.productCommission.noProductsFound') }}</h2>
            <p class="text-gray-400 mb-6">
              {{ searchQuery ? t('admin.productCommission.noMatchingProducts') : t('admin.productCommission.noProductsForEnterprise') }}
            </p>
          </div>
          
          <!-- Products Table -->
          <div v-else class="bg-gray-800 rounded-xl shadow-md border border-gray-700 overflow-hidden">
            <div class="overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-700">
                <thead class="bg-gray-900">
                  <tr>
                    <th scope="col" class="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      {{ t('admin.productCommission.table.productName') }}
                    </th>
                    <th scope="col" class="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      {{ t('admin.productCommission.table.price') }}
                    </th>
                    <th scope="col" class="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      {{ t('admin.productCommission.table.currentRate') }}
                    </th>
                    <th scope="col" class="px-6 py-4 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                      {{ t('admin.productCommission.table.actions') }}
                    </th>
                  </tr>
                </thead>
                <tbody class="bg-gray-800 divide-y divide-gray-700">
                  <tr v-for="product in paginatedProducts" :key="product.id" class="hover:bg-gray-750">
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm font-medium text-gray-200">{{ product.name }}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm text-gray-300">{{ product.price.toFixed(2) }}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm">
                        <span v-if="product.commissionRate === enterprise?.defaultCommissionRate" class="font-medium text-green-400">
                          {{ (product.commissionRate * 100).toFixed(2) }}% ({{ t('admin.productCommission.default') }})
                        </span>
                        <span v-else class="font-medium text-indigo-400">
                          {{ (product.commissionRate * 100).toFixed(2) }}%
                        </span>
                      </div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        @click="openUpdateModal(product)"
                        class="text-indigo-400 hover:text-indigo-300 bg-indigo-900 bg-opacity-30 px-3 py-1 rounded-lg mr-2"
                      >
                        {{ t('admin.productCommission.edit') }}
                      </button>
                      <button
                        v-if="product.commissionRate !== enterprise?.defaultCommissionRate"
                        @click="resetToDefault(product)"
                        class="text-green-400 hover:text-green-300 bg-green-900 bg-opacity-30 px-3 py-1 rounded-lg"
                      >
                        {{ t('admin.productCommission.reset') }}
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            <!-- Pagination -->
            <div class="bg-gray-900 px-6 py-3 flex items-center justify-between border-t border-gray-700">
              <div class="flex-1 flex items-center justify-between">
                <div>
                  <p class="text-sm text-gray-400">
                    {{ t('admin.productCommission.pagination.showing') }} 
                    <span class="font-medium">{{ paginationStart + 1 }}</span> 
                    {{ t('admin.productCommission.pagination.to') }} 
                    <span class="font-medium">{{ Math.min(paginationEnd, filteredProducts.length) }}</span> 
                    {{ t('admin.productCommission.pagination.of') }} 
                    <span class="font-medium">{{ filteredProducts.length }}</span> 
                    {{ t('admin.productCommission.pagination.products') }}
                  </p>
                </div>
                <div class="flex space-x-2">
                  <button
                    @click="currentPage--"
                    :disabled="currentPage <= 1"
                    class="px-3 py-1 rounded-md bg-gray-700 text-gray-300 text-sm hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {{ t('admin.productCommission.pagination.previous') }}
                  </button>
                  
                  <!-- Page numbers -->
                  <div class="flex space-x-1">
                    <button
                      v-for="page in displayedPageNumbers" 
                      :key="page"
                      @click="currentPage = page"
                      :class="[
                        'px-3 py-1 rounded-md text-sm',
                        currentPage === page 
                          ? 'bg-indigo-600 text-white' 
                          : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      ]"
                    >
                      {{ page }}
                    </button>
                  </div>
                  
                  <button
                    @click="currentPage++"
                    :disabled="currentPage >= totalPages"
                    class="px-3 py-1 rounded-md bg-gray-700 text-gray-300 text-sm hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {{ t('admin.productCommission.pagination.next') }}
                  </button>
                </div>
                
                <!-- Items per page selector -->
                <div class="flex items-center">
                  <label for="perPage" class="text-sm text-gray-400 mr-2">{{ t('admin.productCommission.pagination.perPage') }}</label>
                  <select
                    id="perPage"
                    v-model="itemsPerPage"
                    class="bg-gray-700 text-gray-300 text-sm rounded-md border-0 focus:ring-1 focus:ring-indigo-500"
                  >
                    <option v-for="option in [10, 25, 50, 100]" :key="option" :value="option">{{ option }}</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Update Commission Modal -->
      <div v-if="showUpdateModal" class="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
        <div class="bg-gray-800 p-6 rounded-lg shadow-lg max-w-md w-full border border-gray-700">
          <h3 class="text-xl font-bold text-gray-200 mb-4">{{ t('admin.productCommission.modal.updateTitle') }}</h3>
          
          <div class="mb-6">
            <p class="text-gray-300 mb-2">{{ t('admin.productCommission.modal.product') }}: {{ selectedProduct?.name }}</p>
            <p class="text-gray-300 mb-4">
              {{ t('admin.productCommission.modal.currentRate') }}: 
              <span v-if="selectedProduct?.commissionRate === enterprise?.defaultCommissionRate">
                {{ (selectedProduct?.commissionRate * 100).toFixed(2) }}% ({{ t('admin.productCommission.default') }})
              </span>
              <span v-else>
                {{ (selectedProduct?.commissionRate * 100).toFixed(2) }}%
              </span>
            </p>
            
            <div class="mb-4">
              <label for="commission-rate" class="block text-sm font-medium text-gray-400 mb-1">{{ t('admin.productCommission.modal.newRate') }}</label>
              <div class="relative">
                <input 
                  v-model="newCommissionRate"
                  type="number" 
                  min="0" 
                  max="100"
                  step="0.01"
                  id="commission-rate"
                  class="bg-gray-700 text-white border border-gray-600 rounded-lg px-4 py-2 w-full focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <div class="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                  <span class="text-gray-400">%</span>
                </div>
              </div>
            </div>
          </div>
          
          <div class="flex justify-end space-x-3">
            <button 
              @click="closeUpdateModal" 
              class="px-4 py-2 bg-gray-700 text-gray-200 rounded-lg hover:bg-gray-600"
            >
              {{ t('common.cancel') }}
            </button>
            <button 
              @click="updateCommissionRate" 
              class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              :disabled="isUpdating"
            >
              <span v-if="isUpdating" class="inline-block animate-spin mr-1">⟳</span>
              <span>{{ isUpdating ? t('admin.productCommission.modal.updating') : t('admin.productCommission.modal.updateRate') }}</span>
            </button>
          </div>
        </div>
      </div>
      
      <!-- Reset Confirmation Modal -->
      <div v-if="showResetConfirmModal" class="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
        <div class="bg-gray-800 p-6 rounded-lg shadow-lg max-w-md w-full border border-gray-700">
          <h3 class="text-xl font-bold text-gray-200 mb-4">{{ t('admin.productCommission.resetModal.title') }}</h3>
          
          <div class="mb-6">
            <p class="text-gray-300 mb-2">{{ t('admin.productCommission.resetModal.confirmText') }} <span class="font-semibold">{{ productToReset?.name }}</span>?</p>
            
            <div class="bg-gray-700 p-4 rounded-lg my-4">
              <div class="flex justify-between mb-2">
                <span class="text-gray-300">{{ t('admin.productCommission.resetModal.currentRate') }}:</span>
                <span class="text-indigo-400 font-medium">{{ (productToReset?.commissionRate * 100).toFixed(2) }}%</span>
              </div>
              <div class="flex justify-between">
                <span class="text-gray-300">{{ t('admin.productCommission.resetModal.willChangeTo') }}:</span>
                <span class="text-green-400 font-medium">{{ enterprise?.commissionRatePercent?.toFixed(2) }}% ({{ t('admin.productCommission.default') }})</span>
              </div>
            </div>
            
            <p class="text-gray-400 text-sm">{{ t('admin.productCommission.resetModal.description') }}</p>
          </div>
          
          <div class="flex justify-end space-x-3">
            <button 
              @click="closeResetConfirmModal" 
              class="px-4 py-2 bg-gray-700 text-gray-200 rounded-lg hover:bg-gray-600"
            >
              {{ t('common.cancel') }}
            </button>
            <button 
              @click="confirmReset" 
              class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
            >
              <span v-if="isResetting" class="inline-block animate-spin mr-1">⟳</span>
              <span>{{ isResetting ? t('admin.productCommission.resetModal.resetting') : t('admin.productCommission.resetModal.resetRate') }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { api } from '@/services/api';
import { toast } from 'vue3-toastify';
import { useAuthStore } from '@/stores/authStore';
import { useRouter, useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import AdminSidebar from '@/components/AdminSidebar.vue';

// i18n
const { t } = useI18n();

// Stores and router
const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();

// Get the enterprise ID from route params
const enterpriseId = route.params.id;

// Reactive state
const sidebarOpen = ref(false);
const enterprise = ref(null);
const products = ref([]);
const loading = ref(true);
const error = ref(null);
const searchQuery = ref('');
const showUpdateModal = ref(false);
const selectedProduct = ref(null);
const newCommissionRate = ref(0);
const isUpdating = ref(false);
const showResetConfirmModal = ref(false);
const productToReset = ref(null);
const isResetting = ref(false);

// Pagination
const currentPage = ref(1);
const itemsPerPage = ref(10);

// Toggle sidebar
const toggleSidebar = () => {
  sidebarOpen.value = !sidebarOpen.value;
};

// Go back to enterprise list
const goBack = () => {
  router.push('/enterprise-commission');
};

// Filter products based on search query
const filteredProducts = computed(() => {
  console.log('Filter function called. Products:', products.value);
  
  if (!products.value || products.value.length === 0) {
    return [];
  }
  
  if (!searchQuery.value) {
    return products.value;
  }
  
  const query = searchQuery.value.toLowerCase();
  return products.value.filter(product => {
    const name = product.name || '';
    return name.toLowerCase().includes(query);
  });
});

// Pagination calculations
const totalPages = computed(() => Math.ceil(filteredProducts.value.length / itemsPerPage.value));
const paginationStart = computed(() => (currentPage.value - 1) * itemsPerPage.value);
const paginationEnd = computed(() => paginationStart.value + itemsPerPage.value);
const paginatedProducts = computed(() => 
  filteredProducts.value.slice(paginationStart.value, paginationEnd.value)
);

// Display appropriate page numbers (showing max 5 page numbers)
const displayedPageNumbers = computed(() => {
  const maxVisiblePages = 5;
  const pages = [];
  
  if (totalPages.value <= maxVisiblePages) {
    // Display all pages
    for (let i = 1; i <= totalPages.value; i++) {
      pages.push(i);
    }
  } else {
    // Display a subset of pages
    if (currentPage.value <= 3) {
      // Near start
      for (let i = 1; i <= maxVisiblePages; i++) {
        pages.push(i);
      }
    } else if (currentPage.value >= totalPages.value - 2) {
      // Near end
      for (let i = totalPages.value - maxVisiblePages + 1; i <= totalPages.value; i++) {
        pages.push(i);
      }
    } else {
      // In middle
      for (let i = currentPage.value - 2; i <= currentPage.value + 2; i++) {
        pages.push(i);
      }
    }
  }
  
  return pages;
});

// Reset to page 1 when search changes or items per page changes
watch([searchQuery, itemsPerPage], () => {
  currentPage.value = 1;
});

// Fetch the enterprise details
const fetchEnterprise = async () => {
  try {
    const apiKey = localStorage.getItem("apiKey");
    if (!apiKey) {
      throw new Error("API key not found");
    }

    const response = await api.get(`/admin/entreprises/commission/${enterpriseId}`, {
      headers: {
        "X-API-Key": apiKey,
        "Accept": "application/json"
      }
    });
    
    if (response.data && response.data.$id) {
      // Handle ASP.NET specific format
      enterprise.value = response.data;
    } else {
      enterprise.value = response.data;
    }
    
    console.log('Enterprise data:', enterprise.value);
  } catch (err) {
    console.error('Error fetching enterprise:', err);
    error.value = 'Error loading enterprise details.';
  }
};

// Fetch products for the enterprise
const fetchProducts = async () => {
  try {
    loading.value = true;
    error.value = null;

    if (!authStore.isAuthenticated) {
      throw new Error("Authentication required");
    }

    const apiKey = localStorage.getItem("apiKey");
    if (!apiKey) {
      throw new Error("API key not found");
    }

    await fetchEnterprise();

    const response = await api.get(`/admin/products/enterprise/${enterpriseId}`, {
      headers: {
        "X-API-Key": apiKey,
        "Accept": "application/json"
      }
    });
    
    console.log('API response status:', response.status);
    console.log('API response data type:', typeof response.data);
    
    // Handle different response formats
    if (response.data && response.data.$values && Array.isArray(response.data.$values)) {
      products.value = response.data.$values;
    } else if (Array.isArray(response.data)) {
      products.value = response.data;
    } else if (typeof response.data === 'object' && response.data !== null) {
      const data = response.data.data || response.data.products || response.data.items || response.data.results || [];
      products.value = Array.isArray(data) ? data : [];
    } else {
      products.value = [];
    }
    
    console.log('Products loaded:', products.value.length);
  } catch (err) {
    console.error('Error fetching products:', err);
    error.value = err.response?.status === 403
      ? 'Access denied. You do not have the required permissions.'
      : 'Error loading products.';
      
    if (err.response?.status === 401) {
      localStorage.removeItem("apiKey");
      authStore.logout();
      router.push('/login');
    }
  } finally {
    loading.value = false;
  }
};

// Open update modal with selected product
const openUpdateModal = (product) => {
  selectedProduct.value = product;
  newCommissionRate.value = product.commissionRate * 100;
  showUpdateModal.value = true;
};

// Close update modal
const closeUpdateModal = () => {
  showUpdateModal.value = false;
  selectedProduct.value = null;
  newCommissionRate.value = 0;
};

// Update product commission rate
const updateCommissionRate = async () => {
  if (!selectedProduct.value) return;
  
  try {
    isUpdating.value = true;
    
    // Validate input
    if (newCommissionRate.value < 0 || newCommissionRate.value > 100) {
      toast.error("Commission rate must be between 0% and 100%", {
        position: "top-right",
        autoClose: 3000
      });
      return;
    }
    
    const apiKey = localStorage.getItem("apiKey");
    if (!apiKey) {
      throw new Error("API key not found");
    }
    
    // Convert percentage to decimal for API
    const rateDecimal = newCommissionRate.value / 100;
    
    // Make API call to update product commission rate
    const response = await api.put(`/admin/products/${selectedProduct.value.id}/commission`, {
      commissionRate: rateDecimal
    }, {
      headers: {
        "X-API-Key": apiKey
      }
    });
    
    // Update the product in the local data
    const productIndex = products.value.findIndex(p => p.id === selectedProduct.value.id);
    if (productIndex !== -1) {
      products.value[productIndex].commissionRate = rateDecimal;
    }
    
    toast.success(`Commission rate for ${selectedProduct.value.name} updated to ${newCommissionRate.value}%`, {
      position: "top-right",
      autoClose: 3000
    });
    
    closeUpdateModal();
    await fetchProducts(); // Refresh data
  } catch (err) {
    console.error('Error updating commission rate:', err);
    
    if (err.response?.status === 401) {
      toast.error('Session expired. Please log in again.');
      localStorage.removeItem("apiKey");
      authStore.logout();
      router.push('/login');
    } else {
      toast.error('Error updating commission rate');
    }
  } finally {
    isUpdating.value = false;
  }
};

// Reset product to use default commission rate
const resetToDefault = async (product) => {
  // Show confirmation modal instead of JavaScript alert
  productToReset.value = product;
  showResetConfirmModal.value = true;
};

// Add a function to close the reset confirmation modal
const closeResetConfirmModal = () => {
  showResetConfirmModal.value = false;
  productToReset.value = null;
};

// Actually perform the reset after confirmation
const confirmReset = async () => {
  try {
    isResetting.value = true;
    
    const product = productToReset.value;
    if (!product) return;
    
    const apiKey = localStorage.getItem("apiKey");
    if (!apiKey) {
      throw new Error("API key not found");
    }
    
    // Make API call to reset product commission rate
    const response = await api.delete(`/admin/products/${product.id}/commission`, {
      headers: {
        "X-API-Key": apiKey
      }
    });
    
    // Update the product in the local data
    const productIndex = products.value.findIndex(p => p.id === product.id);
    if (productIndex !== -1) {
      products.value[productIndex].commissionRate = enterprise.value.defaultCommissionRate;
    }
    
    toast.success(`${product.name} now uses the enterprise default commission rate (${enterprise.value.commissionRatePercent.toFixed(2)}%)`, {
      position: "top-right",
      autoClose: 3000
    });
    
    // Close the confirmation modal
    closeResetConfirmModal();
    
    await fetchProducts(); // Refresh data
  } catch (err) {
    console.error('Error resetting commission rate:', err);
    toast.error('Error resetting to default commission rate');
    
    // Close the confirmation modal even on error
    closeResetConfirmModal();
  } finally {
    isResetting.value = false;
  }
};

// Lifecycle hooks
onMounted(async () => {
  if (!enterpriseId) {
    router.push('/enterprise-commission');
    return;
  }
  
  if (!authStore.isAuthenticated || authStore.user?.role !== 'Admin') {
    router.push('/login');
    return;
  }
  
  await fetchProducts();
});
</script>

<style scoped>
.bg-gray-750 {
  background-color: rgba(55, 65, 81, 0.5);
}
</style> 