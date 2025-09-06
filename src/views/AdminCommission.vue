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
            {{ $t('admin.commission.title') }}
          </h1>
        </div>
      </header>

      <div class="bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700 hover:shadow-lg hover:shadow-purple-900/20 transition-all duration-300">
        <div class="max-w-7xl mx-auto">
          <!-- Sub Header -->
          <div class="mb-8 flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <p class="text-gray-400 mt-1">{{ $t('admin.commission.subtitle') }}</p>
            </div>
            
            <div class="mt-4 md:mt-0 flex flex-wrap gap-3">
              <!-- Search Bar -->
              <div class="relative">
                <input
                  v-model="searchQuery"
                  type="text"
                  :placeholder="$t('admin.commission.searchPlaceholder')"
                  class="px-4 py-2 rounded-lg text-sm bg-gray-700 text-gray-200 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent w-full md:w-64"
                />
                <div v-if="searchQuery" @click="clearSearch" class="absolute right-3 top-1/2 transform -translate-y-1/2 cursor-pointer text-gray-400 hover:text-white">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </div>
              </div>
              
              <!-- Show only unpaid filter -->
              <div class="relative">
                <button 
                  @click="toggleShowOnlyUnpaid" 
                  :class="[
                    'px-4 py-2 rounded-lg text-sm font-medium transition-all', 
                    showOnlyUnpaid 
                      ? 'bg-indigo-600 text-white' 
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  ]"
                >
                  <span class="flex items-center">
                    <span class="w-2 h-2 rounded-full mr-2" :class="showOnlyUnpaid ? 'bg-white' : 'bg-yellow-400'"></span>
                    {{ $t('admin.commission.showOnlyUnpaid') }}
                  </span>
                </button>
              </div>
            </div>
          </div>
          
          <!-- Statistics Cards -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <!-- Total Commission -->
            <div class="bg-gray-800 rounded-xl shadow-md p-6 border border-gray-700">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-gray-400 text-sm">{{ $t('admin.commission.stats.total') }}</p>
                  <p class="text-2xl font-bold text-white">{{ formatPrice(stats.totalCommission || 0) }}</p>
                </div>
                <div class="bg-indigo-900 bg-opacity-30 p-3 rounded-full">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>
            
            <!-- Paid Commission -->
            <div class="bg-gray-800 rounded-xl shadow-md p-6 border border-gray-700">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-gray-400 text-sm">{{ $t('admin.commission.stats.paid') }}</p>
                  <p class="text-2xl font-bold text-green-400">{{ formatPrice(stats.totalPaidCommission || 0) }}</p>
                </div>
                <div class="bg-green-900 bg-opacity-30 p-3 rounded-full">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>
            
            <!-- Unpaid Commission -->
            <div class="bg-gray-800 rounded-xl shadow-md p-6 border border-gray-700">
              <div class="flex items-center justify-between">
                <div>
                  <p class="text-gray-400 text-sm">{{ $t('admin.commission.stats.unpaid') }}</p>
                  <p class="text-2xl font-bold text-yellow-400">{{ formatPrice(stats.totalUnpaidCommission || 0) }}</p>
                </div>
                <div class="bg-yellow-900 bg-opacity-30 p-3 rounded-full">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Loading State -->
          <div v-if="loading" class="bg-gray-800 rounded-xl shadow-md p-8 text-center border border-gray-700">
            <div class="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-500 mx-auto"></div>
            <p class="text-gray-300 mt-4">{{ $t('admin.commission.loading') }}</p>
          </div>
          
          <!-- Empty State -->
          <div v-else-if="filteredLogs.length === 0" class="bg-gray-800 rounded-xl shadow-md p-12 text-center border border-gray-700">
            <div class="mb-6 bg-indigo-900 bg-opacity-30 inline-flex p-4 rounded-full border border-indigo-800">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 class="text-2xl font-semibold text-gray-200 mb-2">{{ $t('admin.commission.noLogsFound') }}</h2>
            <p class="text-gray-400 mb-6">
              <span v-if="searchQuery">{{ $t('admin.commission.noMatchingLogs') }}</span>
              <span v-else>
                {{ showOnlyUnpaid 
                  ? $t('admin.commission.noUnpaidCommissions') 
                  : $t('admin.commission.noCommissionLogs') 
                }}
              </span>
            </p>
            
            <button 
              v-if="searchQuery" 
              @click="clearSearch" 
              class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              {{ $t('admin.commission.clearSearch') }}
            </button>
          </div>
          
          <!-- Commission Logs Table -->
          <div v-else class="bg-gray-800 rounded-xl shadow-md border border-gray-700 overflow-hidden">
            <!-- Enterprise Filter Header -->
            <div v-if="stats.enterpriseStats && stats.enterpriseStats.length > 0" class="p-4 border-b border-gray-700">
              <div class="flex items-center mb-2">
                <span class="text-sm text-gray-400 mr-2">{{ $t('admin.commission.filterByEnterprise') }}:</span>
                <button 
                  @click="selectEnterprise(null)" 
                  :class="[
                    'px-3 py-1 text-xs rounded-full mr-2 transition-colors',
                    selectedEnterpriseId === null 
                      ? 'bg-indigo-600 text-white' 
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  ]"
                >
                  {{ $t('admin.commission.allEnterprises') }}
                </button>
              </div>
              
              <div class="flex overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">
                <button 
                  v-for="enterprise in stats.enterpriseStats" 
                  :key="enterprise.id"
                  @click="selectEnterprise(enterprise.id)"
                  :class="[
                    'px-3 py-1 text-xs rounded-full mr-2 whitespace-nowrap flex items-center transition-colors',
                    selectedEnterpriseId === enterprise.id 
                      ? 'bg-indigo-600 text-white' 
                      : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                  ]"
                >
                  <span>{{ enterprise.name }}</span>
                  <span class="ml-2 px-1.5 py-0.5 bg-indigo-900 bg-opacity-50 rounded-full text-xs">
                    {{ formatPrice(enterprise.totalCommission) }}
                  </span>
                </button>
              </div>
            </div>
            
            <!-- Table with vertical scroll -->
            <div class="overflow-y-auto max-h-[500px] scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-gray-800">
              <table class="min-w-full divide-y divide-gray-700">
                <thead class="bg-gray-900 sticky top-0 z-10">
                  <tr>
                    <th scope="col" class="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      {{ $t('admin.commission.table.enterprise') }}
                    </th>
                    <th scope="col" class="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      {{ $t('admin.commission.table.factureId') }}
                    </th>
                    <th scope="col" class="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      {{ $t('admin.commission.table.amount') }}
                    </th>
                    <th scope="col" class="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      {{ $t('admin.commission.table.status') }}
                    </th>
                    <th scope="col" class="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">
                      {{ $t('admin.commission.table.createdAt') }}
                    </th>
                    <th scope="col" class="px-6 py-4 text-right text-xs font-medium text-gray-400 uppercase tracking-wider">
                      {{ $t('admin.commission.table.actions') }}
                    </th>
                  </tr>
                </thead>
                <tbody class="bg-gray-800 divide-y divide-gray-700">
                  <tr v-for="log in filteredLogs" :key="log.id" class="hover:bg-gray-750">
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm font-medium text-gray-200">{{ log.entrepriseName }}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm text-gray-200">{{ log.factureCode || $t('common.unknown') }}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="text-sm font-medium text-indigo-400">{{ formatPrice(log.amount) }}</div>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <span 
                        class="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full"
                        :class="log.isPaid ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'"
                      >
                        {{ log.isPaid ? $t('admin.commission.status.paid') : $t('admin.commission.status.unpaid') }}
                      </span>
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-300">
                      {{ formatDate(log.createdAt) }}
                    </td>
                    <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        v-if="!log.isPaid"
                        @click="confirmMarkAsPaid(log)"
                        class="text-indigo-400 hover:text-indigo-300 bg-indigo-900 bg-opacity-30 px-3 py-1 rounded-lg"
                      >
                        {{ $t('admin.commission.markAsPaid') }}
                      </button>
                      <span v-else class="text-green-500">✓ {{ $t('admin.commission.status.paid') }}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            
            <!-- Pagination Footer -->
            <div class="px-6 py-3 bg-gray-850 border-t border-gray-700 flex justify-between items-center">
              <div class="text-sm text-gray-400">
                {{ $t('admin.commission.showing', { count: filteredLogs.length, total: totalFilteredLogs }) }}
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Confirmation Modal -->
      <div v-if="showConfirmationModal" class="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
        <div class="bg-gray-800 p-6 rounded-lg shadow-lg max-w-md w-full border border-gray-700">
          <h3 class="text-xl font-bold text-gray-200 mb-4">{{ $t('admin.commission.modal.title') }}</h3>
          
          <div class="mb-6">
            <p class="text-gray-300 mb-2">{{ $t('admin.commission.modal.enterprise') }}: {{ selectedLog?.entrepriseName }}</p>
            <p class="text-gray-300 mb-2">{{ $t('admin.commission.modal.facture') }}: {{ selectedLog?.factureCode }}</p>
            <p class="text-gray-300 mb-2">{{ $t('admin.commission.modal.amount') }}: {{ formatPrice(selectedLog?.amount) }}</p>
            
            <div class="bg-yellow-900 bg-opacity-20 border border-yellow-700 p-3 rounded-md text-yellow-400 text-sm mt-4">
              <p class="font-medium mb-1">{{ $t('admin.commission.modal.note') }}:</p>
              <p>{{ $t('admin.commission.modal.warning') }}</p>
            </div>
          </div>
          
          <div class="flex justify-end space-x-3">
            <button 
              @click="closeConfirmationModal" 
              class="px-4 py-2 bg-gray-700 text-gray-200 rounded-lg hover:bg-gray-600"
            >
              {{ $t('common.cancel') }}
            </button>
            <button 
              @click="markCommissionAsPaid" 
              class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              :disabled="markingAsPaid"
            >
              <span v-if="markingAsPaid" class="inline-block animate-spin mr-1">⟳</span>
              <span>{{ markingAsPaid ? $t('admin.commission.modal.processing') : $t('admin.commission.modal.confirm') }}</span>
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
import { useAuthStore } from '@/stores/authStore';
import { useRouter } from 'vue-router';
import { toast } from 'vue3-toastify';
import AdminSidebar from '@/components/AdminSidebar.vue';

