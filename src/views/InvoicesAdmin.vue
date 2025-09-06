<template>
  <AdminLayout>
    <div class="p-6 bg-gradient-to-b from-gray-900 to-gray-800 min-h-screen">
      <div class="max-w-7xl mx-auto">
        <!-- Header -->
        <div class="mb-8 flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 class="text-3xl font-bold bg-gradient-to-r from-purple-500 to-indigo-500 bg-clip-text text-transparent">{{ $t('adminPanel.invoicesAdmin.title') }}</h1>
            <p class="text-gray-400 mt-1">{{ $t('adminPanel.invoicesAdmin.subtitle') }}</p>
          </div>
          
          <div class="mt-4 md:mt-0 flex flex-wrap gap-3">
            <!-- Filter dropdown -->
            <div class="relative">
              <select 
                v-model="selectedPeriod" 
                @change="filterByPeriod"
                class="appearance-none bg-gray-800 border border-gray-700 rounded-lg pl-4 pr-10 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-200"
              >
                <option value="all">{{ $t('adminPanel.invoicesAdmin.filters.allPeriods') }}</option>
                <option value="today">{{ $t('adminPanel.invoicesAdmin.filters.today') }}</option>
                <option value="week">{{ $t('adminPanel.invoicesAdmin.filters.week') }}</option>
                <option value="month">{{ $t('adminPanel.invoicesAdmin.filters.month') }}</option>
                <option value="year">{{ $t('adminPanel.invoicesAdmin.filters.year') }}</option>
              </select>
              <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                <svg class="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                </svg>
              </div>
            </div>
            
            <!-- Entreprise filter (for owners only) -->
            <div v-if="isOwner && authStore.user?.role === 'Admin'" class="relative">
              <select 
                v-model="selectedEntreprise" 
                @change="filterByEntreprise"
                class="appearance-none bg-gray-800 border border-gray-700 rounded-lg pl-4 pr-10 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-200"
              >
                <option value="all">{{ $t('adminPanel.invoicesAdmin.filters.allCompanies') }}</option>
                <option 
                  v-for="entreprise in entreprises" 
                  :key="entreprise.id" 
                  :value="entreprise.id"
                >
                  {{ entreprise.name }}
                </option>
              </select>
              <div class="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
                <svg class="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/>
                </svg>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Loading State -->
        <div v-if="loading" class="bg-gray-800 rounded-xl shadow-md p-8 text-center border border-gray-700">
          <div class="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-500 mx-auto"></div>
          <p class="text-gray-300 mt-4">{{ $t('adminPanel.invoicesAdmin.loading') }}</p>
        </div>
        
        <!-- Empty State -->
        <div v-else-if="factures.length === 0" class="bg-gray-800 rounded-xl shadow-md p-12 text-center border border-gray-700">
          <div class="mb-6 bg-indigo-900 bg-opacity-30 inline-flex p-4 rounded-full border border-indigo-800">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h2 class="text-2xl font-semibold text-gray-200 mb-2">{{ $t('adminPanel.invoicesAdmin.noInvoicesFound') }}</h2>
          <p class="text-gray-400 mb-6">
            {{ isOwner 
              ? $t('adminPanel.invoicesAdmin.noInvoicesFoundOwner')
              : $t('adminPanel.invoicesAdmin.noInvoicesFoundCompany')
            }}
          </p>
        </div>
        
        <!-- Status Filter Tabs -->
        <div v-else class="mb-6">
          <div class="flex flex-wrap gap-2">
            <button 
              @click="filterByStatus('all')"
              :class="[
                'px-4 py-2 rounded-lg text-sm font-medium transition-all', 
                statusFilter === 'all' 
                  ? 'bg-indigo-600 text-white' 
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              ]"
            >
              {{ $t('adminPanel.invoicesAdmin.statusTabs.all') }}
            </button>
            <button 
              @click="filterByStatus('pending')"
              :class="[
                'px-4 py-2 rounded-lg text-sm font-medium transition-all', 
                statusFilter === 'pending' 
                  ? 'bg-yellow-600 text-white' 
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              ]"
            >
              <span class="flex items-center">
                <span class="w-2 h-2 rounded-full bg-yellow-400 mr-2"></span>
                {{ $t('adminPanel.invoicesAdmin.statusTabs.pending') }}
              </span>
            </button>
            <button 
              @click="filterByStatus('paid')"
              :class="[
                'px-4 py-2 rounded-lg text-sm font-medium transition-all', 
                statusFilter === 'paid' 
                  ? 'bg-green-600 text-white' 
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              ]"
            >
              <span class="flex items-center">
                <span class="w-2 h-2 rounded-full bg-green-400 mr-2"></span>
                {{ $t('adminPanel.invoicesAdmin.statusTabs.paid') }}
              </span>
            </button>
            <button 
              @click="filterByStatus('cancelled')"
              :class="[
                'px-4 py-2 rounded-lg text-sm font-medium transition-all', 
                statusFilter === 'cancelled' 
                  ? 'bg-red-600 text-white' 
                  : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
              ]"
            >
              <span class="flex items-center">
                <span class="w-2 h-2 rounded-full bg-red-400 mr-2"></span>
                {{ $t('adminPanel.invoicesAdmin.statusTabs.cancelled') }}
              </span>
            </button>
          </div>
        </div>
        
        <!-- Factures List with Scroller -->
        <div v-else class="overflow-y-auto max-h-[calc(100vh-220px)] pr-2 custom-scrollbar">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            <div 
              v-for="facture in filteredFactures" 
              :key="facture.factureId" 
              class="bg-gray-800 rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 border border-gray-700"
            >
              <!-- Card Header with Status Indicator -->
              <div class="relative">
                <div class="absolute top-0 left-0 w-full h-1" :class="getPaymentStatusColor(facture)"></div>
                
                <div class="p-5">
                  <!-- Client Name and Amount (Highlighted) -->
                  <div class="flex justify-between items-start mb-4">
                    <div class="flex-1">
                      <h3 class="text-lg font-bold text-gray-200">{{ facture.clientName || 'Client' }}</h3>
                    </div>
                    <div class="text-right">
                      <p class="text-xl font-bold text-indigo-400">{{ formatPrice(facture.totalAmount) }}</p>
                    </div>
                  </div>
                  
                  <!-- Secondary Information (De-emphasized) -->
                  <div class="grid grid-cols-2 gap-3 mb-4">
                    <div>
                      <p class="text-xs text-gray-400">{{ $t('adminPanel.invoicesAdmin.modals.invoice') }}</p>
                      <p class="text-sm text-gray-300">{{ facture.factureCode }}</p>
                    </div>
                    <div>
                      <p class="text-xs text-gray-400">{{ $t('adminPanel.invoicesAdmin.modals.date') }}</p>
                      <p class="text-sm text-gray-300">{{ formatDate(facture.generatedAt) }}</p>
                    </div>
                  </div>
                  
                  <!-- Status Badges -->
                  <div class="flex flex-wrap gap-2 mb-4">
                    <!-- Payment Status Badge -->
                    <div 
                      class="px-3 py-1.5 rounded-full text-xs font-semibold flex items-center shadow-sm"
                      :class="getPaymentStatusClass(facture)"
                      :title="facture.paymentStatusDisplay || (facture.isPaid ? $t('adminPanel.invoicesAdmin.statusTabs.paid') : $t('adminPanel.invoicesAdmin.statusTabs.pending'))"
                    >
                      <svg v-if="facture.isPaid" xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {{ facture.paymentStatusDisplay || (facture.isPaid ? $t('adminPanel.invoicesAdmin.statusTabs.paid') : $t('adminPanel.invoicesAdmin.statusTabs.pending')) }}
                    </div>
                    
                    <!-- Fulfillment Status Badge -->
                    <div 
                      class="px-3 py-1.5 rounded-full text-xs font-semibold flex items-center shadow-sm cursor-pointer"
                      :class="getStatusColor(facture.fulfillmentStatus)"
                      @click="showFulfillmentModal(facture)"
                      title="Click to update status"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-3.5 w-3.5 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                      </svg>
                      {{ getFulfillmentStatusName(facture.fulfillmentStatus) || $t('adminPanel.invoicesAdmin.statusTabs.pending') }}
                    </div>
                  </div>
                  
                  <!-- Action Buttons -->
                  <div class="flex space-x-2">
                    <button 
                      @click="viewPdf(facture.factureId)" 
                      class="flex-1 px-3 py-2 bg-gray-700 text-gray-200 rounded-lg hover:bg-gray-600 transition flex items-center justify-center"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                      </svg>
                      {{ $t('adminPanel.invoicesAdmin.actions.view') }}
                    </button>
                    <button 
                      @click="downloadPdf(facture.factureId)" 
                      class="flex-1 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition flex items-center justify-center"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      {{ $t('adminPanel.invoicesAdmin.actions.download') }}
                    </button>
                  </div>
                  
                  <!-- Add "Mark as Paid" button for EntrepriseAdmins with COD invoices -->
                  <div v-if="canMarkAsPaid(facture)" class="mt-2">
                    <button 
                      @click="confirmMarkAsPaid(facture)" 
                      class="w-full px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center justify-center"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      {{ $t('adminPanel.invoicesAdmin.actions.markAsPaid') }}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <!-- Fulfillment Status Modal -->
        <div v-if="showFulfillmentModalFlag" class="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
          <div class="bg-gray-800 p-6 rounded-lg shadow-lg max-w-md w-full border border-gray-700">
            <h3 class="text-xl font-bold text-gray-200 mb-4">{{ $t('adminPanel.invoicesAdmin.modals.updateDeliveryStatus') }}</h3>
            
            <div class="mb-4">
              <p class="text-gray-300 mb-2">{{ $t('adminPanel.invoicesAdmin.modals.invoice') }}: {{ selectedFacture?.factureCode }}</p>
              <p class="text-gray-300 mb-4">{{ $t('adminPanel.invoicesAdmin.modals.client') }}: {{ selectedFacture?.clientName }}</p>
              
              <label class="block text-gray-300 mb-2">{{ $t('adminPanel.invoicesAdmin.modals.deliveryStatus') }}</label>
              <select 
                v-model="selectedFulfillmentStatus" 
                class="w-full p-2 bg-gray-700 border border-gray-600 rounded-lg text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="1">{{ $t('adminPanel.invoicesAdmin.fulfillmentStatus.pending') }}</option>
                <option value="2">{{ $t('adminPanel.invoicesAdmin.fulfillmentStatus.confirmed') }}</option>
                <option value="3">{{ $t('adminPanel.invoicesAdmin.fulfillmentStatus.shipped') }}</option>
                <option value="4">{{ $t('adminPanel.invoicesAdmin.fulfillmentStatus.delivered') }}</option>
                <option value="5">{{ $t('adminPanel.invoicesAdmin.fulfillmentStatus.cancelled') }}</option>
                <option value="6">{{ $t('adminPanel.invoicesAdmin.fulfillmentStatus.returned') }}</option>
              </select>
            </div>
            
            <div class="flex justify-end space-x-3">
              <button 
                @click="closeFulfillmentModal" 
                class="px-4 py-2 bg-gray-700 text-gray-200 rounded-lg hover:bg-gray-600"
              >
                {{ $t('adminPanel.invoicesAdmin.modals.cancel') }}
              </button>
              <button 
                @click="updateFulfillmentStatus" 
                class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                {{ $t('adminPanel.invoicesAdmin.modals.update') }}
              </button>
            </div>
          </div>
        </div>
        
        <!-- Payment Confirmation Modal -->
        <div v-if="showPaymentModalFlag" class="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50">
          <div class="bg-gray-800 p-6 rounded-lg shadow-lg max-w-md w-full border border-gray-700">
            <h3 class="text-xl font-bold text-gray-200 mb-4">{{ $t('adminPanel.invoicesAdmin.modals.confirmPayment') }}</h3>
            
            <div class="mb-6">
              <p class="text-gray-300 mb-2">{{ $t('adminPanel.invoicesAdmin.modals.invoice') }}: {{ selectedFacture?.factureCode }}</p>
              <p class="text-gray-300 mb-2">{{ $t('adminPanel.invoicesAdmin.modals.client') }}: {{ selectedFacture?.clientName }}</p>
              <p class="text-gray-300 mb-2">{{ $t('adminPanel.invoicesAdmin.modals.amount') }}: {{ formatPrice(selectedFacture?.totalAmount) }}</p>
              <p class="text-gray-300 mb-4">{{ $t('adminPanel.invoicesAdmin.modals.date') }}: {{ formatDate(selectedFacture?.generatedAt) }}</p>
              
              <div class="bg-yellow-900 bg-opacity-20 border border-yellow-700 p-3 rounded-md text-yellow-400 text-sm">
                <p class="font-medium mb-1">{{ $t('adminPanel.invoicesAdmin.modals.paymentWarning') }}</p>
                <p>{{ $t('adminPanel.invoicesAdmin.modals.paymentWarningText') }}</p>
              </div>
            </div>
            
            <div class="flex justify-end space-x-3">
              <button 
                @click="closePaymentModal" 
                class="px-4 py-2 bg-gray-700 text-gray-200 rounded-lg hover:bg-gray-600"
              >
                {{ $t('adminPanel.invoicesAdmin.modals.cancel') }}
              </button>
              <button 
                @click="markFactureAsPaid" 
                class="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                {{ $t('adminPanel.invoicesAdmin.modals.confirmPaymentButton') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { api } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import { useEntrepriseStore } from '@/stores/entrepriseStore';
