<template>
  <div class="bg-gradient-to-b from-white via-indigo-100 to-indigo-200 rounded-lg shadow-lg mx-2 md:mx-4 lg:mx-8 mt-4">
    <div class="px-3 py-4 sm:p-8">
      <!-- Header with Thai-inspired design -->
      <div class="text-center mb-8 sm:mb-10 relative">
        
        <h1 class="text-2xl sm:text-3xl md:text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-500 relative inline-block mb-3 sm:mb-4">
          {{ t('orders.title') }}
          <span class="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 to-indigo-500 rounded-full"></span>
        </h1>
        
        <p class="text-sm sm:text-base text-gray-600 max-w-xl mx-auto mb-6 sm:mb-8 px-2">
          {{ t('orders.subtitle') }}
        </p>
        
        <router-link to="/factures" 
                    class="absolute top-0 right-0 md:top-1/2 md:-translate-y-1/2 px-3 sm:px-4 py-1.5 sm:py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-full shadow-md hover:shadow-lg transform hover:-translate-y-1 transition-all flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
          <i class="fas fa-list-ul"></i> 
          <span class="hidden sm:inline">{{ t('invoices.title') }}</span>
        </router-link>
      </div>

      <!-- Loading state -->
      <div v-if="loading" class="flex flex-col items-center justify-center py-10 sm:py-16 text-gray-500">
        <div class="w-12 h-12 sm:w-16 sm:h-16 border-3 sm:border-4 border-gray-200 border-t-blue-500 border-l-indigo-400 border-r-blue-500 rounded-full animate-spin mb-3 sm:mb-4"></div>
        <p class="text-base sm:text-lg">{{ t('orders.loading') }}</p>
      </div>

      <!-- Error state -->
      <div v-else-if="error" class="bg-white/80 backdrop-blur-sm rounded-xl shadow-lg p-4 sm:p-8 text-center max-w-lg mx-auto border border-red-100">
        <div class="text-red-500 text-3xl sm:text-4xl mb-3 sm:mb-4">
          <i class="fas fa-exclamation-circle"></i>
        </div>
        <p class="text-gray-700 mb-4 sm:mb-6 text-sm sm:text-base">{{ error }}</p>
        <div class="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
          <button @click="testApiConnection().then(connected => { if(connected) fetchOrders(); })" 
                  class="px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base bg-gradient-to-r from-blue-600 to-indigo-500 text-white rounded-lg shadow-md hover:shadow-lg transform hover:-translate-y-1 transition-all">
            <i class="fas fa-sync-alt mr-2"></i> {{ t('common.actions.retry') }}
          </button>
          <router-link to="/" 
                      class="px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base bg-white border border-gray-300 text-gray-700 rounded-lg shadow-md hover:shadow-lg hover:bg-gray-50 transform hover:-translate-y-1 transition-all">
            {{ t('common.home') }}
          </router-link>
        </div>
        <button @click="debugApiConnection" 
                class="mt-3 sm:mt-4 px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm bg-blue-500 text-white rounded hover:bg-blue-600">
          <i class="fas fa-bug mr-1"></i> Debug API Connection
        </button>
      </div>

      <!-- Orders content -->
      <div v-else class="space-y-6 sm:space-y-8">
        <!-- Filter and sort options -->
        <div class="bg-white/80 backdrop-blur-sm rounded-xl shadow-md p-4 sm:p-5 border border-blue-100">
          <div class="flex flex-wrap gap-3 sm:gap-4 md:gap-8 justify-between">
            <div class="w-full sm:w-1/2 md:w-auto">
              <label for="status-filter" class="block text-gray-600 mb-1.5 sm:mb-2 font-medium text-sm sm:text-base">{{ t('orders.filterByStatus') }}:</label>
              <select id="status-filter" v-model="statusFilter"
                      class="w-full md:w-auto px-3 sm:px-4 py-1.5 sm:py-2 text-sm sm:text-base rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 bg-white/80 appearance-none bg-no-repeat bg-right pr-8 sm:pr-10"
                      style="background-image: url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyMCAyMCI+PHBhdGggZmlsbD0iIzZCNzI4MCIgZD0iTTkuMjkzIDEyLjk1LjcwNy40MT5MMiAzLjEyOGw2IDZMNiA5LjEyIDkuMjkzIDEyLjk1em0xLjQxNCAwTDE0LjEyIDkuMTIgMTMgOC4xMjhsNi02TDIwLjI5MyAzLjEyOCAxMS43MDcgMTIuOTUxeiIvPjwvc3ZnPg=='); background-position: right 0.75rem center; background-size: 0.75rem;">
                <option value="all" class="py-1">{{ t('orders.statusOptions.all') }}</option>
                <option value="pending" class="py-1">{{ t('orders.statusOptions.pending') }}</option>
                <option value="processing" class="py-1">{{ t('orders.statusOptions.processing') }}</option>
                <option value="shipped" class="py-1">{{ t('orders.statusOptions.shipped') }}</option>
                <option value="delivered" class="py-1">{{ t('orders.statusOptions.delivered') }}</option>
                <option value="cancelled" class="py-1">{{ t('orders.statusOptions.cancelled') }}</option>
              </select>
            </div>
            
            <div class="w-full sm:w-1/2 md:w-auto">
              <label for="payment-filter" class="block text-gray-600 mb-1.5 sm:mb-2 font-medium text-sm sm:text-base">{{ t('orders.filterByPayment') }}:</label>
              <select id="payment-filter" v-model="paymentFilter"
                      class="w-full md:w-auto px-3 sm:px-4 py-1.5 sm:py-2 text-sm sm:text-base rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 bg-white/80 appearance-none bg-no-repeat bg-right pr-8 sm:pr-10"
                      style="background-image: url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyMCAyMCI+PHBhdGggZmlsbD0iIzZCNzI4MCIgZD0iTTkuMjkzIDEyLjk1LjcwNy40MT5MMiAzLjEyOGw2IDZMNiA5LjEyIDkuMjkzIDEyLjk1em0xLjQxNCAwTDE0LjEyIDkuMTIgMTMgOC4xMjhsNi02TDIwLjI5MyAzLjEyOCAxMS43MDcgMTIuOTUxeiIvPjwvc3ZnPg=='); background-position: right 0.75rem center; background-size: 0.75rem;">
                <option value="all" class="py-1">{{ t('orders.payment.all') }}</option>
                <option value="paid" class="py-1">{{ t('orders.payment.paid') }}</option>
                <option value="pending" class="py-1">{{ t('orders.payment.pending') }}</option>
              </select>
            </div>
            
            <div class="w-full sm:w-1/2 md:w-auto">
              <label for="sort-by" class="block text-gray-600 mb-1.5 sm:mb-2 font-medium text-sm sm:text-base">{{ t('orders.sortBy') }}:</label>
              <select id="sort-by" v-model="sortBy"
                      class="w-full md:w-auto px-3 sm:px-4 py-1.5 sm:py-2 text-sm sm:text-base rounded-lg border border-gray-200 focus:ring-2 focus:ring-blue-400 focus:border-blue-400 bg-white/80 appearance-none bg-no-repeat bg-right pr-8 sm:pr-10"
                      style="background-image: url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyMCAyMCI+PHBhdGggZmlsbD0iIzZCNzI4MCIgZD0iTTkuMjkzIDEyLjk1LjcwNy40MT5MMiAzLjEyOGw2IDZMNiA5LjEyIDkuMjkzIDEyLjk1em0xLjQxNCAwTDE0LjEyIDkuMTIgMTMgOC4xMjhsNi02TDIwLjI5MyAzLjEyOCAxMS43MDcgMTIuOTUxeiIvPjwvc3ZnPg=='); background-position: right 0.75rem center; background-size: 0.75rem;">
                <option value="date-desc" class="py-1">{{ t('orders.sort.dateDesc') }}</option>
                <option value="date-asc" class="py-1">{{ t('orders.sort.dateAsc') }}</option>
                <option value="total-desc" class="py-1">{{ t('orders.sort.totalDesc') }}</option>
                <option value="total-asc" class="py-1">{{ t('orders.sort.totalAsc') }}</option>
              </select>
            </div>
            
            <!-- Add refresh button -->  
            <div class="w-full sm:w-1/2 md:w-auto mt-3 sm:mt-0 flex justify-center sm:justify-end md:justify-center items-end">
              <button 
                @click="refreshOrders" 
                class="px-3 sm:px-4 py-1.5 sm:py-2 text-sm sm:text-base bg-gradient-to-r from-blue-600 to-indigo-500 text-white rounded-lg shadow hover:shadow-md flex items-center gap-2 transition-all hover:translate-y-[-2px] w-full sm:w-auto justify-center"
                :disabled="refreshing"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 sm:h-5 sm:w-5" :class="{'animate-spin': refreshing}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                {{ refreshing ? t('orders.loading') : t('orders.refresh') }}
              </button>
            </div>
          </div>
        </div>

        <!-- No orders message -->
        <div v-if="filteredOrders.length === 0" class="bg-white/80 backdrop-blur-sm rounded-xl shadow-md p-6 sm:p-12 text-center border border-blue-100">
          <div class="text-blue-500 text-4xl sm:text-5xl mb-3 sm:mb-4">
            <i class="fas fa-shopping-bag"></i>
          </div>
          <p class="text-gray-600 text-base sm:text-xl mb-4 sm:mb-6">{{ t('orders.empty') }}</p>
          <router-link to="/products" 
                      class="inline-block px-4 sm:px-6 py-2 sm:py-3 text-sm sm:text-base bg-gradient-to-r from-blue-600 to-indigo-500 text-white rounded-lg shadow-md hover:shadow-lg transform hover:-translate-y-1 transition-all">
            {{ t('products.discover') }}
          </router-link>
        </div>

        <!-- Orders list -->
        <div v-else class="space-y-4 sm:space-y-6">
          <div 
            v-for="(order, index) in paginatedOrders" 
            :key="order.id" 
            :id="`order-${order.id}`"
            class="bg-white/90 backdrop-blur-sm rounded-xl shadow-md overflow-hidden border-l-4 hover:shadow-lg transition-shadow"
            :class="[
              { 'border-yellow-400': order.status === 'pending' },
              { 'border-blue-400': order.status === 'processing' },
              { 'border-green-400': order.status === 'shipped' || order.status === 'delivered' },
              { 'border-red-400': order.status === 'cancelled' },
              { 'animate-fadeIn': true },
              { 'animation-delay-100': index === 1 },
              { 'animation-delay-200': index === 2 },
              { 'animation-delay-300': index === 3 },
              { 'animation-delay-400': index >= 4 },
              { 'bg-blue-50': highlightedOrderId === order.id }
            ]"
          >
            <!-- Order summary (always visible) -->
            <div 
              @click="toggleOrderExpand(order.id)" 
              class="p-3 sm:p-5 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 relative transition-colors duration-200 hover:bg-blue-50/50 active:bg-blue-100/50"
              :class="{ 'bg-blue-50': expandedOrderId === order.id }"
            >
              <!-- Order info -->
              <div class="flex-1 pr-10 sm:pr-0">
                <div class="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 md:gap-6 mb-1 sm:mb-0">
                  <div class="flex items-center gap-1 sm:gap-2">
                    <span class="font-medium text-gray-600 text-xs sm:text-sm">{{ t('orders.orderNumber') }}:</span>
                    <span class="font-bold text-blue-600 flex items-center text-xs sm:text-sm">
                      <i class="fas fa-shopping-bag text-xs mr-1"></i>
                      {{ formatOrderNumber(order.orderNumber) }}
                    </span>
                  </div>
                  <div class="flex items-center gap-1 sm:gap-2">
                    <span class="text-gray-600 text-xs sm:text-sm">{{ t('orders.date') }}:</span>
                    <span class="text-gray-800 text-xs sm:text-sm">{{ formatDate(order.orderDate) }}</span>
                  </div>
                </div>
              </div>
              
              <!-- Order status and price -->
              <div class="flex items-center justify-between md:gap-6 pr-10 md:pr-16">
                <div class="flex flex-wrap items-center gap-1 sm:gap-2">
                  <!-- Fulfillment status badge - delivery state -->
                  <div 
                    class="px-2 sm:px-4 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-medium flex items-center gap-1"
                    :class="[
                      { 'bg-yellow-100 text-yellow-800 border border-yellow-200': order.fulfillmentStatus === 'Pending' },
                      { 'bg-blue-100 text-blue-800 border border-blue-200': order.fulfillmentStatus === 'Confirmed' },
                      { 'bg-green-100 text-green-800 border border-green-200': order.fulfillmentStatus === 'Shipped' || order.fulfillmentStatus === 'Delivered' },
                      { 'bg-red-100 text-red-800 border border-red-200': order.fulfillmentStatus === 'Cancelled' },
                      { 'bg-purple-100 text-purple-800 border border-purple-200': order.fulfillmentStatus === 'Returned' }
                    ]"
                  >
                    <i class="fas fa-shipping-fast mr-0.5 sm:mr-1 text-xs"></i>
                    {{ order.fulfillmentStatus || t('orders.statusOptions.pending') }}
                    <span class="hidden md:inline text-xs opacity-70">({{ t('orders.delivery') }})</span>
                  </div>
                  
                  <!-- Payment status badge -->
                  <div 
                    class="px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1"
                    :class="[
                      { 'bg-green-50 border border-green-200 text-green-700': order.paymentStatus === 'Paid' },
                      { 'bg-yellow-50 border border-yellow-200 text-yellow-700': order.paymentStatus === 'Pending' },
                      { 'bg-red-50 border border-red-200 text-red-700': order.paymentStatus === 'Failed' },
                      { 'bg-blue-50 border border-blue-200 text-blue-700': order.paymentStatus === 'Refunded' }
                    ]"
                  >
                    <i class="fas" :class="{ 
                      'fa-check-circle text-green-500': order.paymentStatus === 'Paid',
                      'fa-clock text-yellow-500': order.paymentStatus === 'Pending',
                      'fa-times-circle text-red-500': order.paymentStatus === 'Failed',
                      'fa-undo text-blue-500': order.paymentStatus === 'Refunded'
                    }"></i>
                    {{ translatePaymentStatus(order.paymentStatus) }}
                  </div>
                </div>
                <div class="font-bold text-lg text-blue-600">
                  {{ formatPrice(order.total) }}
                </div>
              </div>
              
              <!-- Bouncing chevron icon using SVG instead of Font Awesome -->
              <div class="absolute top-5 right-5 md:right-5 z-50">
                <div v-if="expandedOrderId === order.id" class="w-10 h-10 flex items-center justify-center rounded-full bg-indigo-900 shadow-md cursor-pointer">
                  <!-- Up chevron SVG -->
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7" />
                  </svg>
                </div>
                <div v-else class="w-10 h-10 flex items-center justify-center rounded-full bg-blue-500 hover:bg-blue-600 shadow-md cursor-pointer transition-all">
                  <!-- Down chevron SVG -->
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            <!-- Expanded order details with transition -->
            <div 
              v-if="expandedOrderId === order.id" 
              class="border-t border-blue-100 p-3 sm:p-5 bg-gradient-to-br from-blue-50/50 to-white/50 space-y-4 sm:space-y-6 transition-all duration-300 transform animate-fadeIn"
            >
              <!-- Ordered items -->
              <div class="bg-white rounded-xl p-3 sm:p-5 shadow-sm border border-blue-50">
                <h3 class="text-base sm:text-lg font-semibold text-blue-600 mb-3 sm:mb-4 pb-2 border-b border-blue-100">
                  {{ t('orders.items') }}
                </h3>
                <div class="space-y-3 sm:space-y-4">
                  <div 
                    v-for="item in order.items" 
                    :key="item.id" 
                    class="flex flex-col sm:flex-row items-start gap-3 sm:gap-4 p-2 sm:p-3 rounded-lg hover:bg-blue-50 transition-colors"
                  >
                    <div class="w-16 h-16 sm:w-20 sm:h-20 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                      <img 
                        :src="item.image || '/images/placeholder.png'" 
                        :alt="item.name"
                        @error="handleImageError"
                        class="w-full h-full object-cover"
                      />
                    </div>
                    <div class="flex-1">
                      <div class="font-medium text-gray-800 text-sm sm:text-base">{{ item.name }}</div>
                      <div class="flex flex-wrap gap-x-4 sm:gap-x-6 gap-y-1 mt-1 text-xs sm:text-sm text-gray-600">
                        <div>{{ t('cart.quantity') }}: <span class="font-medium">{{ item.quantity }}</span></div>
                        <div class="font-medium text-blue-600">{{ formatPrice(item.price) }}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Shipping info -->
              <div class="bg-white rounded-xl p-3 sm:p-5 shadow-sm border border-blue-50">
                <h3 class="text-base sm:text-lg font-semibold text-blue-600 mb-3 sm:mb-4 pb-2 border-b border-blue-100">
                  {{ t('orders.shippingInfo') }}
                </h3>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                  <div class="flex flex-col gap-0.5">
                    <div class="text-xs sm:text-sm text-gray-500">{{ t('checkout.fullName') }}</div>
                    <div class="text-gray-800 text-sm sm:text-base">{{ order.shippingAddress?.fullName || order.shippingAddress?.name || 'N/A' }}</div>
                  </div>
                  <div class="flex flex-col gap-0.5">
                    <div class="text-xs sm:text-sm text-gray-500">{{ t('auth.email') }}</div>
                    <div class="text-gray-800 text-sm sm:text-base">{{ order.shippingAddress?.email || 'N/A' }}</div>
                  </div>
                  <div class="flex flex-col gap-0.5">
                    <div class="text-xs sm:text-sm text-gray-500">{{ t('checkout.phone') }}</div>
                    <div class="text-gray-800 text-sm sm:text-base">{{ order.shippingAddress?.phone || order.shippingAddress?.phoneNumber || 'N/A' }}</div>
                  </div>
                  <div class="flex flex-col gap-0.5">
                    <div class="text-xs sm:text-sm text-gray-500">{{ t('checkout.address') }}</div>
                    <div class="text-gray-800 text-sm sm:text-base">{{ order.shippingAddress?.address || order.shippingAddress?.street || 'N/A' }}</div>
                  </div>
                  <div class="flex flex-col gap-0.5">
                    <div class="text-xs sm:text-sm text-gray-500">{{ t('checkout.city') }}</div>
                    <div class="text-gray-800 text-sm sm:text-base">{{ order.shippingAddress?.city || 'N/A' }}</div>
                  </div>
                  <div class="flex flex-col gap-0.5">
                    <div class="text-xs sm:text-sm text-gray-500">{{ t('checkout.postalCode') }}</div>
                    <div class="text-gray-800 text-sm sm:text-base">{{ order.shippingAddress?.postalCode || order.shippingAddress?.zipCode || 'N/A' }}</div>
                  </div>
                  <div class="flex flex-col gap-0.5">
                    <div class="text-xs sm:text-sm text-gray-500">{{ t('orders.country') }}</div>
                    <div class="text-gray-800 text-sm sm:text-base">{{ order.shippingAddress?.country || 'Tunisia' }}</div>
                  </div>
                  <div v-if="order.trackingNumber" class="flex flex-col gap-0.5">
                    <div class="text-xs sm:text-sm text-gray-500">{{ t('orders.trackingNumber') }}</div>
                    <div class="text-gray-800 text-sm sm:text-base">{{ order.trackingNumber }}</div>
                  </div>
                </div>
              </div>

              <!-- Payment info -->
              <div class="bg-white rounded-xl p-3 sm:p-5 shadow-sm border border-blue-50">
                <h3 class="text-base sm:text-lg font-semibold text-blue-600 mb-3 sm:mb-4 pb-2 border-b border-blue-100">
                  {{ t('orders.paymentDetails') }}
                </h3>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 mb-4 sm:mb-6">
                  <div class="flex flex-col gap-0.5">
                    <div class="text-xs sm:text-sm text-gray-500">{{ t('orders.paymentMethod') }}</div>
                    <div class="inline-flex items-center">
                      <span 
                        class="px-1.5 sm:px-2 py-0.5 rounded-full text-xs mr-2" 
                        :class="{
                          'bg-green-100 text-green-800': order.paymentMethod === 'card',
                          'bg-blue-100 text-blue-800': order.paymentMethod === 'later',
                          'bg-orange-100 text-orange-800': order.paymentMethod === 'cod',
                          'bg-indigo-100 text-indigo-800': order.paymentMethod === 'paypal'
                        }"
                      >
                        {{ formatPaymentMethod(order.paymentMethod) }}
                      </span>
                    </div>
                  </div>

                  <div class="flex flex-col gap-0.5">
                    <div class="text-xs sm:text-sm text-gray-500">{{ t('orders.paymentStatus') }}</div>
                    <div class="inline-flex items-center">
                      <span 
                        class="px-1.5 sm:px-2 py-0.5 rounded-full text-xs mr-2 flex items-center gap-1" 
                        :class="{
                          'bg-green-100 text-green-800 border border-green-200': order.isPaid,
                          'bg-yellow-100 text-yellow-800 border border-yellow-200': !order.isPaid
                        }"
                      >
                        <i 
                          :class="{ 
                            'fas fa-check-circle': order.isPaid,
                            'fas fa-clock': !order.isPaid
                          }"
                        ></i>
                        {{ order.isPaid ? t('orders.payment.paid') : t('orders.payment.pending') }}
                        {{ order.paidAt ? ` ${t('orders.paidAt', { date: formatDate(order.paidAt) })}` : '' }}
                      </span>
                    </div>
                  </div>
                </div>
                
                <div class="flex flex-col gap-0.5 mb-4 sm:mb-6">
                  <div class="text-xs sm:text-sm text-gray-500">{{ t('orders.totalAmount') }}</div>
                  <div class="font-medium text-blue-600 text-base sm:text-lg">
                    {{ formatPrice(order.total) }}
                  </div>
                </div>
                
                <!-- Payment action buttons -->
                <div class="flex flex-col sm:flex-row gap-2 sm:gap-3 mt-3">
                  <router-link 
                    :to="`/factures?orderId=${order.id}`"
                    class="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-indigo-500 text-white rounded-lg hover:from-blue-600 hover:to-indigo-600 transition transform hover:scale-105 shadow-md"
                  >
                    <i class="fas fa-file-invoice"></i>
                    {{ t('orders.viewInvoice') }} #{{ formatOrderNumber(order.orderNumber) }}
                  </router-link>
                  
                  <button 
                    v-if="!order.isPaid"
                    @click="fetchInvoiceId(order.id)"
                    class="inline-flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-teal-400 text-white rounded-lg transition transform shadow-md hover:from-green-600 hover:to-teal-500 hover:scale-105 hover:shadow-lg cursor-pointer"
                    :class="{ 
                      'opacity-70 pointer-events-none': loadingInvoiceId[order.id]
                    }"
                  >
                    <i v-if="loadingInvoiceId[order.id]" class="fas fa-circle-notch fa-spin"></i>
                    <i v-else class="fas fa-credit-card"></i>
                    {{ loadingInvoiceId[order.id] ? t('orders.loading') : t('orders.proceedToPayment') }}
                  </button>
                </div>

                <!-- Payment alert for pending payments -->
                <div v-if="!order.isPaid" class="mt-4 bg-yellow-50 border border-yellow-200 rounded-md p-4 flex items-start">
                  <i class="fas fa-exclamation-circle text-yellow-500 mt-0.5 mr-3 text-lg flex-shrink-0"></i>
                  <div>
                    <div class="font-medium text-yellow-800">{{ t('orders.paymentPending') }}</div>
                    <p class="text-yellow-700 text-sm mt-1">{{ t('orders.paymentAlert') }}</p>
                  </div>
                </div>
              </div>

              <!-- Action buttons -->
              <div class="flex flex-col sm:flex-row gap-4">
                <button 
                  v-if="canCancelOrder(order)" 
                  @click="cancelOrder(order.id)" 
                  class="flex-1 px-6 py-3 bg-white text-red-500 border border-red-500 rounded-lg shadow-md hover:bg-red-50 hover:shadow-lg transform hover:-translate-y-1 transition-all flex items-center justify-center gap-2"
                  :disabled="cancelling === order.id"
                >
                  <i class="fas fa-times-circle"></i> 
                  {{ cancelling === order.id ? t('orders.cancelling') : t('orders.cancelOrder') }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div v-if="filteredOrders.length > ordersPerPage" class="flex justify-center items-center gap-2 sm:gap-4 my-6 sm:my-8">
          <button 
            @click="prevPage" 
            :disabled="currentPage === 1" 
            class="w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center bg-white border border-gray-200 text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 hover:border-yellow-300 transition-colors"
          >
            <i class="fas fa-chevron-left text-xs sm:text-sm"></i>
          </button>
          
          <span class="px-3 sm:px-4 py-1.5 sm:py-2 bg-blue-50 text-gray-700 rounded-full border border-blue-200 text-xs sm:text-sm">
            {{ t('orders.paginationInfo', { current: currentPage, total: totalPages }) }}
          </span>
          
          <button 
            @click="nextPage" 
            :disabled="currentPage === totalPages" 
            class="w-8 h-8 sm:w-10 sm:h-10 rounded-full flex items-center justify-center bg-white border border-gray-200 text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 hover:border-yellow-300 transition-colors"
          >
            <i class="fas fa-chevron-right text-xs sm:text-sm"></i>
          </button>
        </div>
      </div>
    </div>
  </div>
  <!-- Add this at the end of your template, before the closing template tag -->
  <ConfirmDialog
    v-model="showCancelDialog"
    :title="t('common.confirmation')"
    :message="t('confirm.cancelOrder')"
    @confirm="confirmCancelOrder"
  />
  <!-- We're keeping only the ConfirmDialog component above and removing the custom dialog to avoid duplication -->
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, onUnmounted } from 'vue';
import { useAuthStore } from '@/stores/authStore';
import axios from 'axios';
import { useRouter, useRoute } from 'vue-router';
import { api } from '@/services/api';
import { orderService } from '@/services/orderService';
import { toast } from 'vue3-toastify';
import { useI18n } from 'vue-i18n';
// Import the ConfirmDialog component
import ConfirmDialog from '@/components/ConfirmDialog.vue';

