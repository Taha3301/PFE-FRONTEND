<template>
<div class="bg-gradient-to-b from-white via-indigo-100 to-indigo-200 rounded-lg shadow-lg md:mx-4 lg:mx-8 mt-4">
  <div class="px-3 sm:px-4 py-4 sm:py-6">
    <!-- Header Section -->
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
      <h1 class="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent">
        {{ requireMultipleTransfers && bankPaymentMethod ? 'Payer mes vendeurs' : t('invoices.title') }}
      </h1>
      
      <div class="flex flex-wrap gap-2 sm:gap-4 w-full sm:w-auto">
        <button @click="goToInvoices()" 
                :class="[
                  'flex-1 sm:flex-none px-3 sm:px-4 py-2 text-sm sm:text-base rounded-lg transition transform hover:scale-105', 
                  activeTab === 'invoices' 
                    ? 'bg-gradient-to-r from-blue-600 to-blue-400 text-white'
                    : 'bg-white/20 backdrop-blur-sm text-gray-700 hover:bg-white/30'
                ]">
          {{ t('invoices.title') }}
        </button>
        <button @click="activeTab = 'cart'" 
                :class="[
                  'flex-1 sm:flex-none px-3 sm:px-4 py-2 text-sm sm:text-base rounded-lg transition transform hover:scale-105', 
                  activeTab === 'cart' 
                    ? 'bg-gradient-to-r from-blue-600 to-blue-400 text-white'
                    : 'bg-white/20 backdrop-blur-sm text-gray-700 hover:bg-white/30'
                ]">
          {{ t('invoices.currentCart') }}
        </button>
      </div>
    </div>

    <!-- Cart Tab -->
    <div v-if="activeTab === 'cart'">
      <div v-if="loadingCart" class="text-center py-8">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
        <p class="text-gray-600 mt-4">{{ t('cart.loading') }}</p>
      </div>
      
      <div v-else-if="!cartItems.length" class="text-center py-16 bg-white backdrop-blur-md rounded-lg shadow-lg border border-gray-100">
        <font-awesome-icon :icon="['fas', 'shopping-cart']" class="text-5xl text-blue-400 mb-4" />
        <h2 class="text-2xl font-semibold text-gray-700 mb-2">{{ t('cart.empty') }}</h2>
        <p class="text-gray-600 mb-6">{{ t('cart.emptyMessage') }}</p>
        <router-link to="/" class="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-400 text-white rounded-lg hover:from-blue-700 hover:to-blue-500 transition transform hover:scale-105 shadow-md">
          {{ t('products.discover') }}
        </router-link>
      </div>
      
      <div v-else class="bg-white rounded-lg shadow-md border border-gray-100 overflow-hidden">
        <div class="p-6">
          <h2 class="text-2xl font-semibold mb-6 text-blue-600 bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent">
            {{ t('invoices.summaryTitle') }}
          </h2>
          
          <div class="divide-y divide-blue-100">
            <div v-for="item in cartItems" :key="item.cartItemId" class="py-4 flex items-center hover:bg-blue-50/80 transition-all duration-200">
              <div class="w-16 h-16 flex-shrink-0 bg-blue-100 rounded-lg overflow-hidden mr-4 shadow-md">
                <img :src="formatImageUrl(item.imageUrl)" alt="Product" class="w-full h-full object-cover"
                     @error="(e: Event) => { if (e.target) (e.target as HTMLImageElement).src = '/placeholder.png'; }" />
              </div>
              <div class="flex-grow">
                <h3 class="font-medium text-blue-600">{{ item.name }}</h3>
                <div class="flex justify-between mt-1">
                  <p class="text-gray-600">{{ item.quantity }} × {{ formatPrice(item.unitPrice) }}</p>
                  <p class="font-semibold text-blue-600">{{ formatPrice(item.quantity * item.unitPrice) }}</p>
                </div>
              </div>
            </div>
          </div>
          
          <div class="mt-6 pt-6 border-t border-blue-100">
            <div class="flex justify-between text-lg font-semibold">
              <span class="text-gray-700">{{ t('cart.total') }}</span>
              <span class="text-blue-600">{{ formatPrice(cartTotal) }}</span>
            </div>
            
            <div class="mt-8">
              <button 
                @click="processPurchase" 
                :disabled="processingPurchase"
                class="w-full py-3 bg-gradient-to-r from-blue-600 to-blue-400 text-white rounded-lg hover:from-blue-700 hover:to-blue-500 transition transform hover:scale-105 shadow-md disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <font-awesome-icon v-if="processingPurchase" icon="circle-notch" class="animate-spin" />
                <font-awesome-icon v-else :icon="['fas', 'file-invoice-dollar']" />
                {{ t('invoices.finalizeThePurchase') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Invoices Tab -->
    <div v-if="activeTab === 'invoices'">
      <!-- Success Message After Checkout -->
      <div v-if="showPurchaseSuccess" 
           class="bg-green-50 border border-green-200 text-green-800 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6 flex items-start sm:items-center shadow-sm">
        <font-awesome-icon :icon="['fas', 'check-circle']" class="text-xl sm:text-2xl text-green-500 mr-2 sm:mr-3 mt-1" />
        <div class="flex-1">
          <h3 class="font-semibold text-sm sm:text-base">{{ t('invoices.paymentSuccessful') }}</h3>
          <p v-if="route.query.paymentMethod === 'card'" class="text-xs sm:text-sm mt-1">
            {{ t('checkout.cardInstructions') }}
          </p>
          <p v-else-if="route.query.paymentMethod === 'later'" class="text-xs sm:text-sm mt-1">
            {{ t('checkout.payLaterInstructions') }}
          </p>
          <p v-else-if="route.query.paymentMethod === 'cod'" class="text-xs sm:text-sm mt-1">
            {{ t('checkout.codInstructions') }}
          </p>
          <p v-else-if="route.query.paymentMethod === 'bank' && route.query.status === 'pending'" class="text-xs sm:text-sm mt-1">
            Votre virement bancaire a été enregistré. Votre commande sera traitée dès qu'un administrateur aura validé votre paiement.
          </p>
          <p v-else class="text-xs sm:text-sm mt-1">
            {{ t('invoices.subtitle') }}
          </p>
        </div>
        <button @click="showPurchaseSuccess = false" class="ml-2 text-green-500 hover:text-green-700">
          <font-awesome-icon :icon="['fas', 'times']" />
        </button>
      </div>
      
      <!-- Multiple Bank Transfers Notification -->
      <div class="bg-orange-50 border border-orange-200 text-orange-800 rounded-lg p-3 sm:p-4 mb-4 sm:mb-6 shadow-md">
        <div class="flex items-start">
          <font-awesome-icon :icon="['fas', 'university']" class="text-xl sm:text-2xl text-orange-500 mr-2 sm:mr-3 mt-1" />
          <div class="flex-grow">
            <h3 class="font-semibold text-base sm:text-lg">{{ t('invoices.bankTransferNotification.title') }}</h3>
            <p class="text-xs sm:text-sm mt-2">
              {{ t('invoices.bankTransferNotification.message') }}
            </p>
            
            <div class="mt-4 flex flex-col space-y-2 max-h-60 overflow-y-auto pr-2" style="scrollbar-width: thin;">
              <!-- Only show unpaid invoices with bank payment method -->
              <div v-for="invoice in factures.filter(f => f.paymentMethod === 'bank' && !f.isPaid)" :key="invoice.factureId" 
                   class="bg-white p-3 rounded-lg border border-orange-100 shadow-sm">
                <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                  <div>
                    <p class="font-medium text-orange-800 text-sm sm:text-base">{{ invoice.factureCode }}</p>
                    <p class="text-xs sm:text-sm text-gray-600">{{ t('invoices.vendor') }} {{ invoice.entrepriseName || "Entreprise" }}</p>
                    <p class="font-bold text-orange-700 text-sm sm:text-base">{{ formatPrice(invoice.totalAmount || 0) }}</p>
                  </div>
                  <button @click="processPayment(invoice.factureId)"
                          :disabled="processingPayment === invoice.factureId || invoice.transferStatus === 'pending'"
                          class="w-full sm:w-auto px-4 py-2 bg-gradient-to-r from-orange-500 to-orange-400 text-white rounded-lg hover:from-orange-600 hover:to-orange-500 transition-all shadow-sm text-sm sm:text-base disabled:opacity-50 disabled:cursor-not-allowed">
                    <span v-if="invoice.hasTransferData || invoice.transferStatus === 'pending'">{{ t('invoices.bankTransferNotification.pendingApproval') }}</span>
                    <span v-else>{{ t('invoices.bankTransferNotification.makeTransfer') }}</span>
                  </button>
                </div>
              </div>
            </div>
            
            <!-- Show a message when all invoices are paid -->
            <div v-if="factures.filter(f => f.paymentMethod === 'bank' && !f.isPaid).length === 0" 
                 class="bg-green-50 p-3 rounded-lg border border-green-100 mt-4">
              <div class="flex items-center">
                <font-awesome-icon :icon="['fas', 'check-circle']" class="text-green-500 mr-2" />
                <p class="text-green-700 font-medium">{{ t('invoices.bankTransferNotification.allTransfersDone') }}</p>
              </div>
            </div>
            
            <p class="text-xs mt-4 text-orange-700 font-medium">
              {{ t('invoices.bankTransferNotification.note') }}
            </p>
          </div>
          <button @click="clearBankTransferInfo" class="ml-2 text-orange-500 hover:text-orange-700">
            <font-awesome-icon :icon="['fas', 'times']" />
          </button>
        </div>
      </div>
      
      <!-- Filter buttons -->
      <div v-if="activeTab === 'invoices'" class="mb-4 sm:mb-6 space-y-4">
        <!-- Search and filters header row -->  
        <div class="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
          <!-- Search bar -->  
          <div class="relative flex-grow max-w-full sm:max-w-md">
            <div class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <font-awesome-icon :icon="['fas', 'search']" class="text-gray-400" />
            </div>
            <input 
              type="text" 
              v-model="searchTerm" 
              @input="applyFilters" 
              class="pl-10 pr-4 py-2 w-full rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 text-sm sm:text-base" 
              :placeholder="t('invoices.searchPlaceholder') || 'Search invoices by code, amount...'" 
            />
            <button 
              v-if="searchTerm" 
              @click="clearSearch" 
              class="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
            >
              <font-awesome-icon :icon="['fas', 'times']" />
            </button>
          </div>
          
          <!-- Results count -->  
          <div class="text-xs sm:text-sm text-gray-600 whitespace-nowrap">
            <span v-if="factures.length > 0">{{ t('invoices.invoicesCount', { count: factures.length }) }}</span>
          </div>
        </div>
        
        <!-- Filter buttons -->  
        <div class="flex flex-wrap gap-2">
          <button @click="filterInvoices('all')" 
                  :class="[
                    'px-3 py-1.5 text-xs sm:text-sm rounded-lg transition transform hover:scale-105', 
                    currentFilter === 'all' 
                      ? 'bg-gradient-to-r from-blue-600 to-blue-400 text-white'
                      : 'bg-white/20 backdrop-blur-sm text-gray-700 hover:bg-white/30'
                  ]">
            {{ t('invoices.filters.all') }}
          </button>
          <button @click="filterInvoices('paid')" 
                  :class="[
                    'px-3 py-1.5 text-xs sm:text-sm rounded-lg transition transform hover:scale-105', 
                    currentFilter === 'paid' 
                      ? 'bg-gradient-to-r from-green-500 to-green-400 text-white'
                      : 'bg-white/20 backdrop-blur-sm text-gray-700 hover:bg-white/30'
                  ]">
            {{ t('invoices.filters.paid') }}
          </button>
          <button @click="filterInvoices('pending')" 
                  :class="[
                    'px-3 py-1.5 text-xs sm:text-sm rounded-lg transition transform hover:scale-105', 
                    currentFilter === 'pending' 
                      ? 'bg-gradient-to-r from-blue-600 to-blue-400 text-white'
                      : 'bg-white/20 backdrop-blur-sm text-gray-700 hover:bg-white/30'
                  ]">
            {{ t('invoices.filters.unpaid') }}
          </button>
        </div>
      </div>
      
      <!-- Invoice Grid -->
      <div v-if="loading" class="text-center py-8">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
        <p class="text-gray-600 mt-4 text-sm sm:text-base">{{ t('invoices.loading') }}</p>
      </div>
      
      <div v-else-if="factures.length === 0" class="text-center py-8 sm:py-16 bg-white backdrop-blur-md rounded-lg shadow-lg border border-gray-100">
        <font-awesome-icon :icon="['fas', 'file-invoice']" class="text-4xl sm:text-5xl text-blue-400 mb-4" />
        <h2 class="text-xl sm:text-2xl font-semibold text-gray-700 mb-2">{{ t('invoices.noInvoice') }}</h2>
        <p class="text-sm sm:text-base text-gray-600 mb-6">{{ emptyStateMessage }}</p>
        <router-link to="/" class="px-4 sm:px-6 py-2 sm:py-3 bg-gradient-to-r from-blue-600 to-blue-400 text-white rounded-lg hover:from-blue-700 hover:to-blue-500 transition transform hover:scale-105 shadow-md text-sm sm:text-base">
          {{ t('cart.continueShopping') }}
        </router-link>
      </div>
      
      <div v-else class="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="facture in factures" :key="facture.factureId" 
            :data-facture-id="facture.factureId"
            class="bg-white backdrop-blur-md rounded-lg shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl hover:border-blue-200 transition-all duration-200"
            @click="selectedFacture = facture">
          <div class="p-4 sm:p-6">
            <!-- Invoice header with code and status -->
            <div class="flex justify-between items-start mb-3 sm:mb-4">
              <h3 class="text-base sm:text-lg font-semibold text-blue-600">{{ facture.factureCode }}</h3>
              <span class="px-2 py-1 text-xs rounded-full flex items-center shadow-sm" 
                    :class="getStatusClasses(facture)">
                <font-awesome-icon :icon="getStatusIcon(facture)" class="mr-1" />
                {{ getStatusLabel(facture) }}
              </span>
            </div>
            
            <!-- Date -->
            <div class="text-xs sm:text-sm text-gray-500 mb-3 sm:mb-4">
              {{ new Date(facture.generatedAt).toLocaleDateString() }}
              
              <!-- Show order reference if available -->
              <div v-if="facture.orderId" class="mt-2 text-blue-600 flex items-center text-xs sm:text-sm">
                <font-awesome-icon :icon="['fas', 'shopping-cart']" class="mr-1 text-xs" />
                <router-link :to="`/orders?highlight=${facture.orderId}`" class="hover:underline">
                  Commande #{{ facture.orderId }}
                </router-link>
              </div>
            </div>
            
            <!-- Amount -->
            <div class="flex justify-between items-center mb-3 sm:mb-4">
              <span class="text-sm sm:text-base text-gray-700">{{ t('invoices.amount') }}:</span>
              <span class="text-base sm:text-lg font-semibold text-blue-600 bg-blue-50 px-2 sm:px-3 py-1 rounded-full">{{ formatPrice(facture.totalAmount || 0) }}</span>
            </div>
            
            <!-- Payment method -->
            <div v-if="facture.paymentMethod && facture.paymentMethod !== 'unknown' && getPaymentMethodLabel(facture.paymentMethod) !== t('common.unknown')" class="flex justify-between items-center mb-3 sm:mb-4">
              <span class="text-sm sm:text-base text-gray-700">{{ t('checkout.paymentMethod') }}:</span>
              <span class="px-2 sm:px-3 py-1 rounded-full text-xs flex items-center shadow-sm" 
                    :class="getPaymentMethodClasses(facture.paymentMethod)">
                <font-awesome-icon :icon="getPaymentMethodIcon(facture.paymentMethod)" class="mr-1" />
                {{ getPaymentMethodLabel(facture.paymentMethod) }}
              </span>
            </div>
            
            <!-- Action buttons -->
            <div class="flex flex-wrap gap-2 mt-4 sm:mt-6">
              <button @click.stop="viewPdf(facture.factureId)" 
                      class="flex-1 sm:flex-none px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition flex items-center justify-center shadow-sm text-xs sm:text-sm">
                <font-awesome-icon :icon="['fas', 'eye']" class="mr-1.5" />
                {{ t('invoices.view') }}
              </button>
              
              <button @click.stop="downloadPdf(facture.factureId)" 
                      class="flex-1 sm:flex-none px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition flex items-center justify-center shadow-sm text-xs sm:text-sm">
                <font-awesome-icon :icon="['fas', 'download']" class="mr-1.5" />
                {{ t('invoices.download') }}
              </button>
              
              <!-- Special Pay button for bank transfers -->
              <button v-if="facture.paymentMethod === 'bank' && 
                           !facture.isPaid" 
                      @click.stop="processPayment(facture.factureId)" 
                      :disabled="processingPayment === facture.factureId || facture.transferStatus === 'pending'"
                      class="flex-1 sm:flex-none px-3 py-1.5 bg-gradient-to-r from-orange-500 to-orange-400 text-white rounded-lg hover:from-orange-600 hover:to-orange-500 transition flex items-center justify-center shadow-sm text-xs sm:text-sm disabled:opacity-50 disabled:cursor-not-allowed">
                <font-awesome-icon :icon="['fas', 'university']" class="mr-1.5" />
                <span v-if="facture.hasTransferData || facture.transferStatus === 'pending'">{{ t('invoices.bankTransferNotification.pendingApproval') }}</span>
                <span v-else>{{ t('invoices.bankTransferNotification.makeTransfer') }}</span>
              </button>

              <!-- Regular Pay button -->
              <button v-else-if="!facture.isPaid && facture.paymentMethod !== 'bank'" 
                      @click.stop="processPayment(facture.factureId)" 
                      class="flex-1 sm:flex-none px-3 py-1.5 bg-gradient-to-r from-green-500 to-green-400 text-white rounded-lg hover:from-green-600 hover:to-green-500 transition flex items-center justify-center shadow-sm text-xs sm:text-sm">
                <font-awesome-icon :icon="['fas', 'credit-card']" class="mr-1.5" />
                {{ t('invoices.payNow') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { api } from '@/services/api';
import { formatImageUrl } from '@/services/api';
import { toast } from 'vue3-toastify';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { library } from '@fortawesome/fontawesome-svg-core';
import { 
  faFileInvoice, 
  faDownload, 
  faShoppingCart, 
  faFileInvoiceDollar, 
  faCircleNotch,
  faCheckCircle,
  faTimes,
  faCreditCard,
  faEye,
  faMoneyBillWave,
  faTruck,
  faUniversity,
  faClock,
  faInfoCircle,
  faExclamationCircle,
  faTimesCircle,
  faSearch
} from '@fortawesome/free-solid-svg-icons';
import { faPaypal } from '@fortawesome/free-brands-svg-icons';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { storeToRefs } from 'pinia';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';
import 'vue3-toastify/dist/index.css';
import { orderService } from '@/services/orderService';
import { useI18n } from 'vue-i18n';
import { paymentService } from '@/services/paymentService';

// Register FontAwesome icons
library.add(
  faFileInvoice, 
  faDownload, 
  faShoppingCart, 
  faFileInvoiceDollar, 
  faCircleNotch, 
  faCheckCircle, 
  faTimes, 
  faCreditCard, 
  faEye,
  faMoneyBillWave,
  faTruck,
  faUniversity,
  faPaypal,
  faClock,
  faInfoCircle,
  faExclamationCircle,
  faTimesCircle,
  faSearch
);

// Interfaces
interface Facture {
  factureId: string;
  factureCode: string;
  generatedAt: string;
  pdfPath: string;
  isPaid?: boolean;
  clientName?: string;
  entrepriseName?: string;
  orderId?: string;
  totalAmount?: number;
  paymentMethod?: string;
  transferStatus?: string;
  isRejected?: boolean;
  status?: string; // Add status field
  isPendingPayment?: boolean;
  hasTransferData?: boolean;
  hasBeenPaidByCustomer?: boolean;
  transferId?: string;
}

interface CartItem {
  cartItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
  imageUrl: string;
}

// Stores
const authStore = useAuthStore();
const cartStore = useCartStore();
const route = useRoute();
const router = useRouter();
const { user } = storeToRefs(authStore);
const { t } = useI18n();

// Reactive vars
const factures = ref<Facture[]>([]);
const allInvoices = ref<Facture[]>([]);
const cartItems = ref<CartItem[]>([]);
const loading = ref(true);
const loadingCart = ref(true);
const currentFilter = ref('all');
const searchTerm = ref('');
const activeTab = ref(route.query.activeTab as string || 'invoices');
const showPurchaseSuccess = ref(route.query.success === 'true' || route.query.newPurchase === 'true');
const processingPurchase = ref(false);
const processingPayment = ref<string | null>(null);
const error = ref<string | null>(null);
const highlightedOrderId = ref(route.query.newOrder as string || null);
const showBankTransferMessage = ref(false);
const showRejectedTransferMessage = ref(false);
const requireMultipleTransfers = ref(route.query.requireMultipleTransfers === 'true');
const bankPaymentMethod = ref(route.query.paymentMethod === 'bank');
const selectedFacture = ref<Facture | null>(null);

// Computed
const isClient = computed(() => user.value?.role === 'Client');
const isEntrepriseAdmin = computed(() => user.value?.role === 'EntrepriseAdmin');
const isAdmin = computed(() => user.value?.role === 'Admin');

const cartTotal = computed(() => {
  return cartItems.value.reduce((total, item) => {
    return total + (item.quantity * item.unitPrice);
  }, 0);
});

const emptyStateMessage = computed(() => {
  if (isClient.value) {
    return 'Vos factures apparaîtront ici après vos achats';
  } else if (isEntrepriseAdmin.value) {
    return 'Aucune facture trouvée pour votre entreprise';
  } else {
    return 'Aucune facture trouvée dans le système';
  }
});

// Check for orderId from query parameter
const orderId = computed(() => route.query.orderId);
const isNewPurchase = computed(() => route.query.newPurchase === 'true');

// Methods
const goToInvoices = () => {
  // Navigate to /factures without any query parameters
  router.push('/factures');
  activeTab.value = 'invoices';
  
  // Refresh the invoices list to ensure we get all client's invoices
  fetchFactures();
};

// Watch route changes
watch(() => route.path, (newPath) => {
  if (newPath === '/factures') {
    console.log('Route changed to factures page, query params:', route.query);
    fetchFactures();
    
    // Show success message if paymentSuccess is true
    if (route.query.paymentSuccess === 'true') {
      showPurchaseSuccess.value = true;
      console.log('Payment success detected, showing success message');
      
      // Auto dismiss after 5 seconds
      setTimeout(() => {
        showPurchaseSuccess.value = false;
      }, 5000);
    }
    
    // Set filter based on URL if present
    if (route.query.filter) {
      currentFilter.value = route.query.filter as string;
    } else if (route.query.orderId) {
      // If we have an orderId, set the filter to show this specific invoice
      currentFilter.value = 'all';
    }
  }
});

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'TND'
  }).format(price);
};

