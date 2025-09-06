<template>
  <AdminLayout>
    <div class="container mx-auto px-4 py-8">
      <div class="bg-gray-800 rounded-lg shadow-lg border border-gray-700 p-6">
        <div class="mb-6 flex justify-between items-center">
          <h1 class="text-2xl font-bold bg-gradient-to-r from-purple-500 to-indigo-500 bg-clip-text text-transparent">
            <font-awesome-icon :icon="['fas', 'file-contract']" class="mr-2 text-indigo-400" />
            {{ $t('adminPanel.quotes.manageQuotes') }}
          </h1>
          <button @click="showCreateQuoteModal = true" 
                  class="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition flex items-center">
            <font-awesome-icon :icon="['fas', 'plus']" class="mr-2" />
            {{ $t('adminPanel.quotes.createNewQuote') }}
          </button>
        </div>

        <div class="mb-6 flex flex-wrap gap-4">
          <div class="flex-1 min-w-[250px]">
            <select 
              v-model="statusFilter" 
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-200">
              <option value="all">{{ $t('adminPanel.quotes.allStatuses') }}</option>
              <option value="Pending">{{ $t('adminPanel.quotes.pending') }}</option>
              <option value="Accepted">{{ $t('adminPanel.quotes.accepted') }}</option>
              <option value="Rejected">{{ $t('adminPanel.quotes.rejected') }}</option>
            </select>
          </div>
          <div class="flex-1 min-w-[250px]">
            <input 
              v-model="searchQuery" 
              type="text" 
              :placeholder="$t('adminPanel.quotes.searchPlaceholder')" 
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-200" />
          </div>
        </div>

        <div v-if="loading" class="flex justify-center py-12">
          <div class="loader"></div>
        </div>

        <div v-else-if="error" class="p-4 text-red-500 bg-red-50 rounded-lg mb-4">
          <font-awesome-icon :icon="['fas', 'exclamation-circle']" class="mr-2" />
          {{ error }}
        </div>

        <div v-else-if="filteredDevis.length === 0" class="text-center py-16">
          <font-awesome-icon :icon="['fas', 'file-contract']" class="text-5xl text-blue-400 mb-4" />
          <h2 class="text-2xl font-semibold text-gray-700 mb-2">{{ $t('adminPanel.quotes.noQuotes') }}</h2>
          <p class="text-gray-600 mb-6">{{ 
            searchQuery || statusFilter !== 'all' 
              ? $t('adminPanel.quotes.noQuotesMatchFilter')
              : $t('adminPanel.quotes.noQuotesYet')
          }}</p>
          <button v-if="!searchQuery && statusFilter === 'all'" 
                  @click="showCreateQuoteModal = true"
                  class="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
            {{ $t('adminPanel.quotes.createFirstQuote') }}
          </button>
        </div>

        <div v-else>
          <div class="overflow-x-auto max-h-[600px] custom-scrollbar rounded-lg border border-gray-700">
            <table class="w-full border-collapse">
              <thead class="bg-gray-800 sticky top-0 z-10">
                <tr>
                  <th class="p-3 text-left text-gray-300">{{ $t('adminPanel.quotes.quoteCode') }}</th>
                  <th class="p-3 text-left text-gray-300">{{ $t('adminPanel.quotes.client') }}</th>
                  <th class="p-3 text-left text-gray-300">{{ $t('adminPanel.quotes.date') }}</th>
                  <th class="p-3 text-left text-gray-300">{{ $t('adminPanel.quotes.amount') }}</th>
                  <th class="p-3 text-left text-gray-300">{{ $t('adminPanel.quotes.status') }}</th>
                  <th class="p-3 text-center text-gray-300">{{ $t('adminPanel.quotes.actions') }}</th>
                </tr>
              </thead>
              <tbody class="bg-gray-800 divide-y divide-gray-700">
                <tr v-for="devis in filteredDevis" :key="devis.devisId" class="border-b border-gray-700 hover:bg-gray-700">
                  <td class="p-3 font-medium text-indigo-400">{{ devis.devisCode }}</td>
                  <td class="p-3 text-gray-300">{{ devis.clientName }}</td>
                  <td class="p-3 text-gray-300">{{ formatDate(devis.generatedAt) }}</td>
                  <td class="p-3 font-medium text-gray-300">{{ formatPrice(devis.totalAmount) }}</td>
                  <td class="p-3">
                    <span class="px-2 py-1 text-xs rounded-full" :class="getStatusClass(devis.status)">
                      {{ devis.status }}
                    </span>
                  </td>
                  <td class="p-3">
                    <div class="flex justify-center space-x-2">
                      <button @click="viewDevisDetails(devis.devisId)" 
                              class="p-1 text-indigo-400 hover:text-indigo-300" 
                              :title="$t('adminPanel.quotes.viewDetails')">
                        <font-awesome-icon :icon="['fas', 'eye']" />
                      </button>
                      <button @click="downloadDevis(devis.devisId, devis.devisCode)" 
                              class="p-1 text-indigo-400 hover:text-indigo-300" 
                              :title="$t('adminPanel.quotes.downloadPdf')">
                        <font-awesome-icon :icon="['fas', 'download']" />
                      </button>
                      <button v-if="devis.status === 'Pending'" 
                              @click="confirmDeleteDevis(devis)" 
                              class="p-1 text-red-600 hover:text-red-500" 
                              :title="$t('adminPanel.quotes.deleteQuote')">
                        <font-awesome-icon :icon="['fas', 'trash']" />
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
      
      <!-- Create Quote Modal -->
      <div v-if="showCreateQuoteModal" class="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50 p-4 overflow-y-auto">
        <div class="bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full p-6 max-h-[90vh] overflow-y-auto">
          <div class="flex justify-between items-center mb-6">
            <h2 class="text-xl font-bold text-gray-200">{{ $t('adminPanel.quotes.createNewQuote') }}</h2>
            <button @click="showCreateQuoteModal = false" class="text-gray-500 hover:text-gray-700">
              <font-awesome-icon :icon="['fas', 'times']" class="text-xl" />
            </button>
          </div>
          
          <!-- Step 1: Select Client -->
          <div v-if="createStep === 1">
            <h3 class="text-lg font-medium mb-4 text-gray-200">{{ $t('adminPanel.quotes.selectClient') }}</h3>
            
            <div class="mb-4">
              <input 
                v-model="clientSearch" 
                type="email" 
                :placeholder="$t('adminPanel.quotes.searchClientByEmail')" 
                class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-200" />
            </div>
            
            <div v-if="loadingClients" class="flex justify-center py-6">
              <div class="loader"></div>
            </div>
            
            <div v-else-if="filteredClients.length === 0" class="text-center py-6 text-gray-500">
              {{ $t('adminPanel.quotes.noClientsFound') }}
            </div>
            
            <div v-else class="max-h-[400px] overflow-y-auto">
              <div 
                v-for="client in filteredClients" 
                :key="client.id"
                @click="selectClient(client)"
                class="p-3 border-b border-gray-700 hover:bg-gray-700 cursor-pointer flex items-center">
                <div class="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center mr-3">
                  <font-awesome-icon :icon="['fas', 'user']" class="text-indigo-400" />
                </div>
                <div>
                  <p class="font-medium text-gray-200">{{ client.fullName || client.name }}</p>
                  <p class="text-sm text-gray-400">{{ client.email }}</p>
                </div>
              </div>
            </div>
            
            <div class="mt-6 flex justify-end">
              <button 
                @click="showCreateQuoteModal = false"
                class="px-4 py-2 bg-gray-700 text-gray-300 rounded hover:bg-gray-600 mr-2">
                {{ $t('common.cancel') }}
              </button>
            </div>
          </div>
          
          <!-- Step 2: Select Products -->
          <div v-else-if="createStep === 2">
            <h3 class="text-lg font-medium mb-4 text-gray-200">{{ $t('adminPanel.quotes.addProductsToQuote') }}</h3>
            
            <div class="mb-4 p-3 bg-gray-700 rounded-lg border border-gray-600">
              <p class="font-medium text-gray-200">{{ $t('adminPanel.quotes.client') }}: {{ selectedClient.fullName }}</p>
              <p class="text-sm text-gray-400">{{ selectedClient.email }}</p>
            </div>
            
            <div class="mb-4 flex items-center gap-2">
              <input 
                v-model="productSearch" 
                type="text" 
                :placeholder="$t('adminPanel.quotes.searchProductsPlaceholder')" 
                class="flex-1 px-3 py-2 bg-gray-700 border border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-200" />
              
              <select 
                v-model="productSortOption" 
                class="px-3 py-2 bg-gray-700 border border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 text-gray-200"
              >
                <option value="name">{{ $t('adminPanel.quotes.sortByName') }}</option>
                <option value="price-asc">{{ $t('adminPanel.quotes.priceLowToHigh') }}</option>
                <option value="price-desc">{{ $t('adminPanel.quotes.priceHighToLow') }}</option>
                <option value="stock">{{ $t('adminPanel.quotes.stockAvailability') }}</option>
              </select>
              
              <button 
                @click="showAllProducts"
                class="px-3 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 flex items-center"
                :title="$t('adminPanel.quotes.showAllProducts')">
                {{ $t('adminPanel.quotes.showAll') }}
              </button>
            </div>
            
            <div v-if="loadingProducts" class="flex justify-center py-6">
              <div class="loader"></div>
            </div>
            
            <div v-else-if="sortedProducts.length === 0" class="text-center py-6 text-gray-500">
              {{ $t('adminPanel.quotes.noProductsAvailable') }}
            </div>
            
            <div v-else class="max-h-[400px] overflow-y-auto mb-6 border border-gray-600 rounded-lg shadow-sm">
              <div class="sticky top-0 bg-gray-800 p-3 border-b border-gray-700 font-medium text-gray-300 flex justify-between">
                <span>{{ $t('adminPanel.quotes.availableProducts', { count: sortedProducts.length }) }}</span>
                <span>{{ productSearch ? $t('adminPanel.quotes.searchResultsFor', { query: productSearch }) : $t('adminPanel.quotes.allProducts') }}</span>
              </div>
              
              <div 
                v-for="product in sortedProducts" 
                :key="product.productId"
                class="p-3 border-b border-gray-700 hover:bg-gray-700 transition-colors grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                
                <!-- Product Info -->
                <div class="flex items-center col-span-2">
                  <img 
                    :src="product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls[0] : '/img/placeholder.png'" 
                    :alt="product.name"
                    class="w-16 h-16 object-cover rounded-md mr-3" />
                  <div>
                    <p class="font-medium text-indigo-400">{{ product.name }}</p>
                    <p class="text-sm text-gray-400" v-if="product.reference">Ref: {{ product.reference }}</p>
                    <div class="flex items-center mt-1">
                      <span v-if="product.discount && product.discount > 0">
                        <span class="line-through text-gray-400 mr-2">{{ formatPrice(product.price) }}</span>
                        <span class="text-md font-bold text-indigo-300">{{ formatPrice(getDiscountedPrice(product)) }}</span>
                      </span>
                      <span v-else>
                        <span class="text-md font-bold text-indigo-300">{{ formatPrice(product.price) }}</span>
                      </span>
                      <span 
                        :class="getStockClass(product.stock)"
                        class="ml-3 text-xs px-2 py-1 rounded-full"
                      >
                        {{ getStockLabel(product.stock) }}
                      </span>
                    </div>
                  </div>
                </div>
                
                <!-- Add to Quote Controls -->
                <div class="flex items-center justify-end">
                  <div class="flex items-center">
                    <button 
                      @click="decrementQuantity(product)"
                      class="px-2 py-1 bg-gray-700 text-gray-300 rounded-l-md hover:bg-gray-600 disabled:opacity-50"
                      :disabled="product.quantity <= 1">
                      -
                    </button>
                    <input 
                      type="number" 
                      min="1"
                      :max="product.stock" 
                      v-model="product.quantity" 
                      class="w-16 px-2 py-1 border-y border-gray-600 bg-gray-700 text-gray-200 text-center" />
                    <button 
                      @click="incrementQuantity(product)"
                      class="px-2 py-1 bg-gray-700 text-gray-300 rounded-r-md hover:bg-gray-600 disabled:opacity-50"
                      :disabled="product.quantity >= product.stock">
                      +
                    </button>
                  </div>
                  <button 
                    @click="addProductToQuote(product)"
                    :disabled="product.stock <= 0"
                    class="ml-2 px-3 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center">
                    <font-awesome-icon :icon="['fas', 'plus']" class="mr-1" />
                    Add
                  </button>
                </div>
              </div>
            </div>
            
            <div v-if="selectedProducts.length > 0" class="mb-6">
              <h4 class="font-medium mb-2 text-gray-200">{{ $t('adminPanel.quotes.selectedProducts') }}</h4>
              <div class="border border-gray-600 rounded-md overflow-hidden">
                <table class="w-full border-collapse">
                  <thead>
                    <tr class="bg-gray-800">
                      <th class="p-2 text-left text-gray-300">{{ $t('adminPanel.quotes.product') }}</th>
                      <th class="p-2 text-right text-gray-300">{{ $t('adminPanel.quotes.price') }}</th>
                      <th class="p-2 text-right text-gray-300">{{ $t('adminPanel.quotes.quantity') }}</th>
                      <th class="p-2 text-right text-gray-300">{{ $t('adminPanel.quotes.total') }}</th>
                      <th class="p-2 text-center text-gray-300">{{ $t('adminPanel.quotes.action') }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(item, index) in selectedProducts" :key="index" class="border-t border-gray-700 hover:bg-gray-700">
                      <td class="p-2">
                        <div class="flex items-center">
                          <img 
                            v-if="getProductImage(item.productId)"
                            :src="getProductImage(item.productId)" 
                            :alt="item.name"
                            class="w-10 h-10 object-cover rounded-md mr-2" />
                          <span class="text-gray-200">{{ item.name }}</span>
                        </div>
                      </td>
                      <td class="p-2 text-right text-gray-200">
                        <span v-if="item.discount && item.discount > 0">
                          <span class="line-through text-gray-400 mr-2">{{ formatPrice(item.price) }}</span>
                          <span class="text-indigo-300 font-bold">{{ formatPrice(getDiscountedPrice(item)) }}</span>
                        </span>
                        <span v-else>
                          <span class="text-indigo-300 font-bold">{{ formatPrice(item.price) }}</span>
                        </span>
                      </td>
                      <td class="p-2 text-right">
                        <input 
                          type="number" 
                          min="1" 
                          v-model="item.quantity" 
                          @change="updateQuoteTotal()"
                          class="w-16 px-2 py-1 border border-gray-600 rounded-md bg-gray-700 text-gray-200" />
                      </td>
                      <td class="p-2 text-right font-medium text-gray-200">{{ formatPrice(getDiscountedPrice(item) * item.quantity) }}</td>
                      <td class="p-2 text-center">
                        <button 
                          @click="removeProductFromQuote(index)"
                          class="text-red-500 hover:text-red-400">
                          <font-awesome-icon :icon="['fas', 'trash']" />
                        </button>
                      </td>
                    </tr>
                  </tbody>
                  <tfoot>
                    <tr class="bg-gray-900">
                      <td colspan="3" class="p-2 text-right font-medium text-gray-300">{{ $t('adminPanel.quotes.total') }}:</td>
                      <td class="p-2 text-right font-bold text-indigo-300">{{ formatPrice(quoteTotal) }}</td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
            
            <div class="mt-6 flex justify-end">
              <button 
                @click="createStep = 1"
                class="px-4 py-2 bg-gray-700 text-gray-300 rounded hover:bg-gray-600 mr-2">
                {{ $t('common.back') }}
              </button>
              <button 
                @click="createDevis"
                :disabled="selectedProducts.length === 0 || creatingDevis"
                class="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed">
                {{ creatingDevis ? $t('adminPanel.quotes.creating') : $t('adminPanel.quotes.createQuote') }}
              </button>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Delete Confirmation Modal -->
      <div v-if="showDeleteModal" class="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-50 p-4">
        <div class="bg-gray-800 rounded-lg shadow-xl max-w-md w-full p-6">
          <h2 class="text-xl font-bold mb-4 text-gray-200">{{ $t('adminPanel.quotes.deleteQuote') }}</h2>
          <p class="mb-6">{{ $t('adminPanel.quotes.deleteConfirmation') }}</p>
          
          <div class="flex justify-end space-x-3">
            <button @click="showDeleteModal = false" 
                    class="px-4 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300">
              {{ $t('common.cancel') }}
            </button>
            <button @click="deleteDevis" 
                    :disabled="deleting"
                    class="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed">
              {{ deleting ? $t('adminPanel.quotes.deleting') : $t('adminPanel.quotes.delete') }}
            </button>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { devisService } from '@/services/devisService';
import { useRouter } from 'vue-router';
import { toast } from 'vue3-toastify';
import { api } from '@/services/api';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { library } from '@fortawesome/fontawesome-svg-core';
import AdminLayout from '@/layouts/AdminLayout.vue';
import { 
  faFileContract, 
  faEye, 
  faDownload, 
  faTrash,
  faPlus,
  faTimes,
  faUser,
  faSpinner,
  faExclamationCircle
} from '@fortawesome/free-solid-svg-icons';

// Register FontAwesome icons
library.add(
  faFileContract, 
  faEye, 
  faDownload, 
  faTrash,
  faPlus,
  faTimes,
  faUser,
  faSpinner,
  faExclamationCircle
);

const router = useRouter();

// Reactive state
const devis = ref([]);
const loading = ref(true);
const error = ref(null);
const statusFilter = ref('all');
const searchQuery = ref('');
const showCreateQuoteModal = ref(false);
const showDeleteModal = ref(false);
const createStep = ref(1);
const clients = ref([]);
const loadingClients = ref(false);
const clientSearch = ref('');
const selectedClient = ref(null);
const products = ref([]);
const loadingProducts = ref(false);
const productSearch = ref('');
const selectedProducts = ref([]);
const quoteTotal = ref(0);
const creatingDevis = ref(false);
const devisToDelete = ref(null);
const deleting = ref(false);
const productSortOption = ref('name');

// Computed properties
const filteredDevis = computed(() => {
  let result = devis.value;
  
  // Filter by status
  if (statusFilter.value !== 'all') {
    result = result.filter(d => d.status === statusFilter.value);
  }
  
  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase();
    result = result.filter(d => 
      (d.clientName && d.clientName.toLowerCase().includes(query)) ||
      (d.devisCode && d.devisCode.toLowerCase().includes(query))
    );
  }
  
  return result;
});