const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();
const { t } = useI18n();

// Test that router is properly initialized
console.log('Router initialized:', !!router);

// State
const orders = ref<any[]>([]);
const loading = ref(true);
const error = ref<string | null>(null);
const expandedOrderId = ref<string | null>(null);
const statusFilter = ref('all');
const paymentFilter = ref('all'); // New payment filter
const sortBy = ref('date-desc');
const currentPage = ref(1);
const ordersPerPage = 5;
const cancelling = ref<string | null>(null);
const highlightedOrderId = ref<string | null>(null);
const invoiceIds = ref<{[key: string]: string}>({});
const loadingInvoiceId = ref<{[key: string]: boolean}>({});
let invoiceRefreshInterval: number | null = null;
// Add these refs
const showCancelDialog = ref(false);
const orderToCancel = ref<string | null>(null);
// Add refreshing state
const refreshing = ref(false);

// Function to refresh orders
const refreshOrders = async () => {
  try {
    refreshing.value = true;
    console.log('Manually refreshing orders...');
    await fetchOrders();
    toast.success(t('orders.refreshSuccess'), {
      position: 'top-right',
      autoClose: 2000
    });
  } catch (err) {
    console.error('Error refreshing orders:', err);
    toast.error(t('orders.refreshError'), {
      position: 'top-right',
      autoClose: 3000
    });
  } finally {
    refreshing.value = false;
  }
};