// Fetch cart items
const fetchCartItems = async () => {
  try {
    loadingCart.value = true;
    
    // Use cartItems directly from the store instead of a non-existent method
    // Previous code: const items = await cartStore.getCartItems();
    console.log('Fetching cart items from store...');
    
    // Get items directly from the cartStore.cartItems
    cartItems.value = cartStore.cartItems.map(item => ({
      cartItemId: item.cartItemId,
      name: item.productName,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      imageUrl: item.imageUrl
    }));
    
    console.log('Cart items loaded:', cartItems.value.length);
  } catch (error: any) {
    console.error('Failed to fetch cart items:', error);
    toast.error(t('cart.error.update'), {
      position: "top-right",
      autoClose: 3000,
    });
  } finally {
    loadingCart.value = false;
  }
};

// Fetch invoices based on role
const fetchFactures = async () => {
  try {
    loading.value = true;
    error.value = null;
    
    console.log('Starting to fetch invoices...');
    
    // Build the API endpoint based on the presence of orderId or newOrder parameter
    let endpoint = '/facture/client';
    
    // Check if we have a newOrder parameter (coming from OrderConfirmation)
    if (highlightedOrderId.value) {
      console.log(`Fetching invoice for specific new order: ${highlightedOrderId.value}`);
      endpoint = `/facture/by-order/${highlightedOrderId.value}`;
      
      // First get the order details to get the correct payment status
      try {
        const orderDetails = await orderService.getOrderById(highlightedOrderId.value);
        console.log('Order details:', orderDetails);
        
        // Get invoice for the new order
        const response = await orderService.getOrderInvoice(highlightedOrderId.value);
        
        if (response) {
          // Process response and set the invoices
          if (Array.isArray(response)) {
            allInvoices.value = response.map(invoice => {
              const isMultipleTransfers = requireMultipleTransfers.value && bankPaymentMethod.value;
              // For bank transfers with multiple vendors, do NOT mark as paid initially
              const isInitialLoad = route.query.success === 'true' && !route.query.returnFromPayment;
              
              return {
                ...invoice,
                orderId: highlightedOrderId.value,
                paymentMethod: orderDetails?.paymentMethod || invoice.paymentMethod || 'card',
                // For initial load of multiple transfers, force all to be unpaid
                isPaid: isInitialLoad && isMultipleTransfers ? false : invoice.isPaid,
                isPendingPayment: false,
                // For bank transfers with multiple vendors, explicitly set transfer status to null initially
                transferStatus: isInitialLoad && isMultipleTransfers ? null : invoice.transferStatus
              };
            });
          } else if (response.$values) {
            allInvoices.value = response.$values.map(invoice => {
              const isMultipleTransfers = requireMultipleTransfers.value && bankPaymentMethod.value;
              // For bank transfers with multiple vendors, do NOT mark as paid initially
              const isInitialLoad = route.query.success === 'true' && !route.query.returnFromPayment;
              
              return {
                ...invoice,
                orderId: highlightedOrderId.value,
                paymentMethod: orderDetails?.paymentMethod || invoice.paymentMethod || 'card',
                // For initial load of multiple transfers, force all to be unpaid
                isPaid: isInitialLoad && isMultipleTransfers ? false : invoice.isPaid,
                isPendingPayment: false,
                // For bank transfers with multiple vendors, explicitly set transfer status to null initially
                transferStatus: isInitialLoad && isMultipleTransfers ? null : invoice.transferStatus
              };
            });
          } else {
            // Single invoice
            const isMultipleTransfers = requireMultipleTransfers.value && bankPaymentMethod.value;
            // For bank transfers with multiple vendors, do NOT mark as paid initially
            const isInitialLoad = route.query.success === 'true' && !route.query.returnFromPayment;
            
            allInvoices.value = [{
              ...response,
              orderId: highlightedOrderId.value,
              paymentMethod: orderDetails?.paymentMethod || response.paymentMethod || 'card',
              // For initial load of multiple transfers, force all to be unpaid
              isPaid: isInitialLoad && isMultipleTransfers ? false : response.isPaid,
              isPendingPayment: false,
              // For bank transfers with multiple vendors, explicitly set transfer status to null initially
              transferStatus: isInitialLoad && isMultipleTransfers ? null : response.transferStatus
            }];
          }
          
          console.log('Loaded invoice for the new order:', allInvoices.value);
          factures.value = [...allInvoices.value];
          
          // Show success message for the new order
          if (route.query.success === 'true') {
            toast.success(t('checkout.orderCreationSuccess'), {
              position: "top-right",
              autoClose: 5000
            });
          }
          
          return; // Exit early since we've already set up the invoice
        }
      } catch (orderErr) {
        console.error('Error fetching order details or invoice:', orderErr);
      }
    } else if (orderId.value) {
      console.log(`Fetching invoices for order: ${orderId.value}`);
      endpoint = `/facture/by-order/${orderId.value}`;
      
      // First get the order details to get the correct payment status
      try {
        const orderDetails = await orderService.getOrderById(orderId.value);
        console.log('Order details:', orderDetails);
        
        // IMPORTANT FIX: Check if the order is marked as paid
        if (orderDetails && orderDetails.isPaid === true) {
          // Get invoice and ensure it shows as paid if the order is paid
          const response = await orderService.getOrderInvoice(orderId.value);
          
          if (response) {
            // Force isPaid to true if the order is paid, regardless of invoice status
            if (Array.isArray(response)) {
              allInvoices.value = response.map(invoice => ({
                ...invoice,
                isPaid: true, // Force set to true based on order payment status
                isPendingPayment: false,
                paymentMethod: orderDetails.paymentMethod || invoice.paymentMethod || 'card'
              }));
            } else if (response.$values) {
              allInvoices.value = response.$values.map(invoice => ({
                ...invoice,
                isPaid: true, // Force set to true based on order payment status
                isPendingPayment: false,
                paymentMethod: orderDetails.paymentMethod || invoice.paymentMethod || 'card'
              }));
            } else {
              // Single invoice
              allInvoices.value = [{
                ...response,
                isPaid: true, // Force set to true based on order payment status
                isPendingPayment: false,
                paymentMethod: orderDetails.paymentMethod || response.paymentMethod || 'card'
              }];
            }
            
            console.log('Synchronized invoice payment status with paid order:', allInvoices.value);
            applyFilters();
            return; // Exit early since we've already set up the invoices
          }
        }
      } catch (orderErr) {
        console.error('Error fetching order details:', orderErr);
        // Continue with regular invoice fetching if order details fail
      }
    }
    
    // Rest of the existing invoice fetching code
    console.log('Using endpoint:', endpoint);
    console.log('API Key present:', !!authStore.apiKey);
    
    // Use specialized service for order invoices if we have an order ID
    let response;
    let orderPaymentStatus = null;
    
    if (orderId.value) {
      try {
        // Get payment method from URL
        const paymentMethodFromUrl = route.query.paymentMethod as string;
        
        // Get invoice
        response = await orderService.getOrderInvoice(orderId.value);
        console.log('Invoice response from orderService:', response);
        
        // Handle response format
        if (response && !Array.isArray(response)) {
          response.orderId = orderId.value; // Ensure orderId is attached
          response.paymentMethod = paymentMethodFromUrl || response.paymentMethod;
        }
      } catch (serviceErr) {
        console.error('Error with orderService, falling back to direct API call:', serviceErr);
        response = await api.get(endpoint);
        response = response.data;
      }
    } else {
      // When fetching all invoices (no orderId)
      try {
        // Fetch all client invoices
        response = await api.get(endpoint);
        console.log('Invoice API response:', response);
        response = response.data;
      } catch (err) {
        console.error('Error fetching all invoices:', err);
        throw err;
      }
    }
    
    // Process the response data
    if (Array.isArray(response)) {
      allInvoices.value = response.map(invoice => ({
        ...invoice,
        isPaid: invoice.isPaid || false,
        isPendingPayment: !invoice.isPaid,
        orderId: invoice.orderId,
        paymentMethod: invoice.paymentMethod || 'unknown'
      }));
      console.log(`Loaded ${allInvoices.value.length} invoices directly`);
    } else if (response && response.$values) {
      allInvoices.value = response.$values.map(invoice => ({
        ...invoice,
        isPaid: invoice.isPaid || false,
        isPendingPayment: !invoice.isPaid,
        orderId: invoice.orderId,
        paymentMethod: invoice.paymentMethod || 'unknown'
      }));
      console.log(`Loaded ${allInvoices.value.length} invoices from $values`);
    } else if (response && !Array.isArray(response) && typeof response === 'object') {
      // Single invoice object
      allInvoices.value = [{
        ...response,
        isPaid: response.isPaid || false,
        isPendingPayment: !response.isPaid,
        orderId: response.orderId || orderId.value,
        paymentMethod: response.paymentMethod || 'unknown'
      }];
      console.log('Loaded single invoice object');
    } else {
      console.error('Unexpected response format:', response);
      error.value = 'Format de réponse inattendu';
      allInvoices.value = [];
    }
    
    // Auto-detect multiple invoices from the same order with bank payment method
    // and treat them as requiring multiple transfers
    const bankInvoices = allInvoices.value.filter(inv => inv.paymentMethod === 'bank');
    const uniqueOrderIds = new Set(bankInvoices.map(inv => inv.orderId).filter(Boolean));
    
    // If we have multiple bank invoices for the same order, we need multiple transfers
    if (bankInvoices.length > 1 && uniqueOrderIds.size === 1) {
      console.log('Auto-detected multiple bank invoices for the same order');
      
      // Count how many are unpaid
      const unpaidBankInvoices = bankInvoices.filter(inv => !inv.isPaid);
      console.log(`Found ${unpaidBankInvoices.length} unpaid bank invoices out of ${bankInvoices.length} total`);
      
      if (unpaidBankInvoices.length > 0) {
        console.log('Setting multiple transfers flags for unpaid bank invoices');
        
        // Force all unpaid bank invoices to be pending
        allInvoices.value = allInvoices.value.map(invoice => {
          if (invoice.paymentMethod === 'bank' && !invoice.isPaid) {
            return {
              ...invoice,
              transferStatus: 'pending',
              status: 'pending', 
              isPaid: false,
              isPendingPayment: true,
              isRejected: false,
              // NEW: Add flags to indicate this is a new invoice without transfer data
              hasTransferData: false,
              hasBeenPaidByCustomer: false
            };
          }
          return invoice;
        });
        
        // Set the requireMultipleTransfers flag
        requireMultipleTransfers.value = true;
        bankPaymentMethod.value = true;
        
        // If not already on the multiple transfers page, redirect there
        if (route.query.requireMultipleTransfers !== 'true' && route.query.success === 'true') {
          const orderId = Array.from(uniqueOrderIds)[0];
          console.log(`Redirecting to multiple transfers page for order ${orderId}`);
          
          // Update route without full reload
          router.replace({
            query: {
              ...route.query,
              requireMultipleTransfers: 'true',
              newOrder: orderId,
              paymentMethod: 'bank'
            }
          });
          
          // Store the bank transfer info in localStorage
          const bankTransferInfo = {
            requireMultipleTransfers: true,
            paymentMethod: 'bank',
            orderId: orderId
          };
          localStorage.setItem('bankTransferInfo', JSON.stringify(bankTransferInfo));
        }
      } else {
        console.log('All bank invoices are paid, no need for multiple transfers notification');
        // All bank invoices are paid, remove the flags
        requireMultipleTransfers.value = false;
        bankPaymentMethod.value = false;
        
        // Remove from localStorage if exists
        try {
          localStorage.removeItem('bankTransferInfo');
        } catch (e) {
          console.error('Error removing bank transfer info from localStorage:', e);
        }
      }
    }
    
    // Fetch and update bank transfer status for each facture
    await enrichBankTransfers();
    
    // Apply current filter or payment success filter
    applyFilters();
    
    // If this is a new purchase, show a success toast
    if (isNewPurchase.value) {
      toast.success(t('checkout.orderCreationSuccess'), {
        position: "top-right",
        autoClose: 5000
      });
    }
  } catch (err: any) {
    console.error('Error fetching invoices:', err);
    
    if (err.response) {
      console.error('Response error:', err.response);
      
      switch (err.response.status) {
        case 401:
          error.value = 'Session expirée. Veuillez vous reconnecter.';
          toast.error('Session expirée. Veuillez vous reconnecter.', {
            position: "top-right",
            autoClose: 3000
          });
          break;
        case 403:
          error.value = 'Vous n\'avez pas les permissions pour accéder à ces factures.';
          toast.error('Accès refusé.', {
            position: "top-right",
            autoClose: 3000
          });
          break;
        case 404:
          error.value = 'Aucune facture trouvée.';
          toast.info('Aucune facture trouvée.', {
            position: "top-right", 
            autoClose: 3000
          });
          break;
        default:
          error.value = `Erreur lors du chargement des factures (${err.response.status})`;
          toast.error(`Erreur lors du chargement des factures (${err.response.status})`, {
            position: "top-right",
            autoClose: 3000
          });
      }
    } else {
      error.value = 'Erreur de connexion au serveur.';
      toast.error('Erreur de connexion au serveur.', {
        position: "top-right",
        autoClose: 3000
      });
    }
    
    factures.value = [];
    allInvoices.value = [];
  } finally {
    loading.value = false;
  }
};

