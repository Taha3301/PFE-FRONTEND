<template>
  <div class="max-w-6xl mx-auto p-6">
    <div class="mb-8 border-b pb-6">
      <h1 class="text-2xl font-bold mb-6 text-primary">Your Orders</h1>
      <div class="flex flex-wrap items-center gap-4">
        <div>
          <select v-model="filterStatus" class="p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:outline-none">
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
        <div class="flex items-center gap-2">
          <label>From:</label>
          <input 
            type="date" 
            v-model="filterDateFrom" 
            :max="maxDateValue"
            class="p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:outline-none"
          >
        </div>
        <div class="flex items-center gap-2">
          <label>To:</label>
          <input 
            type="date" 
            v-model="filterDateTo" 
            :max="maxDateValue"
            class="p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary focus:outline-none"
          >
        </div>
        <button @click="applyFilters" class="px-4 py-2 bg-primary text-white rounded-md transition-all duration-300 hover:shadow-md transform hover:-translate-y-1 active:translate-y-0">
          Apply Filters
        </button>
        <button @click="resetFilters" class="px-4 py-2 bg-gray-200 text-gray-700 rounded-md transition-all duration-300 hover:bg-gray-300 hover:shadow-sm">
          Reset
        </button>
      </div>
    </div>

    <div v-if="loading" class="flex flex-col items-center justify-center py-12">
      <div class="w-12 h-12 border-4 border-gray-300 border-t-primary rounded-full animate-spin mb-4"></div>
      <p class="text-gray-600">Loading your orders...</p>
    </div>

    <div v-else-if="error" class="bg-red-50 p-6 rounded-lg text-center">
      <p class="text-red-600 mb-4">{{ error }}</p>
      <button @click="fetchOrders" class="px-4 py-2 bg-primary text-white rounded-md transition-all duration-300 hover:shadow-md">Try Again</button>
    </div>

    <div v-else-if="orders.length === 0" class="text-center py-12">
      <p class="text-gray-600 mb-4">You don't have any orders yet.</p>
      <router-link to="/shop" class="inline-block px-6 py-3 bg-primary text-white rounded-md transition-all duration-300 hover:shadow-lg transform hover:-translate-y-1 active:translate-y-0">Start Shopping</router-link>
    </div>

    <div v-else class="grid gap-8 md:grid-cols-1 lg:grid-cols-1">
      <div v-for="order in orders" :key="order.id" class="bg-white rounded-lg shadow-md overflow-hidden transition-all duration-300 hover:shadow-lg">
        <div class="flex justify-between items-center p-4 border-b">
          <div>
            <h3 class="text-lg font-semibold">Order #{{ order.orderNumber }}</h3>
            <p class="text-sm text-gray-600">{{ formatDate(order.orderDate) }}</p>
          </div>
          <span :class="[
            'px-3 py-1 rounded-full text-sm font-medium transition-all duration-300',
            {'bg-yellow-100 text-yellow-800': order.status.toLowerCase() === 'pending',
             'bg-blue-100 text-blue-800': order.status.toLowerCase() === 'processing',
             'bg-green-100 text-green-800': order.status.toLowerCase() === 'delivered',
             'bg-red-100 text-red-800': order.status.toLowerCase() === 'cancelled'}
          ]">
            {{ order.status }}
          </span>
        </div>

        <div class="p-4 border-b">
          <div v-for="item in order.items" :key="item.id" class="flex items-center gap-4 py-3 border-b last:border-0">
            <div class="w-16 h-16 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
              <img :src="item.imageUrl" :alt="item.productName" class="w-full h-full object-cover">
            </div>
            <div class="flex-grow">
              <h4 class="font-medium">{{ item.productName }}</h4>
              <div class="flex justify-between text-sm text-gray-600 mt-1">
                <span>Quantity: {{ item.quantity }}</span>
                <span v-if="item.discountedPrice">{{ formatPrice(item.discountedPrice) }}</span>
                <span v-else>{{ formatPrice(item.price) }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Shipping Information -->
        <div class="p-4 border-b">
          <h4 class="font-semibold mb-3 text-primary">Shipping Information</h4>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div class="flex flex-col gap-1">
              <div class="text-sm text-gray-600">Country</div>
              <div class="text-gray-800">{{ order.shippingAddress?.country || 'Tunisia' }}</div>
            </div>
            <div v-if="order.trackingNumber" class="flex flex-col gap-1">
              <div class="text-sm text-gray-600">Tracking Number</div>
              <div class="text-gray-800">{{ order.trackingNumber }}</div>
            </div>
          </div>
        </div>

        <div class="p-4">
          <div class="mb-4 text-sm">
            <div class="flex justify-between py-1">
              <span>Subtotal:</span>
              <span>{{ formatPrice(order.discountedSubtotal || order.subtotal) }}</span>
            </div>
            <div class="flex justify-between py-1">
              <span>Shipping:</span>
              <span>{{ formatPrice(order.shippingCost) }}</span>
            </div>
            <div class="flex justify-between py-1">
              <span>Tax:</span>
              <span>{{ formatPrice(order.discountedTax || order.tax) }}</span>
            </div>
            <div class="flex justify-between py-1 font-bold">
              <span>Total:</span>
              <span>{{ formatPrice(order.discountedTotal || order.total) }}</span>
            </div>
          </div>
          <div class="flex flex-wrap gap-2">
            <button @click="viewOrderDetails(order.id)" class="px-4 py-2 bg-gray-100 text-gray-800 rounded-md transition-all duration-300 hover:bg-gray-200 hover:shadow-sm">
              View Details
            </button>
            <button 
              v-if="canCancel(order)" 
              @click="cancelOrder(order.id)" 
              class="px-4 py-2 bg-red-50 text-red-600 rounded-md transition-all duration-300 hover:bg-red-100 disabled:opacity-50"
              :disabled="cancelling === order.id"
            >
              {{ cancelling === order.id ? 'Cancelling...' : 'Cancel Order' }}
            </button>
            <button 
              v-if="canDownloadInvoice(order)" 
              @click="downloadInvoice(order.id)" 
              class="px-4 py-2 bg-blue-50 text-blue-600 rounded-md transition-all duration-300 hover:bg-blue-100 disabled:opacity-50"
              :disabled="downloading === order.id"
            >
              {{ downloading === order.id ? 'Downloading...' : 'Download Invoice' }}
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="totalPages > 1" class="flex justify-center items-center gap-4 mt-8">
      <button 
        @click="goToPage(currentPage - 1)" 
        :disabled="currentPage === 1"
        class="px-4 py-2 bg-gray-100 text-gray-800 rounded-md transition-all duration-300 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Previous
      </button>
      <span>Page {{ currentPage }} of {{ totalPages }}</span>
      <button 
        @click="goToPage(currentPage + 1)" 
        :disabled="currentPage === totalPages"
        class="px-4 py-2 bg-gray-100 text-gray-800 rounded-md transition-all duration-300 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        Next
      </button>
    </div>
  </div>
  
  <!-- Confirm Dialog -->
  <ConfirmDialog
    v-model="showCancelDialog"
    :title="$t('common.confirmation')"
    :message="$t('confirm.cancelOrder')"
    @confirm="confirmCancelOrder"
  />
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useToast } from 'vue-toastification';
import axios from 'axios';
import config from '@/config';
import ConfirmDialog from '@/components/ConfirmDialog.vue';