// Stores
const authStore = useAuthStore();
const router = useRouter();

// Reactive state
const sidebarOpen = ref(false); // Initialize closed like the other admin pages
const logs = ref([]);
const stats = ref({
  totalCommission: 0,
  totalPaidCommission: 0,
  totalUnpaidCommission: 0,
  enterpriseStats: []
});
const loading = ref(true);
const error = ref(null);
const showOnlyUnpaid = ref(false);
const showConfirmationModal = ref(false);
const selectedLog = ref(null);
const markingAsPaid = ref(false);
const searchQuery = ref('');
const selectedEnterpriseId = ref(null);

// Function to toggle sidebar
const toggleSidebar = () => {
  sidebarOpen.value = !sidebarOpen.value;
};

// Function to clear search
const clearSearch = () => {
  searchQuery.value = '';
};

// Function to select enterprise filter
const selectEnterprise = (enterpriseId) => {
  selectedEnterpriseId.value = enterpriseId;
};

// Computed properties
const filteredLogs = computed(() => {
  let filtered = logs.value;
  
  // Filter by search query
  if (searchQuery.value.trim()) {
    const query = searchQuery.value.trim().toLowerCase();
    filtered = filtered.filter(log => 
      log.entrepriseName?.toLowerCase().includes(query) || 
      log.factureCode?.toLowerCase().includes(query)
    );
  }
  
  // Filter by selected enterprise
  if (selectedEnterpriseId.value !== null) {
    filtered = filtered.filter(log => log.entrepriseId === selectedEnterpriseId.value);
  }
  
  // Filter by payment status
  if (showOnlyUnpaid.value) {
    filtered = filtered.filter(log => !log.isPaid);
  }
  
  return filtered;
});