// Process purchase and generate invoice
const processPurchase = async () => {
  try {
    processingPurchase.value = true;
    
    // Check if cart has items
    if (cartItems.value.length === 0) {
      toast.error('Votre panier est vide', {
        position: "top-right",
        autoClose: 3000,
      });
      return;
    }
    
    // Save cart data to localStorage before navigating
    // This ensures the OrderConfirmation page can access the cart items
    if (cartStore) {
      cartStore.saveLocalCart();
    }
    
    toast.info('Redirection vers la page de confirmation...', {
      position: "top-right",
      autoClose: 2000,
    });
    
    // Redirect to the order confirmation page where shipping details and payment can be entered
    router.push('/order-confirmation');
    
  } catch (error: any) {
    console.error('Failed to process purchase:', error);
    toast.error('Erreur lors de la finalisation de l\'achat', {
      position: "top-right",
      autoClose: 3000,
    });
  } finally {
    processingPurchase.value = false;
  }
};

// Format date for display
const formatDate = (dateString: string): string => {
  const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('fr-FR', options);
};

// View PDF in new tab with proper blob handling and no caching
const viewPdf = async (factureId: string): Promise<void> => {
  try {
    loading.value = true;
    
    // Find the facture object to get the factureCode
    const facture = factures.value.find(f => f.factureId === factureId);
    if (!facture) {
      toast.error('Facture introuvable dans la liste locale', {
        position: "top-right",
        autoClose: 3000
      });
      loading.value = false;
      return;
    }
    
    console.log(`Attempting to view invoice: ${facture.factureCode} (${factureId})`);
    
    try {
      // Don't use the orderService function - instead fetch the PDF directly with cache-busting
      const timestamp = new Date().getTime(); // Add timestamp to prevent caching
      
      // Direct API call with cache busting parameter
      const response = await api.get(`/facture/download/${factureId}?t=${timestamp}`, {
        responseType: 'blob'
      });
      
      // Create a new blob URL each time
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      
      // Open in new window
      window.open(url, '_blank');
      
      // Clean up the URL object after a short delay
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 100);
      
      toast.success(`Facture ${facture.factureCode} ouverte dans un nouvel onglet`, {
        position: "top-right",
        autoClose: 2000
      });
    } catch (error: any) {
      console.error('Error fetching PDF:', error);
      toast.error(`Erreur lors de l'affichage: ${error.message}`, {
        position: "top-right",
        autoClose: 3000
      });
    }
    
  } catch (err: any) {
    console.error('Failed to view invoice:', err);
    
    toast.error(`Erreur lors de l'affichage: ${err.message}`, {
      position: "top-right",
      autoClose: 3000
    });
  } finally {
    loading.value = false;
  }
};