const filteredClients = computed(() => {
  if (!clientSearch.value) {
    return clients.value;
  }
  
  const query = clientSearch.value.toLowerCase();
  return clients.value.filter(c => 
    (c.email && c.email.toLowerCase().includes(query))
  );
});

const filteredProducts = computed(() => {
  if (!productSearch.value) {
    // If no search query, return all products
    return products.value;
  }
  
  const query = productSearch.value.toLowerCase();
  return products.value
    .filter(p => 
      (p.name && p.name.toLowerCase().includes(query)) || 
      (p.reference && p.reference.toLowerCase().includes(query)) || 
      (p.description && p.description.toLowerCase().includes(query))
    );
});

const sortedProducts = computed(() => {
  const products = filteredProducts.value;
  
  if (productSortOption.value === 'name') {
    return products.sort((a, b) => a.name.localeCompare(b.name));
  } else if (productSortOption.value === 'price-asc') {
    return products.sort((a, b) => a.price - b.price);
  } else if (productSortOption.value === 'price-desc') {
    return products.sort((a, b) => b.price - a.price);
  } else if (productSortOption.value === 'stock') {
    return products.sort((a, b) => a.stock - b.stock);
  }
  
  return products;
});

// Methods
const fetchDevis = async () => {
  try {
    loading.value = true;
    error.value = null;
    
    console.log('Fetching devis data...');
    const response = await devisService.getEntrepriseDevis();
    console.log('🔍 Received devis:', JSON.stringify(response, null, 2));
    
    // Ensure we're setting devis.value to an array
    if (Array.isArray(response)) {
      devis.value = response;
    } else if (response && typeof response === 'object') {
      // Handle JSON response that might have array under $values
      if (response.$values && Array.isArray(response.$values)) {
        devis.value = response.$values;
      } else {
        // Try to extract array if it's nested
        const possibleArrays = Object.values(response).filter(val => Array.isArray(val));
        if (possibleArrays.length > 0) {
          devis.value = possibleArrays[0];
        } else {
          // Fallback to empty array
          console.warn('Could not find array in response, using empty array');
          devis.value = [];
        }
      }
    } else {
      console.warn('Response is not an array or object, using empty array');
      devis.value = [];
    }
    
  } catch (err) {
    console.error('Error fetching quotes:', err);
    error.value = 'Failed to load quotes. Please try again later.';
    
    toast.error('Failed to load quotes', {
      position: 'top-right',
      autoClose: 3000
    });
  } finally {
    loading.value = false;
  }
};