// Initialize router and toast notification
const router = useRouter();
const toast = useToast();

// Data
const orders = ref([]);
const loading = ref(true);
const error = ref(null);
const currentPage = ref(1);
const totalPages = ref(1);
const pageSize = 10;

// Filtering
const filterStatus = ref('');
const filterDateFrom = ref('');
const filterDateTo = ref('');
const maxDateValue = new Date().toISOString().split('T')[0];

// Action states
const cancelling = ref(null);
const downloading = ref(null);
const showCancelDialog = ref(false);
const orderToCancel = ref(null);

// Fetch orders
const fetchOrders = async (page = 1, filters = {}) => {
  loading.value = true;
  error.value = null;

  try {
    const params = {
      page: page,
      limit: pageSize,
      ...filters
    };

    const response = await axios.get(`${config.apiBaseUrl}/orders`, { params });
    
    // Process orders to ensure discounted prices are used
    orders.value = response.data.orders.map(order => {
      // Process items to include discounted prices
      const processedItems = order.items.map(item => {
        return {
          ...item,
          // If the item doesn't have discountedPrice, use the regular price
          discountedPrice: item.discountedPrice || item.price
        };
      });
      
      // Calculate discounted subtotal
      const discountedSubtotal = processedItems.reduce(
        (sum, item) => sum + (item.discountedPrice * item.quantity), 
        0
      );
      
      // Calculate tax on discounted subtotal (assuming same tax rate)
      const taxRate = order.tax / order.subtotal;
      const discountedTax = discountedSubtotal * taxRate;
      
      // Calculate discounted total
      const discountedTotal = discountedSubtotal + discountedTax + order.shippingCost;
      
      return {
        ...order,
        items: processedItems,
        discountedSubtotal,
        discountedTax,
        discountedTotal
      };
    });
    
    totalPages.value = Math.ceil(response.data.total / pageSize);
    currentPage.value = page;
  } catch (err) {
    error.value = 'Failed to load your orders. Please try again.';
    console.error('Error fetching orders:', err);
  } finally {
    loading.value = false;
  }
};