// Download PDF to device with improved error handling
const downloadPdf = async (factureId: string): Promise<void> => {
  try {
    loading.value = true;
    
    // Find the facture to get the factureCode as fallback
    const facture = factures.value.find(f => f.factureId === factureId);
    if (!facture) {
      toast.error('Facture introuvable dans la liste locale', {
        position: "top-right",
        autoClose: 3000
      });
      loading.value = false;
      return;
    }
    
    console.log(`Attempting to download invoice: ${facture.factureCode} (${factureId})`);
    
    try {
      // Use the orderService function which properly handles API keys and formats
      // Pass the invoice code as the fourth parameter to use as filename
      // We pass null as the orderId since it's not required for downloading
      await orderService.viewOrDownloadInvoice(null, factureId, true, facture.factureCode);
      
      toast.success(`Téléchargement de la facture: ${facture.factureCode}`, {
        position: "top-right",
        autoClose: 2000
      });
    } catch (error: any) {
      console.error('Failed to download invoice:', error);
      toast.error(`Erreur lors du téléchargement: ${error.message}`, {
        position: "top-right",
        autoClose: 3000
      });
    }
    
  } catch (err: any) {
    console.error('Failed to download invoice:', err);
    
    toast.error(`Erreur lors du téléchargement: ${err.message}`, {
      position: "top-right",
      autoClose: 3000
    });
  } finally {
    loading.value = false;
  }
};

