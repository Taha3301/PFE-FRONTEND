<template>
  <div class="bg-gradient-to-b from-white via-indigo-100 to-indigo-200 rounded-lg shadow-lg md:mx-4 lg:mx-8 mt-4">
    <div class="px-4 py-6 sm:p-8">
      <!-- Page Header -->
      <div class="mb-8">
        <h1 class="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent">
          {{ $t('checkout.confirmationTitle') }}
        </h1>
        <p class="text-gray-600 mt-2">{{ $t('checkout.checkDetailsMessage') }}</p>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="text-center py-12">
        <div class="mb-4 text-gray-500">
          <FontAwesomeIcon icon="circle-notch" class="fa-spin text-4xl" />
          <p class="text-xl mt-4">{{ $t('checkout.loadingDetails') }}</p>
        </div>
      </div>

      <!-- Error State -->
      <div v-else-if="error" class="text-center py-12 bg-red-50 rounded-lg p-6">
        <div class="mb-4 text-red-500">
          <FontAwesomeIcon icon="exclamation-circle" class="text-4xl" />
          <p class="text-xl mt-4">{{ error }}</p>
        </div>
        <router-link to="/panier" class="inline-block px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-500 text-white rounded-lg hover:opacity-90 transition-opacity">
          {{ $t('cart.backToCart') }}
        </router-link>
      </div>

      <!-- Order Details -->
      <div v-else class="grid gap-8 md:grid-cols-3">
        <!-- Order Items List -->
        <div class="md:col-span-2 space-y-6">
          <div class="bg-white rounded-lg shadow-md p-6 border border-gray-100">
            <h2 class="text-xl font-semibold mb-4 bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent">
              {{ $t('checkout.itemsToOrder') }}
            </h2>
            
            <!-- Order Items -->
            <div v-if="cartItems.length > 0" class="mt-6">
              <h3 class="text-lg font-semibold text-blue-800 border-b pb-2 mb-4">
                {{ $t('checkout.orderItems', { count: cartItems.length }) }}
              </h3>
              
              <div class="max-h-[300px] overflow-y-auto pr-2">
                <div v-for="item in cartItems" :key="item.cartItemId" class="flex items-center p-3 border-b last:border-b-0">
                  <!-- Product Image -->
                  <img :src="formatImageUrl(item.imageUrl)" 
                       :alt="item.productName" 
                       class="w-16 h-16 object-cover rounded-lg mr-4">
                  
                  <!-- Product Details -->
                  <div class="flex-grow">
                    <h4 class="font-medium">{{ item.productName }}</h4>
                    <div class="flex items-center justify-between mt-1">
                      <div class="text-gray-600 text-sm">
                        {{ $t('productDetails.quantity') }}: {{ item.quantity }}
                      </div>
                      <div class="font-semibold text-blue-600">
                        {{ formatPrice(item.unitPrice * item.quantity) }}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Shipping Address -->
          <div class="bg-white rounded-lg shadow-md p-6 border border-gray-100">
            <h2 class="text-xl font-semibold mb-4 bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent">
              {{ $t('checkout.shippingAddress') }}
            </h2>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="col-span-2">
                <label class="block text-gray-700 mb-2">{{ $t('checkout.fullName') }}</label>
                <input 
                  v-model="shippingAddress.fullName" 
                  type="text" 
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  :placeholder="$t('checkout.fullNamePlaceholder')"
                >
              </div>
              <div>
                <label class="block text-gray-700 mb-2">{{ $t('checkout.phone') }}</label>
                <input 
                  v-model="shippingAddress.phone" 
                  type="text" 
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  :placeholder="$t('checkout.phonePlaceholder')"
                >
              </div>
              <div>
                <label class="block text-gray-700 mb-2">{{ $t('auth.email') }}</label>
                <input 
                  v-model="shippingAddress.email" 
                  type="email" 
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  :placeholder="$t('checkout.emailPlaceholder')"
                >
              </div>
              <div class="col-span-2">
                <label class="block text-gray-700 mb-2">{{ $t('checkout.address') }}</label>
                <input 
                  v-model="shippingAddress.address" 
                  type="text" 
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  :placeholder="$t('checkout.addressPlaceholder')"
                >
              </div>
              <div>
                <label class="block text-gray-700 mb-2">{{ $t('checkout.city') }}</label>
                <input 
                  v-model="shippingAddress.city" 
                  type="text" 
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  :placeholder="$t('checkout.cityPlaceholder')"
                >
              </div>
              <div>
                <label class="block text-gray-700 mb-2">{{ $t('checkout.postalCode') }}</label>
                <input 
                  v-model="shippingAddress.postalCode" 
                  type="text" 
                  class="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  :placeholder="$t('checkout.postalCodePlaceholder')"
                >
              </div>
            </div>
          </div>

          <!-- Payment Method -->
          <div class="bg-white rounded-lg shadow-md p-6 border border-gray-100">
            <h2 class="text-xl font-semibold mb-4 bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent">
              {{ $t('checkout.paymentMethod') }}
            </h2>
            
            <div class="space-y-3">
              <div class="flex items-center space-x-3">
                <input 
                  type="radio" 
                  id="payment-cod" 
                  value="cod" 
                  v-model="paymentMethod"
                  class="h-5 w-5 text-blue-500"
                >
                <label for="payment-cod" class="text-gray-700">{{ $t('checkout.paymentMethods.cod') }}</label>
              </div>
              
              <div class="flex items-center space-x-3">
                <input 
                  type="radio" 
                  id="payment-bank" 
                  value="bank" 
                  v-model="paymentMethod"
                  class="h-5 w-5 text-blue-500"
                >
                <label for="payment-bank" class="text-gray-700">Virement bancaire</label>
              </div>
              
              <!-- Bank transfer details conditional field -->
              <div v-if="paymentMethod === 'bank'" class="mt-4 p-4 bg-gray-50 rounded-lg">
                <p class="text-gray-700 mb-3">
                  <FontAwesomeIcon icon="university" class="text-blue-500 mr-2" />
                  Informations pour le virement bancaire
                </p>
                <p class="text-sm text-gray-600">
                  Vous pourrez effectuer le virement après avoir confirmé votre commande. Les détails du compte bancaire seront affichés sur votre facture.
                </p>
              </div>
              
              <!-- Cash on delivery information -->
              <div v-if="paymentMethod === 'cod'" class="mt-4 p-4 bg-gray-50 rounded-lg">
                <p class="text-gray-700 mb-2">
                  <FontAwesomeIcon icon="truck" class="text-blue-500 mr-2" />
                  {{ $t('checkout.codDescription') }}
                </p>
                <p class="text-sm text-gray-600">
                  {{ $t('checkout.codInstructions') }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- Order Summary -->
        <div class="md:col-span-1">
          <div class="bg-white rounded-lg shadow-md p-6 sticky top-24 border border-gray-100">
            <h2 class="text-xl font-semibold mb-4 bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent">
              {{ $t('checkout.orderSummary') }}
            </h2>
            
            <!-- Summary Details -->
            <div class="space-y-2 mb-4">
              <div class="flex justify-between text-gray-600">
                <span>{{ $t('cart.subtotal') }}</span>
                <span>{{ formatPrice(cartStore.getTotalPrice()) }}</span>
              </div>
              <div class="flex justify-between text-gray-600">
                <span>{{ $t('checkout.tva', { rate: '19%' }) }}</span>
                <span>{{ formatPrice(cartStore.getTotalVAT()) }}</span>
              </div>
              <div class="flex justify-between text-gray-600">
                <span>{{ $t('checkout.shipping') }}</span>
                <span>{{ formatPrice(cartStore.getTotalShipping()) }}</span>
              </div>
              <div class="border-t border-gray-200 pt-2 mt-2">
                <div class="flex justify-between font-semibold text-lg">
                  <span>{{ $t('cart.total') }}</span>
                  <span class="text-blue-600">{{ formatPrice(cartStore.getTotalWithVATAndShipping()) }}</span>
                </div>
              </div>
            </div>
            
            <!-- Validation Warnings -->
            <div v-if="validationErrors.length" class="mb-4 p-3 bg-red-50 rounded-lg text-red-600 text-sm">
              <p v-for="(error, index) in validationErrors" :key="index" class="mb-1 last:mb-0">
                <FontAwesomeIcon icon="exclamation-circle" class="mr-1" /> {{ error }}
              </p>
            </div>
            
            <!-- Place Order Button -->
            <button @click="processOrder" 
                    :disabled="processingOrder || !isFormValid"
                    class="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-500 text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50">
              <span v-if="processingOrder">
                <FontAwesomeIcon icon="circle-notch" class="fa-spin mr-2" />
                {{ $t('checkout.processing') }}
              </span>
              <span v-else>
                {{ $t('checkout.placeOrder') }}
              </span>
            </button>
            
            <!-- Back to Cart -->
            <router-link to="/panier" 
                        class="block text-center mt-4 text-blue-500 hover:text-blue-600 transition-colors">
              {{ $t('cart.backToCart') }}
            </router-link>
            
            <!-- View All Orders -->
            <router-link to="/orders" 
                        class="block text-center mt-3 text-blue-500 hover:text-blue-600 transition-colors">
              <FontAwesomeIcon icon="list-ul" class="mr-1" /> {{ $t('orders.viewAll') }}
            </router-link>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useCartStore } from '@/stores/cartStore';
