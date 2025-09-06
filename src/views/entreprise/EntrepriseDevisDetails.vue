<template>
  <AdminLayout>
    <div class="container mx-auto px-4 py-8">
      <div class="bg-gray-800 rounded-lg shadow-lg p-6 border border-gray-700">
        <!-- Back button -->
        <div class="mb-6">
          <button @click="router.back()" class="text-indigo-400 hover:text-indigo-300 flex items-center">
            <font-awesome-icon :icon="['fas', 'arrow-left']" class="mr-2" />
            {{ $t('adminPanel.quotes.backToQuotes') }}
          </button>
        </div>

        <div v-if="loading" class="flex justify-center py-12">
          <div class="loader"></div>
        </div>

        <div v-else-if="error" class="p-4 text-red-400 bg-red-900 bg-opacity-30 rounded-lg mb-4 border border-red-800">
          <font-awesome-icon :icon="['fas', 'exclamation-circle']" class="mr-2" />
          {{ error }}
        </div>

        <div v-else-if="!devis" class="text-center py-16">
          <h2 class="text-2xl font-semibold text-gray-300 mb-2">{{ $t('adminPanel.quotes.quoteNotFound') }}</h2>
          <p class="text-gray-400 mb-6">{{ $t('adminPanel.quotes.quoteNotFoundMessage') }}</p>
        </div>

        <div v-else>
          <!-- Quote Header -->
          <div class="flex flex-col md:flex-row md:justify-between md:items-center mb-6">
            <div>
              <h1 class="text-2xl font-bold text-gray-200 mb-2">{{ $t('adminPanel.quotes.quoteTitle') }}: {{ devis.devisCode }}</h1>
              <p class="text-gray-400">{{ $t('adminPanel.quotes.generatedOn') }} {{ formatDate(devis.generatedAt) }}</p>
            </div>
            <div class="mt-4 md:mt-0">
              <span class="px-3 py-1 text-sm rounded-full" :class="getStatusClass(devis.status)">
                {{ devis.status }}
              </span>
            </div>
          </div>

          <!-- Client and Company Info -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div class="bg-gray-700 p-4 rounded-lg border border-gray-600">
              <h3 class="font-bold text-gray-200 mb-2">{{ $t('adminPanel.quotes.clientInformation') }}</h3>
              <p><span class="text-gray-400">{{ $t('adminPanel.quotes.name') }}:</span> <span class="text-gray-200">{{ devis.clientName || 'N/A' }}</span></p>
              <p><span class="text-gray-400">{{ $t('adminPanel.quotes.email') }}:</span> <span class="text-gray-200">{{ devis.clientEmail || 'N/A' }}</span></p>
            </div>

            <div class="bg-gray-700 p-4 rounded-lg border border-gray-600">
              <h3 class="font-bold text-gray-200 mb-2">{{ $t('adminPanel.quotes.companyInformation') }}</h3>
              <p><span class="text-gray-400">{{ $t('adminPanel.quotes.name') }}:</span> <span class="text-gray-200">{{ devis.entrepriseName || 'N/A' }}</span></p>
            </div>
          </div>

          <!-- Products Table -->
          <h3 class="font-bold text-gray-200 mb-4">{{ $t('adminPanel.quotes.products') }}</h3>
          <div class="overflow-x-auto">
            <table class="w-full border-collapse mb-6">
              <thead>
                <tr class="bg-gray-800">
                  <th class="p-3 text-left text-gray-300">{{ $t('adminPanel.quotes.product') }}</th>
                  <th class="p-3 text-right text-gray-300">{{ $t('adminPanel.quotes.unitPrice') }}</th>
                  <th class="p-3 text-right text-gray-300">{{ $t('adminPanel.quotes.quantity') }}</th>
                  <th class="p-3 text-right text-gray-300">{{ $t('adminPanel.quotes.total') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in devis.items" :key="item.devisItemId" class="border-b border-gray-700 hover:bg-gray-700">
                  <td class="p-3">
                    <div class="flex items-center">
                      <img v-if="item.productImageUrl" 
                           :src="item.productImageUrl" 
                           :alt="item.productName" 
                           class="w-12 h-12 object-cover rounded-md mr-3" />
                      <span class="text-gray-200">{{ item.productName }}</span>
                    </div>
                  </td>
                  <td class="p-3 text-right text-gray-200">{{ formatPrice(item.unitPrice) }}</td>
                  <td class="p-3 text-right text-gray-200">{{ item.quantity }}</td>
                  <td class="p-3 text-right font-medium text-indigo-300">{{ formatPrice(item.totalPrice) }}</td>
                </tr>
              </tbody>
              <tfoot>
                <tr class="bg-gray-900">
                  <td colspan="3" class="p-3 text-right font-bold text-gray-300">{{ $t('adminPanel.quotes.total') }}:</td>
                  <td class="p-3 text-right font-bold text-indigo-300">{{ formatPrice(devis.totalAmount) }}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <!-- Additional Information -->
          <div v-if="devis.status === 'Rejected' && devis.rejectReason" class="mb-6 p-4 bg-red-900 bg-opacity-20 rounded-lg border border-red-800">
            <h3 class="font-bold text-red-400 mb-2">{{ $t('adminPanel.quotes.rejectionReason') }}</h3>
            <p class="text-gray-300">{{ devis.rejectReason }}</p>
          </div>

          <!-- Actions -->
          <div class="flex flex-wrap gap-3 mt-8">
            <button @click="downloadDevis(devis.devisId)" 
                    class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition flex items-center">
              <font-awesome-icon :icon="['fas', 'download']" class="mr-2" />
              {{ $t('adminPanel.quotes.downloadPdf') }}
            </button>
            
            <button v-if="devis.status === 'Pending'" 
                    @click="confirmDeleteDevis(devis)" 
                    class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition flex items-center">
              <font-awesome-icon :icon="['fas', 'trash']" class="mr-2" />
              {{ $t('adminPanel.quotes.deleteQuote') }}
            </button>
          </div>
        </div>
      </div>
      
      <!-- Delete Confirmation Modal -->
      <div v-if="showDeleteModal" class="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50 p-4">
        <div class="bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6 border border-gray-700">
          <h3 class="text-xl font-bold text-gray-200 mb-4">{{ $t('adminPanel.quotes.confirmDeletion') }}</h3>
          <p class="text-gray-300 mb-6">{{ $t('adminPanel.quotes.deleteConfirmation') }}</p>
          
          <div class="flex justify-end">
            <button 
              @click="showDeleteModal = false"
              class="px-4 py-2 bg-gray-700 text-gray-300 rounded hover:bg-gray-600 mr-3">
              {{ $t('common.cancel') }}
            </button>
            <button 
              @click="deleteDevis"
              :disabled="deleting"
              class="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50">
              {{ deleting ? $t('adminPanel.quotes.deleting') : $t('adminPanel.quotes.delete') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { devisService } from '@/services/devisService';
import { useRouter, useRoute } from 'vue-router';
import { toast } from 'vue3-toastify';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { library } from '@fortawesome/fontawesome-svg-core';
import AdminLayout from '@/layouts/AdminLayout.vue';
import { 
  faFileContract, 
  faEye, 
  faDownload, 
  faTrash,
  faArrowLeft,
  faExclamationCircle
} from '@fortawesome/free-solid-svg-icons';

// Register FontAwesome icons
library.add(
  faFileContract, 
  faEye, 
  faDownload, 
  faTrash,
  faArrowLeft,
  faExclamationCircle
);

const router = useRouter();
const route = useRoute();
const devisId = route.params.devisId;

// Reactive state
const devis = ref(null);
const loading = ref(true);
const error = ref(null);
const showDeleteModal = ref(false);
const deleting = ref(false);

// Methods
const fetchDevis = async () => {
  try {
    loading.value = true;
    error.value = null;
    
    console.log(`Fetching quote details for ID: ${devisId}`);
    const response = await devisService.getDevisById(devisId);
    console.log('Received quote data:', response);
    console.log('Client data in response:', {
      clientId: response.clientId,
      clientName: response.clientName,
      clientEmail: response.clientEmail
    });
    
    // Check if response contains items with valid prices
    if (response) {
      // Handle case where items might not be an array
      if (response.items) {
        console.log('Original quote items:', response.items);
        
        // Check if items is actually an array
        if (Array.isArray(response.items)) {
          // Ensure all items have numeric prices
          response.items = response.items.map(item => ({
            ...item,
            unitPrice: item.unitPrice != null ? Number(item.unitPrice) : 0,
            totalPrice: item.totalPrice != null ? Number(item.totalPrice) : 0
          }));
        } else if (typeof response.items === 'object') {
          // If items is an object but not an array, convert it to array
          console.warn('Items is an object but not an array, converting:', response.items);
          
          // See if it has a $values property (common in .NET responses)
          if (response.items.$values && Array.isArray(response.items.$values)) {
            response.items = response.items.$values.map(item => ({
              ...item,
              unitPrice: item.unitPrice != null ? Number(item.unitPrice) : 0,
              totalPrice: item.totalPrice != null ? Number(item.totalPrice) : 0
            }));
          } else {
            // Last resort - create an array from object values if possible
            const itemValues = Object.values(response.items).filter(i => i && typeof i === 'object');
            if (itemValues.length > 0) {
              response.items = itemValues.map(item => ({
                ...item,
                unitPrice: item.unitPrice != null ? Number(item.unitPrice) : 0,
                totalPrice: item.totalPrice != null ? Number(item.totalPrice) : 0
              }));
            } else {
              // If we can't convert it, initialize as empty array
              console.error('Could not convert items to array:', response.items);
              response.items = [];
            }
          }
        } else {
          // If items is neither an array nor an object, initialize as empty array
          console.error('Items has unexpected type:', typeof response.items);
          response.items = [];
        }
      } else {
        // Initialize items as empty array if missing
        console.warn('Response missing items array:', response);
        response.items = [];
      }
      
      // Ensure totalAmount is a number
      response.totalAmount = response.totalAmount != null ? Number(response.totalAmount) : 0;
    } else {
      console.error('Response is null or undefined');
      error.value = 'Failed to load quote details. Invalid response from server.';
      return;
    }
    
    devis.value = response;
    
    // Log the final client data that will be displayed
    console.log('Final client data for display:', {
      name: devis.value.clientName || 'N/A',
      email: devis.value.clientEmail || 'N/A'
    });
    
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
    // Pass the devis code for the filename
    await devisService.downloadDevis(devisId, true, devis.value?.devisCode);
    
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

const confirmDeleteDevis = (devisObj) => {
  showDeleteModal.value = true;
};

const deleteDevis = async () => {
  try {
    deleting.value = true;
    
    await devisService.deleteDevis(devisId);
    
    toast.success('Quote deleted successfully', {
      position: 'top-right',
      autoClose: 2000
    });
    
    // Redirect back to quotes list
    router.push('/enterprise/quotes');
  } catch (err) {
    console.error('Error deleting quote:', err);
    
    toast.error('Failed to delete quote', {
      position: 'top-right',
      autoClose: 3000
    });
  } finally {
    deleting.value = false;
    showDeleteModal.value = false;
  }
};

const getStatusClass = (status) => {
  switch (status) {
    case 'Pending':
      return 'bg-yellow-800 text-yellow-200';
    case 'Accepted':
      return 'bg-green-800 text-green-200';
    case 'Rejected':
      return 'bg-red-800 text-red-200';
    default:
      return 'bg-gray-700 text-gray-300';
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
  border: 3px solid #1f2937;
  border-top: 3px solid #6366f1;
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