// Process payment for an unpaid invoice
const processPayment = async (factureId: string): Promise<void> => {
  try {
    processingPayment.value = factureId;
    console.log(`Processing payment for invoice: ${factureId}`);
    
    // Find the invoice to get the orderId if available
    const invoice = factures.value.find(f => f.factureId === factureId);
    
    // Check if payment is already pending for this invoice
    // BUT skip this check if we're on the multiple transfers page
    if (invoice && invoice.paymentMethod === 'bank' && 
        (invoice.transferStatus === 'pending' || getStatusLabel(invoice) === 'En attente d\'approbation') &&
        !requireMultipleTransfers.value) {
      toast.info('Un paiement par virement est déjà en attente d\'approbation pour cette facture', {
        position: "top-right",
        autoClose: 5000
      });
      processingPayment.value = null;
      return;
    }
    
    // Redirect to payment page with the invoice ID and orderId if available
    const queryParams: Record<string, string> = {
      factureId
    };
    
    // Add orderId if available
    if (invoice?.orderId) {
      queryParams.orderId = invoice.orderId;
    } else if (orderId.value) {
      queryParams.orderId = orderId.value as string;
    }
    
    // If coming from multiple transfers notification, add a flag
    if (requireMultipleTransfers.value) {
      queryParams.from = 'multipleTransfers';
    }
    
    router.push({
      path: '/payment',
      query: queryParams
    });
  } catch (err: any) {
    console.error('Payment processing error:', err);
    toast.error('Erreur lors du traitement du paiement', {
      position: "top-right",
      autoClose: 3000
    });
  } finally {
    processingPayment.value = null;
  }
};

// Navigate to the order details page for an invoice
const viewOrderForInvoice = (invoiceId: string): void => {
  // Find the invoice to get the associated order ID
  const invoice = factures.value.find(f => f.factureId === invoiceId);
  if (invoice && invoice.orderId) {
    console.log(`Navigating to order: ${invoice.orderId} for invoice: ${invoiceId}`);
    router.push({
      path: '/orders',
      query: { highlight: invoice.orderId }
    });
  } else if (orderId.value) {
    // Use the orderId from URL if invoice doesn't have one
    console.log(`Navigating to order from URL param: ${orderId.value}`);
    router.push({
      path: '/orders',
      query: { highlight: orderId.value }
    });
  } else {
    toast.info('Aucune commande associée à cette facture', {
      position: "top-right",
      autoClose: 3000
    });
  }
};