const viewDevisDetails = (devisId) => {
  router.push(`/enterprise/quotes/${devisId}`);
};

const downloadDevis = async (devisId, devisCode) => {
  try {
    await devisService.downloadDevis(devisId, true, devisCode);
    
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

const confirmDeleteDevis = (devis) => {
  devisToDelete.value = devis;
  showDeleteModal.value = true;
};

const deleteDevis = async () => {
  if (!devisToDelete.value) return;
  
  try {
    deleting.value = true;
    
    await devisService.deleteDevis(devisToDelete.value.devisId);
    
    // Update local state
    devis.value = devis.value.filter(d => d.devisId !== devisToDelete.value.devisId);
    
    toast.success('Quote deleted successfully', {
      position: 'top-right',
      autoClose: 2000
    });
    
    showDeleteModal.value = false;
    devisToDelete.value = null;
  } catch (err) {
    console.error('Error deleting quote:', err);
    
    toast.error('Failed to delete quote', {
      position: 'top-right',
      autoClose: 3000
    });
  } finally {
    deleting.value = false;
  }
};

const fetchClients = async () => {
  try {
    loadingClients.value = true;
    
    // Use the default clients endpoint if no search is active
    if (!clientSearch.value) {
      console.log('Fetching all clients...');
      const response = await api.get('/devis/clients');
      console.log('All clients response:', response);
      
      if (Array.isArray(response.data)) {
        clients.value = response.data;
      } else {
        clients.value = [];
      }
    }
    
    console.log('Clients loaded:', clients.value.length);
    
  } catch (err) {
    console.error('Error fetching clients:', err);
    console.log('Error details:', err.response ? err.response.data : err.message);
    
    toast.error('Failed to load clients', {
      position: 'top-right',
      autoClose: 3000
    });
    
    // Provide empty array as fallback to prevent further errors
    clients.value = [];
  } finally {
    loadingClients.value = false;
  }
};

// New function to search clients by email
const searchClientsByEmail = async (email) => {
  if (!email) return;
  
  try {
    loadingClients.value = true;
    console.log('Searching clients by email:', email);
    
    const response = await api.get(`/devis/clients/search?email=${encodeURIComponent(email)}`);
    console.log('Client search response:', response);
    
    // Check for various possible response formats
    if (Array.isArray(response.data)) {
      clients.value = response.data;
    } else if (response.data && response.data.$values && Array.isArray(response.data.$values)) {
      clients.value = response.data.$values;
    } else if (response.data && typeof response.data === 'object') {
      // Try to extract array if it's nested
      const possibleArrays = Object.values(response.data).filter(val => Array.isArray(val));
      if (possibleArrays.length > 0) {
        clients.value = possibleArrays[0];
      } else {
        clients.value = [];
      }
    } else {
      clients.value = [];
    }
    
    console.log('Found clients:', clients.value.length);
  } catch (err) {
    console.error('Error searching clients:', err);
    console.log('Error details:', err.response ? err.response.data : err.message);
    
    toast.error('Failed to search clients', {
      position: 'top-right',
      autoClose: 3000
    });
    
    // Keep existing clients instead of clearing
  } finally {
    loadingClients.value = false;
  }
};

const fetchProducts = async () => {
  try {
    loadingProducts.value = true;
    
    // Import authStore to get the current user's enterprise ID
    const { useAuthStore } = await import('@/stores/authStore');
    const authStore = useAuthStore();
    
    if (!authStore.user || !authStore.user.entrepriseId) {
      throw new Error('No enterprise ID available');
    }
    
    console.log('Fetching products for enterprise:', authStore.user.entrepriseId);
    // Use the correct endpoint with the enterprise ID
    const response = await api.get(`/Product/enterprise/${authStore.user.entrepriseId}`);
    console.log('Products API response structure:', {
      isArray: Array.isArray(response.data),
      type: typeof response.data,
      keys: response.data && typeof response.data === 'object' ? Object.keys(response.data) : []
    });
    
    let productsData = [];
    
    if (Array.isArray(response.data)) {
      productsData = response.data;
    } else if (response.data && response.data.$values && Array.isArray(response.data.$values)) {
      productsData = response.data.$values;
    } else if (response.data && typeof response.data === 'object') {
      // Try to extract array if it's nested
      const possibleArrays = Object.values(response.data).filter(val => Array.isArray(val));
      if (possibleArrays.length > 0) {
        productsData = possibleArrays[0];
      }
    }
    
    // Map products and add quantity property
    products.value = productsData.map(product => {
      console.log(`Raw product ${product.name || 'Unknown'}: stock=${product.stock}, type=${typeof product.stock}`);
      
      // Set default stock to 10 if not provided by API
      // This is a temporary fix until the backend is updated
      const defaultStock = 10;
      
      return {
        ...product,
        quantity: 1, // Add default quantity of 1 for each product
        // Make sure we have standardized properties
        productId: product.productId || product.id,
        name: product.name || 'Unnamed Product',
        price: Number(product.price) || 0,
        // Use default stock value if stock is null, undefined, NaN or negative
        stock: (product.stock !== null && product.stock !== undefined && !isNaN(Number(product.stock)) && Number(product.stock) >= 0) 
          ? Number(product.stock) 
          : defaultStock,
        reference: product.reference || '',
        description: product.description || '',
        imageUrls: product.imageUrls || []
      };
    });
    
    // Log product stock details for debugging
    console.table(products.value.map(p => ({
      name: p.name,
      stock: p.stock,
      type: typeof p.stock,
      originalStock: productsData.find(op => op.productId === p.productId || op.id === p.productId)?.stock || 'N/A'
    })));
    
    console.log('Products loaded with fixed stock values:', products.value.length);
    console.log('First product sample:', products.value.length > 0 ? products.value[0] : 'No products');
    
  } catch (err) {
    console.error('Error fetching products:', err);
    console.log('Error details:', err.response ? err.response.data : err.message);
    
    toast.error('Failed to load products', {
      position: 'top-right',
      autoClose: 3000
    });
    
    // Provide empty array as fallback
    products.value = [];
  } finally {
    loadingProducts.value = false;
  }
};

const selectClient = (client) => {
  // Ensure we have all the required client data
  selectedClient.value = {
    id: client.id,
    fullName: client.fullName || client.name || 'Client',
    email: client.email || 'No email provided'
  };
  
  createStep.value = 2;
  fetchProducts();
};

const addProductToQuote = (product) => {
  // Use Number() for consistent type conversion
  const stockNum = Number(product.stock);
  
  // Check stock availability
  if (stockNum <= 0) {
    toast.error(`Cannot add ${product.name} - Out of stock`, {
      position: 'top-right',
      autoClose: 3000
    });
    return;
  }
  
  // Check if product is already in the list
  const existingIndex = selectedProducts.value.findIndex(p => p.productId === product.productId);
  
  if (existingIndex !== -1) {
    // Get current quantity
    const currentQty = selectedProducts.value[existingIndex].quantity;
    // Calculate new total quantity
    const newQty = currentQty + product.quantity;
    
    // Check if the new quantity exceeds available stock
    if (newQty > stockNum) {
      toast.warning(`Cannot add more than ${stockNum} units of ${product.name}`, {
        position: 'top-right',
        autoClose: 3000
      });
      // Set to maximum available
      selectedProducts.value[existingIndex].quantity = stockNum;
    } else {
      // Update quantity if product already exists
      selectedProducts.value[existingIndex].quantity = newQty;
    }
  } else {
    // Add new product with all relevant details
    selectedProducts.value.push({
      productId: product.productId,
      name: product.name,
      price: product.price,
      discount: product.discount,
      quantity: Math.min(product.quantity, stockNum),
      reference: product.reference,
      imageUrl: product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls[0] : null
    });
  }
  
  updateQuoteTotal();
  
  // Reset product quantity after adding
  product.quantity = 1;
  
  toast.success(`Added ${product.name} to quote`, {
    position: 'top-right',
    autoClose: 2000
  });
};

const removeProductFromQuote = (index) => {
  const product = selectedProducts.value[index];
  selectedProducts.value.splice(index, 1);
  updateQuoteTotal();
  
  toast.info(`Removed ${product.name} from quote`, {
    position: 'top-right',
    autoClose: 2000
  });
};

const updateQuoteTotal = () => {
  quoteTotal.value = selectedProducts.value.reduce((total, product) => {
    return total + (getDiscountedPrice(product) * product.quantity);
  }, 0);
};

const createDevis = async () => {
  if (!selectedClient.value || selectedProducts.value.length === 0) {
    return;
  }
  
  try {
    creatingDevis.value = true;
    
    // Get enterprise ID from auth store if not already available
    const { useAuthStore } = await import('@/stores/authStore');
    const authStore = useAuthStore();
    
    if (!authStore.user || !authStore.user.entrepriseId) {
      throw new Error('No enterprise ID available');
    }
    
    const devisData = {
      clientId: selectedClient.value.id,
      entrepriseId: authStore.user.entrepriseId,
      items: selectedProducts.value.map(product => ({
        productId: product.productId,
        quantity: product.quantity
      }))
    };
    
    console.log('Creating quote with data:', devisData);
    const response = await devisService.createDevis(devisData);
    console.log('Created devis response:', response);

    // Add new devis to the list - ensure we're handling the response correctly
    if (!devis.value) {
      devis.value = [];
    }
    
    if (Array.isArray(devis.value)) {
      console.log('Adding new quote to array, current length:', devis.value.length);
      // If the response is directly the quote object
      devis.value.unshift(response);
      console.log('New array length after adding quote:', devis.value.length);
    } else {
      // Initialize the array if it's not already
      console.log('devis.value is not an array, initializing with response');
      devis.value = [response];
    }
    
    toast.success('Quote created successfully', {
      position: 'top-right',
      autoClose: 2000
    });
    
    // Reset and close modal
    resetCreateModal();
    showCreateQuoteModal.value = false;
    
  } catch (err) {
    console.error('Error creating quote:', err);
    console.log('Error details:', err.response ? err.response.data : err.message);
    
    toast.error('Failed to create quote: ' + (err.response?.data?.message || err.message), {
      position: 'top-right',
      autoClose: 4000
    });
  } finally {
    creatingDevis.value = false;
  }
};

const resetCreateModal = () => {
  createStep.value = 1;
  selectedClient.value = null;
  selectedProducts.value = [];
  quoteTotal.value = 0;
  clientSearch.value = '';
  productSearch.value = '';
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

const getStockClass = (stock) => {
  // Use Number() for consistent type conversion
  const stockNum = Number(stock);
  
  if (stockNum > 0) {
    return 'bg-green-100 text-green-800';
  } else if (stockNum === 0) {
    return 'bg-red-100 text-red-800';
  } else {
    return 'bg-gray-100 text-gray-800';
  }
};

const getStockLabel = (stock) => {
  // Use Number() for consistent type conversion
  const stockNum = Number(stock);
  
  if (stockNum > 0) {
    return 'In Stock';
  } else if (stockNum === 0) {
    return 'Out of Stock';
  } else {
    return 'Unknown Stock';
  }
};

const getProductImage = (productId) => {
  const product = products.value.find(p => p.productId === productId);
  return product?.imageUrls && product.imageUrls.length > 0 ? product.imageUrls[0] : null;
};

const decrementQuantity = (product) => {
  if (product.quantity > 1) {
    product.quantity--;
    updateQuoteTotal();
  }
};

const incrementQuantity = (product) => {
  // Use Number() for consistent type conversion
  const stockNum = Number(product.stock);
  
  if (product.quantity < stockNum) {
    product.quantity++;
    updateQuoteTotal();
  }
};

// Function to clear product search and show all products
const showAllProducts = () => {
  productSearch.value = '';
  console.log('Showing all products, count:', products.value.length);
}

const getDiscountedPrice = (product) => {
  if (product.discount && product.discount > 0) {
    return product.price * (1 - product.discount / 100);
  }
  return product.price;
};

// Lifecycle hooks
onMounted(() => {
  fetchDevis();
});

// Watch for modal opening to fetch clients
watch(showCreateQuoteModal, (newValue) => {
  if (newValue === true) {
    fetchClients();
  }
});

// Watch for client search input changes to trigger search
watch(clientSearch, (newValue) => {
  if (newValue && newValue.length > 2) {
    // Debounce the search to prevent too many API calls
    const debounceTimer = setTimeout(() => {
      searchClientsByEmail(newValue);
    }, 500);
    
    return () => clearTimeout(debounceTimer);
  } else if (!newValue && showCreateQuoteModal.value) {
    // Fetch all clients when search is cleared
    fetchClients();
  }
}, { immediate: false });

// Dynamic live search for products
watch(productSearch, (newValue) => {
  console.log('Product search changed:', newValue);
  console.log('Filtered products count:', filteredProducts.value.length);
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

.custom-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: #4b5563 #1f2937;
}

.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: #1f2937;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #4b5563;
  border-radius: 3px;
}

/* Apply hover state to scrollbar thumb */
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background-color: #6b7280;
}
</style>