import { useRouter } from 'vue-router';
import { toast } from 'vue3-toastify';
import AdminLayout from '@/layouts/AdminLayout.vue';
import { useI18n } from 'vue-i18n';

// Stores
const authStore = useAuthStore();
const entrepriseStore = useEntrepriseStore();
const router = useRouter();
const { t } = useI18n();

// Reactive state
const factures = ref([]);
const loading = ref(true);
const error = ref(null);
const selectedPeriod = ref('all');
const selectedEntreprise = ref('all');
const statusFilter = ref('all');
const showFulfillmentModalFlag = ref(false);
const selectedFacture = ref(null);
const selectedFulfillmentStatus = ref(null);
const showPaymentModalFlag = ref(false);
const toastOptions = {
  position: "top-right",
  autoClose: 3000
};

// Computed properties
const isOwner = computed(() => {
  return authStore.user?.isOwner === true;
});

const entreprises = computed(() => {
  return entrepriseStore.entreprises || [];
});

const filteredFactures = computed(() => {
  if (statusFilter.value === 'all') return factures.value;
  
  return factures.value.filter(facture => {
    switch (statusFilter.value) {
      case 'pending':
        return !facture.isPaid;
      case 'paid':
        return facture.isPaid;
      case 'cancelled':
        return facture.paymentStatus === 'cancelled';
      default:
        return true;
    }
  });
});