// Apply the current filter to the invoices
const applyFilters = (): void => {
  console.log('Applying filters with currentFilter:', currentFilter.value);
  console.log('Current route query params:', route.query);
  console.log('Search term:', searchTerm.value);
  
  // If payment success is in the URL, show only paid invoices
  if (route.query.paymentSuccess === 'true' && currentFilter.value === 'all' && !route.query.orderId) {
    console.log('Payment success detected in URL, showing only paid invoices');
    currentFilter.value = 'paid';
  }
  
  // Apply the selected filter first
  let filteredInvoices: Facture[] = [];
  
  switch (currentFilter.value) {
    case 'paid':
      filteredInvoices = allInvoices.value.filter((invoice: Facture) => invoice.isPaid === true);
      console.log(`Filter: showing ${filteredInvoices.length} paid invoices out of ${allInvoices.value.length}`);
      break;
    case 'pending':
      filteredInvoices = allInvoices.value.filter((invoice: Facture) => invoice.isPaid !== true);
      console.log(`Filter: showing ${filteredInvoices.length} unpaid invoices out of ${allInvoices.value.length}`);
      break;
    default: // 'all'
      filteredInvoices = [...allInvoices.value];
      console.log(`Filter: showing all ${filteredInvoices.length} invoices`);
  }
  
  // Then apply search term if present
  if (searchTerm.value.trim()) {
    const search = searchTerm.value.toLowerCase().trim();
    
    filteredInvoices = filteredInvoices.filter((invoice: Facture) => {
      // Search in multiple fields
      return (
        // Invoice code/reference
        (invoice.factureCode && invoice.factureCode.toLowerCase().includes(search)) ||
        // Amount (convert to string first)
        (invoice.totalAmount && invoice.totalAmount.toString().includes(search)) ||
        // Order ID if available
        (invoice.orderId && invoice.orderId.toLowerCase().includes(search)) ||
        // Payment method
        (invoice.paymentMethod && invoice.paymentMethod.toLowerCase().includes(search)) ||
        // Date (format first to make searchable)
        (invoice.generatedAt && new Date(invoice.generatedAt).toLocaleDateString().includes(search))
      );
    });
    
    console.log(`Search: reduced to ${filteredInvoices.length} invoices matching "${search}"`);
  }
  
  factures.value = filteredInvoices;
};

// Clear search field and re-apply filters
const clearSearch = (): void => {
  searchTerm.value = '';
  applyFilters();
};

// Change filter and update URL
const filterInvoices = (filter: string): void => {
  currentFilter.value = filter;
  
  // Update URL to reflect the current filter without reloading the page
  const query = { ...route.query };
  
  // Remove paymentSuccess when changing filters manually
  if (query.paymentSuccess) {
    delete query.paymentSuccess;
  }
  
  // If "all" filter is selected, remove orderId, newPurchase, and paymentMethod parameters
  // to fetch all invoices instead of a specific one
  if (filter === 'all') {
    delete query.filter;
    delete query.orderId;
    delete query.newPurchase;
    delete query.paymentMethod;
    delete query.newOrder;
    
    // Update URL first without orderId
    router.replace({ query });
    
    // Then fetch all invoices immediately
    if (orderId.value || highlightedOrderId.value) {
      // Clear the computed property values by updating the route
      orderId.value = undefined;
      highlightedOrderId.value = null;
      
      // Fetch all invoices instead of the filtered ones
      api.get('/facture/client').then(response => {
        console.log('Fetched all invoices:', response.data);
        // Process the response data
        const fetchedInvoices = response.data;
        
        if (Array.isArray(fetchedInvoices)) {
          allInvoices.value = fetchedInvoices.map(invoice => ({
            ...invoice,
            isPaid: invoice.isPaid || invoice.paymentStatus === 'paid',
            paymentMethod: invoice.paymentMethod || 'unknown'
          }));
        } else if (fetchedInvoices && fetchedInvoices.$values) {
          allInvoices.value = fetchedInvoices.$values.map(invoice => ({
            ...invoice,
            isPaid: invoice.isPaid || invoice.paymentStatus === 'paid',
            paymentMethod: invoice.paymentMethod || 'unknown'
          }));
        }
        
        // Apply the 'all' filter to show all invoices
        factures.value = [...allInvoices.value];
        console.log(`Now showing all ${factures.value.length} invoices`);
      }).catch(error => {
        console.error('Error fetching all invoices:', error);
        toast.error('Erreur lors du chargement des factures', {
          position: "top-right",
          autoClose: 3000
        });
      });
    } else {
      // Just apply the filter to existing data
      factures.value = [...allInvoices.value];
    }
  } else {
    query.filter = filter;
    // Update the URL
    router.replace({ query });
    // Apply the filter to existing data
    applyFilters();
  }
};

onMounted(async () => {
  // General URL parameters
  const paymentMethod = route.query.paymentMethod as string;
  const newOrder = route.query.newOrder as string;
  const returnFromPayment = route.query.returnFromPayment === 'true';
  const paidInvoiceId = route.query.paidInvoice as string;
  
  // Set initial filter based on URL
  if (route.query.filter) {
    currentFilter.value = route.query.filter as string;
  } else if (route.query.paymentSuccess === 'true' && !route.query.orderId) {
    currentFilter.value = 'paid';
  } else {
    currentFilter.value = 'all';
  }

  // Initial success message for new purchases
  if (route.query.success === 'true' || route.query.newPurchase === 'true') {
    showPurchaseSuccess.value = true;
    setTimeout(() => {
      showPurchaseSuccess.value = false;
    }, 5000);
  }

  // Store bank transfer info if it's a new order with multiple transfers
  if (newOrder && paymentMethod === 'bank' && route.query.requireMultipleTransfers === 'true') {
    const bankTransferInfo = {
      requireMultipleTransfers: true,
      paymentMethod: 'bank',
      orderId: newOrder
    };
    localStorage.setItem('bankTransferInfo', JSON.stringify(bankTransferInfo));
    requireMultipleTransfers.value = true;
    bankPaymentMethod.value = true;
  }
  
  // Load bank transfer info from localStorage if exists
  let bankTransferInfo = null;
  try {
    const storedInfo = localStorage.getItem('bankTransferInfo');
    if (storedInfo) {
      bankTransferInfo = JSON.parse(storedInfo);
      requireMultipleTransfers.value = bankTransferInfo.requireMultipleTransfers;
      bankPaymentMethod.value = bankTransferInfo.paymentMethod === 'bank';
      
      // If returning from payment, update URL to show multiple transfers required
      if (returnFromPayment && !route.query.requireMultipleTransfers) {
        router.replace({
          query: {
            ...route.query,
            requireMultipleTransfers: 'true',
            paymentMethod: 'bank',
            newOrder: bankTransferInfo.orderId
          }
        });
      }
    }
  } catch (e) {
    console.error('Error parsing stored bank transfer info:', e);
  }
  
  // Fetch all invoices and cart items
  await fetchFactures();
  await fetchCartItems();
  
  // Special handling for return from payment with paid invoice ID
  if (returnFromPayment && paidInvoiceId && bankTransferInfo?.orderId) {
    try {
      // Fetch latest invoices for the order directly from the API
      const response = await api.get(`/facture/by-order/${bankTransferInfo.orderId}`);
      let invoices = response.data.$values || response.data;
      if (!Array.isArray(invoices)) invoices = [invoices];
      
      // Process the invoices to ensure correct payment status
      allInvoices.value = invoices.map(inv => {
        if (inv.factureId === paidInvoiceId) {
          // The invoice we just paid should be marked as pending approval
          return { ...inv, transferStatus: 'pending' };
        }
        // Keep other invoices with their correct backend status
        return inv;
      });
      
      // Count unpaid bank invoices and update UI flags
      const unpaidBankInvoices = allInvoices.value.filter(inv => 
        inv.paymentMethod === 'bank' && !inv.isPaid
      );
      
      // Show the multiple transfers notification if there are still unpaid invoices
      requireMultipleTransfers.value = unpaidBankInvoices.length > 0;
      bankPaymentMethod.value = unpaidBankInvoices.length > 0;
      
      // If all invoices are paid, remove the bank transfer info
      if (unpaidBankInvoices.length === 0) {
        localStorage.removeItem('bankTransferInfo');
      }
      
      // Show success message for the payment
      showPurchaseSuccess.value = true;
      setTimeout(() => { showPurchaseSuccess.value = false; }, 5000);
      
      // Apply filters to update factures.value
      applyFilters();
      
      console.log(`After payment: ${unpaidBankInvoices.length} unpaid bank invoices remain`);
    } catch (err) {
      console.error('Error refreshing invoices after payment:', err);
    }
  }
});