// Apply filters
const applyFilters = () => {
  const filters = {};
  
  if (filterStatus.value) {
    filters.status = filterStatus.value;
  }
  
  if (filterDateFrom.value) {
    filters.dateFrom = filterDateFrom.value;
  }
  
  if (filterDateTo.value) {
    filters.dateTo = filterDateTo.value;
  }
  
  fetchOrders(1, filters);
};

// Reset filters
const resetFilters = () => {
  filterStatus.value = '';
  filterDateFrom.value = '';
  filterDateTo.value = '';
  
  fetchOrders(1);
};

// Navigation
const goToPage = (page) => {
  fetchOrders(page, {
    status: filterStatus.value,
    dateFrom: filterDateFrom.value,
    dateTo: filterDateTo.value
  });
};

// Order actions
const viewOrderDetails = (orderId) => {
  router.push(`/orders/${orderId}`);
};

const cancelOrder = async (orderId) => {
  orderToCancel.value = orderId;
  showCancelDialog.value = true;
};

const confirmCancelOrder = async () => {
  const orderId = orderToCancel.value;
  cancelling.value = orderId;
  
  try {
    await axios.post(`${config.apiBaseUrl}/orders/${orderId}/cancel`);
    
    // Update the order status locally
    const orderIndex = orders.value.findIndex(order => order.id === orderId);
    if (orderIndex !== -1) {
      orders.value[orderIndex].status = 'Cancelled';
    }
    
    toast.success('Order cancelled successfully');
  } catch (err) {
    toast.error('Failed to cancel the order');
    console.error('Error cancelling order:', err);
  } finally {
    cancelling.value = null;
    orderToCancel.value = null;
  }
};

const downloadInvoice = async (orderId) => {
  downloading.value = orderId;
  
  try {
    const response = await axios.get(`${config.apiBaseUrl}/orders/${orderId}/invoice`, {
      responseType: 'blob'
    });
    
    // Create a URL for the blob
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    
    // Create a link element and trigger download
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `invoice-${orderId}.pdf`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast.success('Invoice downloaded successfully');
  } catch (err) {
    toast.error('Failed to download the invoice');
    console.error('Error downloading invoice:', err);
  } finally {
    downloading.value = null;
  }
};

// Helper functions
const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString(undefined, options);
};

const formatPrice = (price) => {
  return `$${parseFloat(price).toFixed(2)}`;
};

const canCancel = (order) => {
  // Only allow cancellation for pending or processing orders
  return ['Pending', 'Processing'].includes(order.status);
};

const canDownloadInvoice = (order) => {
  // Only allow invoice download for completed/delivered orders
  return ['Delivered', 'Completed'].includes(order.status);
};

// Initialize
onMounted(() => {
  fetchOrders();
});
</script>

<style>
@import '@/assets/styles/orders.css';
</style> 