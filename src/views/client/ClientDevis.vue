<template>
  <div class="container mx-auto px-3 sm:px-4 py-4 sm:py-8">
    <div class="bg-white rounded-lg shadow-lg p-4 sm:p-6">
      <div class="mb-4 sm:mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <h1 class="text-xl sm:text-2xl font-bold text-gray-800">
          <font-awesome-icon :icon="['fas', 'file-contract']" class="mr-2 text-blue-500" />
          {{ $t('quotes.title') }}
        </h1>
        <div class="w-full sm:w-auto">
          <select 
            v-model="statusFilter" 
            class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm sm:text-base">
            <option value="all">{{ $t('quotes.allQuotes') }}</option>
            <option value="Pending">{{ $t('quotes.pending') }}</option>
            <option value="Accepted">{{ $t('quotes.accepted') }}</option>
            <option value="Rejected">{{ $t('quotes.rejected') }}</option>
          </select>
        </div>
      </div>

      <div v-if="loading" class="flex justify-center py-8 sm:py-12">
        <div class="loader"></div>
      </div>

      <div v-else-if="error" class="p-3 sm:p-4 text-red-500 bg-red-50 rounded-lg mb-4">
        <font-awesome-icon :icon="['fas', 'exclamation-circle']" class="mr-2" />
        {{ error }}
      </div>

      <div v-else-if="filteredDevis.length === 0" class="text-center py-8 sm:py-16">
        <font-awesome-icon :icon="['fas', 'file-contract']" class="text-4xl sm:text-5xl text-blue-400 mb-4" />
        <h2 class="text-xl sm:text-2xl font-semibold text-gray-700 mb-2">{{ $t('quotes.noQuotes') }}</h2>
        <p class="text-sm sm:text-base text-gray-600 mb-6">{{ $t('quotes.noQuotesMessage') }}</p>
      </div>

      <div v-else class="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="devis in filteredDevis" :key="devis.devisId" 
            class="bg-white rounded-lg shadow-md border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-200">
          
          <!-- Quote header with status badge -->
          <div class="flex justify-between items-center border-b border-gray-200 p-3 sm:p-4">
            <h3 class="font-medium text-blue-600 text-sm sm:text-base">{{ devis.devisCode || 'No Code' }}</h3>
            <span 
              class="px-2 py-1 text-xs rounded-full" 
              :class="getStatusClass(devis.status)">
              {{ $t(`quotes.${devis.status?.toLowerCase() || 'unknown'}`) }}
            </span>
          </div>
          
          <!-- Quote details -->
          <div class="p-3 sm:p-4">
            <div class="mb-3">
              <p class="text-xs sm:text-sm text-gray-500">{{ $t('quotes.from') }}</p>
              <p class="font-medium text-sm sm:text-base">{{ devis.entrepriseName || 'Unknown' }}</p>
            </div>
            
            <div class="mb-3">
              <p class="text-xs sm:text-sm text-gray-500">{{ $t('quotes.date') }}</p>
              <p class="text-sm sm:text-base">{{ devis.generatedAt ? formatDate(devis.generatedAt) : 'Unknown' }}</p>
            </div>
            
            <div class="mb-4">
              <p class="text-xs sm:text-sm text-gray-500">{{ $t('quotes.totalAmount') }}</p>
              <p class="font-bold text-blue-600 text-sm sm:text-base">{{ formatPrice(devis.totalAmount || 0) }}</p>
            </div>
            
            <div class="mb-4">
              <p class="text-xs sm:text-sm text-gray-500">{{ $t('quotes.products') }}</p>
              <p class="text-sm sm:text-base">{{ devis.items && devis.items.length ? devis.items.length : 0 }} {{ $t('quotes.items') }}</p>
            </div>
            
            <!-- Rejection reason if rejected -->
            <div v-if="devis.status === 'Rejected' && devis.rejectReason" class="mb-4 p-2 bg-red-50 text-red-800 text-xs sm:text-sm rounded">
              <p class="font-medium">{{ $t('quotes.rejectionReason') }}</p>
              <p>{{ devis.rejectReason }}</p>
            </div>
            
            <!-- Action buttons -->
            <div class="flex flex-wrap gap-2">
              <button @click="viewDevisDetails(devis.devisId)" 
                      class="flex-1 sm:flex-none px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center justify-center text-xs sm:text-sm">
                <font-awesome-icon :icon="['fas', 'eye']" class="mr-1.5" />
                {{ $t('quotes.viewDetails') }}
              </button>
              
              <button @click="downloadDevis(devis.devisId)" 
                      class="flex-1 sm:flex-none px-3 py-2 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition flex items-center justify-center text-xs sm:text-sm">
                <font-awesome-icon :icon="['fas', 'download']" class="mr-1.5" />
                {{ $t('quotes.download') }}
              </button>
              
              <!-- Accept/Reject buttons for pending quotes -->
              <template v-if="devis.status === 'Pending'">
                <button @click="acceptDevis(devis)" 
                        class="flex-1 sm:flex-none px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center justify-center text-xs sm:text-sm">
                  <font-awesome-icon :icon="['fas', 'check']" class="mr-1.5" />
                  {{ $t('quotes.accept') }}
                </button>
                
                <button @click="showRejectDialog(devis)" 
                        class="flex-1 sm:flex-none px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center justify-center text-xs sm:text-sm">
                  <font-awesome-icon :icon="['fas', 'times']" class="mr-1.5" />
                  {{ $t('quotes.reject') }}
                </button>
              </template>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Reject Quote Modal -->
    <div v-if="showRejectModal" class="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50 p-4">
      <div class="bg-white rounded-lg shadow-xl max-w-md w-full p-4 sm:p-6">
        <h2 class="text-lg sm:text-xl font-bold mb-4 text-gray-800">{{ $t('quotes.rejectQuote') }}</h2>
        <p class="mb-4 text-sm sm:text-base">{{ $t('quotes.rejectConfirmation') }}</p>
        
        <textarea 
          v-model="rejectReason" 
          class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 mb-4 text-sm sm:text-base"
          rows="3"
          :placeholder="$t('quotes.rejectReasonPlaceholder')">
        </textarea>
        
        <div class="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3">
          <button @click="cancelReject" class="w-full sm:w-auto px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 text-sm sm:text-base">
            {{ $t('common.cancel') }}
          </button>
          <button @click="rejectDevis" 
                  :disabled="processing"
                  class="w-full sm:w-auto px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base">
            {{ processing ? $t('quotes.processing') : $t('quotes.rejectQuote') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { devisService } from '@/services/devisService';
import { useRouter } from 'vue-router';
import { toast } from 'vue3-toastify';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { library } from '@fortawesome/fontawesome-svg-core';
import { 
  faFileContract, 
  faEye, 
  faDownload, 
  faCheck, 
  faTimes,
  faExclamationCircle
} from '@fortawesome/free-solid-svg-icons';
import { useI18n } from 'vue-i18n';

// Register FontAwesome icons
library.add(
  faFileContract, 
  faEye, 
  faDownload, 
  faCheck, 
  faTimes,
  faExclamationCircle
);

const router = useRouter();
const { t } = useI18n();

// Reactive state
const devis = ref([]);
const loading = ref(true);
const error = ref(null);
const statusFilter = ref('all');
const showAcceptModal = ref(false);
const showRejectModal = ref(false);
const selectedDevis = ref(null);
const rejectReason = ref('');
const processing = ref(false);

// Computed
const filteredDevis = computed(() => {
  if (!Array.isArray(devis.value)) return [];
  
  const valid = devis.value.filter(d =>
    d && d.devisCode && d.entrepriseName && d.generatedAt && d.items?.length > 0
  );
  return statusFilter.value === 'all'
    ? valid
    : valid.filter(d => d.status === statusFilter.value);
});

// Methods
const fetchDevis = async () => {
  try {
    loading.value = true;
    error.value = null;
    
    console.log('Fetching client quotes...');
    const response = await devisService.getClientDevis();
    console.log('Client quotes API response:', response);
    
    // Handle both response formats: array or object with quotes property
    const quotes = Array.isArray(response?.quotes) ? response.quotes : 
                   Array.isArray(response) ? response : [];
    
    // Extract any debug info if available
    if (response && typeof response === 'object' && !Array.isArray(response)) {
      console.log('Debug info from server:', {
        userId: response.userId,
        userRole: response.userRole,
        quotesFound: response.quotesFound
      });
    }
    
    // Filter out invalid entries
    const validQuotes = quotes.filter(q => q && q.devisCode && q.generatedAt);
    console.log(`Found ${validQuotes.length} valid quotes out of ${quotes.length} total`);
    
    devis.value = validQuotes;
    
  } catch (err) {
    console.error('Error fetching quotes:', err);
    console.error('Error details:', err.response?.data || err.message);
    error.value = t('quotes.failedToLoad');
    
    toast.error(t('quotes.failedToLoad'), {
      position: 'top-right',
      autoClose: 3000
    });
  } finally {
    loading.value = false;
  }
};

const viewDevisDetails = (devisId) => {
  router.push(`/quotes/${devisId}`);
};

const downloadDevis = async (devisId) => {
  try {
    await devisService.downloadDevis(devisId, true);
    
    toast.success('Quote downloaded successfully', {
      position: 'top-right',
      autoClose: 2000
    });
  } catch (err) {
    console.error('Error downloading quote:', err);
    
    toast.error('Failed to download quote', {
      position: 'top-right',
      autoClose: 3000
    });
  }
};

const showAcceptDialog = (devis) => {
  selectedDevis.value = devis;
  showAcceptModal.value = true;
};

const showRejectDialog = (devis) => {
  selectedDevis.value = devis;
  rejectReason.value = '';
  showRejectModal.value = true;
};

const cancelAccept = () => {
  selectedDevis.value = null;
  showAcceptModal.value = false;
};

const cancelReject = () => {
  selectedDevis.value = null;
  rejectReason.value = '';
  showRejectModal.value = false;
};

const acceptDevis = async (devisItem) => {
  const targetDevis = devisItem || selectedDevis.value;
  if (!targetDevis) return;
  
  try {
    processing.value = true;
    
    await devisService.updateDevisStatus(targetDevis.devisId, {
      status: 'Accepted',
      rejectReason: ''
    });
    
    // Update local state
    const index = devis.value.findIndex(d => d.devisId === targetDevis.devisId);
    if (index !== -1) {
      devis.value[index].status = 'Accepted';
    }
    
    toast.success('Quote accepted! Redirecting to payment...', {
      position: 'top-right',
      autoClose: 2000
    });
    
    showAcceptModal.value = false;
    
    // Store the devis data for the payment page
    const devisForPayment = targetDevis;
    selectedDevis.value = null;
    
    // Redirect to payment page with the quote ID
    setTimeout(() => {
      router.push({
        name: 'payment',
        query: { 
          devisId: devisForPayment.devisId,
          amount: devisForPayment.totalAmount,
          reference: devisForPayment.devisCode
        }
      });
    }, 1500); // Short delay to allow the toast to be seen
  } catch (err) {
    console.error('Error accepting quote:', err);
    
    toast.error('Failed to accept quote', {
      position: 'top-right',
      autoClose: 3000
    });
    selectedDevis.value = null;
  } finally {
    processing.value = false;
  }
};

const rejectDevis = async () => {
  if (!selectedDevis.value) return;
  
  try {
    processing.value = true;
    
    await devisService.updateDevisStatus(selectedDevis.value.devisId, {
      status: 'Rejected',
      rejectReason: rejectReason.value
    });
    
    // Update local state
    const index = devis.value.findIndex(d => d.devisId === selectedDevis.value.devisId);
    if (index !== -1) {
      devis.value[index].status = 'Rejected';
      devis.value[index].rejectReason = rejectReason.value;
    }
    
    toast.success('Quote rejected', {
      position: 'top-right',
      autoClose: 2000
    });
    
    showRejectModal.value = false;
    selectedDevis.value = null;
    rejectReason.value = '';
  } catch (err) {
    console.error('Error rejecting quote:', err);
    
    toast.error('Failed to reject quote', {
      position: 'top-right',
      autoClose: 3000
    });
  } finally {
    processing.value = false;
  }
};

const getStatusClass = (status) => {
  switch (status) {
    case 'Pending':
      return 'bg-yellow-100 text-yellow-800';
    case 'Accepted':
      return 'bg-green-100 text-green-800';
    case 'Rejected':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString();
};

const formatPrice = (price) => {
  return new Intl.NumberFormat('fr-TN', {
    style: 'currency',
    currency: 'TND'
  }).format(price);
};

// Lifecycle hooks
onMounted(() => {
  fetchDevis();
});
</script>

<style scoped>
.loader {
  border: 3px solid #f3f3f3;
  border-top: 3px solid #3498db;
  border-radius: 50%;
  width: 30px;
  height: 30px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
</style> 