// Get total filtered logs count for pagination
const totalFilteredLogs = computed(() => {
  return filteredLogs.value.length;
});

// Functions
const fetchCommissionLogs = async () => {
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

    const response = await api.get('/admin/commission/commission-logs', {
      headers: {
        "X-API-Key": apiKey
      }
    });
    
    // Also fetch statistics
    const statsResponse = await api.get('/admin/commission/stats', {
      headers: {
        "X-API-Key": apiKey
      }
    });
    
    // Process response data
    if (Array.isArray(response.data)) {
      logs.value = response.data;
    } else if (response.data.$values) {
      logs.value = response.data.$values;
    } else {
      logs.value = [];
    }
    
    // Set statistics
    stats.value = statsResponse.data;

    console.log(`Loaded ${logs.value.length} commission logs`);
  } catch (err) {
    console.error('Error fetching commission logs:', err);
    
    // Handle different error types
    if (err.response) {
      console.error('Response status:', err.response.status);
      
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
        error.value = 'Error loading commission logs';
        toast.error('Error loading commission logs', {
          position: "top-right",
          autoClose: 3000
        });
      }
    } else {
      error.value = 'Error loading commission logs';
      toast.error('Error loading commission logs', {
        position: "top-right",
        autoClose: 3000
      });
    }
    
    logs.value = [];
  } finally {
    loading.value = false;
  }
};