// Clean up function that will be called on component unmount
const cleanupResources = () => {
  if (invoiceRefreshInterval) {
    clearInterval(invoiceRefreshInterval);
    invoiceRefreshInterval = null;
  }
};

// Register the cleanup function to run on component unmount
onUnmounted(cleanupResources);

// Function to fetch orders
const fetchOrders = async () => {
  loading.value = true;
  error.value = null;
  try {
    // Get all orders for the current user
    const response = await orderService.getOrders();
    console.log('Fetched orders response:', response);
    
    if (!response || (Array.isArray(response) && response.length === 0)) {
      orders.value = [];
      return;
    }
    
    // Debug the raw response to see exactly what's coming from the server
    console.log('Raw order data from server:', response);

    // Handle both array and object responses
    let ordersData = Array.isArray(response) ? response : response.$values || [];
    console.log('Orders data before adaptation:', ordersData);
    
    // Map the orders through the adapter
    orders.value = ordersData.map(order => {
      const adaptedOrder = adaptOrderData(order);
      console.log('Adapted order:', adaptedOrder);
      return adaptedOrder;
    });
    
    console.log('Final orders array:', orders.value);
    
    // Diagnostic summary of payment statuses
    console.log('=== PAYMENT STATUS SUMMARY ===');
    orders.value.forEach(order => {
      console.log(`Order #${order.orderNumber}: Status=${order.status}, PaymentStatus=${order.paymentStatus}`);
    });
    console.log('==============================');
  } catch (err) {
    console.error('Error fetching orders:', err);
    if (err.response?.status === 401) {
      error.value = t('orders.sessionExpired');
      router.push('/login');
    } else if (err.response?.status === 403) {
      error.value = t('orders.noPermissions');
    } else {
      error.value = t('orders.loadError');
    }
  } finally {
    loading.value = false;
  }
};

