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
          <h1 class="text-2xl font-bold bg-gradient-to-r from-purple-500 to-indigo-500 bg-clip-text text-transparent">
            {{ t('admin.enterpriseCommission.title') }}
          </h1>
        </div>
      </header>

      <!-- Main Container -->
      <div class="bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700 hover:shadow-lg hover:shadow-purple-900/20 transition-all duration-300">
        <div class="max-w-7xl mx-auto">
          <!-- Sub Header -->
          <div class="mb-8 flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <p class="text-gray-400 mt-1">{{ t('admin.enterpriseCommission.subtitle') }}</p>
            </div>
            
            <div class="mt-4 md:mt-0 flex">
              <!-- Search input -->
              <div class="relative">
                <input 
                  v-model="searchQuery" 
                  type="text" 
                  :placeholder="t('admin.enterpriseCommission.searchPlaceholder')" 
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
            <p class="text-gray-300 mt-4">{{ t('admin.enterpriseCommission.loadingEnterprises') }}</p>
          </div>
          
          <!-- Error State -->
          <div v-else-if="error" class="bg-gray-800 rounded-xl shadow-md p-8 text-center border border-gray-700">
            <div class="mb-6 bg-red-900 bg-opacity-30 inline-flex p-4 rounded-full border border-red-800">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 class="text-2xl font-semibold text-gray-200 mb-2">{{ t('admin.enterpriseCommission.errorLoadingData') }}</h2>
            <p class="text-gray-400 mb-6">{{ error }}</p>
            <button 
              @click="fetchEnterprises" 
              class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              {{ t('admin.enterpriseCommission.tryAgain') }}
            </button>
          </div>
          
          <!-- Empty State -->
          <div v-else-if="filteredEnterprises.length === 0" class="bg-gray-800 rounded-xl shadow-md p-12 text-center border border-gray-700">
            <div class="mb-6 bg-indigo-900 bg-opacity-30 inline-flex p-4 rounded-full border border-indigo-800">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <h2 class="text-2xl font-semibold text-gray-200 mb-2">{{ t('admin.enterpriseCommission.noEnterprisesFound') }}</h2>
            <p class="text-gray-400 mb-6">
              {{ searchQuery ? t('admin.enterpriseCommission.noMatchingEnterprises') : t('admin.enterpriseCommission.noEnterprisesInSystem') }}
            </p>
          </div>
          
          <!-- Enterprise Table -->
          <div v-else class="bg-gray-800 rounded-xl shadow-md border border-gray-700 overflow-hidden">
            <div class="overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-700">
                <thead class="bg-gray-900">
                  <tr>
                    <th scope="col" class="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      {{ t('admin.enterpriseCommission.table.enterpriseName') }}
                    </th>
                    <th scope="col" class="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      {{ t('admin.enterpriseCommission.table.email') }}
                    </th>
                    <th scope="col" class="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      {{ t('admin.enterpriseCommission.table.currentRate') }}
                    </th>
                    <th scope="col" class="px-6 py-4 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                      {{ t('admin.enterpriseCommission.table.actions') }}
                    </th>
                  </tr>
                </thead>
                <tbody class="bg-gray-800 divide-y divide-gray-700">
                  <tr v-for="enterprise in filteredEnterprises" :key="enterprise.id" class="hover:bg-gray-750">
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm font-medium text-gray-200">{{ enterprise.name }}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm text-gray-300">{{ enterprise.email }}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm font-medium text-indigo-400">{{ enterprise.commissionRatePercent?.toFixed(2) || '0.00' }}%</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        @click="openUpdateModal(enterprise)"
                        class="text-indigo-400 hover:text-indigo-300 bg-indigo-900 bg-opacity-30 px-3 py-1 rounded-lg mr-2"
                      >
                        {{ t('admin.enterpriseCommission.updateRate') }}
                      </button>
                      <router-link
                        :to="`/product-commission/${enterprise.id}`"
                        class="text-purple-400 hover:text-purple-300 bg-purple-900 bg-opacity-30 px-3 py-1 rounded-lg"
                      >
                        {{ t('admin.enterpriseCommission.products') }}
                      </router-link>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Update Commission Modal -->
      <div v-if="showUpdateModal" class="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
        <div class="bg-gray-800 p-6 rounded-lg shadow-lg max-w-md w-full border border-gray-700">
          <h3 class="text-xl font-bold text-gray-200 mb-4">{{ t('admin.enterpriseCommission.modal.title') }}</h3>
          
          <div class="mb-6">
            <p class="text-gray-300 mb-2">{{ t('admin.enterpriseCommission.modal.enterprise') }}: {{ selectedEnterprise?.name }}</p>
            <p class="text-gray-300 mb-4">{{ t('admin.enterpriseCommission.modal.currentRate') }}: {{ selectedEnterprise?.commissionRatePercent?.toFixed(2) || '0.00' }}%</p>
            
            <div class="mb-4">
              <label for="commission-rate" class="block text-sm font-medium text-gray-400 mb-1">{{ t('admin.enterpriseCommission.modal.newRate') }}</label>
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
            
            <div class="bg-red-900 bg-opacity-30 border border-red-800 p-3 rounded-md text-red-300 text-sm mt-4 mb-4">
              <div class="flex items-center mb-2">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
                </svg>
                <span class="font-bold text-red-300">{{ t('admin.enterpriseCommission.modal.warning') }}</span>
              </div>
              <p v-html="t('admin.enterpriseCommission.modal.warningText', { rate: newCommissionRate })"></p>
            </div>
            
            <div class="bg-indigo-900 bg-opacity-20 border border-indigo-800 p-3 rounded-md text-indigo-400 text-sm mt-4">
              <p class="font-medium mb-1">{{ t('admin.enterpriseCommission.modal.note') }}:</p>
              <p>{{ t('admin.enterpriseCommission.modal.noteText') }}</p>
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
              class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
              :disabled="isUpdating"
            >
              <span v-if="isUpdating" class="inline-block animate-spin mr-1">⟳</span>
              <span>{{ isUpdating ? t('admin.enterpriseCommission.modal.updating') : t('admin.enterpriseCommission.modal.updateAll') }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { api } from '@/services/api';
import { toast } from 'vue3-toastify';
import { useAuthStore } from '@/stores/authStore';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import AdminSidebar from '@/components/AdminSidebar.vue';

// i18n
const { t } = useI18n();

// Stores
const authStore = useAuthStore();
const router = useRouter();

// Reactive state
const sidebarOpen = ref(false);
const enterprises = ref([]);
const loading = ref(true);
const error = ref(null);
const searchQuery = ref('');
const showUpdateModal = ref(false);
const selectedEnterprise = ref(null);
const newCommissionRate = ref(0);
const isUpdating = ref(false);

// Toggle sidebar
const toggleSidebar = () => {
  sidebarOpen.value = !sidebarOpen.value;
};

// Filter enterprises based on search query
const filteredEnterprises = computed(() => {
  console.log('Filter function called. Enterprises:', enterprises.value);
  console.log('Search query:', searchQuery.value);
  
  if (!enterprises.value || enterprises.value.length === 0) {
    console.log('No enterprises to filter');
    return [];
  }
  
  if (!searchQuery.value) {
    console.log('No search query, returning all enterprises:', enterprises.value.length);
    return enterprises.value;
  }
  
  const query = searchQuery.value.toLowerCase();
  const filtered = enterprises.value.filter(enterprise => {
    // Safely handle null/undefined values
    const name = enterprise.name || '';
    const email = enterprise.email || '';
    return name.toLowerCase().includes(query) || email.toLowerCase().includes(query);
  });
  
  console.log('Filtered results:', filtered.length);
  return filtered;
});

// Fetch enterprises with commission rates
const fetchEnterprises = async () => {
  try {
    loading.value = true;
    error.value = null;

    // Check if user is authenticated before making request
    if (!authStore.isAuthenticated) {
      console.error("User not authenticated");
      throw new Error("Authentication required");
    }

    // Ensure API key is sent with request
    const apiKey = localStorage.getItem("apiKey");
    if (!apiKey) {
      throw new Error("API key not found");
    }

    console.log('Using API key:', apiKey.substring(0, 5) + '...');
    console.log('Making API request to:', '/admin/entreprises/commission');

    const response = await api.get('/admin/entreprises/commission', {
      headers: {
        "X-API-Key": apiKey,
        "Accept": "application/json"
      }
    });
    
    console.log('API response status:', response.status);
    console.log('API response data type:', typeof response.data);
    console.log('API response data:', JSON.stringify(response.data, null, 2));
    
    try {
      // Check for the specific JSON format with $id and $values properties
      if (response.data && response.data.$values && Array.isArray(response.data.$values)) {
        console.log('Found $values array with length:', response.data.$values.length);
        enterprises.value = response.data.$values;
        console.log('Enterprises after $values extraction:', enterprises.value);
      }
      // Ensure we're working with an array
      else if (Array.isArray(response.data)) {
        console.log('Got array data with length:', response.data.length);
        enterprises.value = response.data;
        console.log('Enterprises after array assignment:', enterprises.value);
      } else if (typeof response.data === 'object' && response.data !== null) {
        // Handle case where response might be wrapped in an object
        console.log('Got object data:', response.data);
        // Try to handle common API response formats
        const data = response.data.data || response.data.enterprises || response.data.items || response.data.results || [];
        enterprises.value = Array.isArray(data) ? data : [];
        console.log('Enterprises after object extraction:', enterprises.value);
      } else {
        console.error('Unexpected response data format:', response.data);
        enterprises.value = [];
      }

      console.log('Final enterprises data:', enterprises.value);
      console.log('Filtered enterprises will show:', filteredEnterprises.value.length, 'items');
    } catch (processError) {
      console.error('Error processing enterprise data:', processError);
      enterprises.value = [];
      error.value = 'Error processing data. Please try again.';
    }
  } catch (err) {
    console.error('Error fetching enterprises:', err);
    console.error('Error details:', {
      message: err.message,
      response: err.response ? {
        status: err.response.status,
        statusText: err.response.statusText,
        data: err.response.data
      } : 'No response',
      stack: err.stack
    });
    
    // Set a more descriptive error message based on the actual error
    if (err.message.includes('map is not a function')) {
      error.value = 'Data format error. Please try refreshing the page.';
    } else if (err.response) {
      if (err.response.status === 403) {
        error.value = 'Access denied. You do not have the required permissions.';
        toast.error('Access denied. You do not have the required permissions.', {
          position: "top-right",
          autoClose: 3000
        });
      } else if (err.response.status === 401) {
        error.value = 'Session expired. Please log in again.';
        localStorage.removeItem("apiKey");
        authStore.logout();
        
        toast.error('Session expired. Please log in again.', {
          position: "top-right",
          autoClose: 3000
        });
        router.push('/login');
      } else {
        error.value = 'Error loading enterprises';
        toast.error('Error loading enterprises', {
          position: "top-right",
          autoClose: 3000
        });
      }
    } else {
      error.value = 'Error loading enterprises';
      toast.error('Error loading enterprises', {
        position: "top-right",
        autoClose: 3000
      });
    }
  } finally {
    loading.value = false;
  }
};

// Open update modal with selected enterprise
const openUpdateModal = (enterprise) => {
  selectedEnterprise.value = enterprise;
  newCommissionRate.value = enterprise.commissionRatePercent || 0;
  showUpdateModal.value = true;
};

// Close update modal
const closeUpdateModal = () => {
  showUpdateModal.value = false;
  selectedEnterprise.value = null;
  newCommissionRate.value = 0;
};

// Update commission rate
const updateCommissionRate = async () => {
  if (!selectedEnterprise.value) return;
  
  try {
    // Validate input
    if (newCommissionRate.value < 0 || newCommissionRate.value > 100) {
      toast.error("Commission rate must be between 0% and 100%", {
        position: "top-right",
        autoClose: 3000
      });
      return;
    }
    
    // No confirm() dialog here - the warning is already in the modal UI
    isUpdating.value = true;
    
    // Ensure API key is available
    const apiKey = localStorage.getItem("apiKey");
    if (!apiKey) {
      throw new Error("API key not found");
    }
    
    // Convert percentage to decimal for API
    const rateDecimal = newCommissionRate.value / 100;
    
    // Make API call to update commission rate
    const response = await api.put(`/admin/entreprises/update-commission/${selectedEnterprise.value.id}`, {
      commissionRate: rateDecimal
    }, {
      headers: {
        "X-API-Key": apiKey
      }
    });
    
    // Update the enterprise in the local data
    const enterpriseIndex = enterprises.value.findIndex(e => e.id === selectedEnterprise.value.id);
    if (enterpriseIndex !== -1) {
      enterprises.value[enterpriseIndex].defaultCommissionRate = rateDecimal;
      enterprises.value[enterpriseIndex].commissionRatePercent = newCommissionRate.value;
    }
    
    // Show success toast notification
    toast.success(`Commission for ${selectedEnterprise.value.name} updated to ${newCommissionRate.value}%. All products updated.`, {
      position: "top-right",
      autoClose: 3000
    });
    
    // Close modal
    closeUpdateModal();
    
    // Refresh data to ensure everything is up to date
    await fetchEnterprises();
  } catch (err) {
    console.error('Error updating commission rate:', err);
    
    if (err.response?.status === 401) {
      toast.error('Session expired. Please log in again.', {
        position: "top-right",
        autoClose: 3000
      });
      localStorage.removeItem("apiKey");
      authStore.logout();
      router.push('/login');
    } else {
      toast.error('Error updating commission rate', {
        position: "top-right",
        autoClose: 3000
      });
    }
  } finally {
    isUpdating.value = false;
  }
};

// Lifecycle hooks
onMounted(async () => {
  try {
    // Ensure user is authenticated
    if (!authStore.isAuthenticated) {
      console.error("User not authenticated in onMounted");
      toast.error('Session expired. Please log in again.', {
        position: "top-right",
        autoClose: 3000
      });
      router.push('/login');
      return;
    }

    // Verify user has admin role
    if (authStore.user?.role !== 'Admin') {
      console.error("User does not have Admin role:", authStore.user?.role);
      toast.error('You do not have permission to access this page.', {
        position: "top-right",
        autoClose: 3000
      });
      router.push('/');
      return;
    }
    
    // Fetch enterprises data
    await fetchEnterprises();
  } catch (err) {
    console.error("Error in onMounted:", err);
    error.value = 'Error initializing the page.';
  }
});
</script>

<style scoped>
.bg-gray-750 {
  background-color: rgba(55, 65, 81, 0.5);
}

.commission-input {
  -moz-appearance: textfield;
}

.commission-input::-webkit-outer-spin-button,
.commission-input::-webkit-inner-spin-button {
  -webkit-appearance: none;
  margin: 0;
}
</style> 