import { useAuthStore } from '@/stores/authStore';
import { useRouter } from 'vue-router';
import { toast } from 'vue3-toastify';
import { formatImageUrl } from '@/services/api';
import { api } from '@/services/api';
import { orderService } from '@/services/orderService';
import { library } from '@fortawesome/fontawesome-svg-core';
import { faLock, faInfoCircle, faExclamationCircle, faCircleNotch, faListUl, faUniversity, faTruck } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { useI18n } from 'vue-i18n';

// Register FontAwesome icons
library.add(faLock, faInfoCircle, faExclamationCircle, faCircleNotch, faListUl, faUniversity, faTruck);

const cartStore = useCartStore();
const authStore = useAuthStore();
const router = useRouter();
const loading = ref(false);
const error = ref('');
const processingOrder = ref(false);
const cartItems = ref<any[]>([]);
const isOrderCompleted = ref(false);
const { t } = useI18n();

// Shipping address form
const shippingAddress = ref({
  fullName: authStore.user?.fullName || '',
  phone: '',
  email: authStore.user?.email || '',
  address: '',
  city: '',
  postalCode: ''
});

// Payment method
const paymentMethod = ref('cod'); // Default to cash on delivery

// Format price
const formatPrice = (price: number) => {
  return `${price.toFixed(3)} DT`;
};