const toggleOrderExpand = (orderId: string) => {
  // If the order is already expanded, collapse it
  if (expandedOrderId.value === orderId) {
    expandedOrderId.value = null;
    return;
  }
  
  // Otherwise, expand the clicked order
  expandedOrderId.value = orderId;
  
  // After a small delay, check if this order might need invoice ID for payment
  setTimeout(() => {
    const orderIndex = orders.value.findIndex(o => o.id === orderId);
    if (orderIndex >= 0) {
      const order = orders.value[orderIndex];
      
      // Check if this order might need invoice ID for payment
      if (order.paymentStatus === 'pending' && !invoiceIds.value[order.id] && !loadingInvoiceId.value[order.id]) {
        // Try to fetch the invoice ID in background
        getInvoiceIdForOrder(order.id);
      }
    }
  }, 100);
};

const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('fr-FR', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric'
  });
};

const formatPrice = (price: number | string) => {
  // Convert to number if it's a string
  const numericPrice = typeof price === 'string' ? parseFloat(price) : price;
  
  // Check if it's a valid number
  if (isNaN(numericPrice)) {
    return '0,000 TND';
  }
  
  // Format the number with 3 decimal places
  const formattedNumber = new Intl.NumberFormat('fr-TN', {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3
  }).format(numericPrice);
  
  // Return with TND currency
  return formattedNumber + ' TND';
};

const translateStatus = (status: string) => {
  const statusMap: Record<string, string> = {
    'pending': t('orders.statusOptions.pending'),
    'processing': t('orders.statusOptions.processing'),
    'shipped': t('orders.statusOptions.shipped'),
    'delivered': t('orders.statusOptions.delivered'),
    'cancelled': t('orders.statusOptions.cancelled')
  };
  return statusMap[status] || status;
};

const translateFulfillmentStatus = (status: string) => {
  const statusMap: Record<string, string> = {
    'Pending': t('orders.statusOptions.pending'),
    'Confirmed': t('orders.statusOptions.confirmed'),
    'Shipped': t('orders.statusOptions.shipped'),
    'Delivered': t('orders.statusOptions.delivered'),
    'Cancelled': t('orders.statusOptions.cancelled'),
    'Returned': t('orders.statusOptions.returned')
  };
  return statusMap[status] || status;
};

const translatePaymentStatus = (status: string) => {
  const statusMap: Record<string, string> = {
    'Pending': t('orders.payment.pending'),
    'Paid': t('orders.payment.paid'),
    'Failed': t('orders.payment.failed'),
    'Refunded': t('orders.payment.refunded')
  };
  return statusMap[status] || status;
};

const getStatusClass = (status: string) => {
  return `status-${status}`;
};

const cancelOrder = async (orderId) => {
  orderToCancel.value = orderId;
  showCancelDialog.value = true;
};

const confirmCancelOrder = async () => {
  const orderId = orderToCancel.value;
  cancelling.value = orderId;

  try {
    await orderService.cancelOrder(orderId);
    await fetchOrders(); // Refresh the orders list
  } catch (err) {
    console.error('Error cancelling order:', err);
    alert('Failed to cancel order. Please try again later.');
  } finally {
    cancelling.value = null;
    orderToCancel.value = null;
  }
};

const canCancelOrder = (order: any) => {
  // Check cancellation eligibility using either the new fulfillment status or the legacy status
  if (order.fulfillmentStatus) {
    return ['Pending', 'Confirmed'].includes(order.fulfillmentStatus);
  }
  return ['pending', 'processing'].includes(order.status);
};

const handleImageError = (e: Event) => {
  const target = e.target as HTMLImageElement;
  target.src = '/images/placeholder.png';
};

// Update the adaptOrderData function to better handle payment status
const adaptOrderData = (order) => {
  console.log('Adapting order data:', order);
  
  // Add debug logging for shipping address
  if (order.shippingAddress) {
    console.log('Order shipping address structure:', order.shippingAddress);
  } else {
    console.log('No shipping address found for order:', order.id || order.orderId);
  }
  
  // Handle nested items array
  let items = [];
  if (order.items && Array.isArray(order.items)) {
    items = order.items.map(item => ({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      image: item.image
    }));
  } else if (order.items?.$values) {
    items = order.items.$values.map(item => ({
      id: item.id,
      name: item.name,
      price: item.price,
      quantity: item.quantity,
      image: item.image
    }));
  }
  
  // Handle nested shipping address
  let shippingAddress = {
    fullName: 'N/A',
    phone: 'N/A',
    email: 'N/A',
    street: 'N/A',
    city: 'N/A',
    postalCode: 'N/A',
    country: 'Tunisia'
  };
  
  if (order.shippingAddress) {
    shippingAddress = {
      fullName: order.shippingAddress.fullName || order.shippingAddress.name || 'N/A',
      phone: order.shippingAddress.phone || order.shippingAddress.phoneNumber || 'N/A',
      email: order.shippingAddress.email || 'N/A',
      street: order.shippingAddress.street || order.shippingAddress.address || 'N/A',
      city: order.shippingAddress.city || 'N/A',
      postalCode: order.shippingAddress.postalCode || order.shippingAddress.zipCode || 'N/A',
      country: order.shippingAddress.country || 'Tunisia'
    };
  } else if (order.address || order.deliveryAddress) {
    // Try to extract shipping address from other fields if shippingAddress object doesn't exist
    const addressSource = order.address || order.deliveryAddress || {};
    shippingAddress = {
      fullName: addressSource.fullName || addressSource.name || order.customerName || 'N/A',
      phone: addressSource.phone || addressSource.phoneNumber || order.phoneNumber || 'N/A',
      email: addressSource.email || order.email || 'N/A',
      street: addressSource.street || addressSource.address || order.address || 'N/A',
      city: addressSource.city || 'N/A',
      postalCode: addressSource.postalCode || addressSource.zipCode || 'N/A',
      country: addressSource.country || 'Tunisia'
    };
  }

  // Status represents the order fulfillment status (Pending → Confirmed → Shipped → Delivered → Cancelled/Returned)
  // This should always be initially "Pending" until an admin changes it
  let orderStatus = 'pending';
  let fulfillmentStatus = 'Pending';
  let paymentStatus = 'Pending';
  
  // Make sure we use only valid delivery statuses for backward compatibility
  if (order.status) {
    const status = order.status.toLowerCase();
    if (['pending', 'processing', 'shipped', 'delivered', 'cancelled'].includes(status)) {
      orderStatus = status;
    }
  }
  
  // Log the raw fulfillment status from the server
  console.log(`Raw fulfillment status for order ${order.orderId || order.id}:`, order.fulfillmentStatus);
  
  // FIXED: Always prioritize the server's fulfillment status and never override it
  if (order.fulfillmentStatus) {
    // Make sure to use the actual value, not a reference that might be overwritten
    fulfillmentStatus = String(order.fulfillmentStatus);
    console.log('Set fulfillment status to:', fulfillmentStatus);
  } else {
    // Only use this mapping if fulfillmentStatus is completely missing
    // Map traditional status to fulfillment status if needed
    switch(orderStatus) {
      case 'pending': fulfillmentStatus = 'Pending'; break;
      case 'processing': fulfillmentStatus = 'Pending'; break; // Changed from 'Confirmed' to 'Pending'
      case 'shipped': fulfillmentStatus = 'Shipped'; break;
      case 'delivered': fulfillmentStatus = 'Delivered'; break;
      case 'cancelled': fulfillmentStatus = 'Cancelled'; break;
    }
  }
  
  // Set payment status from the new enum if available
  if (order.paymentStatus) {
    paymentStatus = order.paymentStatus;
  } else {
    // Fallback to mapping isPaid boolean to payment status
    paymentStatus = order.isPaid === true ? 'Paid' : 'Pending';
  }
  
  // Payment status based on isPaid (for backward compatibility)
  const isPaid = order.isPaid === true || paymentStatus === 'Paid';
  
  // Log the order status for debugging
  console.log(`Order #${order.orderNumber || order.id}: FulfillmentStatus=${fulfillmentStatus}, PaymentStatus=${paymentStatus}`);
  
  const adaptedOrder = {
    id: order.orderId || order.id,
    orderNumber: order.orderNumber || generateInitialOrderNumber(order.orderId || order.id, order.createdAt || new Date()),
    status: orderStatus, // legacy order delivery status
    fulfillmentStatus: fulfillmentStatus, // new fulfillment status enum
    paymentStatus: paymentStatus, // new payment status enum
    orderDate: order.orderDate || order.createdAt,
    items: items,
    totalAmount: parseFloat(order.totalAmount) || 0,
    total: parseFloat(order.totalAmount) || 0,
    formattedTotal: typeof order.totalAmount === 'number' ? 
      new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' }).format(order.totalAmount) : 
      '0,00 €',
    shippingAddress: shippingAddress,
    paymentMethod: order.paymentMethod || 'Credit Card',
    isPaid: isPaid, // payment status (true/false) for backward compatibility
    paidAt: order.paidAt,
    subtotal: parseFloat(order.subtotal) || 0,
    taxRate: order.taxRate || 20,
    taxAmount: parseFloat(order.taxAmount) || 0,
    shippingCost: parseFloat(order.shippingCost) || 0,
    trackingNumber: order.trackingNumber || ''
  };
  
  return adaptedOrder;
};



