<template>
  <div class="container mx-auto px-3 sm:px-4 py-4 sm:py-8">
    <div class="bg-white rounded-lg shadow-lg p-4 sm:p-6">
      <!-- Back button -->
      <div class="mb-4 sm:mb-6">
        <button @click="router.back()" class="text-blue-600 hover:text-blue-800 flex items-center text-sm sm:text-base">
          <font-awesome-icon :icon="['fas', 'arrow-left']" class="mr-2" />
          Back to Quotes
        </button>
      </div>

      <div v-if="loading" class="flex justify-center py-8 sm:py-12">
        <div class="loader"></div>
      </div>

      <div v-else-if="error" class="p-3 sm:p-4 text-red-500 bg-red-50 rounded-lg mb-4">
        <font-awesome-icon :icon="['fas', 'exclamation-circle']" class="mr-2" />
        {{ error }}
      </div>

      <div v-else-if="!devis" class="text-center py-8 sm:py-16">
        <h2 class="text-xl sm:text-2xl font-semibold text-gray-700 mb-2">Quote Not Found</h2>
        <p class="text-sm sm:text-base text-gray-600 mb-6">The quote you're looking for doesn't exist or you don't have permission to view it.</p>
      </div>

      <div v-else>
        <!-- Quote Header -->
        <div class="flex flex-col md:flex-row md:justify-between md:items-center mb-4 sm:mb-6">
          <div>
            <h1 class="text-xl sm:text-2xl font-bold text-gray-800 mb-2">Quote: {{ devis.devisCode }}</h1>
            <p class="text-sm sm:text-base text-gray-600">Generated on {{ formatDate(devis.generatedAt) }}</p>
          </div>
          <div class="mt-4 md:mt-0">
            <span class="px-3 py-1 text-xs sm:text-sm rounded-full" :class="getStatusClass(devis.status)">
              {{ devis.status }}
            </span>
          </div>
        </div>

        <!-- Quote Details -->
        <div class="bg-gray-50 rounded-lg p-4 sm:p-6 mb-4 sm:mb-6">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <h3 class="text-sm sm:text-base font-semibold text-gray-700 mb-2">From</h3>
              <p class="text-sm sm:text-base">{{ devis.entrepriseName || 'Unknown' }}</p>
            </div>
            <div>
              <h3 class="text-sm sm:text-base font-semibold text-gray-700 mb-2">Total Amount</h3>
              <p class="text-lg sm:text-xl font-bold text-blue-600">{{ formatPrice(devis.totalAmount || 0) }}</p>
            </div>
          </div>
        </div>

        <!-- Products List -->
        <div class="mb-4 sm:mb-6">
          <h3 class="text-lg sm:text-xl font-semibold text-gray-800 mb-3 sm:mb-4">Products</h3>
          <div class="overflow-x-auto">
            <table class="min-w-full divide-y divide-gray-200">
              <thead class="bg-gray-50">
                <tr>
                  <th class="px-3 sm:px-4 py-2 sm:py-3 text-left text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">Product</th>
                  <th class="px-3 sm:px-4 py-2 sm:py-3 text-right text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">Price</th>
                  <th class="px-3 sm:px-4 py-2 sm:py-3 text-right text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                  <th class="px-3 sm:px-4 py-2 sm:py-3 text-right text-xs sm:text-sm font-medium text-gray-500 uppercase tracking-wider">Total</th>
                </tr>
              </thead>
              <tbody class="bg-white divide-y divide-gray-200">
                <tr v-for="item in devis.items" :key="item.productId" class="hover:bg-gray-50">
                  <td class="px-3 sm:px-4 py-2 sm:py-3 whitespace-nowrap">
                    <div class="flex items-center">
                      <img 
                        v-if="item.imageUrl"
                        :src="item.imageUrl" 
                        :alt="item.productName"
                        class="w-10 h-10 object-cover rounded-md mr-2" />
                      <div>
                        <p class="text-sm sm:text-base font-medium text-gray-900">{{ item.productName }}</p>
                        <p v-if="item.reference" class="text-xs sm:text-sm text-gray-500">Ref: {{ item.reference }}</p>
                      </div>
                    </div>
                  </td>
                  <td class="px-3 sm:px-4 py-2 sm:py-3 text-right text-sm sm:text-base">{{ formatPrice(item.unitPrice) }}</td>
                  <td class="px-3 sm:px-4 py-2 sm:py-3 text-right text-sm sm:text-base">{{ item.quantity }}</td>
                  <td class="px-3 sm:px-4 py-2 sm:py-3 text-right text-sm sm:text-base font-medium">{{ formatPrice(item.totalPrice) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Rejection reason if rejected -->
        <div v-if="devis.status === 'Rejected' && devis.rejectReason" class="mb-4 sm:mb-6 p-3 sm:p-4 bg-red-50 text-red-800 rounded-lg">
          <h3 class="text-sm sm:text-base font-semibold mb-2">Reason for rejection:</h3>
          <p class="text-sm sm:text-base">{{ devis.rejectReason }}</p>
        </div>

        <!-- Actions for pending quotes -->
        <div v-if="devis.status === 'Pending'" class="flex flex-wrap gap-2 sm:gap-3 mt-4 sm:mt-6">
          <button @click="acceptQuote" 
                  class="flex-1 sm:flex-none px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center justify-center text-sm sm:text-base">
            <font-awesome-icon :icon="['fas', 'check']" class="mr-2" />
            Accept Quote
          </button>
          
          <button @click="showRejectDialog" 
                  class="flex-1 sm:flex-none px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center justify-center text-sm sm:text-base">
            <font-awesome-icon :icon="['fas', 'times']" class="mr-2" />
            Reject Quote
          </button>
        </div>
        
        <!-- Default actions -->
        <div class="flex flex-wrap gap-2 sm:gap-3 mt-4 sm:mt-6">
          <button @click="downloadDevis(devis.devisId)" 
                  class="flex-1 sm:flex-none px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center justify-center text-sm sm:text-base">
            <font-awesome-icon :icon="['fas', 'download']" class="mr-2" />
            Download PDF
          </button>
        </div>
      </div>
    </div>
    
    <!-- Reject Quote Modal -->
    <div v-if="showRejectModal" class="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50 p-4">
      <div class="bg-white rounded-lg shadow-xl max-w-md w-full p-4 sm:p-6">
        <h2 class="text-lg sm:text-xl font-bold mb-4 text-gray-800">Reject Quote</h2>
        <p class="mb-4 text-sm sm:text-base">Please provide a reason for rejecting this quote:</p>
        
        <textarea 
          v-model="rejectReason" 
          class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 mb-4 text-sm sm:text-base"
          rows="3"
          placeholder="Reason for rejection (optional)">
        </textarea>
        
        <div class="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3">
          <button @click="cancelReject" class="w-full sm:w-auto px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 text-sm sm:text-base">
            Cancel
          </button>
          <button @click="rejectQuote" 
                  :disabled="processing"
                  class="w-full sm:w-auto px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base">
            {{ processing ? 'Processing...' : 'Reject Quote' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { devisService } from '@/services/devisService';
import { useRouter, useRoute } from 'vue-router';
import { toast } from 'vue3-toastify';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { library } from '@fortawesome/fontawesome-svg-core';
import { 
  faFileContract, 
  faEye, 
  faDownload, 
  faTrash,
  faArrowLeft,
  faExclamationCircle,
  faCheck,
  faTimes
} from '@fortawesome/free-solid-svg-icons';

// Register FontAwesome icons
library.add(
  faFileContract, 
  faEye, 
  faDownload, 
  faTrash,
  faArrowLeft,
  faExclamationCircle,
  faCheck,
  faTimes
);

const router = useRouter();
const route = useRoute();
const devisId = route.params.devisId;

// Reactive state
const devis = ref(null);
const loading = ref(true);
const error = ref(null);
const showRejectModal = ref(false);
const rejectReason = ref('');
const processing = ref(false);

// Methods
const fetchDevis = async () => {
  try {
    loading.value = true;
    error.value = null;
    
    console.log(`Fetching quote details for ID: ${devisId}`);
    const response = await devisService.getDevisById(devisId);
    console.log('Received quote data:', response);
    
    // Ensure we're working with valid data
    if (response) {
      // Ensure all items have numeric prices
      if (response.items && Array.isArray(response.items)) {
        response.items = response.items.map(item => ({
          ...item,
          unitPrice: item.unitPrice != null ? Number(item.unitPrice) : 0,
          totalPrice: item.totalPrice != null ? Number(item.totalPrice) : 0,
          quantity: item.quantity != null ? Number(item.quantity) : 0
        }));
      } else {
        // Initialize empty items array if missing
        response.items = [];
      }
      
      // Ensure totalAmount is a number
      response.totalAmount = response.totalAmount != null ? Number(response.totalAmount) : 0;
    }
    
    devis.value = response;
    
  } catch (err) {
    console.error('Error fetching quote details:', err);
    error.value = 'Failed to load quote details. Please try again later.';
    
    toast.error('Failed to load quote details', {
      position: 'top-right',
      autoClose: 3000
    });
  } finally {
    loading.value = false;
  }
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

const showRejectDialog = () => {
  rejectReason.value = '';
  showRejectModal.value = true;
};

const cancelReject = () => {
  rejectReason.value = '';
  showRejectModal.value = false;
};

const acceptQuote = async () => {
  if (!devis.value) return;
  
  try {
    processing.value = true;
    
    await devisService.updateDevisStatus(devis.value.devisId, {
      status: 'Accepted',
      rejectReason: ''
    });
    
    // Update local state
    devis.value.status = 'Accepted';
    
    toast.success('Quote accepted! Redirecting to payment...', {
      position: 'top-right',
      autoClose: 2000
    });
    
    // Redirect to payment page with the quote ID
    setTimeout(() => {
      router.push({
        name: 'payment',
        query: { 
          devisId: devis.value.devisId,
          amount: devis.value.totalAmount,
          reference: devis.value.devisCode
        }
      });
    }, 1500); // Short delay to allow the toast to be seen
  } catch (err) {
    console.error('Error accepting quote:', err);
    
    toast.error('Failed to accept quote', {
      position: 'top-right',
      autoClose: 3000
    });
  } finally {
    processing.value = false;
  }
};

const rejectQuote = async () => {
  if (!devis.value) return;
  
  try {
    processing.value = true;
    
    await devisService.updateDevisStatus(devis.value.devisId, {
      status: 'Rejected',
      rejectReason: rejectReason.value
    });
    
    // Update local state
    devis.value.status = 'Rejected';
    devis.value.rejectReason = rejectReason.value;
    
    toast.success('Quote rejected', {
      position: 'top-right',
      autoClose: 2000
    });
    
    showRejectModal.value = false;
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
  // Handle invalid price values
  if (price === null || price === undefined || isNaN(Number(price))) {
    return '0 TND';
  }
  
  // Convert to number to ensure proper formatting
  const numericPrice = Number(price);
  
  return new Intl.NumberFormat('fr-TN', {
    style: 'currency',
    currency: 'TND'
  }).format(numericPrice);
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