const toggleShowOnlyUnpaid = () => {
  showOnlyUnpaid.value = !showOnlyUnpaid.value;
};

const confirmMarkAsPaid = (log) => {
  selectedLog.value = log;
  showConfirmationModal.value = true;
};

const closeConfirmationModal = () => {
  showConfirmationModal.value = false;
  selectedLog.value = null;
};

const markCommissionAsPaid = async () => {
  if (!selectedLog.value) return;
  
  try {
    markingAsPaid.value = true;
    
    // Ensure API key is available
    const apiKey = localStorage.getItem("apiKey");
    if (!apiKey) {
      throw new Error("API key not found");
    }
    
    // Make API call to mark commission as paid
    const response = await api.post(`/admin/commission/mark-paid/${selectedLog.value.id}`, {}, {
      headers: {
        "X-API-Key": apiKey
      }
    });
    
    // Update the local log data
    const logIndex = logs.value.findIndex(log => log.id === selectedLog.value.id);
    if (logIndex !== -1) {
      logs.value[logIndex].isPaid = true;
    }
    
    // Update statistics
    stats.value.totalPaidCommission += selectedLog.value.amount;
    stats.value.totalUnpaidCommission -= selectedLog.value.amount;
    
    toast.success("Commission marked as paid successfully", {
      position: "top-right",
      autoClose: 3000
    });
    
    // Close modal
    closeConfirmationModal();
    
    // Refresh data to ensure everything is up to date
    await fetchCommissionLogs();
  } catch (err) {
    console.error('Error marking commission as paid:', err);
    
    if (err.response?.status === 401) {
      toast.error('Session expired. Please log in again.', {
        position: "top-right",
        autoClose: 3000
      });
      localStorage.removeItem("apiKey");
      authStore.logout();
      router.push('/login');
    } else {
      toast.error('Error marking commission as paid', {
        position: "top-right",
        autoClose: 3000
      });
    }
  } finally {
    markingAsPaid.value = false;
  }
};

const formatDate = (dateString) => {
  if (!dateString) return 'Unknown date';
  
  const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  return new Date(dateString).toLocaleDateString('en-US', options);
};

const formatPrice = (price) => {
  if (price === undefined || price === null) return '0 DT';
  
  return `${price.toFixed(2)} DT`;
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
    
    // Fetch commission logs
    await fetchCommissionLogs();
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

.bg-gray-850 {
  background-color: rgba(31, 41, 55, 0.8);
}

/* Custom Scrollbar Styles */
.scrollbar-thin {
  scrollbar-width: thin;
}

.scrollbar-thumb-gray-600::-webkit-scrollbar-thumb {
  background-color: rgba(99, 102, 241, 0.6); /* Indigo color with opacity */
  border-radius: 9999px;
}

.scrollbar-track-gray-800::-webkit-scrollbar-track {
  background-color: rgba(17, 24, 39, 0.3); /* Dark gray with opacity */
  border-radius: 9999px;
}

.scrollbar-thin::-webkit-scrollbar {
  height: 6px;
  width: 6px;
}

/* Ensure Firefox compatibility */
* {
  scrollbar-color: rgba(99, 102, 241, 0.6) rgba(17, 24, 39, 0.3);
}
</style> 