// Update the computed properties to handle both filters
const filteredOrders = computed(() => {
  let result = [...orders.value];
  
  // Apply delivery status filter
  if (statusFilter.value !== 'all') {
    result = result.filter(order => order.status === statusFilter.value);
  }
  
  // Apply payment status filter based only on isPaid property
  if (paymentFilter.value !== 'all') {
    if (paymentFilter.value === 'paid') {
      result = result.filter(order => order.isPaid === true);
    } else if (paymentFilter.value === 'pending') {
      result = result.filter(order => order.isPaid === false);
    }
  }
  
  // Apply sorting
  switch (sortBy.value) {
    case 'date-desc':
      result.sort((a, b) => {
        const dateA = new Date(a.orderDate).getTime();
        const dateB = new Date(b.orderDate).getTime();
        return dateB - dateA;
      });
      break;
    case 'date-asc':
      result.sort((a, b) => {
        const dateA = new Date(a.orderDate).getTime();
        const dateB = new Date(b.orderDate).getTime();
        return dateA - dateB;
      });
      break;
    case 'total-desc':
      result.sort((a, b) => b.total - a.total);
      break;
    case 'total-asc':
      result.sort((a, b) => a.total - b.total);
      break;
  }
  
  return result;
});

const totalPages = computed(() => Math.ceil(filteredOrders.value.length / ordersPerPage));

const paginatedOrders = computed(() => {
  const startIndex = (currentPage.value - 1) * ordersPerPage;
  const endIndex = startIndex + ordersPerPage;
  return filteredOrders.value.slice(startIndex, endIndex);
});

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--;
  }
};

const nextPage = () => {
  if (currentPage.value < totalPages.value) {
    currentPage.value++;
  }
};

// Update testApiConnection function as well
const testApiConnection = async () => {
  try {
    error.value = null;
    loading.value = true;
    
    // Display debug info
    console.log('API Base URL:', api.defaults.baseURL);
    
    // Check API key first
    const apiKey = localStorage.getItem('apiKey');
    if (!apiKey) {
      console.error('No API key in localStorage');
      error.value = t('orders.noApiKey');
      router.push('/login');
      return false;
    }
    
    console.log('API Key found in localStorage, testing connection...');
    
    // Try to make a basic request to verify API is running
    try {
      console.log('Testing API connectivity on port 5055...');
      const testResponse = await axios.get('http://localhost:5055/api/product', {
        timeout: 5000,
        headers: {
          'Content-Type': 'application/json',
          'X-API-KEY': apiKey
        }
      });
      console.log('Basic connectivity test successful:', testResponse.status);
    } catch (testErr) {
      console.error('Connection test failed:', testErr);
      error.value = t('orders.connectError');
      return false;
    }
    
    // Now try the actual endpoint we need with direct axios call
    try {
      console.log('Testing order history endpoint...');
      const response = await axios.get(`${api.defaults.baseURL}/order/history`, {
        headers: {
          'Content-Type': 'application/json',
          'X-API-KEY': apiKey
        }
      });
      console.log('Order history API test successful:', response.data);
      return true;
    } catch (orderErr) {
      console.error('Order history endpoint failed:', orderErr);
      
      if (orderErr.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        console.error('Error response data:', orderErr.response.data);
        console.error('Error response status:', orderErr.response.status);
        
        if (orderErr.response.status === 401) {
          error.value = t('orders.sessionExpired');
        } else if (orderErr.response.status === 403) {
          error.value = t('orders.noPermissions');
        } else if (orderErr.response.status === 404) {
          error.value = t('orders.endpointNotFound');
        } else if (orderErr.response.status === 500) {
          error.value = t('orders.serverError');
          console.error('Server error details:', orderErr.response.data);
        } else {
          error.value = t('orders.apiError', { status: orderErr.response.status, statusText: orderErr.response.statusText });
        }
      } else if (orderErr.request) {
        // The request was made but no response was received
        console.error('No response received:', orderErr.request);
        error.value = t('orders.noResponse');
      } else {
        // Something happened in setting up the request that triggered an Error
        console.error('Error during request setup:', orderErr.message);
        error.value = t('orders.requestError', { message: orderErr.message });
      }
      
      return false;
    }
  } catch (err) {
    console.error('API connection test failed:', err);
    
    // Set a clear error message
    if (err.response) {
      error.value = t('orders.serverError', { status: err.response.status });
    } else if (err.request) {
      error.value = t('orders.serverUnavailable');
    } else {
      error.value = t('orders.connectionError', { message: err.message });
    }
    
    return false;
  } finally {
    loading.value = false;
  }
};

// Add this function in your script
const debugApiConnection = async () => {
  error.value = t('orders.debuggingConnection');
  
  // Check if API key is available
  const apiKey = localStorage.getItem('apiKey');
  if (!apiKey) {
    error.value = t('orders.noApiKey');
    return;
  }
  
  // Direct test to port 5055 with different endpoints
  const endpoints = [
    '/api/product', 
    '/api/order/history', 
    '/api/auth/users', 
    '/api/facture/client'
  ];
  
  for (const endpoint of endpoints) {
    try {
      const url = `http://localhost:5055${endpoint}`;
      console.log(`Testing connection to: ${url}`);
      error.value = t('orders.testingConnection', { url });
      
      const response = await axios.get(url, { 
        timeout: 5000,
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
          'X-API-KEY': apiKey
        }
      });
      
      console.log(`SUCCESS: ${url} - Status: ${response.status}`);
      error.value = t('orders.workingEndpoint', { url, status: response.status });
      
      // Show the response data for debugging
      console.log('Response:', response.data);
      
      // If we found the order history endpoint, fetch orders
      if (endpoint === '/api/order/history') {
        await fetchOrders();
        return;
      }
    } catch (err) {
      console.log(`Failed: ${endpoint} - ${err.message}`);
      // Continue testing other endpoints
    }
  }
  
  error.value = t('orders.noEndpoints');
};