// Handle image loading errors
const handleImageError = (event: Event) => {
  const imgElement = event.target as HTMLImageElement;
  imgElement.src = '/default-product.jpg';
};

// Validate form
const validationErrors = computed(() => {
  const errors = [];
  
  if (!shippingAddress.value.fullName) errors.push(t('checkout.errors.fullNameRequired'));
  if (!shippingAddress.value.phone) errors.push(t('checkout.errors.phoneRequired'));
  if (!shippingAddress.value.email) errors.push(t('checkout.errors.emailRequired'));
  if (!shippingAddress.value.address) errors.push(t('checkout.errors.addressRequired'));
  if (!shippingAddress.value.city) errors.push(t('checkout.errors.cityRequired'));
  if (!shippingAddress.value.postalCode) errors.push(t('checkout.errors.postalCodeRequired'));
  
  return errors;
});

const isFormValid = computed(() => validationErrors.value.length === 0);

// Process order
const processOrder = async () => {
  if (!isFormValid.value) {
    toast.error(t('checkout.errors.fillAllFields'), {
      position: "top-right",
      autoClose: 3000,
    });
    return;
  }
  
  try {
    processingOrder.value = true;
    
    // Get user ID from auth store
    const userId = authStore.user?.id;
    
    if (!userId) {
      toast.error(t('auth.loginRequired'), {
        position: "top-right",
        autoClose: 3000,
      });
      router.push('/login');
      return;
    }
    
    // Prepare the order data
    const orderData = {
      userId,
      items: cartItems.value.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice
      })),
      shippingAddress: shippingAddress.value,
      paymentMethod: paymentMethod.value,
      shippingCost: cartStore.getTotalShipping(),
      vatAmount: cartStore.getTotalVAT(),
      totalAmount: cartStore.getTotalWithVATAndShipping()
    };
    
    console.log('Submitting order with data:', orderData);
    
    // Create order with shipping address and payment method
    try {
      const orderResponse = await orderService.createOrder(orderData);
      
      // Get the order ID from the response
      const orderId = orderResponse.orderId || orderResponse.id;
      
      if (orderId) {
        console.log('Order created successfully with ID:', orderId);
        
        // Clear the cart without showing a toast
        await cartStore.clearCart(false);
        
        // Set the order as completed
        isOrderCompleted.value = true;
        
        // Special handling for bank transfer payments
        if (paymentMethod.value === 'bank') {
          // Navigate to the invoices page with special query parameters
          router.push({
            path: '/factures',
            query: { 
              newOrder: orderId,
              success: 'true',
              paymentMethod: 'bank',
              requireMultipleTransfers: 'true'
            }
          });
          
          // Show a special notification about multiple vendors on the next page
          // This notification will be displayed by the Factures component when it detects the requireMultipleTransfers parameter
        } else {
          // For other payment methods, just navigate to the invoices page
          router.push({
            path: '/factures',
            query: { 
              newOrder: orderId,
              success: 'true',
              paymentMethod: paymentMethod.value
            }
          });
        }
      } else {
        throw new Error(t('checkout.errors.missingOrderId'));
      }
    } catch (error) {
      console.error('Error creating order:', error);
      
      if (error.response?.status === 401) {
        toast.error(t('auth.sessionExpired'), {
          position: "top-right",
          autoClose: 3000,
        });
        router.push('/login');
      } else if (error.response?.status === 400) {
        // Handle validation errors
        const errorMessage = error.response.data.message || t('checkout.errors.validationError');
        toast.error(errorMessage, {
          position: "top-right",
          autoClose: 3000,
        });
      } else {
        toast.error(t('checkout.errors.orderCreationError'), {
          position: "top-right",
          autoClose: 3000,
        });
      }
    }
  } finally {
    processingOrder.value = false;
  }
};

// Initialize cart items on component mount
onMounted(async () => {
  try {
    loading.value = true;
    
    // First check if we have cart items in the store before fetching
    if (cartStore.cartItems.length === 0) {
      // Try to load from localStorage first before making an API call
      cartStore.loadLocalCart();
      
      // If still empty, then try fetching from API
      if (cartStore.cartItems.length === 0) {
        await cartStore.fetchCartItems();
      }
    }
    
    // Copy the cart items to our local state
    cartItems.value = [...cartStore.cartItems];
    
    // If still empty after all attempts, show error and redirect
    if (cartItems.value.length === 0) {
      error.value = t('cart.error.empty');
      router.push('/panier');
    }
  } catch (err) {
    console.error('Error fetching cart:', err);
    error.value = t('cart.error.connection');
  } finally {
    loading.value = false;
  }
});
</script>

<style scoped>
/* Gradient text support for all browsers */
.bg-clip-text {
  -webkit-background-clip: text;
  background-clip: text;
}

/* Custom styles for radio buttons */
input[type="radio"] {
  accent-color: #3b82f6;
}
</style> 