const getPaymentMethodLabel = (method: string | undefined): string => {
  switch (method) {
    case 'card':
      return t('invoices.paymentMethods.card');
    case 'later':
      return t('invoices.paymentMethods.later');
    case 'cod':
      return t('invoices.paymentMethods.cod');
    case 'paypal':
      return t('invoices.paymentMethods.paypal');
    case 'bank':
      return t('invoices.paymentMethods.bank');
    case 'pending':
      return 'En attente de paiement';
    default:
      return t('common.unknown');
  }
};

// Get status label function updated to correctly handle all payment statuses
const getStatusLabel = (facture: any) => {
  // If the invoice is marked as paid, always show it as paid regardless of payment method
  if (facture.isPaid) {
    return t('invoices.status.paid');
  }
  
  // Handle bank transfers
  if (facture.paymentMethod === 'bank') {
    // First check if this is the exact invoice we just paid (from URL)
    if (route.query.returnFromPayment === 'true' && 
        route.query.paidInvoice === facture.factureId) {
      return 'En attente d\'approbation';
    }
    
    // Then check for rejected status
    if (facture.status === 'rejected' || 
        facture.transferStatus === 'rejected' || 
        facture.isRejected === true) {
      return 'Virement rejeté';
    }
    
    // Check if transfer data exists - show "En attente d'approbation"
    if (facture.hasTransferData || facture.transferId || 
        (facture.status === 'pending' && facture.hasBeenPaidByCustomer) ||
        facture.transferStatus === 'pending') {
      return t('invoices.bankTransferNotification.pendingApproval');
    }
    
    // Default for bank invoices that aren't paid/pending/rejected - NEW STATUS
    return t('invoices.bankTransferNotification.transferRequired');
  }
  
  return t('invoices.status.unpaid');
};

// Get status classes (updated for bank transfers)
const getStatusClasses = (facture: any) => {
  if (facture.isPaid) {
    return 'bg-green-100 text-green-800';
  }
  
  // Handle bank transfers
  if (facture.paymentMethod === 'bank') {
    // First check URL parameters for rejection
    if (route.query.factureId === facture.factureId && 
        route.query.status === 'rejected' && 
        route.query.paymentMethod === 'bank') {
      return 'bg-red-100 text-red-800';
    }
    
    // Check for rejected status explicitly
    if (facture.status === 'rejected' || 
        facture.transferStatus === 'rejected' || 
        facture.isRejected === true) {
      return 'bg-red-100 text-red-800';
    }
    
    // Check if transfer data exists - show pending style
    if (facture.hasTransferData || facture.transferId || 
        (facture.status === 'pending' && facture.hasBeenPaidByCustomer) ||
        facture.transferStatus === 'pending') {
      return 'bg-blue-100 text-blue-800';
    }
    
    // New state for unpaid bank transfers - use a distinct color
    return 'bg-orange-100 text-orange-800';
  }
  
  return 'bg-amber-100 text-amber-800';
};

// Get status icon (updated for bank transfers)
const getStatusIcon = (facture: any) => {
  if (facture.isPaid) {
    return ['fas', 'check-circle'];
  }
  
  // Handle bank transfers
  if (facture.paymentMethod === 'bank') {
    // First check URL parameters for rejection
    if (route.query.factureId === facture.factureId && 
        route.query.status === 'rejected' && 
        route.query.paymentMethod === 'bank') {
      return ['fas', 'times-circle'];
    }
    
    // Check for rejected status explicitly
    if (facture.status === 'rejected' || 
        facture.transferStatus === 'rejected' || 
        facture.isRejected === true) {
      return ['fas', 'times-circle'];
    }
    
    // Check if transfer data exists - show pending icon
    if (facture.hasTransferData || facture.transferId || 
        (facture.status === 'pending' && facture.hasBeenPaidByCustomer) ||
        facture.transferStatus === 'pending') {
      return ['fas', 'clock'];
    }
    
    // New state for unpaid bank transfers - use a university icon
    return ['fas', 'university'];
  }
  
  return ['fas', 'exclamation-circle'];
};

const getPaymentMethodIcon = (method: string | undefined): string[] => {
  switch (method) {
    case 'card':
      return ['fas', 'credit-card'];
    case 'later':
      return ['fas', 'money-bill-wave'];
    case 'cod':
      return ['fas', 'truck'];
    case 'paypal':
      return ['fab', 'paypal'];
    case 'bank':
      return ['fas', 'university'];
    case 'pending':
      return ['fas', 'clock'];
    default:
      return ['fas', 'credit-card'];
  }
};

// Helper functions to handle payment status
const handlePaymentStatus = (invoice: any, paymentMethod: string | undefined): boolean => {
  // For "Payer plus tard" method, always mark as unpaid
  if (paymentMethod === 'later' || invoice.paymentMethod === 'later') {
    return false;
  }
  
  // For bank transfers with multiple vendors, always mark as pending
  if ((paymentMethod === 'bank' || invoice.paymentMethod === 'bank') && 
      route.query.requireMultipleTransfers === 'true') {
    return false;
  }
  
  // For other payment methods from a successful order
  if (route.query.success === 'true') {
    if (paymentMethod === 'card' || paymentMethod === 'cod' || 
        paymentMethod === 'paypal' || 
        (paymentMethod === 'bank' && route.query.requireMultipleTransfers !== 'true')) {
      return true;
    }
  }
  
  // Default to the invoice's original paid status
  return invoice.isPaid || false;
};

const handlePendingStatus = (invoice: any, paymentMethod: string | undefined): boolean => {
  // For "Payer plus tard" method, always mark as pending
  if (paymentMethod === 'later' || invoice.paymentMethod === 'later') {
    return true;
  }
  
  // For bank transfers with multiple vendors, always mark as pending
  if ((paymentMethod === 'bank' || invoice.paymentMethod === 'bank') && 
      route.query.requireMultipleTransfers === 'true') {
    return true;
  }
  
  // For other payment methods from a successful order
  if (route.query.success === 'true') {
    if (paymentMethod === 'card' || paymentMethod === 'cod' || 
        paymentMethod === 'paypal' || 
        (paymentMethod === 'bank' && route.query.requireMultipleTransfers !== 'true')) {
      return false;
    }
  }
  
  // Default to the inverse of the invoice's original paid status
  return !invoice.isPaid;
};