// Modify onMounted to test API connection first
onMounted(async () => {
  console.log('OrderHistory component mounted');
  
  // Add debugging for user authentication
  const apiKey = localStorage.getItem('apiKey');
  console.log('API Key present in localStorage:', !!apiKey);
  if (apiKey) {
    console.log('API Key:', apiKey.substring(0, 10) + '...');
    
    // Try to fetch current user info for debugging
    try {
      const userResponse = await api.get('/auth/users/current');
      console.log('Current user info:', userResponse.data);
      console.log('User role:', userResponse.data.role);
      console.log('User ID:', userResponse.data.id);
      
      // Only fetch orders if user is authenticated
      await fetchOrders();
      
      // Wait a moment to ensure router is fully initialized
      setTimeout(async () => {
        // Load invoice IDs for pending payment orders
        console.log('Loading invoice IDs after fetching orders...');
        await loadInvoiceIds();
        
        // Enable auto-refresh for pending orders' invoice IDs
        invoiceRefreshInterval = setInterval(async () => {
          // Only refresh for orders that don't have invoice IDs yet
          const pendingOrdersWithoutInvoices = orders.value.filter(order => 
            order.paymentStatus === 'pending' && 
            !invoiceIds.value[order.id] &&
            !loadingInvoiceId.value[order.id]
          );
          
          if (pendingOrdersWithoutInvoices.length > 0) {
            console.log(`Auto-refreshing invoice IDs for ${pendingOrdersWithoutInvoices.length} pending orders...`);
            await loadInvoiceIds();
          }
        }, 30000); // Check every 30 seconds
      }, 500);
    } catch (err) {
      console.error('Failed to fetch user info:', err);
      if (err.response?.status === 401) {
        error.value = t('orders.sessionExpired');
        setTimeout(() => {
          window.location.href = '/login';
        }, 100);
      } else {
        error.value = t('orders.userInfoError');
      }
    }
  } else {
    error.value = t('orders.noApiKey');
    setTimeout(() => {
      window.location.href = '/login';
    }, 100);
  }

  // Check if we should expand a specific order (coming from invoice page)
  if (route.query.highlight) {
    highlightedOrderId.value = route.query.highlight as string;
    expandedOrderId.value = highlightedOrderId.value;
    console.log(`Highlighting order: ${highlightedOrderId.value}`);
    
    // Scroll to the highlighted order with a slight delay to allow rendering
    setTimeout(() => {
      const el = document.getElementById(`order-${highlightedOrderId.value}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('bg-blue-50');
        setTimeout(() => {
          el.classList.remove('bg-blue-50');
          el.classList.add('bg-white');
        }, 2000);
      }
    }, 500);
  }
});

// Update highlighting when route changes
watch(() => route.query.highlight, (newHighlight) => {
  if (newHighlight) {
    highlightedOrderId.value = newHighlight as string;
    expandedOrderId.value = highlightedOrderId.value;
    
    // Scroll to the highlighted order with a slight delay
    setTimeout(() => {
      const el = document.getElementById(`order-${highlightedOrderId.value}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('bg-blue-50');
        setTimeout(() => {
          el.classList.remove('bg-blue-50');
          el.classList.add('bg-white');
        }, 2000);
      }
    }, 500);
  } else {
    highlightedOrderId.value = null;
  }
});

// Functions for linking with invoices
const viewInvoiceForOrder = async (orderId) => {
  try {
    // Redirect to the factures page with the orderId as a query parameter
    console.log(`Navigating to invoice page for order: ${orderId}`);
    
    try {
      router.push({
        path: '/factures',
        query: { orderId, activeTab: 'invoices' }
      });
    } catch (routerErr) {
      console.error('Router navigation error, using window.location:', routerErr);
      window.location.href = `/factures?orderId=${orderId}&activeTab=invoices`;
    }
  } catch (err) {
    console.error('Error navigating to invoice:', err);
    toast.error(t('orders.invoiceError'), {
      position: 'top-right',
      autoClose: 3000
    });
  }
};

// Format payment method
const formatPaymentMethod = (method: string | undefined): string => {
  switch (method) {
    case 'card':
      return t('orders.payment.card');
    case 'later':
      return t('orders.payment.later');
    case 'cod':
      return t('orders.payment.cod');
    case 'paypal':
      return t('orders.payment.paypal');
    default:
      return method || t('orders.payment.unspecified');
  }
};

// Modify the getInvoiceIdForOrder function to handle multiple invoices
const getInvoiceIdForOrder = async (orderId: string) => {
  try {
    // Fetch the invoice for this order
    console.log(`Trying to fetch invoice for order: ${orderId}`);
    
    // Define a helper to store all invoices in a consistent format
    const storeMultipleInvoices = (invoices: any[], source: string) => {
      if (invoices.length > 0) {
        // Store all invoice IDs
        const allInvoiceIds = invoices.map(inv => inv.factureId);
        console.log(`Found ${allInvoiceIds.length} invoices for order ${orderId} (${source}):`, allInvoiceIds);
        
        // Always store the first one for backward compatibility
        invoiceIds.value[orderId] = allInvoiceIds[0];
        
        // But also store all of them in a new format for multiple invoice support
        invoiceIds.value[`${orderId}_all`] = allInvoiceIds;
        
        return allInvoiceIds[0]; // Return first invoice ID for compatibility
      }
      return null;
    };
    
    // Try to use orderService first
    try {
      const invoiceData = await orderService.getOrderInvoice(orderId);
      console.log('Invoice data via orderService:', invoiceData);
      
      // Handle different response formats
      if (invoiceData && invoiceData.factureId) {
        // Single invoice
        invoiceIds.value[orderId] = invoiceData.factureId;
        // Also store it in the all format for consistency
        invoiceIds.value[`${orderId}_all`] = [invoiceData.factureId];
        return invoiceData.factureId;
      } else if (invoiceData && Array.isArray(invoiceData)) {
        // Array of invoices
        return storeMultipleInvoices(invoiceData, 'orderService array');
      } else if (invoiceData && invoiceData.$values) {
        // $values format
        return storeMultipleInvoices(invoiceData.$values, 'orderService $values');
      }
    } catch (serviceErr) {
      console.error('Error with orderService, falling back to direct API call:', serviceErr);
    }
    
    // Fallback to direct API call
    const response = await api.get(`/facture/by-order/${orderId}`);
    console.log('Direct API Response:', response.data);
    
    if (response.data && response.data.factureId) {
      // Single invoice
      invoiceIds.value[orderId] = response.data.factureId;
      // Also store it in the all format for consistency
      invoiceIds.value[`${orderId}_all`] = [response.data.factureId];
      return response.data.factureId;
    } else if (response.data && Array.isArray(response.data)) {
      // Array of invoices
      return storeMultipleInvoices(response.data, 'API array');
    } else if (response.data && response.data.$values) {
      // $values format
      return storeMultipleInvoices(response.data.$values, 'API $values');
    }
    
    console.log('No valid invoice data found for order:', orderId);
    return null;
  } catch (error) {
    console.error(`Error fetching invoice for order ${orderId}:`, error);
    return null;
  }
};

// Update loadInvoiceIds function
const loadInvoiceIds = async () => {
  // Find orders that are pending payment and don't have invoice IDs yet
  const pendingOrders = filteredOrders.value.filter(order => 
    order.paymentStatus === 'pending' && 
    !invoiceIds.value[order.id] &&
    !loadingInvoiceId.value[order.id]
  );
  
  if (pendingOrders.length === 0) return;
  
  console.log(`Loading invoice IDs for ${pendingOrders.length} pending orders`);
  
  // Process orders in parallel (with a reasonable limit)
  const batchSize = 3; // Process max 3 orders at once
  for (let i = 0; i < pendingOrders.length; i += batchSize) {
    const batch = pendingOrders.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async (order) => {
        try {
          // Mark as loading
          loadingInvoiceId.value[order.id] = true;
          
          // Try to get invoice ID
          const invoiceId = await getInvoiceIdForOrder(order.id);
          
          // Log result
          if (invoiceId) {
            console.log(`Successfully loaded invoice ID ${invoiceId} for order ${order.id}`);
          } else {
            console.log(`No invoice ID found for order ${order.id}`);
          }
        } catch (err) {
          console.error(`Error loading invoice for order ${order.id}:`, err);
        } finally {
          // Clear loading state
          loadingInvoiceId.value[order.id] = false;
        }
      })
    );
  }
  
  // Log summary of loaded invoice IDs
  const loadedIds = Object.keys(invoiceIds.value);
  console.log(`Loaded ${loadedIds.length} invoice IDs in total:`, invoiceIds.value);
};

// Watch for changes in orders and update invoice IDs
watch(orders, async () => {
  await loadInvoiceIds();
});

