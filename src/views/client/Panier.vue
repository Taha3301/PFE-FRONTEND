<template>
<div class="bg-gradient-to-b from-white via-indigo-100 to-indigo-200 rounded-lg shadow-lg md:mx-4 lg:mx-8 mt-4">
  <div class="px-4 py-6 sm:p-8">
    <!-- Cart Header -->
    <div class="mb-8">
      <h1 class="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent">
        {{ $t('cart.title') }}
      </h1>
    </div>

    <!-- Loading State -->
    <div v-if="cartStore.loading" class="text-center py-12">
      <div class="mb-4 text-gray-500">
        <i class="fas fa-circle-notch fa-spin text-4xl text-blue-500"></i>
        <p class="text-xl mt-4">{{ $t('cart.loading') }}</p>
      </div>
    </div>

    <!-- Empty Cart Message -->
    <div v-else-if="cartStore.cartItems.length === 0" class="text-center py-12">
      <div class="mb-4 text-gray-500">
        <i class="fas fa-shopping-cart text-6xl mb-4 text-blue-400"></i>
        <p class="text-xl mt-4">{{ $t('cart.empty') }}</p>
      </div>
      <router-link to="/" class="inline-block px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-500 text-white rounded-lg hover:opacity-90 transition-opacity">
        {{ $t('cart.continueShopping') }}
      </router-link>
    </div>

    <!-- Cart Items -->
    <div v-else class="grid gap-8 md:grid-cols-3">
      <!-- Cart Items List with scrollbar -->
      <div class="md:col-span-2">
        <div class="max-h-[calc(100vh-250px)] overflow-y-auto space-y-4 pr-2">
          <div v-for="item in cartStore.cartItems" :key="item.cartItemId" 
               class="bg-white rounded-lg shadow-md p-4 hover:shadow-lg transition-shadow border border-gray-100">
            <div class="flex items-center gap-4">
              <!-- Product Image -->
              <img :src="formatImageUrl(item.imageUrl)" 
                   :alt="item.productName" 
                   @error="handleImageError"
                   class="w-24 h-24 object-cover rounded-lg">
              
              <!-- Product Details -->
              <div class="flex-grow">
                <h3 class="font-semibold text-lg">{{ item.productName }}</h3>
                
                <!-- Price and Quantity -->
                <div class="mt-2 flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <span class="font-bold text-blue-600">{{ formatPrice(item.unitPrice * item.quantity) }}</span>
                  </div>
                  
                  <!-- Quantity Controls -->
                  <div class="flex items-center gap-2">
                    <button @click="updateQuantity(item, item.quantity - 1)" 
                            :disabled="item.quantity <= 1"
                            class="p-2 rounded-full bg-gray-100 text-black hover:bg-blue-100 transition-colors disabled:opacity-50 border border-gray-300 font-bold w-8 h-8 flex items-center justify-center">
                      −
                    </button>
                    <span class="w-8 text-center font-medium">{{ item.quantity }}</span>
                    <button @click="updateQuantity(item, item.quantity + 1)"
                            class="p-2 rounded-full bg-gray-100 text-black hover:bg-blue-100 transition-colors border border-gray-300 font-bold w-8 h-8 flex items-center justify-center">
                      +
                    </button>
                  </div>
                </div>
              </div>
              
              <!-- Remove Button -->
              <button @click="cartStore.removeFromCart(item.cartItemId)" 
                      class="text-red-500 hover:text-red-600 transition-colors">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Order Summary -->
      <div class="md:col-span-1">
        <div class="bg-white rounded-lg shadow-md p-6 sticky top-24 border border-gray-100">
          <h2 class="text-xl font-semibold mb-4 bg-gradient-to-r from-blue-600 to-indigo-500 bg-clip-text text-transparent">
            {{ $t('cart.summary') }}
          </h2>
          
          <!-- Summary Details -->
          <div class="space-y-2 mb-4">
            <div class="flex justify-between text-gray-600">
              <span>{{ $t('cart.subtotal') }}</span>
              <span>{{ formatPrice(cartStore.getTotalPrice()) }}</span>
            </div>
            <div class="flex justify-between text-gray-600">
              <span>{{ $t('checkout.tva') }}</span>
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
          
          <!-- Admin Warning Message -->
          <div v-if="authStore.isRestrictedFromPurchasing" class="mb-4 text-red-600 text-sm bg-red-100 p-3 rounded-lg">
            <i class="fas fa-exclamation-triangle mr-2"></i>
            {{ $t('productDetails.restrictedFromPurchase') }}
          </div>
          
          <!-- Checkout Button -->
          <button @click="processCheckout" 
                  :disabled="checkoutLoading || cartStore.cartItems.length === 0 || authStore.isRestrictedFromPurchasing"
                  class="w-full py-3 bg-gradient-to-r from-blue-600 to-indigo-500 text-white rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50">
            <span v-if="checkoutLoading">
              <i class="fas fa-circle-notch fa-spin mr-2"></i>
              {{ $t('checkout.processing') }}
            </span>
            <span v-else-if="authStore.isRestrictedFromPurchasing">
              {{ $t('common.notAuthorized') }}
            </span>
            <span v-else>
              {{ $t('cart.checkout') }}
            </span>
          </button>
          
          <!-- Continue Shopping -->
          <router-link to="/" 
                      class="block text-center mt-4 text-blue-500 hover:text-blue-600 transition-colors">
            {{ $t('cart.continueShopping') }}
          </router-link>
          
          <!-- View All Orders -->
          <router-link to="/orders" 
                      class="block text-center mt-3 text-blue-500 hover:text-blue-600 transition-colors">
            <i class="fas fa-list-ul mr-1"></i> {{ $t('cart.viewOrders') }}
          </router-link>
        </div>
      </div>
    </div>
  </div>