// Get payment method styling classes based on payment method
const getPaymentMethodClasses = (method: string | undefined): string => {
  switch (method) {
    case 'card':
      return 'bg-green-100 text-green-800';
    case 'later':
      return 'bg-blue-100 text-blue-800';
    case 'cod':
      return 'bg-orange-100 text-orange-800';
    case 'paypal':
      return 'bg-indigo-100 text-indigo-800';
    case 'bank':
      return 'bg-teal-100 text-teal-800';
    case 'pending':
      return 'bg-yellow-100 text-yellow-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

// Fetch and update bank transfer status for each facture
const enrichBankTransfers = async () => {
  try {
    // Only process invoices with bank payment method
    const bankInvoices = allInvoices.value.filter(invoice => invoice.paymentMethod === 'bank');
    
    if (bankInvoices.length === 0) return;
    
    console.log('Checking bank transfer status for invoices:', bankInvoices.length);
    
    // Check if we're on the multiple transfers page for the first time (right after order creation)
    const isMultipleTransfersInitialLoad = route.query.requireMultipleTransfers === 'true' && 
                                          route.query.paymentMethod === 'bank' &&
                                          route.query.success === 'true' && 
                                          !route.query.returnFromPayment;
    
    // Special case: If this is the initial load after order creation with multiple transfers,
    // don't set invoices as pending yet
    if (isMultipleTransfersInitialLoad) {
      console.log('Initial bank transfers page load detected - invoices should be payable');
      
      // Ensure all bank invoices are NOT marked as pending
      allInvoices.value = allInvoices.value.map(invoice => {
        if (invoice.paymentMethod === 'bank') {
          return {
            ...invoice,
            transferStatus: '', // Empty string instead of null
            status: 'unpaid',
            isPaid: false,
            isPendingPayment: false,
            isRejected: false,
            // NEW: Add flags to indicate this is a new invoice without transfer data
            hasTransferData: false,
            hasBeenPaidByCustomer: false
          };
        }
        return invoice;
      });
      
      // Make sure the bank transfer pending message is still shown
      showBankTransferMessage.value = true;
      
      // Apply filters and return early - we don't need to check statuses in this case
      applyFilters();
      return;
    }
    
    let transfersFound = false;
    
    // First try to use the new client-transfers endpoint
    try {
      const transfers = await paymentService.getClientBankTransfers();
      console.log('Bank transfers data from API:', transfers);
      
      if (transfers && transfers.length > 0) {
        transfersFound = true;
        
        // Extract any rejected factureIds for manual status updating
        let rejectedFactureIds = transfers
          .filter(t => t.status === 'rejected')
          .map(t => t.factureId);
        
        console.log('Rejected facture IDs:', rejectedFactureIds);
        
        // Check if any transfers were rejected and show message if needed
        const hasRejectedTransfer = transfers.some(t => t.status === 'rejected');
        if (hasRejectedTransfer && !showRejectedTransferMessage.value) {
          showRejectedTransferMessage.value = true;
        }
        
        // Update the invoice objects with transfer status
        allInvoices.value = allInvoices.value.map(invoice => {
          if (invoice.paymentMethod === 'bank') {
            // Find matching transfer
            const transfer = transfers.find(t => t.factureId === invoice.factureId);
            
            if (transfer) {
              console.log(`Found transfer for invoice ${invoice.factureId}, status: ${transfer.status}`);
              console.log('Transfer full data:', transfer);
              
              // Force update the status based on the backend response
              return {
                ...invoice,
                transferStatus: transfer.status,
                status: transfer.status, // Ensure status is properly set
                // Update isPaid based on transfer status
                isPaid: transfer.status === 'approved',
                isPendingPayment: transfer.status === 'pending',
                isRejected: transfer.status === 'rejected' // Track rejection state
              };
            } else if (rejectedFactureIds.includes(invoice.factureId)) {
              // If facture ID matches a rejected transfer but wasn't found in the main loop
              console.log(`Manually setting rejected status for invoice ${invoice.factureId}`);
              return {
                ...invoice,
                transferStatus: 'rejected',
                status: 'rejected',
                isPaid: false,
                isPendingPayment: false,
                isRejected: true
              };
            } else {
              // Default case: If no status is found, mark as pending
              return {
                ...invoice,
                transferStatus: 'pending',
                status: 'pending',
                isPaid: false,
                isPendingPayment: true,
                isRejected: false
              };
            }
          }
          return invoice;
        });
      } else {
        // If no transfers were found, mark all bank invoices as pending by default
        allInvoices.value = allInvoices.value.map(invoice => {
          if (invoice.paymentMethod === 'bank' && !invoice.isPaid && !invoice.isRejected) {
            return {
              ...invoice,
              transferStatus: 'pending',
              status: 'pending',
              isPaid: false,
              isPendingPayment: true
            };
          }
          return invoice;
        });
      }
    } catch (transfersErr) {
      console.error('Error fetching transfers using client-transfers endpoint:', transfersErr);
    }
    
    // If no transfers found from the main endpoint, try individual checks for each facture
    if (!transfersFound) {
      console.log('No transfers found from main endpoint, checking individual factures...');
      
      for (const invoice of bankInvoices) {
        try {
          // Check status of this specific bank transfer using the payment service
          const status = await paymentService.checkTransferStatus(invoice.factureId);
          console.log(`Status for facture ${invoice.factureId}:`, status);
          
          if (status) {
            // Update the invoice with the status from the direct check
            const index = allInvoices.value.findIndex(inv => inv.factureId === invoice.factureId);
            if (index !== -1) {
              allInvoices.value[index] = {
                ...allInvoices.value[index],
                transferStatus: status,
                status: status,
                isPaid: status === 'approved',
                isPendingPayment: status === 'pending',
                isRejected: status === 'rejected'
              };
              
              // Update factures.value to match allInvoices.value
              const factureIndex = factures.value.findIndex(inv => inv.factureId === invoice.factureId);
              if (factureIndex !== -1) {
                factures.value[factureIndex] = { ...allInvoices.value[index] };
              }
              
              // Show rejection message if needed
              if (status === 'rejected' && !showRejectedTransferMessage.value) {
                showRejectedTransferMessage.value = true;
              }
            }
          } else {
            // If no status is returned, set to pending by default
            const index = allInvoices.value.findIndex(inv => inv.factureId === invoice.factureId);
            if (index !== -1) {
              allInvoices.value[index] = {
                ...allInvoices.value[index],
                transferStatus: 'pending',
                status: 'pending',
                isPaid: false,
                isPendingPayment: true,
                isRejected: false
              };
              
              // Update factures.value to match allInvoices.value
              const factureIndex = factures.value.findIndex(inv => inv.factureId === invoice.factureId);
              if (factureIndex !== -1) {
                factures.value[factureIndex] = { ...allInvoices.value[index] };
              }
            }
          }
        } catch (err) {
          console.error(`Error checking status for facture ${invoice.factureId}:`, err);
          
          // Even if there's an error, set to pending by default
          const index = allInvoices.value.findIndex(inv => inv.factureId === invoice.factureId);
          if (index !== -1) {
            allInvoices.value[index] = {
              ...allInvoices.value[index],
              transferStatus: 'pending',
              status: 'pending',
              isPaid: false,
              isPendingPayment: true,
              isRejected: false
            };
            
            // Update factures.value to match allInvoices.value
            const factureIndex = factures.value.findIndex(inv => inv.factureId === invoice.factureId);
            if (factureIndex !== -1) {
              factures.value[factureIndex] = { ...allInvoices.value[index] };
            }
          }
        }
      }
    }
    
    // Apply filters again to ensure rejected transfers are properly shown
    applyFilters();
    
    // If no transfers found, check URL params for status indications
    if (!transfersFound) {
      const { paymentMethod, status, factureId } = route.query;
      
      if (paymentMethod === 'bank' && status === 'rejected' && factureId) {
        console.log(`Using URL params to set rejected status for invoice ${factureId}`);
        
        allInvoices.value = allInvoices.value.map(invoice => {
          if (invoice.factureId === factureId && invoice.paymentMethod === 'bank') {
            return {
              ...invoice,
              transferStatus: 'rejected',
              status: 'rejected',
              isPaid: false,
              isPendingPayment: false,
              isRejected: true
            };
          }
          return invoice;
        });
        
        // Show rejected message based on URL params
        showRejectedTransferMessage.value = true;
        
        // Apply filters
        applyFilters();
      }
    }
  } catch (err) {
    console.error('Error fetching bank transfer status:', err);
    
    // Try to use URL parameters as a fallback
    const { paymentMethod, status, factureId } = route.query;
    if (paymentMethod === 'bank' && status === 'rejected' && factureId) {
      console.log(`Using URL params after error to set rejected status for invoice ${factureId}`);
      
      allInvoices.value = allInvoices.value.map(invoice => {
        if (invoice.factureId === factureId && invoice.paymentMethod === 'bank') {
          return {
            ...invoice,
            transferStatus: 'rejected',
            status: 'rejected',
            isPaid: false,
            isPendingPayment: false,
            isRejected: true
          };
        }
        return invoice;
      });
      
      // Show rejected message based on URL params
      showRejectedTransferMessage.value = true;
      
      // Apply filters
      applyFilters();
    }
  }
};

// Load invoice details
const loadInvoiceDetails = async (factureId) => {
  try {
    // Check if this is a bank transfer invoice
    const invoice = allInvoices.value.find(inv => inv.factureId === factureId && inv.paymentMethod === 'bank');
    
    if (invoice) {
      console.log(`Checking direct bank transfer status for invoice ${factureId}`);
      
      try {
        // Use the payment service to check status (which has the correct URL)
        const status = await paymentService.checkTransferStatus(factureId);
        console.log('Direct status check result:', status);
        
        if (status) {
          // Update the invoice with the status from the direct check
          const index = allInvoices.value.findIndex(inv => inv.factureId === factureId);
          if (index !== -1) {
            allInvoices.value[index] = {
              ...allInvoices.value[index],
              transferStatus: status,
              status: status,
              isPaid: status === 'approved',
              isPendingPayment: status === 'pending',
              isRejected: status === 'rejected'
            };
            
            // Update factures.value to match allInvoices.value
            const factureIndex = factures.value.findIndex(inv => inv.factureId === factureId);
            if (factureIndex !== -1) {
              factures.value[factureIndex] = { ...allInvoices.value[index] };
            }
            
            // Show rejection message if needed
            if (status === 'rejected' && !showRejectedTransferMessage.value) {
              showRejectedTransferMessage.value = true;
            }
          }
        }
      } catch (err) {
        console.error('Error in direct transfer status check:', err);
      }
    }
  } catch (err) {
    console.error('Error loading invoice details:', err);
  }
};

// Add this function to the script section
const clearBankTransferInfo = () => {
  // Clear the localStorage data
  try {
    localStorage.removeItem('bankTransferInfo');
  } catch (e) {
    console.error('Error removing bank transfer info from localStorage:', e);
  }
  
  // Clear the reactive variables
  requireMultipleTransfers.value = false;
  bankPaymentMethod.value = false;
  
  // Update URL to remove query parameters
  router.replace({
    path: '/factures'
  });
};
</script>

<style scoped>
/* Gradient text support for all browsers */
.bg-clip-text {
  -webkit-background-clip: text;
  background-clip: text;
}
</style>