// Replace the fetchInvoiceId function with this implementation
const fetchInvoiceId = async (orderId: string) => {
  try {
    console.log(`Attempting to fetch invoice for order: ${orderId}`);
    
    // Check if we already have stored multiple invoices for this order
    if (invoiceIds.value[`${orderId}_all`] && invoiceIds.value[`${orderId}_all`].length > 1) {
      const count = invoiceIds.value[`${orderId}_all`].length;
      console.log(`Found ${count} invoices for order ${orderId}`, invoiceIds.value[`${orderId}_all`]);
      
      // Show toast notification to inform the user
      toast.info(t('orders.multipleInvoices', { count }), {
        position: "top-center",
        autoClose: 3000
      });
      
      // Redirect to factures page for this order
      try {
        router.push(`/factures?orderId=${orderId}`);
      } catch (navError) {
        console.error('Navigation error:', navError);
        window.location.href = `/factures?orderId=${orderId}`;
      }
      return;
    }
    
    // Try to get from already fetched invoice ids
    let invoiceId = invoiceIds.value[orderId];
    
    // If not found, fetch it
    if (!invoiceId) {
      invoiceId = await getInvoiceIdForOrder(orderId);
      
      // After fetching, check if multiple invoices were found
      if (invoiceIds.value[`${orderId}_all`] && invoiceIds.value[`${orderId}_all`].length > 1) {
        const count = invoiceIds.value[`${orderId}_all`].length;
        console.log(`After fetching, found ${count} invoices for order ${orderId}`);
        
        // Show toast notification
        toast.info(t('orders.multipleInvoices', { count }), {
          position: "top-center",
          autoClose: 3000
        });
        
        // Redirect to factures page for this order
        try {
          router.push(`/factures?orderId=${orderId}`);
        } catch (navError) {
          console.error('Navigation error:', navError);
          window.location.href = `/factures?orderId=${orderId}`;
        }
        return;
      }
    }
    
    if (invoiceId) {
      console.log(`Successfully found invoice ID for order ${orderId}: ${invoiceId}`);
      
      // If we have a single invoice ID, proceed to payment page
      try {
        router.push(`/payment?factureId=${invoiceId}`);
      } catch (routeError) {
        console.error('Router navigation failed:', routeError);
        // Fallback to direct URL change
        window.location.href = `/payment?factureId=${invoiceId}`;
      }
    } else {
      console.warn(`No invoice found for order ${orderId}`);
      toast.warning(t('orders.noInvoice'), {
        position: "top-center",
        autoClose: 3000
      });
      
      // Fallback to factures page
      try {
        router.push(`/factures?orderId=${orderId}`);
      } catch (navError) {
        console.error('Navigation error:', navError);
        window.location.href = `/factures?orderId=${orderId}`;
      }
    }
  } catch (error) {
    console.error(`Error in fetchInvoiceId for order ${orderId}:`, error);
    toast.error(t('orders.invoiceError'), {
      position: "top-center",
      autoClose: 3000
    });
  }
};

// Add a watcher to log when expandedOrderId changes
watch(expandedOrderId, (newId, oldId) => {
  if (newId) {
    const order = orders.value.find(o => o.id === newId);
    if (order) {
      console.log(`Order #${order.orderNumber} expanded - Status: ${order.status}, PaymentStatus: ${order.paymentStatus}`);
    }
  }
});

const navigateToPayment = (factureId, orderId) => {
  try {
    // Try using router
    console.log(`Navigating to payment: /payment?factureId=${factureId}&orderId=${orderId}`);
    router.push(`/payment?factureId=${factureId}&orderId=${orderId}`);
  } catch (error) {
    // Fallback to window.location if router fails
    console.error('Router navigation error, using window.location instead:', error);
    window.location.href = `/payment?factureId=${factureId}&orderId=${orderId}`;
  }
};

const navigateToInvoices = (orderId) => {
  try {
    // Try using router
    console.log(`Navigating to invoices: /factures?orderId=${orderId}`);
    router.push(`/factures?orderId=${orderId}`);
  } catch (error) {
    // Fallback to window.location if router fails
    console.error('Router navigation error, using window.location instead:', error);
    window.location.href = `/factures?orderId=${orderId}`;
  }
};

// Add this function in your script section:
const formatOrderNumber = (orderNumber) => {
  // Check if it's already in the simplified format
  if (orderNumber.startsWith('ORD-') && orderNumber.length > 8) {
    // Extract just the last 6 characters to make it shorter and more readable
    return `${orderNumber.substring(0, 4)}${orderNumber.substring(orderNumber.length - 6)}`;
  }
  return orderNumber;
};

// Improved formatOrderNumber function with date
const generateFormattedOrderNumber = (orderNumber, orderDate) => {
  if (!orderNumber) return 'N/A';
  
  // Get date components
  const date = new Date(orderDate);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  
  // Get sequence number from the original order ID
  let sequence = '001';
  if (orderNumber.startsWith('ORD-')) {
    // Extract the last 3 characters from the order ID as sequence
    sequence = orderNumber.substring(orderNumber.length - 3).padStart(3, '0');
  }
  
  // Format as YYYY-MM-DD-### for better readability
  return `${year}${month}${day}-${sequence}`;
};

// Add this helper function to generate consistent order numbers
const generateInitialOrderNumber = (orderId, createdDate) => {
  const date = new Date(createdDate);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  
  // Extract a portion of the orderId to use as sequence
  const idPart = orderId.toString().substring(0, 3);
  
  return `ORD-${year}${month}${day}-${idPart}`;
};

// Add the missing resetFilters and applyFilters functions if they don't exist
const resetFilters = () => {
  statusFilter.value = 'all';
  paymentFilter.value = 'all';
  sortBy.value = 'date-desc';
  currentPage.value = 1;
  // Reset any other filters
};

// If there's an existing applyFilters function, make sure it resets the current page
const applyFilters = () => {
  currentPage.value = 1;
};

// Watch all filters and apply when changed
watch([statusFilter, paymentFilter, sortBy], () => {
  currentPage.value = 1;
});

// Add a function to download the invoice PDF directly
const downloadInvoicePdf = async (factureId) => {
  try {
    console.log(`Downloading invoice PDF for invoice: ${factureId}`);
    // Use the orderService with null as the orderId parameter
    await orderService.viewOrDownloadInvoice(null, factureId, true);
    
    toast.success(t('orders.downloadSuccess'), {
      position: "top-center",
      autoClose: 3000
    });
  } catch (error) {
    console.error('Error downloading invoice:', error);
    toast.error(t('orders.downloadError'), {
      position: "top-center", 
      autoClose: 3000
    });
  }
};
</script>

<style scoped>
/* Thai-inspired color palette */
:root {
  --thai-red: #f1301b;
  --thai-gold: #ffd700;
  --thai-blue: #0446B8;
  --thai-green: #008B41;
  --thai-orange: #FF7F00;
  --thai-purple: #9B30FF;
  --thai-light: #fffbeb;
  --thai-dark: #333333;
}

/* Animation for expanding/collapsing order details */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fadeIn {
  animation: fadeIn 0.3s ease-out forwards;
}

/* Custom smooth bounce animation */
@keyframes smooth-bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(6px);
  }
}

.animate-smooth-bounce {
  animation: smooth-bounce 1.2s infinite ease-in-out;
}

.order-history-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem 1rem;
  background-color: var(--thai-light);
  background-image: 
    linear-gradient(rgba(255, 255, 255, 0.94), rgba(255, 255, 255, 0.94)),
    url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23FFD700' fill-opacity='0.2'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
}

.order-history-header {
  text-align: center;
  margin-bottom: 2rem;
  position: relative;
  padding-bottom: 1.5rem;
}

.order-history-header h1 {
  font-size: 2.2rem;
  margin-bottom: 0.5rem;
  color: var(--thai-red);
  position: relative;
  display: inline-block;
  font-weight: 700;
}

.order-history-header h1::after {
  content: "";
  position: absolute;
  bottom: -10px;
  left: 50%;
  transform: translateX(-50%);
  width: 100px;
  height: 3px;
  background: linear-gradient(to right, var(--thai-gold), var(--thai-red), var(--thai-gold));
}

.order-history-header p {
  color: var(--thai-dark);
  font-size: 1.1rem;
}

.order-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
}

.spinner {
  width: 60px;
  height: 60px;
  border: 5px solid rgba(0, 0, 0, 0.1);
  border-radius: 50%;
  border-top-color: var(--thai-red);
  border-left-color: var(--thai-blue);
  border-right-color: var(--thai-gold);
  animation: spin 1s ease-in-out infinite;
  margin-bottom: 1rem;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.order-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 2rem;
  background-color: #fff8f8;
  border-radius: 12px;
  border: 2px solid #ffe0e0;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
}

.error-icon {
  font-size: 2.5rem;
  color: var(--thai-red);
  margin-bottom: 1rem;
}

.btn-retry {
  margin-top: 1rem;
  padding: 0.6rem 1.5rem;
  background-color: #f0f0f0;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.3s;
  color: var(--thai-dark);
  font-weight: 600;
}