</div>
</template>

<script setup lang="ts">
import { useCartStore } from '@/stores/cartStore';
import { useAuthStore } from '@/stores/authStore';
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { toast } from 'vue3-toastify';
import { ref } from 'vue';
import { formatImageUrl } from '@/services/api';
import { api } from '@/services/api';
import { useI18n } from 'vue-i18n';

const cartStore = useCartStore();
const authStore = useAuthStore();
const router = useRouter();
const checkoutLoading = ref(false);
const { t } = useI18n();

// Format price
const formatPrice = (price: number) => {
  return `${price.toFixed(3)} DT`;
};

// Handle image loading errors
const handleImageError = (event: Event) => {
  const imgElement = event.target as HTMLImageElement;
  imgElement.src = '/default-product.jpg';
};

// Handle quantity update
const updateQuantity = async (item: any, newQuantity: number) => {
  if (newQuantity < 1) return;
  
  try {
    await cartStore.updateCartItem(item.cartItemId, newQuantity);
    toast.success(t('common.success'), {
      position: "bottom-right",
      autoClose: 2000,
    });
  } catch (error) {
    toast.error(t('cart.error.update'), {
      position: "bottom-right",
      autoClose: 2000,
    });
  }
};

// Process checkout
const processCheckout = async () => {
  // Check if user is restricted from purchasing first
  if (authStore.isRestrictedFromPurchasing) {
    toast.error(t('productDetails.restrictedFromPurchase'), {
      position: 'bottom-right',
      autoClose: 2000,
    });
    return;
  }

  if (cartStore.cartItems.length === 0) {
    toast.error(t('cart.error.empty'), {
      position: "bottom-right",
      autoClose: 2000,
    });
    return;
  }
  
  try {
    checkoutLoading.value = true;
    
    // Get user ID from auth store
    const userId = authStore.user?.id;
    
    if (!userId) {
      toast.error(t('auth.loginRequired'), {
        position: "bottom-right",
        autoClose: 2000,
      });
      router.push('/login');
      return;
    }
    
    // Ensure cart data is saved to localStorage before navigation
    cartStore.saveLocalCart();
    
    // Instead of processing the order directly,
    // redirect to the order confirmation page
    router.push('/order-confirmation');
    
  } finally {
    checkoutLoading.value = false;
  }
};

// Check if user is restricted from purchasing
onMounted(() => {
  if (authStore.isRestrictedFromPurchasing) {
    toast.error(t('productDetails.restrictedFromPurchase'), {
      position: 'bottom-right',
      autoClose: 2000,
    });
    router.push('/');
  }
});

// Initialize cart on component mount
onMounted(async () => {
  try {
    await cartStore.fetchCartItems();
  } catch (error) {
    console.error('Error fetching cart:', error);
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