// Functions
const fetchFactures = async () => {
  try {
    loading.value = true;
    error.value = null;

    // Check if user is authenticated before making request
    if (!authStore.isAuthenticated) {
      console.error("User not authenticated");
      throw new Error("Authentication required");
    }

    // Log user role for debugging
    console.log("User role:", authStore.user?.role);
    console.log("User is owner:", authStore.user?.isOwner);
    console.log("User enterprise ID:", authStore.user?.entrepriseId);

    // Determine the correct endpoint based on user role
    let endpoint = '/facture/entreprise';
    
    // If owner - use owner endpoint (backend will handle enterprise association)
    if (isOwner.value) {
      endpoint = '/facture/owner';
    } else if (authStore.user?.role === 'Admin') {
      // For admin users
      endpoint = '/facture/all';
    }

    // Add date filters if selected
    if (selectedPeriod.value !== 'all') {
      const { startDate, endDate } = getDateRangeForPeriod(selectedPeriod.value);
      endpoint += endpoint.includes('?') ? '&' : '?';
      endpoint += `startDate=${startDate.toISOString()}&endDate=${endDate.toISOString()}`;
    }

    console.log('Fetching invoices from endpoint:', endpoint);
    console.log('API Headers:', api.defaults.headers.common);

    // Ensure API key is sent with request
    const apiKey = localStorage.getItem("apiKey");
    if (!apiKey) {
      throw new Error("API key not found");
    }

    const response = await api.get(endpoint, {
      headers: {
        "X-API-Key": apiKey
      }
    });
    
    // Process response data
    if (Array.isArray(response.data)) {
      factures.value = response.data;
    } else if (response.data.$values) {
      factures.value = response.data.$values;
    } else {
      factures.value = [];
    }

    console.log(`Loaded ${factures.value.length} invoices`);
  } catch (err) {
    console.error('Error fetching invoices:', err);
    
    // Handle different error types
    if (err.response) {
      console.error('Response status:', err.response.status);
      console.error('Response data:', err.response.data);
      
      if (err.response.status === 403) {
        error.value = 'Access denied. You do not have the necessary permissions.';
        
        toast.error('Access denied. You do not have the necessary permissions.', {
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
      } else {
        error.value = 'Error loading invoices';
        toast.error('Error loading invoices', {
          position: "top-right",
          autoClose: 3000
        });
      }
    } else {
      error.value = 'Error loading invoices';
      toast.error('Error loading invoices', {
        position: "top-right",
        autoClose: 3000
      });
    }
    
    factures.value = [];
  } finally {
    loading.value = false;
  }
};

const viewPdf = async (factureId) => {
  try {
    console.log(`Viewing PDF for invoice: ${factureId}`);
    
    // Ensure API key is available
    const apiKey = localStorage.getItem("apiKey");
    if (!apiKey) {
      throw new Error("API key not found");
    }
    
    const response = await api.get(`/facture/download/${factureId}`, {
      responseType: 'blob',
      headers: {
        "X-API-Key": apiKey
      }
    });
    
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    
    // Open in new window
    window.open(url, '_blank');
    
    // Clean up URL
    setTimeout(() => {
      window.URL.revokeObjectURL(url);
    }, 100);
    
    toast.success('Invoice opened in a new tab', {
      position: "top-right",
      autoClose: 2000
    });
  } catch (err) {
    console.error('Error viewing PDF:', err);
    
    // Handle different error types
    if (err.response) {
      console.error('Response status:', err.response.status);
      
      if (err.response.status === 403) {
        toast.error('Access denied. You do not have the necessary permissions.', {
          position: "top-right",
          autoClose: 3000
        });
      } else if (err.response.status === 401) {
        toast.error('Session expired. Please log in again.', {
          position: "top-right",
          autoClose: 3000
        });
        localStorage.removeItem("apiKey");
        authStore.logout();
      } else {
        toast.error('Error displaying the invoice', {
          position: "top-right",
          autoClose: 3000
        });
      }
    } else {
      toast.error('Error displaying the invoice', {
        position: "top-right",
        autoClose: 3000
      });
    }
  }
};

const downloadPdf = async (factureId) => {
  try {
    console.log(`Downloading PDF for invoice: ${factureId}`);
    
    const invoice = factures.value.find(f => f.factureId === factureId);
    if (!invoice) {
      toast.error('Invoice not found', {
        position: "top-right",
        autoClose: 3000
      });
      return;
    }
    
    // Ensure API key is available
    const apiKey = localStorage.getItem("apiKey");
    if (!apiKey) {
      throw new Error("API key not found");
    }
    
    const response = await api.get(`/facture/download/${factureId}`, {
      responseType: 'blob',
      headers: {
        "X-API-Key": apiKey
      }
    });
    
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    
    // Create download link
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${invoice.factureCode}.pdf`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up URL
    setTimeout(() => {
      window.URL.revokeObjectURL(url);
    }, 100);
    
    toast.success(`Invoice download: ${invoice.factureCode}`, {
      position: "top-right",
      autoClose: 2000
    });
  } catch (err) {
    console.error('Error downloading PDF:', err);
    
    // Handle different error types
    if (err.response) {
      console.error('Response status:', err.response.status);
      
      if (err.response.status === 403) {
        toast.error('Access denied. You do not have the necessary permissions.', {
          position: "top-right",
          autoClose: 3000
        });
      } else if (err.response.status === 401) {
        toast.error('Session expired. Please log in again.', {
          position: "top-right",
          autoClose: 3000
        });
        localStorage.removeItem("apiKey");
        authStore.logout();
      } else {
        toast.error('Error downloading the invoice', {
          position: "top-right",
          autoClose: 3000
        });
      }
    } else {
      toast.error('Error downloading the invoice', {
        position: "top-right",
        autoClose: 3000
      });
    }
  }
};

const filterByPeriod = () => {
  fetchFactures();
};

const filterByEntreprise = () => {
  // For owners, this function is now a no-op since backend handles enterprise association
  // Only Admin can select enterprises
  if (authStore.user?.role === 'Admin') {
    fetchFactures();
  }
};

const filterByStatus = (status) => {
  statusFilter.value = status;
};

// Map numeric fulfillment status to enum string names
const getFulfillmentStatusName = (status) => {
  const statusMap = {
    1: t('adminPanel.invoicesAdmin.fulfillmentStatus.pending'),
    2: t('adminPanel.invoicesAdmin.fulfillmentStatus.confirmed'),
    3: t('adminPanel.invoicesAdmin.fulfillmentStatus.shipped'),
    4: t('adminPanel.invoicesAdmin.fulfillmentStatus.delivered'),
    5: t('adminPanel.invoicesAdmin.fulfillmentStatus.cancelled'),
    6: t('adminPanel.invoicesAdmin.fulfillmentStatus.returned')
  };
  
  return statusMap[status] || t('adminPanel.invoicesAdmin.fulfillmentStatus.pending');
};

const updateFulfillmentStatus = async () => {
  try {
    // First verify user is authorized as EntrepriseAdmin
    if (authStore.user?.role !== 'EntrepriseAdmin') {
      console.error(`User role is ${authStore.user?.role}, not EntrepriseAdmin`);
      toast.error('You do not have the necessary permissions to perform this action', toastOptions);
      return;
    }
    
    // Log debugging information
    console.log(`Updating status for invoice ${selectedFacture.value.factureId}`);
    
    // Get API key
    const apiKey = localStorage.getItem("apiKey");
    if (!apiKey) {
      console.error('No API key found in localStorage');
      toast.error('Session expired. Please log in again.', toastOptions);
      return;
    }

    // Create status mapping directly to match C# enum values
    const fulfillmentStatusMap = {
      1: 'Pending',
      2: 'Confirmed',
      3: 'Shipped',
      4: 'Delivered',
      5: 'Cancelled',
      6: 'Returned'
    };

    // Log the specific data we're about to send
    const statusValue = parseInt(selectedFulfillmentStatus.value);
    const statusName = fulfillmentStatusMap[statusValue];
    console.log(`Sending fulfillment status: ${statusValue} (${statusName})`);
    
    // Create a structured payload that matches exactly what the C# DTO expects
    // UpdateFulfillmentStatusDTO requires both FulfillmentStatus and Notes properties
    const response = await api.patch(
      `/facture/${selectedFacture.value.factureId}/fulfillment-status`,
      {
        "FulfillmentStatus": statusValue,
        "Notes": "" // Always include Notes, even if empty
      },
      {
        headers: {
          "X-API-Key": apiKey,
          "Content-Type": "application/json"
        }
      }
    );
    
    // Update the local display value
    const factureIndex = factures.value.findIndex(f => f.factureId === selectedFacture.value.factureId);
    if (factureIndex !== -1) {
      factures.value[factureIndex].fulfillmentStatusDisplay = response.data.fulfillmentStatusDisplay;
    }
    
    toast.success(`Delivery status updated: ${response.data.fulfillmentStatusDisplay}`, toastOptions);
  } catch (err) {
    console.error('Error updating fulfillment status:', err);
    toast.error('Error updating delivery status', toastOptions);
    
    // Reset to the previous value (refresh from server)
    await fetchFactures();
  } finally {
    closeFulfillmentModal();
  }
};

const showFulfillmentModal = (facture) => {
  selectedFacture.value = facture;
  selectedFulfillmentStatus.value = facture.fulfillmentStatus;
  showFulfillmentModalFlag.value = true;
};

const closeFulfillmentModal = () => {
  showFulfillmentModalFlag.value = false;
  selectedFacture.value = null;
  selectedFulfillmentStatus.value = null;
};

// Payment status can only be updated by the system or in the entreprise-bank-transfers view

const getPaymentStatusColor = (facture) => {
  if (facture.isPaid) return 'bg-green-400';
  return 'bg-yellow-400';
};

const getPaymentStatusClass = (facture) => {
  if (facture.isPaid) return 'bg-green-500 text-white border border-green-600';
  return 'bg-yellow-500 text-gray-900 border border-yellow-600';
};

const getStatusColor = (status) => {
  switch (parseInt(status)) {
    case 1: // Pending
      return 'bg-yellow-500 text-gray-900 border border-yellow-600';
    case 2: // Confirmed
      return 'bg-blue-500 text-white border border-blue-600';
    case 3: // Shipped
      return 'bg-purple-500 text-white border border-purple-600';
    case 4: // Delivered
      return 'bg-green-500 text-white border border-green-600';
    case 5: // Cancelled
      return 'bg-red-500 text-white border border-red-600';
    case 6: // Returned
      return 'bg-gray-500 text-white border border-gray-600';
    default:
      return 'bg-gray-500 text-white border border-gray-600';
  }
};

const getDateRangeForPeriod = (period) => {
  const endDate = new Date();
  let startDate;
  
  switch (period) {
    case 'today':
      startDate = new Date();
      startDate.setHours(0, 0, 0, 0);
      break;
    case 'week':
      startDate = new Date();
      startDate.setDate(startDate.getDate() - startDate.getDay());
      startDate.setHours(0, 0, 0, 0);
      break;
    case 'month':
      startDate = new Date();
      startDate.setDate(1);
      startDate.setHours(0, 0, 0, 0);
      break;
    case 'year':
      startDate = new Date();
      startDate.setMonth(0, 1);
      startDate.setHours(0, 0, 0, 0);
      break;
    default:
      startDate = new Date(0); // Beginning of time for "all"
  }
  
  return { startDate, endDate };
};

const formatDate = (dateString) => {
  if (!dateString) return 'Unknown date';
  
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('en-US', options);
};

const formatPrice = (price) => {
  if (!price) return '0.00 TND';
  
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'TND'
  }).format(price);
};

const canMarkAsPaid = (facture) => {
  // Only allow EntrepriseAdmins to mark as paid
  if (authStore.user?.role !== 'EntrepriseAdmin') return false;
  
  // Only unpaid invoices can be marked as paid
  if (facture.isPaid === true) return false;
  
  // Only Pay on Delivery / Cash on Delivery invoices can be marked as paid by EntrepriseAdmins
  const payLaterMethods = ['cod', 'cash_on_delivery', 'pay_later'];
  return payLaterMethods.includes(facture.paymentMethod?.toLowerCase());
};

const confirmMarkAsPaid = (facture) => {
  selectedFacture.value = facture;
  showPaymentModalFlag.value = true;
};

const markFactureAsPaid = async () => {
  try {
    // First verify user is authorized as EntrepriseAdmin
    if (authStore.user?.role !== 'EntrepriseAdmin') {
      console.error(`User role is ${authStore.user?.role}, not EntrepriseAdmin`);
      toast.error('You do not have the necessary permissions to perform this action', toastOptions);
      return;
    }
    
    // Log debugging information
    console.log(`Marking invoice ${selectedFacture.value.factureId} as paid`);
    
    // Get API key
    const apiKey = localStorage.getItem("apiKey");
    if (!apiKey) {
      console.error('No API key found in localStorage');
      toast.error('Session expired. Please log in again.', toastOptions);
      return;
    }

    // Create a structured payload that matches exactly what the C# DTO expects
    // MarkFactureAsPaidDTO requires only the factureId
    const response = await api.post(
      `/facture/${selectedFacture.value.factureId}/mark-as-paid`,
      {},
      {
        headers: {
          "X-API-Key": apiKey
        }
      }
    );
    
    // Update the local display value
    const factureIndex = factures.value.findIndex(f => f.factureId === selectedFacture.value.factureId);
    if (factureIndex !== -1) {
      factures.value[factureIndex].isPaid = true;
      factures.value[factureIndex].paymentStatus = 'paid';
      factures.value[factureIndex].paymentStatusDisplay = 'Paid';
    }
    
    toast.success(`Invoice marked as paid: ${selectedFacture.value.factureCode}`, toastOptions);
  } catch (err) {
    console.error('Error marking invoice as paid:', err);
    toast.error('Error updating invoice', toastOptions);
    
    // Reset to the previous value (refresh from server)
    await fetchFactures();
  } finally {
    closePaymentModal();
  }
};

const closePaymentModal = () => {
  showPaymentModalFlag.value = false;
  selectedFacture.value = null;
};

// Lifecycle hooks
onMounted(async () => {
  try {
    // Ensure user is authenticated
    if (!authStore.isAuthenticated) {
      console.error("User not authenticated in onMounted");
      error.value = 'Session expired. Please log in again.';
      toast.error('Session expired. Please log in again.', {
        position: "top-right",
        autoClose: 3000
      });
      router.push('/login');
      return;
    }

    // Verify user data is complete, refresh if needed
    if (!authStore.user?.role) {
      console.log("Refreshing user data...");
      try {
        await authStore.fetchUserData();
      } catch (err) {
        console.error("Failed to refresh user data:", err);
        error.value = 'Error loading user data.';
        return;
      }
    }

    // Verify user has appropriate role
    const role = authStore.user?.role;
    if (role !== 'Admin' && role !== 'EntrepriseAdmin' && !authStore.user?.isOwner) {
      console.error("User does not have permission to access invoices");
      error.value = 'You do not have the necessary permissions to access this page.';
      toast.error('You do not have the necessary permissions to access this page.', {
        position: "top-right",
        autoClose: 3000
      });
      router.push('/');
      return;
    }

    console.log("User authenticated as:", role);

    // Load enterprises for admin if needed
    if (role === 'Admin' && entreprises.value.length === 0) {
      await entrepriseStore.fetchEntreprises();
    }
    
    // Fetch invoices
    await fetchFactures();
  } catch (err) {
    console.error("Error in onMounted:", err);
    error.value = 'Error initializing the page.';
  }
});
</script>

<style scoped>
/* Add your component-specific styles here */
.custom-scrollbar::-webkit-scrollbar {
  width: 8px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: rgba(75, 85, 99, 0.2);
  border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(99, 102, 241, 0.6);
  border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(99, 102, 241, 0.8);
}

/* For Firefox */
.custom-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: rgba(99, 102, 241, 0.6) rgba(75, 85, 99, 0.2);
}
</style>