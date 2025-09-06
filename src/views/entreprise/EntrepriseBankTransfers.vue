<template>
  <AdminLayout>
    <div class="p-6">
      <div class="bg-gray-800 shadow-md border border-gray-700 rounded-lg p-6 max-w-6xl mx-auto">
        <h1 class="text-2xl font-bold mb-6 bg-gradient-to-r from-purple-500 to-indigo-500 bg-clip-text text-transparent">
          {{ $t('adminPanel.bankTransfers.title') }}
        </h1>
        
        <!-- Enterprise-specific message -->
        <div v-if="authStore.user?.role === 'EntrepriseAdmin' || authStore.user?.isOwner" class="mb-6 p-4 bg-blue-900 bg-opacity-30 border border-blue-700 rounded-lg">
          <div class="flex items-start">
            <font-awesome-icon :icon="['fas', 'university']" class="text-blue-400 mt-1 mr-3 text-lg" />
            <div>
              <h3 class="font-semibold text-blue-400">{{ $t('adminPanel.bankTransfers.paymentVerification') }}</h3>
              <p class="text-gray-300 text-sm mt-1">
                {{ $t('adminPanel.bankTransfers.paymentVerificationMessage') }}
              </p>
            </div>
          </div>
        </div>
        
        <!-- Stats Component -->
        <BankTransferStats :transfers="bankTransfers" />
        
        <!-- Filters -->
        <div class="mb-6 flex flex-col md:flex-row gap-4 justify-between">
          <div class="flex flex-col sm:flex-row gap-3">
            <div>
              <label for="status-filter" class="block text-sm font-medium text-gray-300 mb-1">{{ $t('adminPanel.bankTransfers.status') }}</label>
              <select 
                id="status-filter"
                v-model="statusFilter" 
                @change="filterTransfers"
                class="block w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-sm text-gray-200"
              >
                <option value="all">{{ $t('adminPanel.bankTransfers.allStatuses') }}</option>
                <option value="pending">{{ $t('adminPanel.bankTransfers.pending') }}</option>
                <option value="approved">{{ $t('adminPanel.bankTransfers.approved') }}</option>
                <option value="rejected">{{ $t('adminPanel.bankTransfers.rejected') }}</option>
              </select>
            </div>
            
            <div>
              <label for="date-filter" class="block text-sm font-medium text-gray-300 mb-1">{{ $t('adminPanel.bankTransfers.period') }}</label>
              <select 
                id="date-filter"
                v-model="dateFilter" 
                @change="filterTransfers"
                class="block w-full bg-gray-700 border border-gray-600 rounded-md py-2 px-3 text-sm text-gray-200"
              >
                <option value="all">{{ $t('adminPanel.bankTransfers.allPeriods') }}</option>
                <option value="today">{{ $t('adminPanel.bankTransfers.today') }}</option>
                <option value="week">{{ $t('adminPanel.bankTransfers.thisWeek') }}</option>
                <option value="month">{{ $t('adminPanel.bankTransfers.thisMonth') }}</option>
              </select>
            </div>
          </div>
          
          <div class="flex items-end">
            <button 
              @click="fetchBankTransfers"
              class="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition flex items-center gap-2"
            >
              <font-awesome-icon :icon="['fas', 'sync']" :class="{ 'animate-spin': loading }" />
              {{ $t('adminPanel.bankTransfers.refresh') }}
            </button>
          </div>
        </div>
        
        <!-- Loading State -->
        <div v-if="loading" class="bg-gray-800 rounded-xl shadow-md p-8 text-center">
          <div class="animate-spin rounded-full h-16 w-16 border-b-2 border-indigo-500 mx-auto"></div>
          <p class="text-gray-300 mt-4">{{ $t('adminPanel.bankTransfers.loading') }}</p>
        </div>
        
        <!-- Empty State -->
        <div v-else-if="filteredTransfers.length === 0" class="bg-gray-800 rounded-xl shadow-md p-8 text-center">
          <font-awesome-icon :icon="['fas', 'money-bill-transfer']" class="text-5xl text-gray-400 mb-3" />
          <h3 class="text-xl font-semibold text-gray-300 mb-2">{{ $t('adminPanel.bankTransfers.noTransfersFound') }}</h3>
          <p class="text-gray-500">
            {{ $t('adminPanel.bankTransfers.noTransfersMessage', { status: statusFilter === 'pending' ? $t('adminPanel.bankTransfers.pending').toLowerCase() : '' }) }}
          </p>
        </div>
        
        <!-- Transfers Table -->
        <div v-else class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-700">
              <tr>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">{{ $t('adminPanel.bankTransfers.client') }}</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">{{ $t('adminPanel.bankTransfers.invoice') }}</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">{{ $t('adminPanel.bankTransfers.amount') }}</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">{{ $t('adminPanel.bankTransfers.date') }}</th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">{{ $t('adminPanel.bankTransfers.status') }}</th>
                <th scope="col" class="px-6 py-3 text-right text-xs font-medium text-gray-300 uppercase tracking-wider">{{ $t('adminPanel.bankTransfers.actions') }}</th>
              </tr>
            </thead>
            <tbody class="bg-gray-800 divide-y divide-gray-200">
              <tr v-for="transfer in filteredTransfers" :key="transfer.id" :class="getRowClass(transfer)">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-medium text-gray-200">{{ transfer.clientName }}</div>
                  <div class="text-sm text-gray-400">{{ transfer.clientEmail }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-medium text-gray-200">{{ transfer.factureCode }}</div>
                  <div class="text-sm text-gray-400">{{ $t('adminPanel.bankTransfers.reference') }}: {{ transfer.reference }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm font-bold text-green-600">{{ formatPrice(transfer.amount) }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="text-sm text-gray-200">{{ formatDate(transfer.date) }}</div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full" 
                        :class="getStatusClass(transfer)">
                    {{ getStatusText(transfer) }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <div class="flex justify-end gap-2">
                    <button 
                      v-if="transfer.status === 'pending'"
                      @click="approveTransfer(transfer.id)" 
                      class="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition">
                      {{ $t('adminPanel.bankTransfers.approve') }}
                    </button>
                    <button 
                      v-if="transfer.status === 'pending'"
                      @click="showRejectConfirmation(transfer.id)" 
                      class="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition">
                      {{ $t('adminPanel.bankTransfers.reject') }}
                    </button>
                    <button 
                      @click="viewInvoice(transfer.factureId)" 
                      class="px-3 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition">
                      {{ $t('adminPanel.bankTransfers.viewInvoice') }}
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
    
    <!-- Reject Transfer Confirmation Dialog -->
    <ConfirmDialog
      v-model="showConfirmDialog"
      :title="$t('adminPanel.bankTransfers.rejectConfirmationTitle')"
      :message="confirmDialogMessage"
      :confirm-text="$t('adminPanel.bankTransfers.confirmReject')"
      :dangerous="true"
      @confirm="handleRejectConfirm"
      @cancel="handleRejectCancel"
    />
  </AdminLayout>
</template>

<script setup lang="ts">
import AdminLayout from '@/layouts/AdminLayout.vue';
import { ref, onMounted, computed } from 'vue';
import { useAuthStore } from '@/stores/authStore';
import { paymentService } from '@/services/paymentService';
import { api } from '@/services/api';
import { toast } from 'vue3-toastify';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { library } from '@fortawesome/fontawesome-svg-core';
import { 
  faSync, 
  faMoneyBillTransfer,
  faCheckCircle, 
  faTimesCircle, 
  faClock,
  faUniversity
} from '@fortawesome/free-solid-svg-icons';
import { useRouter } from 'vue-router';
import BankTransferStats from '@/components/BankTransferStats.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import { useI18n } from 'vue-i18n';

// Register FontAwesome icons
library.add(
  faSync, 
  faMoneyBillTransfer, 
  faCheckCircle, 
  faTimesCircle, 
  faClock,
  faUniversity
);

const router = useRouter();
const authStore = useAuthStore();
const { t, locale } = useI18n();

// Interface for bank transfer data
interface BankTransfer {
  id: string;
  factureId: string;
  factureCode: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  amount: number;
  reference: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected';
  entrepriseId: string;
  entrepriseName: string;
  notes?: string;
}

// State variables
const bankTransfers = ref<BankTransfer[]>([]);
const loading = ref(true);
const error = ref('');
const statusFilter = ref('pending');
const dateFilter = ref('all');

// Confirmation dialog state
const showConfirmDialog = ref(false);
const transferToRejectId = ref<string | null>(null);
const confirmDialogMessage = ref('');

// Fetch bank transfers from API
const fetchBankTransfers = async () => {
  loading.value = true;
  try {
    // Use the payment service to fetch transfers
    bankTransfers.value = await paymentService.getBankTransfers();
    console.log('Bank transfers fetched:', bankTransfers.value);
  } catch (err) {
    console.error('Error fetching bank transfers:', err);
    error.value = 'Error loading transfers';
    toast.error(t('adminPanel.bankTransfers.errorLoading'), {
      position: "top-right",
      autoClose: 3000
    });
  } finally {
    loading.value = false;
  }
};

// Filter transfers based on status and date
const filterTransfers = () => {
  console.log('Filtering transfers - Status:', statusFilter.value, 'Date:', dateFilter.value);
};

// Apply filters to transfers
const filteredTransfers = computed(() => {
  let result = [...bankTransfers.value];
  
  // Apply status filter
  if (statusFilter.value !== 'all') {
    result = result.filter(transfer => transfer.status === statusFilter.value);
  }
  
  // Apply date filter
  if (dateFilter.value !== 'all') {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    
    if (dateFilter.value === 'today') {
      result = result.filter(transfer => new Date(transfer.date) >= today);
    } else if (dateFilter.value === 'week') {
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      result = result.filter(transfer => new Date(transfer.date) >= weekStart);
    } else if (dateFilter.value === 'month') {
      const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      result = result.filter(transfer => new Date(transfer.date) >= monthStart);
    }
  }
  
  return result;
});

// Approve bank transfer
const approveTransfer = async (transferId: string) => {
  try {
    // Find the transfer details before approving
    const transferToApprove = bankTransfers.value.find(t => t.id === transferId);
    
    if (!transferToApprove) {
      toast.error(t('adminPanel.bankTransfers.transferNotFound'), {
        position: "top-right",
        autoClose: 3000
      });
      return;
    }
    
    const response = await paymentService.approveTransfer(transferId);
    
    // Check if this approval completed the entire order payment
    const allTransfersApproved = response?.allTransfersApproved || false;
    
    if (allTransfersApproved) {
      toast.success(t('adminPanel.bankTransfers.approveSuccessAll'), {
        position: "top-right",
        autoClose: 5000
      });
    } else {
      toast.success(t('adminPanel.bankTransfers.approveSuccess', { code: transferToApprove.factureCode }), {
        position: "top-right",
        autoClose: 5000
      });
    }
    
    // Update local state
    const index = bankTransfers.value.findIndex(transfer => transfer.id === transferId);
    if (index !== -1) {
      bankTransfers.value[index].status = 'approved';
    }
  } catch (err) {
    console.error('Error approving transfer:', err);
    toast.error(t('adminPanel.bankTransfers.approveError'), {
      position: "top-right",
      autoClose: 3000
    });
  }
};

// Show reject confirmation dialog
const showRejectConfirmation = (transferId: string) => {
  const transferToReject = bankTransfers.value.find(t => t.id === transferId);
  
  if (!transferToReject) {
    toast.error(t('adminPanel.bankTransfers.transferNotFound'), {
      position: "top-right",
      autoClose: 3000
    });
    return;
  }
  
  transferToRejectId.value = transferId;
  confirmDialogMessage.value = t('adminPanel.bankTransfers.rejectConfirmation', { 
    client: transferToReject.clientName, 
    invoice: transferToReject.factureCode 
  });
  showConfirmDialog.value = true;
};

// Handle reject confirmation
const handleRejectConfirm = async () => {
  if (!transferToRejectId.value) return;
  
  try {
    const response = await paymentService.rejectTransfer(transferToRejectId.value);
    
    // Check if this rejection canceled the entire order
    const orderCanceled = response?.orderCanceled || false;
    
    if (orderCanceled) {
      toast.success(t('adminPanel.bankTransfers.rejectSuccessAll'), {
        position: "top-right",
        autoClose: 5000
      });
    } else {
      const transferToReject = bankTransfers.value.find(t => t.id === transferToRejectId.value);
      toast.success(t('adminPanel.bankTransfers.rejectSuccess', { code: transferToReject?.factureCode }), {
        position: "top-right",
        autoClose: 5000
      });
    }
    
    // Update local state
    const index = bankTransfers.value.findIndex(transfer => transfer.id === transferToRejectId.value);
    if (index !== -1) {
      bankTransfers.value[index].status = 'rejected';
    }
  } catch (err) {
    console.error('Error rejecting transfer:', err);
    toast.error(t('adminPanel.bankTransfers.rejectError'), {
      position: "top-right",
      autoClose: 3000
    });
  }
};

// Handle reject cancel
const handleRejectCancel = () => {
  transferToRejectId.value = null;
};

// View invoice
const viewInvoice = async (factureId: string) => {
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
    
    toast.success(t('adminPanel.bankTransfers.invoiceOpened'), {
      position: "top-right",
      autoClose: 2000
    });
  } catch (err) {
    console.error('Error viewing PDF:', err);
    
    // Handle different error types
    if (err.response) {
      console.error('Response status:', err.response.status);
      
      if (err.response.status === 403) {
        toast.error(t('adminPanel.bankTransfers.accessDenied'), {
          position: "top-right",
          autoClose: 3000
        });
      } else if (err.response.status === 401) {
        toast.error(t('adminPanel.bankTransfers.sessionExpired'), {
          position: "top-right",
          autoClose: 3000
        });
        localStorage.removeItem("apiKey");
        authStore.logout();
      } else {
        toast.error(t('adminPanel.bankTransfers.invoiceError'), {
          position: "top-right",
          autoClose: 3000
        });
      }
    } else {
      toast.error(t('adminPanel.bankTransfers.invoiceError'), {
        position: "top-right",
        autoClose: 3000
      });
    }
  }
};

// Format price
const formatPrice = (price: number): string => {
  return new Intl.NumberFormat(locale.value === 'fr' ? 'fr-FR' : 'en-US', {
    style: 'currency',
    currency: 'TND'
  }).format(price);
};

// Format date
const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat(locale.value === 'fr' ? 'fr-FR' : 'en-US', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
};

// Get CSS class for status
const getStatusClass = (transfer: BankTransfer): string => {
  switch (transfer.status) {
    case 'approved':
      return 'bg-green-100 text-green-800';
    case 'rejected':
      return 'bg-red-100 text-red-800';
    case 'pending':
    default:
      return 'bg-yellow-100 text-yellow-800';
  }
};

// Get status text
const getStatusText = (transfer: BankTransfer): string => {
  switch (transfer.status) {
    case 'approved':
      return t('adminPanel.bankTransfers.approved');
    case 'rejected':
      return t('adminPanel.bankTransfers.rejected');
    case 'pending':
    default:
      return t('adminPanel.bankTransfers.pending');
  }
};

// Get row highlighting class
const getRowClass = (transfer: BankTransfer): string => {
  switch (transfer.status) {
    case 'approved':
      return 'bg-gray-800 border-l-4 border-green-500';
    case 'rejected':
      return 'bg-gray-800 border-l-4 border-red-500';
    case 'pending':
    default:
      return 'bg-gray-800 border-l-4 border-yellow-500';
  }
};

// Load data on component mount
onMounted(async () => {
  try {
    // Verify user has appropriate role
    const role = authStore.user?.role;
    if (role !== 'Admin' && role !== 'EntrepriseAdmin') {
      console.error("User does not have permission to access bank transfers");
      toast.error(t('adminPanel.bankTransfers.noPermission'), {
        position: "top-right",
        autoClose: 3000
      });
      router.push('/');
      return;
    }
    
    await fetchBankTransfers();
  } catch (err) {
    console.error("Error in onMounted:", err);
    error.value = 'Error initializing page.';
  }
});
</script>

<style scoped>
/* Gradient text support for all browsers */
.bg-clip-text {
  -webkit-background-clip: text;
  background-clip: text;
}
</style>