.btn-retry:hover {
  background-color: var(--thai-gold);
  color: var(--thai-dark);
  transform: translateY(-2px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.filter-controls {
  display: flex;
  justify-content: space-between;
  margin-bottom: 1.5rem;
  padding: 1.5rem;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
  border: 1px solid rgba(255, 215, 0, 0.3);
}

.filter-group {
  display: flex;
  align-items: center;
}

.filter-group label {
  margin-right: 0.8rem;
  font-weight: 600;
  color: var(--thai-dark);
}

.filter-group select {
  padding: 0.6rem 1rem;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  background-color: white;
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='%23333' viewBox='0 0 16 16'%3E%3Cpath d='M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: calc(100% - 0.75rem) center;
  padding-right: 2.5rem;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.filter-group select:focus {
  outline: none;
  border-color: var(--thai-gold);
  box-shadow: 0 0 0 3px rgba(255, 215, 0, 0.25);
}

.no-orders {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 4rem 2rem;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
  text-align: center;
}

.no-orders i {
  font-size: 4rem;
  color: #e0e0e0;
  margin-bottom: 1.5rem;
}

.no-orders p {
  font-size: 1.2rem;
  color: #666;
  margin-bottom: 1.5rem;
}

.browse-products-btn {
  display: inline-block;
  padding: 0.8rem 2rem;
  background: linear-gradient(45deg, var(--thai-red), var(--thai-orange));
  color: white;
  border: none;
  border-radius: 6px;
  text-decoration: none;
  font-weight: 600;
  transition: all 0.3s;
  box-shadow: 0 4px 10px rgba(241, 48, 27, 0.3);
}

.browse-products-btn:hover {
  transform: translateY(-3px);
  box-shadow: 0 6px 15px rgba(241, 48, 27, 0.4);
  background: linear-gradient(45deg, var(--thai-orange), var(--thai-red));
}

.orders-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.order-card {
  background-color: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05);
  transition: all 0.3s;
  border: 1px solid rgba(0, 0, 0, 0.05);
}

.order-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
}

.order-summary {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1.5rem;
  cursor: pointer;
  position: relative;
  border-left: 4px solid var(--thai-gold);
}

.expanded .order-summary {
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
  background-color: rgba(255, 215, 0, 0.05);
}

.order-info, .order-status-price {
  display: flex;
  flex-direction: column;
}

.order-number, .order-date {
  margin-bottom: 0.5rem;
}

.label {
  font-weight: 600;
  margin-right: 0.5rem;
  color: var(--thai-dark);
}

.value {
  color: #555;
}

.order-status {
  padding: 0.4rem 1rem;
  border-radius: 30px;
  font-size: 0.875rem;
  font-weight: 600;
  text-align: center;
  margin-bottom: 0.8rem;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
}

.status-pending {
  background-color: #fff3cd;
  color: #856404;
  border: 1px solid #ffeeba;
}

.status-processing {
  background-color: #cce5ff;
  color: #004085;
  border: 1px solid #b8daff;
}

.status-shipped {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.status-delivered {
  background: linear-gradient(45deg, #d1e7dd, #b7e9c7);
  color: #0f5132;
  border: 1px solid #a3cfbb;
}

.status-cancelled {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.order-total {
  font-weight: 700;
  font-size: 1.25rem;
  color: var(--thai-red);
}

.expand-icon {
  margin-left: 1rem;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 215, 0, 0.1);
  border-radius: 50%;
  transition: all 0.3s;
}

.expanded .expand-icon {
  background: rgba(255, 215, 0, 0.25);
  transform: rotate(180deg);
}

.order-details {
  padding: 2rem;
  background-color: #fafafa;
  border-top: 1px solid #eee;
  animation: slideDown 0.3s ease-out;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.details-section {
  margin-bottom: 2rem;
  padding: 1.5rem;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.details-section h3 {
  font-size: 1.2rem;
  margin-bottom: 1.2rem;
  color: var(--thai-dark);
  position: relative;
  padding-bottom: 0.5rem;
  font-weight: 600;
}

.details-section h3::after {
  content: "";
  position: absolute;
  bottom: 0;
  left: 0;
  width: 60px;
  height: 3px;
  background: linear-gradient(to right, var(--thai-gold), var(--thai-red));
}

.order-items {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.order-item {
  display: flex;
  background-color: white;
  border-radius: 8px;
  padding: 1rem;
  border: 1px solid #f0f0f0;
  transition: transform 0.2s;
}

.order-item:hover {
  transform: translateX(5px);
}

.item-image {
  width: 80px;
  height: 80px;
  margin-right: 1rem;
  flex-shrink: 0;
  border-radius: 6px;
  overflow: hidden;
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.1);
}

.item-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.3s;
}

.item-image img:hover {
  transform: scale(1.1);
}

.item-details {
  flex-grow: 1;
}

.item-name {
  font-weight: 600;
  margin-bottom: 0.8rem;
  color: var(--thai-dark);
}

.item-quantity, .item-price {
  font-size: 0.95rem;
  color: #666;
  margin-bottom: 0.3rem;
}

.item-price {
  font-weight: 600;
  color: var(--thai-red);
}

.shipping-info p, .payment-info p {
  margin-bottom: 0.8rem;
  display: flex;
  gap: 0.5rem;
  align-items: baseline;
}

.order-breakdown {
  margin-top: 1.2rem;
  padding-top: 1.2rem;
  border-top: 1px dashed rgba(255, 215, 0, 0.5);
}

.breakdown-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.8rem;
  font-size: 0.95rem;
}

.breakdown-item.total {
  font-weight: 700;
  font-size: 1.2rem;
  margin-top: 0.8rem;
  padding-top: 0.8rem;
  border-top: 2px solid rgba(255, 215, 0, 0.5);
  color: var(--thai-red);
}

.order-actions {
  display: flex;
  gap: 1rem;
  margin-top: 1.5rem;
}

.btn-invoice, .btn-cancel {
  padding: 0.8rem 1.5rem;
  border-radius: 6px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  transition: all 0.3s;
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.1);
}

.btn-invoice {
  background: linear-gradient(45deg, #f8f9fa, #e9ecef);
  color: var(--thai-dark);
  border: 1px solid #ddd;
  text-decoration: none;
}

.btn-invoice:hover {
  background: linear-gradient(45deg, #e9ecef, #dee2e6);
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
}

.btn-cancel {
  background: white;
  color: var(--thai-red);
  border: 1px solid var(--thai-red);
  cursor: pointer;
}

.btn-cancel:hover {
  background-color: rgba(241, 48, 27, 0.1);
  transform: translateY(-2px);
  box-shadow: 0 5px 15px rgba(241, 48, 27, 0.2);
}

.btn-cancel:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 3rem;
  gap: 1.5rem;
}

.pagination-btn {
  background: white;
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 0.6rem 1.2rem;
  cursor: pointer;
  transition: all 0.3s;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}

.pagination-btn:hover:not(:disabled) {
  background-color: var(--thai-gold);
  border-color: var(--thai-gold);
  color: var(--thai-dark);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 215, 0, 0.3);
}

.pagination-btn:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.pagination-info {
  font-size: 1rem;
  color: #555;
  background: rgba(255, 215, 0, 0.1);
  padding: 0.6rem 1.2rem;
  border-radius: 6px;
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
}

/* Thai-inspired decorative elements */
.order-history-container::before,
.order-history-container::after {
  content: "";
  position: absolute;
  width: 100px;
  height: 100px;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Cpath fill='%23FFD700' fill-opacity='0.15' d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM12 60c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-size: contain;
  opacity: 0.1;
  z-index: -1;
}

.order-history-container::before {
  top: 50px;
  left: 20px;
}

.order-history-container::after {
  bottom: 50px;
  right: 20px;
  transform: rotate(180deg);
}

/* Mobile Responsiveness */
@media (max-width: 768px) {
  .order-history-container {
    padding: 1rem 0.5rem;
  }
  
  .order-history-header h1 {
    font-size: 1.6rem;
  }
  
  .order-history-header p {
    font-size: 0.9rem;
  }
  
  .filter-controls {
    flex-direction: column;
    gap: 0.75rem;
    padding: 1rem;
  }
  
  .filter-group {
    width: 100%;
  }
  
  .filter-group select {
    width: 100%;
    font-size: 0.9rem;
    padding: 0.5rem;
  }
  
  .order-summary {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
    padding: 1rem;
  }
  
  .order-status-price {
    width: 100%;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
  }
  
  .expand-icon {
    position: absolute;
    top: 1rem;
    right: 1rem;
    margin: 0;
    width: 28px;
    height: 28px;
  }
  
  .order-details {
    padding: 1rem;
  }
  
  .details-section {
    padding: 1rem;
  }
  
  .order-item {
    flex-direction: column;
  }
  
  .item-image {
    width: 100%;
    height: 120px;
    margin-right: 0;
    margin-bottom: 0.75rem;
  }
  
  .order-actions {
    flex-direction: column;
    width: 100%;
    gap: 0.5rem;
  }
  
  .btn-invoice, .btn-cancel {
    width: 100%;
    font-size: 0.9rem;
    padding: 0.6rem 1rem;
  }
  
  .pagination {
    gap: 0.5rem;
    margin-top: 1.5rem;
  }
  
  .pagination-btn {
    padding: 0.4rem 0.8rem;
    font-size: 0.9rem;
  }
  
  .pagination-info {
    font-size: 0.8rem;
    padding: 0.4rem 0.8rem;
  }
}

/* Smaller mobile devices */
@media (max-width: 480px) {
  .order-history-header h1 {
    font-size: 1.4rem;
  }
  
  .details-section h3 {
    font-size: 1rem;
  }
  
  .order-status {
    padding: 0.2rem 0.6rem;
    font-size: 0.7rem;
  }
  
  .order-total {
    font-size: 1rem;
  }
  
  .breakdown-item.total {
    font-size: 1rem;
  }
  
  .item-name {
    font-size: 0.9rem;
  }
  
  .item-quantity, .item-price {
    font-size: 0.8rem;
  }
  
  .btn-invoice, .btn-cancel {
    font-size: 0.8rem;
    padding: 0.5rem 0.8rem;
  }
  
  .pagination-info {
    font-size: 0.7rem;
  }
  
  .pagination-btn {
    width: 30px;
    height: 30px;
  }
}
</style> 