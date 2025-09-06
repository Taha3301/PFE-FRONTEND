<template>
<div class="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-900">
  <!-- Navigation Bar -->
  <div class="sticky top-0 z-50 bg-gradient-to-r from-indigo-900/95 to-purple-900/95 backdrop-blur-md border-b border-indigo-700/50 shadow-xl">
    <div class="container mx-auto px-4 py-4">
      <div class="flex justify-between items-center">
        <div class="flex gap-3">
          <button @click="router.go(-1)" 
                  class="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-800 to-purple-800 text-indigo-100 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all group border border-indigo-600/50 shadow-lg">
            <font-awesome-icon :icon="['fas', 'arrow-left']" 
                              class="text-indigo-300 group-hover:-translate-x-1 transition-transform" />
            <span>{{ $t('productDetails.back') }}</span>
          </button>
          
          <button v-if="adminChatContext" 
                  @click="returnToAdminChat"
                  class="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-fuchsia-800 to-pink-800 text-fuchsia-100 rounded-lg hover:from-fuchsia-700 hover:to-pink-700 transition-all group border border-fuchsia-600/50 shadow-lg">
            <font-awesome-icon :icon="['fas', 'comment']" 
                              class="text-fuchsia-300" />
            <span>Return to Chat ({{adminChatContext.clientName}})</span>
          </button>
        </div>
        
        <div class="flex gap-3">
          <router-link to="/" 
                      class="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-800 to-purple-800 text-indigo-100 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all group border border-indigo-600/50 shadow-lg">
            <font-awesome-icon :icon="['fas', 'home']" 
                              class="text-indigo-300" />
            <span>{{ $t('productDetails.home') }}</span>
          </router-link>
          
          <!-- Removing the Categories button -->
        </div>
      </div>
    </div>
  </div>

  <!-- Main Content -->
  <div class="container mx-auto px-4 py-8">
    <!-- Loading State -->
    <div v-if="loading" class="flex justify-center items-center h-64">
      <div class="animate-spin h-12 w-12 border-4 border-fuchsia-500 border-t-transparent rounded-full"></div>
    </div>

    <!-- Product Content -->
    <div v-else-if="product" class="space-y-8">
      <!-- Breadcrumb -->
      <div class="flex items-center text-sm text-indigo-200">
        <router-link to="/" class="hover:text-indigo-100 transition-colors">Home</router-link>
        <span class="mx-2 text-indigo-400">/</span>
        <router-link v-if="route.query.fromSearch" to="/" class="hover:text-indigo-100 transition-colors">Search Results</router-link>
        <router-link v-else to="/" class="hover:text-indigo-100 transition-colors">Products</router-link>
        <span class="mx-2 text-indigo-400">/</span>
        <span class="text-indigo-100 font-medium">{{ product.name }}</span>
      </div>

      <!-- Product Grid -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <!-- Image Section -->
        <div class="bg-gradient-to-br from-indigo-900/80 to-purple-900/80 rounded-xl shadow-2xl border border-indigo-700/50 p-4 backdrop-blur-sm">
          <div class="relative aspect-square rounded-lg overflow-hidden group">
            <div class="image-zoom-container w-full h-full relative">
              <img 
                loading="lazy"
                :src="formatImageUrl(currentImage)" 
                :alt="product.name"
                class="w-full h-full object-cover cursor-crosshair"
                @error="handleImageError"
                ref="productImage"
                @mousemove="handleZoom"
                @mouseenter="showZoomedView = true"
                @mouseleave="showZoomedView = false"
              />
              
              <!-- Zoom Indicator -->
              <div 
                v-if="showZoomedView" 
                class="absolute border-2 border-blue-700 bg-transparent pointer-events-none shadow-md z-20"
                :style="{
                  left: `${zoomIndicatorPosition.left}%`,
                  top: `${zoomIndicatorPosition.top}%`,
                  width: `${(100 * 25) / zoomLevel}%`,
                  height: `${(100 * 25) / zoomLevel}%`,
                  transform: 'translate(-50%, -50%)'
                }"
              ></div>
              
              <!-- Stock Badge -->
              <div v-if="product.stockQuantity" 
                   class="absolute top-4 right-4 text-white text-xs px-3 py-1 rounded-full shadow-lg z-10"
                   :class="product.stockQuantity > 0 ? 'bg-gradient-to-r from-green-500 to-green-600' : 'bg-gradient-to-r from-red-500 to-red-600'">
                {{ product.stockQuantity > 0 ? $t('products.inStock') : $t('products.outOfStock') }}
              </div>
              
              <!-- Full Screen Button -->
              <button 
                @click="openZoomModal"
                class="absolute bottom-4 right-4 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"
              >
                <font-awesome-icon :icon="['fas', 'expand']" />
              </button>
            </div>
          </div>
          
          <!-- Zoomed View (Amazon Style) -->
          <teleport to="body">
            <div 
              v-if="showZoomedView" 
              class="amazon-zoom-view hidden lg:block fixed left-auto ml-6 w-[400px] h-[400px] rounded-lg overflow-hidden border-2 border-indigo-500 shadow-2xl bg-white z-[9999]"
              :style="{
                top: zoomViewPosition.top + 'px',
                left: zoomViewPosition.left + 'px',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.6)'
              }"
            >
              <div 
                class="w-full h-full"
                :style="{ 
                  backgroundImage: `url(${formatImageUrl(currentImage)})`, 
                  backgroundPosition: `${zoomPosition.x}% ${zoomPosition.y}%`,
                  backgroundSize: `${zoomLevel}%`,
                  backgroundRepeat: 'no-repeat'
                }"
              ></div>
            </div>
          </teleport>

          <!-- Thumbnails -->
          <div v-if="product.imageUrls && product.imageUrls.length > 1" 
               class="mt-4 flex gap-3 overflow-x-auto pb-2">
            <button 
              v-for="(image, index) in product.imageUrls" 
              :key="index"
              @click="currentImage = image; showZoomedView = false;"
              class="w-20 h-20 rounded-lg overflow-hidden transition-all group"
              :class="[
                currentImage === image 
                  ? 'ring-2 ring-fuchsia-500 shadow-lg' 
                  : 'ring-1 ring-indigo-600/50 hover:ring-fuchsia-400'
              ]"
            >
              <img 
                loading="lazy"
                :src="formatImageUrl(image)" 
                :alt="`${product.name} - Image ${index + 1}`" 
                class="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                @error="handleImageError"
              />
            </button>
          </div>
        </div>

        <!-- Product Info -->
        <div class="space-y-6">
          <!-- Title and Rating -->
          <div>
            <h1 class="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-100 to-fuchsia-100">{{ product.name }}</h1>
            <div class="mt-2 flex items-center gap-4">
              <div class="flex items-center gap-1">
                <span v-for="(star, index) in getRatingStars(reviewStore.getProductRating(product.id))" 
                      :key="index" 
                      class="text-amber-400">
                  {{ star }}
                </span>
                <span class="ml-2 text-sm text-indigo-300">
                  ({{ reviewStore.getProductReviewCount(product.id) }} reviews)
                </span>
              </div>
              <span class="text-sm text-indigo-300">
                REF: {{ product.reference && product.reference.startsWith('REF-') ? product.reference : (product.reference ? `REF-${product.reference}` : '') }}
              </span>
            </div>
          </div>

          <!-- Price Section -->
          <div class="bg-gradient-to-br from-indigo-900/80 to-purple-900/80 rounded-xl p-6 shadow-2xl border border-indigo-700/50 backdrop-blur-sm">
            <div class="flex items-baseline gap-4">
              <span class="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 to-pink-400">
                {{ formatPrice(calculateDiscountedPrice(product)) }}
              </span>
              <span v-if="product.discount" class="text-xl text-indigo-400 line-through">
                {{ formatPrice(product.price) }}
              </span>
              <span v-if="product.discount" class="text-sm text-fuchsia-300">
                (-{{ Math.round(product.discount) }}%)
              </span>
            </div>

            <!-- Stock & Delivery -->
            <div class="mt-4 space-y-3">
              <div class="flex items-center gap-2">
                <span class="w-6 h-6 rounded-full flex items-center justify-center" 
                      :class="product.stockQuantity > 0 ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white' : 'bg-gradient-to-r from-red-500 to-red-600 text-white'">
                  <font-awesome-icon :icon="product.stockQuantity > 0 ? ['fas', 'check'] : ['fas', 'times']" />
                </span>
                <span :class="product.stockQuantity > 0 ? 'text-green-400' : 'text-red-400'">
                  {{ product.stockQuantity > 0 ? $t('products.inStock') : $t('products.outOfStock') }}
                </span>
                <span v-if="product.stockQuantity > 0" class="text-sm text-indigo-300">
                  {{ $t('productDetails.leftInStock', { count: product.stockQuantity }) }}
                </span>
              </div>

              <div class="text-sm text-indigo-300">
                <p class="flex items-center gap-2">
                  <font-awesome-icon :icon="['fas', 'truck']" class="text-fuchsia-400" />
                  {{ $t('productDetails.deliveryEstimate', { date: getDeliveryDate() }) }}
                </p>
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="space-y-4">
            <!-- Quantity -->
            <div class="flex items-center gap-4">
              <label class="text-indigo-200">{{ $t('productDetails.quantity') }}</label>
              <div class="flex items-center gap-2">
                <button 
                  @click="decrementQuantity" 
                  class="w-8 h-8 rounded-lg bg-gradient-to-r from-indigo-800 to-purple-800 text-indigo-200 hover:from-indigo-700 hover:to-purple-700 transition-all flex items-center justify-center shadow-lg"
                  :disabled="quantity <= 1 || product.stockQuantity <= 0"
                >
                  <font-awesome-icon :icon="['fas', 'minus']" />
                </button>
                <span class="w-12 text-center text-indigo-100">{{ quantity }}</span>
                <button 
                  @click="incrementQuantity" 
                  class="w-8 h-8 rounded-lg bg-gradient-to-r from-indigo-800 to-purple-800 text-indigo-200 hover:from-indigo-700 hover:to-purple-700 transition-all flex items-center justify-center shadow-lg"
                  :disabled="quantity >= product.stockQuantity || product.stockQuantity <= 0"
                >
                  <font-awesome-icon :icon="['fas', 'plus']" />
                </button>
              </div>
            </div>

            <!-- Action Buttons -->
            <div class="flex flex-col gap-3">
              <button 
                v-if="product.stockQuantity > 0"
                @click="addToCart"
                class="w-full bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white py-3 px-6 rounded-lg hover:from-fuchsia-500 hover:to-pink-500 transition-all flex items-center justify-center gap-2 shadow-lg"
                :disabled="product.stockQuantity === 0"
              >
                <font-awesome-icon :icon="['fas', 'shopping-cart']" />
                <span>{{ $t('products.addToCart') }}</span>
              </button>
              
              <!-- Notify Me Button (when out of stock) -->
              <button 
                v-if="product.stockQuantity === 0 && !isSubscribedToAlerts"
                @click="subscribeToStockAlert"
                :disabled="!authStore.apiKey"
                class="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white py-3 px-6 rounded-lg hover:from-blue-500 hover:to-indigo-500 transition-all flex items-center justify-center gap-2 shadow-lg"
              >
                <font-awesome-icon :icon="['fas', 'bell']" />
                <span>{{ $t('productDetails.notifyWhenAvailable') }}</span>
              </button>
              
              <!-- Already Subscribed Message -->
              <div 
                v-if="product.stockQuantity === 0 && isSubscribedToAlerts"
                class="w-full bg-gradient-to-r from-gray-700 to-gray-800 text-gray-300 py-3 px-6 rounded-lg flex items-center justify-center gap-2 shadow-lg border border-gray-600"
              >
                <font-awesome-icon :icon="['fas', 'check-circle']" class="text-green-400" />
                <span>{{ $t('productDetails.notificationSet') }}</span>
              </div>
              
              <button 
                @click="toggleWishlist"
                :disabled="!authStore.apiKey"
                class="w-full flex items-center justify-center gap-2 py-3 px-6 rounded-lg transition-all shadow-lg"
                :class="isInWishlist ? 
                  'bg-gradient-to-r from-pink-900/80 to-rose-900/80 text-pink-200 border border-pink-700/50 hover:from-pink-800/80 hover:to-rose-800/80' : 
                  'bg-gradient-to-r from-indigo-800 to-purple-800 text-indigo-200 border border-indigo-600/50 hover:from-indigo-700 hover:to-purple-700'"
              >
                <font-awesome-icon :icon="['fas', 'heart']" :class="isInWishlist ? 'text-pink-300' : 'text-indigo-300'" />
                <span>{{ isInWishlist ? $t('products.removeFromWishlist') : $t('products.addToWishlist') }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Product Details -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <!-- Description -->
        <div class="lg:col-span-2 space-y-6">
          <div class="bg-gradient-to-br from-indigo-900/80 to-purple-900/80 rounded-xl p-6 shadow-2xl border border-indigo-700/50 backdrop-blur-sm">
            <h2 class="text-xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-indigo-100 to-fuchsia-100 mb-4">{{ $t('productDetails.productDescription') }}</h2>
            <p class="text-indigo-300 leading-relaxed">{{ product.description }}</p>
          </div>

          <!-- Technical Specifications -->
          <div class="bg-gradient-to-br from-indigo-900/80 to-purple-900/80 rounded-xl p-6 shadow-2xl border border-indigo-700/50 backdrop-blur-sm">
            <h3 class="text-lg font-semibold text-transparent bg-clip-text bg-gradient-to-r from-indigo-100 to-fuchsia-100 mb-4 flex items-center gap-2">
              <font-awesome-icon :icon="['fas', 'microchip']" class="text-fuchsia-400" />
              {{ $t('productDetails.technicalSpecifications') }}
            </h3>
            
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div v-if="product.marque" class="p-4 rounded-lg bg-gradient-to-br from-indigo-800/50 to-purple-800/50">
                <dt class="text-sm text-indigo-300">{{ $t('productDetails.brand') }}</dt>
                <dd class="mt-1 text-indigo-100">{{ product.marque }}</dd>
              </div>
              
              <div v-if="product.reference" class="p-4 rounded-lg bg-gradient-to-br from-indigo-800/50 to-purple-800/50">
                <dt class="text-sm text-indigo-300">{{ $t('productDetails.reference') }}</dt>
                <dd class="mt-1 text-indigo-100">{{ product.reference.startsWith('REF-') ? product.reference : `REF-${product.reference}` }}</dd>
              </div>
              
              <div v-if="product.taille" class="p-4 rounded-lg bg-gradient-to-br from-indigo-800/50 to-purple-800/50">
                <dt class="text-sm text-indigo-300">{{ $t('productDetails.dimensions') }}</dt>
                <dd class="mt-1 text-indigo-100">{{ product.taille }}</dd>
              </div>
              
              <div v-if="product.poids" class="p-4 rounded-lg bg-gradient-to-br from-indigo-800/50 to-purple-800/50">
                <dt class="text-sm text-indigo-300">{{ $t('productDetails.weight') }}</dt>
                <dd class="mt-1 text-indigo-100">{{ product.poids }} kg</dd>
              </div>
            </div>

            <!-- Informations Supplémentaires -->
            <div v-if="product.characteristics && product.characteristics.length > 0" class="mt-6">
              <div class="flex items-center justify-between mb-4">
                <h4 class="text-md font-semibold text-transparent bg-clip-text bg-gradient-to-r from-indigo-100 to-fuchsia-100 flex items-center gap-2">
                  <font-awesome-icon :icon="['fas', 'info-circle']" class="text-fuchsia-400" />
                  {{ $t('productDetails.additionalInformation') || 'Informations Supplémentaires' }}
                </h4>
                <span class="bg-gradient-to-r from-fuchsia-600/70 to-pink-600/70 text-white text-xs px-2.5 py-1 rounded-full">
                  {{ product.characteristics.length }}
                </span>
              </div>
              <div class="relative">
                <div class="max-h-80 overflow-y-auto pr-2 custom-scrollbar">
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div v-for="(char, index) in product.characteristics" :key="index" 
                         class="p-4 rounded-lg bg-gradient-to-br from-indigo-800/50 to-purple-800/50">
                      <dt class="text-sm text-indigo-300">{{ char.key }}</dt>
                      <dd class="mt-1 text-indigo-100">{{ char.value }}</dd>
                    </div>
                  </div>
                </div>
                <div v-if="product.characteristics.length > 4" class="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-indigo-900/80 to-transparent pointer-events-none"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Seller Info -->
        <div class="space-y-6">
          <div class="bg-gradient-to-br from-indigo-900/80 to-purple-900/80 rounded-xl p-6 shadow-2xl border border-indigo-700/50 backdrop-blur-sm">
            <h3 class="text-lg font-semibold text-transparent bg-clip-text bg-gradient-to-r from-indigo-100 to-fuchsia-100 mb-4">{{ $t('productDetails.sellerInformation') }}</h3>
            <div v-if="product.entreprise" class="space-y-4">
              <div class="flex items-center gap-4">
                <div class="flex-shrink-0 w-16 h-16 rounded-full overflow-hidden bg-gradient-to-r from-indigo-800 to-purple-800 flex items-center justify-center text-indigo-200">
                  <img 
                    v-if="product.entreprise && product.entreprise.logoUrl && !logoError" 
                    :src="product.entreprise.logoUrl" 
                    :alt="`${product.entreprise.name} Logo`"
                    class="w-full h-full object-cover"
                    @error="handleLogoError"
                  />
                  <font-awesome-icon v-if="!product.entreprise.logoUrl || logoError" :icon="['fas', 'building']" class="text-2xl" />
                </div>
                <div>
                  <p class="font-medium text-indigo-100">{{ product.entreprise.name }}</p>
                  <div class="flex items-center gap-2 mt-1">
                    <span class="w-2 h-2 bg-green-400 rounded-full"></span>
                    <p class="text-sm text-indigo-300">{{ $t('productDetails.verifiedSeller') }}</p>
                  </div>
                </div>
              </div>
              <button @click="router.push(`/entreprise/${product.entreprise.id}`)" class="w-full py-2 px-4 bg-gradient-to-r from-indigo-800 to-purple-800 text-indigo-200 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all border border-indigo-600/50 shadow-lg">
                {{ $t('productDetails.viewProfile') }}
              </button>
            </div>
          </div>

          <!-- Shipping Info -->
          <div class="bg-gradient-to-br from-indigo-900/80 to-purple-900/80 rounded-xl p-6 shadow-2xl border border-indigo-700/50 backdrop-blur-sm">
            <h3 class="text-lg font-semibold text-transparent bg-clip-text bg-gradient-to-r from-indigo-100 to-fuchsia-100 mb-4">{{ $t('productDetails.shippingReturns') }}</h3>
            <div class="space-y-4">
              <div class="flex items-center gap-2 text-green-400">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
                <span>{{ $t('productDetails.freeShipping') }}</span>
              </div>

              <div class="space-y-2">
                <div class="flex justify-between items-center py-2 border-b border-indigo-700/50">
                  <span class="text-indigo-300">{{ $t('productDetails.onlinePurchase') }}</span>
                  <span class="text-green-400 font-medium">{{ $t('productDetails.shipsIn24h') }}</span>
                </div>
                <div class="flex justify-between items-center py-2 border-b border-indigo-700/50">
                  <span class="text-indigo-300">{{ $t('productDetails.downtownStore') }}</span>
                  <span class="text-green-400 font-medium">{{ $t('products.inStock') }}</span>
                </div>
                <div class="flex justify-between items-center py-2">
                  <span class="text-indigo-300">{{ $t('productDetails.northStore') }}</span>
                  <span class="text-amber-400 font-medium">{{ $t('productDetails.order48h') }}</span>
                </div>
              </div>

              <div class="text-sm text-indigo-300">
                <p class="font-medium mb-1">{{ $t('productDetails.returnPolicy') }}</p>
                <p>{{ $t('productDetails.returnsAccepted') }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Reviews Section -->
      <div class="space-y-8">
        <h3 class="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-indigo-100 to-fuchsia-100 text-center">{{ $t('productDetails.customerReviews') }}</h3>
        
        <!-- User Review Form -->
        <div v-if="authStore.apiKey && product" class="max-w-2xl mx-auto">
          <div v-if="reviewStore.hasUserReviewedProduct(product.id)" 
               class="bg-gradient-to-br from-indigo-900/80 to-purple-900/80 rounded-xl p-6 shadow-2xl border border-indigo-700/50 backdrop-blur-sm">
            <div class="flex justify-between items-start">
              <div class="space-y-3">
                <h4 class="font-medium text-transparent bg-clip-text bg-gradient-to-r from-indigo-100 to-fuchsia-100 flex items-center gap-2">
                  <font-awesome-icon :icon="['fas', 'user-circle']" class="text-fuchsia-400" />
                  Your Review
                </h4>
                <div class="flex text-amber-400">
                  <span v-for="i in 5" :key="i" class="text-lg">
                    {{ i <= reviewStore.getUserReviewForProduct(product.id)?.rating ? '★' : '☆' }}
                  </span>
                </div>
                <p class="text-indigo-300">{{ reviewStore.getUserReviewForProduct(product.id)?.comment }}</p>
                <p class="text-sm text-indigo-400">
                  Posted on {{ new Date(reviewStore.getUserReviewForProduct(product.id)?.createdAt || '').toLocaleDateString('fr-FR') }}
                </p>
              </div>
              <button 
                @click="deleteReview(reviewStore.getUserReviewForProduct(product.id)?.id || '')"
                class="text-red-400 hover:text-red-300 transition-colors"
                :disabled="isDeletingReview"
              >
                <font-awesome-icon :icon="['fas', 'trash']" />
              </button>
            </div>
          </div>
          
          <!-- Review Form -->
          <div v-else>
            <button 
              v-if="!showReviewForm" 
              @click="showReviewForm = true"
              class="w-full bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white py-3 px-6 rounded-lg hover:from-fuchsia-500 hover:to-pink-500 transition-all flex items-center justify-center gap-2 shadow-lg"
            >
              <font-awesome-icon :icon="['fas', 'star']" />
              {{ $t('productDetails.writeReview') }}
            </button>
            
            <div v-else class="bg-gradient-to-br from-indigo-900/80 to-purple-900/80 rounded-xl p-6 shadow-2xl border border-indigo-700/50 backdrop-blur-sm">
              <h4 class="font-medium text-transparent bg-clip-text bg-gradient-to-r from-indigo-100 to-fuchsia-100 flex items-center gap-2">
                <font-awesome-icon :icon="['fas', 'user-circle']" class="text-fuchsia-400" />
                {{ $t('productDetails.yourReview') }}
              </h4>
              
              <div class="space-y-4">
                <div class="flex gap-2 justify-center">
                  <button 
                    v-for="i in 5" 
                    :key="i" 
                    @click="selectRating(i)"
                    class="text-3xl transition-transform duration-150 hover:scale-125"
                    :class="i <= userRating ? 'text-amber-400' : 'text-indigo-600'"
                  >
                    ★
                  </button>
                </div>
                
                <div>
                  <label class="block text-sm font-medium text-indigo-200 mb-2">{{ $t('productDetails.yourComment') }}</label>
                  <textarea 
                    v-model="userComment" 
                    rows="4" 
                    class="w-full p-3 border border-indigo-600/50 rounded-lg focus:ring-2 focus:ring-fuchsia-500 focus:border-fuchsia-500 bg-indigo-800/50 text-indigo-100 placeholder-indigo-400"
                    :placeholder="$t('productDetails.commentPlaceholder')"
                  ></textarea>
                </div>
                
                <div class="flex justify-end gap-3">
                  <button 
                    @click="showReviewForm = false"
                    class="px-4 py-2 text-indigo-300 hover:text-indigo-200 transition-colors"
                  >
                    {{ $t('productDetails.cancel') }}
                  </button>
                  <button 
                    @click="submitReview"
                    class="px-4 py-2 bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white rounded-lg hover:from-fuchsia-500 hover:to-pink-500 transition-all shadow-lg"
                    :disabled="isSubmittingReview || !userComment.trim()"
                  >
                    <span v-if="isSubmittingReview" class="mr-2">
                      <font-awesome-icon :icon="['fas', 'spinner']" spin />
                    </span>
                    {{ $t('productDetails.submit') }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Reviews List -->
        <div v-if="!reviewStore.loading && reviewStore.getProductReviewCount(product.id)" 
             class="space-y-4 max-w-4xl mx-auto">
          <div class="max-h-[600px] overflow-y-auto pr-2 custom-scrollbar">
            <!-- Add debug info -->
            <div class="mb-4 p-2 text-xs text-indigo-400 bg-indigo-900/50 rounded-lg" v-if="false">
              Total reviews: {{ reviewStore.reviews[product.id]?.reviews.$values.length }}<br>
              Reviews to display: {{ reviewStore.reviews[product.id]?.reviews.$values.filter(r => !authStore.isAuthenticated || r.userId !== authStore.user?.id).length }}
            </div>
            
            <!-- Display all reviews from other users -->
            <template v-for="review in reviewStore.reviews[product.id]?.reviews.$values" :key="review.id">
              <div v-if="!authStore.isAuthenticated || review.userId !== authStore.user?.id"
                   class="bg-gradient-to-br from-indigo-900/80 to-purple-900/80 rounded-xl p-6 shadow-2xl border border-indigo-700/50 backdrop-blur-sm mb-4">
                <div class="flex items-center gap-3 mb-3">
                  <div class="w-10 h-10 rounded-full bg-gradient-to-r from-indigo-800 to-purple-800 flex items-center justify-center text-indigo-200">
                    <font-awesome-icon :icon="['fas', 'user']" />
                  </div>
                  <div>
                    <p class="font-medium text-transparent bg-clip-text bg-gradient-to-r from-indigo-100 to-fuchsia-200">
                      {{ review.reviewerName || $t('common.user') }}
                    </p>
                    <div class="flex items-center gap-2">
                      <div class="flex text-amber-400">
                        <span v-for="i in 5" :key="i" class="text-sm">
                          {{ i <= review.rating ? '★' : '☆' }}
                        </span>
                      </div>
                      <span class="text-xs text-indigo-400">
                        {{ new Date(review.createdAt).toLocaleDateString('fr-FR') }}
                      </span>
                    </div>
                  </div>
                </div>
                <p class="text-indigo-300">{{ review.comment }}</p>
              </div>
            </template>
          </div>
        </div>

        <!-- No Reviews -->
        <div v-else-if="!reviewStore.loading" class="text-center py-10">
          <font-awesome-icon :icon="['far', 'comment-dots']" class="text-4xl text-indigo-400 mb-3" />
          <p class="text-indigo-300">{{ $t('productDetails.noReviews') }}</p>
          <p class="text-sm text-indigo-400 mt-2">{{ $t('productDetails.beFirst') }}</p>
        </div>
      </div>
      
      <!-- Similar Products Section -->
      <div class="space-y-8 mt-12">
        <h3 class="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-indigo-100 to-fuchsia-100 text-center">{{ $t('productDetails.similarProducts') }}</h3>
        
        <!-- Loading State -->
        <div v-if="loadingSimilarProducts" class="flex justify-center items-center h-32">
          <div class="animate-spin h-10 w-10 border-4 border-fuchsia-500 border-t-transparent rounded-full"></div>
        </div>
        
        <!-- Similar Products List -->
        <div v-else-if="similarProducts.length > 0" class="space-y-6">
          <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            <div v-for="similarProduct in similarProducts" :key="similarProduct.id" 
                 class="bg-gradient-to-br from-indigo-900/80 to-purple-900/80 rounded-xl overflow-hidden shadow-xl border border-indigo-700/50 transition-all hover:shadow-fuchsia-500/20 hover:-translate-y-1 duration-300">
              <div class="relative">
                <!-- Product Image -->
                <div class="aspect-square overflow-hidden">
                  <img 
                    loading="lazy"
                    :src="formatImageUrl(similarProduct.imageUrls && similarProduct.imageUrls.length > 0 ? similarProduct.imageUrls[0] : '')" 
                    :alt="similarProduct.name"
                    class="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                    @error="handleImageError"
                  />
                </div>
                
                <!-- Discount Badge -->
                <div v-if="similarProduct.discount" 
                     class="absolute top-3 left-3 bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white text-xs font-bold px-2.5 py-1.5 rounded-full shadow-lg">
                  -{{ Math.round(similarProduct.discount) }}%
                </div>
              </div>
              
              <div class="p-4 space-y-3">
                <!-- Product Name -->
                <h4 class="font-semibold text-indigo-100 line-clamp-2 h-12">{{ similarProduct.name }}</h4>
                
                <!-- Price -->
                <div class="flex items-baseline gap-2">
                  <span class="text-lg font-bold text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 to-pink-400">
                    {{ formatPrice(calculateDiscountedPrice(similarProduct)) }}
                  </span>
                  <span v-if="similarProduct.discount" class="text-sm text-indigo-400 line-through">
                    {{ formatPrice(similarProduct.price) }}
                  </span>
                </div>
                
                <!-- View Product Button -->
                <router-link 
                  :to="`/product/${similarProduct.slug}-${similarProduct.id}`" 
                  class="mt-2 w-full block bg-gradient-to-r from-indigo-800 to-purple-800 text-indigo-100 py-2 px-4 rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all text-center shadow-lg border border-indigo-600/50"
                >
                  {{ $t('productDetails.viewProduct') }}
                </router-link>
              </div>
            </div>
          </div>
          
          <!-- View All Products Button -->
          <div class="flex justify-center mt-6">
            <router-link 
              v-if="product && product.categoryId && product.domainId"
              :to="`/products?domain=${product.domainId}&domainName=${encodeURIComponent(product.domainName)}&category=${product.categoryId}&categoryName=${encodeURIComponent(product.categoryName)}`"
              class="bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white py-3 px-6 rounded-lg hover:from-fuchsia-500 hover:to-pink-500 transition-all flex items-center justify-center gap-2 shadow-lg"
            >
              <font-awesome-icon :icon="['fas', 'th-large']" />
              <span>{{ $t('productDetails.viewAllProductsIn', { category: product.categoryName }) }}</span>
            </router-link>
          </div>
        </div>
        
        <!-- No Similar Products -->
        <div v-else class="text-center py-10">
          <font-awesome-icon :icon="['far', 'sad-tear']" class="text-4xl text-indigo-400 mb-3" />
          <p class="text-indigo-300">{{ $t('productDetails.noSimilarProducts') }}</p>
          <p class="text-sm text-indigo-400 mt-2">{{ $t('productDetails.uniqueProduct') || 'This appears to be a unique product in its category.' }}</p>
          
          <!-- View All Products Button (shown even when no similar products) -->
          <div class="flex flex-col items-center gap-4 mt-6">
            <!-- View all products in category button - only shown if not the only product in category -->
            <router-link 
              v-if="product && (product.categoryId || product.domainId) && similarProducts.length > 0"
              :to="`/products?${product.domainId ? `domain=${product.domainId}&domainName=${encodeURIComponent(product.domainName || '')}` : ''}${product.categoryId && product.domainId ? '&' : ''}${product.categoryId ? `category=${product.categoryId}&categoryName=${encodeURIComponent(product.categoryName || '')}` : ''}`"
              class="bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white py-3 px-6 rounded-lg hover:from-fuchsia-500 hover:to-pink-500 transition-all flex items-center justify-center gap-2 shadow-lg"
            >
              <font-awesome-icon :icon="['fas', 'th-large']" />
              <span>{{ product.categoryId ? $t('productDetails.viewAllProductsIn', { category: product.categoryName }) : $t('common.viewMore') }}</span>
            </router-link>
            
            <!-- View all company products button -->
            <router-link 
              v-if="product && product.entreprise && product.entreprise.id"
              :to="`/entreprise/${product.entreprise.id}/products`"
              class="bg-gradient-to-r from-indigo-600 to-blue-600 text-white py-3 px-6 rounded-lg hover:from-indigo-500 hover:to-blue-500 transition-all flex items-center justify-center gap-2 shadow-lg"
              @click="scrollToProductsSection"
            >
              <font-awesome-icon :icon="['fas', 'store']" />
              <span>{{ $t('productDetails.viewAllCompanyProducts', { company: product.entreprise.name }) }}</span>
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <!-- Product Not Found -->
    <div v-else class="text-center py-12">
      <h2 class="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-indigo-100 to-fuchsia-100">{{ $t('productDetails.productNotFound') }}</h2>
      <p class="text-indigo-300 mt-2">{{ $t('productDetails.productNotFoundMessage') }}</p>
      <button @click="goBack" class="mt-6 px-5 py-2.5 bg-gradient-to-r from-fuchsia-600 to-pink-600 text-white rounded-lg hover:from-fuchsia-500 hover:to-pink-500 transition-all shadow-lg">
        {{ $t('productDetails.returnToProducts') }}
      </button>
    </div>
  </div>

  <!-- Zoom Modal -->
  <div v-if="showZoomModal" 
       class="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm"
       @click="closeZoomModal">
    <div class="relative max-w-4xl w-full mx-4">
      <button @click="closeZoomModal" 
              class="absolute top-4 right-4 text-white hover:text-fuchsia-300 transition-colors z-10">
        <font-awesome-icon :icon="['fas', 'times']" class="text-3xl" />
      </button>
      <div class="relative">
        <img 
          :src="formatImageUrl(currentImage)" 
          :alt="product?.name"
          class="max-h-[90vh] w-auto mx-auto rounded-lg shadow-2xl cursor-zoom-out"
          @click.stop="closeZoomModal"
        />
      </div>
    </div>
  </div>
</div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, watch, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'vue3-toastify'
import 'vue3-toastify/dist/index.css'
import { api, fetchProductById, formatImageUrl } from '@/services/api'
import { useProductStore, type Product } from '@/stores/productStore'
import { useCartStore } from '@/stores/cartStore'
import { useWishlistStore } from '@/stores/wishlistStore'
import { useAuthStore } from '@/stores/authStore'
import { useReviewStore } from '@/stores/reviewStore'
import { useChatStore } from '@/stores/chatStore'
import { useI18n } from 'vue-i18n'
import { 
  faArrowLeft,
  faHome,
  faThLarge,
  faHeart,
  faStore,
  faStar,
  faTrash,
  faSpinner,
  faComment,
  faUserCircle,
  faUser,
  faPen,
  faMinus,
  faPlus,
  faCheck,
  faTimes,
  faTruck,
  faShoppingCart,
  faMicrochip,
  faSearchPlus,
  faSearchMinus,
  faBell,
  faCheckCircle,
  faExpand
} from '@fortawesome/free-solid-svg-icons';
import { faCommentDots, faSadTear } from '@fortawesome/free-regular-svg-icons';
import { library } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';

interface AdminChatContext {
  clientName: string;
  clientId: string;
}

const route = useRoute()
const router = useRouter()
const productStore = useProductStore()
const cartStore = useCartStore()
const wishlistStore = useWishlistStore()
const authStore = useAuthStore()
const reviewStore = useReviewStore()
const chatStore = useChatStore()
const i18n = useI18n()

const loading = ref(true)
const product = ref<Product | null>(null)
const currentImage = ref<string>('')
const quantity = ref(1)
const adminChatContext = ref<AdminChatContext | null>(null)

// Add these refs for the review form
const showReviewForm = ref(false);
const userRating = ref(5);
const userComment = ref('');
const isSubmittingReview = ref(false);
const isDeletingReview = ref(false);

// Add this ref for the zoom modal
const showZoomModal = ref(false)

// Add this ref for stock alerts
const isSubscribedToAlerts = ref(false);
const isCheckingSubscription = ref(false);
const isSubscribing = ref(false);

// Add this ref for logo error handling
const logoError = ref(false);

// Add this to the script setup section after other refs
const productImage = ref(null);
const isZooming = ref(false);
const zoomPosition = ref({ x: 0, y: 0 });
const zoomLevel = ref(400); // Zoom level percentage (increased from 250 to 400)
const showZoomedView = ref(false);
const zoomViewPosition = ref({ top: 0, left: 0 });
const zoomIndicatorPosition = ref({ top: 0, left: 0 });

// Extract product ID from the URL parameter
const productId = computed(() => {
  const param = route.params.id as string;
  if (!param) return '';

  // Extract GUID from the URL - look for the ID after the last hyphen
  const parts = param.split('-');
  if (parts.length > 0) {
    const idPart = parts[parts.length - 1];
    // Validate that it looks like a UUID
    if (idPart && idPart.match(/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i)) {
      return idPart;
    }
  }
  
  // If we can't extract the ID from the slug format, try to find any UUID pattern in the param
  const uuidMatch = param.match(/([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})/i);
  if (uuidMatch) {
    return uuidMatch[1];
  }
  
  // Fallback to the whole param if we can't extract a valid ID
  return param;
});

// Check if we came from admin chat with client context
onMounted(() => {
  if (route.query.adminChat && route.query.clientId && route.query.clientName) {
    adminChatContext.value = {
      clientId: route.query.clientId as string,
      clientName: route.query.clientName as string
    };
  }
});

// Fetch product details
const fetchProductDetails = async () => {
  try {
    loading.value = true;
    
    // Log the raw route params for debugging
    console.log('Route params:', route.params);
    console.log('Extracted product ID:', productId.value);
    
    if (!productId.value) {
      throw new Error('Invalid product ID');
    }

    // Log the API request we're about to make
    console.log('Fetching product with ID:', productId.value);
    
    const response = await api.get(`/Product/${productId.value}`);
    
    if (!response.data) {
      throw new Error('Product not found');
    }

    // Log the product data received from the API
    console.log('Product data received:', response.data);
    
    product.value = response.data;
    
    // Initialize characteristics if they don't exist
    if (product.value && !product.value.characteristics) {
      product.value.characteristics = [];
    }
    
    // Handle characteristics that might be in $values format
    if (product.value && product.value.characteristics) {
      if (product.value.characteristics.$values) {
        product.value.characteristics = product.value.characteristics.$values;
      }
      
      // Log the characteristics to help with debugging
      console.log('Product characteristics:', product.value.characteristics);
    } else if (product.value) {
      // If characteristics are not included in the response, fetch them separately
      try {
        console.log('Characteristics not found in product data, trying to fetch them separately');
        const characteristicsResponse = await api.get(`/Product/${product.value.id}/characteristics`);
        if (characteristicsResponse.data) {
          // Handle both array and $values formats
          if (Array.isArray(characteristicsResponse.data)) {
            product.value.characteristics = characteristicsResponse.data;
          } else if (characteristicsResponse.data.$values) {
            product.value.characteristics = characteristicsResponse.data.$values;
          } else {
            product.value.characteristics = [];
          }
          console.log('Fetched characteristics separately:', product.value.characteristics);
        }
      } catch (error) {
        console.error('Failed to fetch product characteristics:', error);
        product.value.characteristics = [];
      }
    }
    
    // Check if we have entrepriseId directly in the product data
    if (product.value.entrepriseId) {
      try {
        const enterpriseResponse = await api.get(`/entreprises/${product.value.entrepriseId}`);
        
        if (enterpriseResponse.data) {
          product.value.entreprise = enterpriseResponse.data;
        }
      } catch (error) {
        console.error('Error fetching enterprise data:', error);
      }
    } 
    // Check if we have a nested entreprise object already but it might be missing some fields
    else if (product.value.entreprise && product.value.entreprise.id) {
      try {
        const enterpriseResponse = await api.get(`/entreprises/${product.value.entreprise.id}`);
        
        if (enterpriseResponse.data) {
          // Merge the data instead of replacing, to preserve existing fields
          product.value.entreprise = { ...product.value.entreprise, ...enterpriseResponse.data };
        }
      } catch (error) {
        console.error('Error fetching complete enterprise data:', error);
      }
    }
    
    // Set initial image
    if (product.value?.imageUrls && product.value.imageUrls.length > 0) {
      currentImage.value = product.value.imageUrls[0];
    }

    // Update page title
    if (product.value) {
      document.title = `${product.value.name} | Votre Boutique`;
    }

    // Fetch reviews if product exists
    if (product.value) {
      await reviewStore.fetchProductReviews(product.value.id);
      // Only fetch user reviews if the user is authenticated
      if (authStore.isAuthenticated && authStore.user) {
        await reviewStore.fetchUserReviews(authStore.user.id);
      } else {
        // Clear any cached user reviews if not authenticated
        reviewStore.clearUserReviews();
      }
      
      // Debug reviews data
      console.log('Reviews data:', reviewStore.reviews[product.value.id]);
      if (reviewStore.reviews[product.value.id]?.reviews.$values) {
        console.log('Reviews count:', reviewStore.reviews[product.value.id].reviews.$values.length);
        console.log('Is authenticated:', authStore.isAuthenticated);
        console.log('Auth store state:', { 
          apiKey: authStore.apiKey ? 'exists' : 'none',
          user: authStore.user,
          isAuthenticated: authStore.isAuthenticated
        });
        console.log('Current user ID:', authStore.user?.id);
        console.log('Reviews after filtering:', 
          reviewStore.reviews[product.value.id].reviews.$values.filter(r => !authStore.isAuthenticated || r.userId !== authStore.user?.id).length
        );
      }
      
      // Fetch similar products after product details are loaded
      await fetchSimilarProducts();
    }

  } catch (error) {
    console.error('Failed to fetch product details:', error);
    toast.error(i18n.t('productDetails.productNotFound'));
    router.push('/'); // Redirect to home page
  } finally {
    loading.value = false;
  }
};

// Format price with currency
const formatPrice = (price: number): string => {
  return new Intl.NumberFormat('fr-TN', {
    style: 'currency',
    currency: 'TND',
    minimumFractionDigits: 3,
    maximumFractionDigits: 3
  }).format(price);
};

// Calculate discounted price
const calculateDiscountedPrice = (product: Product): number => {
  if (!product.discount) return product.price;
  return product.price * (1 - product.discount / 100);
};

// Get rating stars
const getRatingStars = (rating: number): string[] => {
  const stars: string[] = [];
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;

  for (let i = 0; i < fullStars; i++) {
    stars.push('★');
  }
  if (hasHalfStar) {
    stars.push('½');
  }
  const emptyStars = 5 - stars.length;
  for (let i = 0; i < emptyStars; i++) {
    stars.push('☆');
  }

  return stars;
};

// Handle image error
const handleImageError = (event: Event): void => {
  const img = event.target as HTMLImageElement;
  img.src = 'https://placehold.co/150';
};

// Handle logo image loading error
const handleLogoError = (event) => {
  logoError.value = true;
  event.target.style.display = 'none';
  event.target.parentNode.setAttribute('data-error-handled', 'true');
};

// Get delivery date
const getDeliveryDate = (): string => {
  const date = new Date();
  date.setDate(date.getDate() + 2);
  return date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long'
  });
};

// Quantity controls
const incrementQuantity = (): void => {
  if (product.value && quantity.value < product.value.stockQuantity) {
    quantity.value++;
  }
};

const decrementQuantity = (): void => {
  if (quantity.value > 1) {
    quantity.value--;
  }
};

// Add to cart
const addToCart = async (): Promise<void> => {
  try {
    if (!authStore.user && authStore.isRestrictedFromPurchasing) {
      toast.error(i18n.t('productDetails.adminRestricted'), { 
        position: 'bottom-right',
        autoClose: 5000,
        hideProgressBar: false,
        closeButton: true,
        pauseOnHover: true,
        theme: 'colored'
      });
      return;
    }
    
    if (!product.value) return;
    await cartStore.addToCart(product.value.id, quantity.value);
    
    // Success toast is now handled in the cartStore
    // Don't add a duplicate toast here
  } catch (error) {
    console.error('Failed to add to cart:', error);
    // Error toast is also handled in the cartStore
  }
};

// Wishlist functionality
const isInWishlist = computed(() => {
  if (!product.value) return false;
  return wishlistStore.isInWishlist(product.value.id);
});

const toggleWishlist = async (): Promise<void> => {
  try {
    // Check if user is restricted
    if (authStore.isRestrictedFromPurchasing) {
      toast.error('productDetails.adminRestricted', { 
        position: 'bottom-right',   
        autoClose: 5000,
        hideProgressBar: false,
        closeButton: true,
        pauseOnHover: true
      });
      return;
    }
    
    if (!product.value) return;
    
    if (!authStore.isAuthenticated) {
      toast.info('productDetails.loginRequired', { 
        position: 'bottom-right',
        autoClose: 5000,
        hideProgressBar: false,
        closeButton: true,
        pauseOnHover: true
      });
      return;
    }
    
    if (isInWishlist.value) {
      await wishlistStore.removeFromWishlist(product.value.id);
      toast.success('productDetails.removedFromWishlist', { 
        position: 'bottom-right',
        autoClose: 5000,
        hideProgressBar: false,
        closeButton: true,
        pauseOnHover: true
      });
    } else {
      await wishlistStore.addToWishlist(product.value.id);
      toast.success('productDetails.addedToWishlist', { 
        position: 'bottom-right',
        autoClose: 5000,
        hideProgressBar: false,
        closeButton: true,
        pauseOnHover: true
      });
    }
  } catch (error) {
    console.error('Failed to toggle wishlist:', error);
    toast.error('productDetails.updateWishlistError', { 
      position: 'bottom-right',
      autoClose: 5000,
      hideProgressBar: false,
      closeButton: true,
      pauseOnHover: true
    });
  }
};

// Return to admin chat
const returnToAdminChat = (): void => {
  if (adminChatContext.value) {
    router.push({
      path: '/admin-chat',
      query: {
        clientId: adminChatContext.value.clientId,
        clientName: adminChatContext.value.clientName
      }
    });
  }
};

// Go back function
const goBack = (): void => {
  router.go(-1);
};

// Review functions
const selectRating = (rating: number): void => {
  userRating.value = rating;
};

const submitReview = async (): Promise<void> => {
  if (!product.value || !authStore.user) return;
  
  isSubmittingReview.value = true;
  try {
    await reviewStore.submitReview({
      productId: product.value.id,
      rating: userRating.value,
      comment: userComment.value,
      userId: authStore.user.id
    });
    
    toast.success(i18n.t('productDetails.reviewSubmitted'));
    
    // Reset form
    userComment.value = '';
    userRating.value = 5;
    showReviewForm.value = false;
  } catch (error) {
    console.error('Error submitting review:', error);
    toast.error(i18n.t('productDetails.reviewSubmissionError'));
  } finally {
    isSubmittingReview.value = false;
  }
};

const deleteReview = async (reviewId: string): Promise<void> => {
  if (!product.value || !authStore.user) return;
  
  isDeletingReview.value = true;
  try {
    await reviewStore.deleteReviewByUserAndProduct(authStore.user.id, product.value.id);
    toast.success(i18n.t('productDetails.reviewDeleted'));
  } catch (error: any) {
    console.error('Error deleting review:', error);
    const errorMessage = error.response?.data?.message || i18n.t('productDetails.reviewDeletionError');
    toast.error(errorMessage);
  } finally {
    isDeletingReview.value = false;
  }
};

// Watch for route changes to refetch product
watch(() => route.params.id, () => {
  fetchProductDetails();
});

// Add a watcher to debug product data
watch(() => product.value, (newProduct) => {
  if (newProduct) {
    console.log('Product data loaded:', newProduct);
    console.log('Product characteristics:', newProduct.characteristics);
  }
}, { immediate: true });

// Fetch product details on mount and check for stock alert subscription
onMounted(async () => {
  await fetchProductDetails()
  setupInfiniteScroll()
  if (authStore.isAuthenticated && product.value) {
    await checkStockAlertSubscription()
  }
})

// Update auth watch to check for stock alert subscription when user logs in
watch(() => authStore.isAuthenticated, async (isAuthenticated) => {
  if (isAuthenticated && product.value) {
    await checkStockAlertSubscription()
  }
})

// Add all our icons to FontAwesome library
library.add(
  faArrowLeft, faHome, faThLarge, faHeart, faStore, faStar, 
  faTrash, faSpinner, faComment, faUserCircle, faUser, faPen, 
  faCommentDots, faMinus, faPlus, faCheck, faTimes, faTruck,
  faShoppingCart, faMicrochip, faSearchPlus, faSearchMinus, faBell, faCheckCircle,
  faExpand, faSadTear
);

const similarProducts = ref([])
const loadingSimilarProducts = ref(false)
const hasMoreRelated = ref(true)
const page = ref(1)
const observer = ref(null)

const loadRelatedProducts = async () => {
  if (loadingSimilarProducts.value || !hasMoreRelated.value || !product.value) return
  
  try {
    loadingSimilarProducts.value = true
    
    // Using the regular product API to get all products 
    // and filter/sort them for "related" products
    const response = await api.get('/product')
    
    let products = []
    if (Array.isArray(response.data)) {
      products = response.data
    } else if (response.data && response.data.$values) {
      products = response.data.$values
    } else {
      products = []
    }
    
    // Filter out the current product
    products = products.filter(p => p.id !== product.value.id)
    
    // If we have category info, prioritize products in the same category
    if (product.value.category && product.value.category.id) {
      products.sort((a, b) => {
        if (a.category?.id === product.value.category?.id && b.category?.id !== product.value.category?.id) return -1
        if (a.category?.id !== product.value.category?.id && b.category?.id === product.value.category?.id) return 1
        return 0
      })
    }
    
    // Limit results based on pagination
    const pageSize = 4
    const startIndex = (page.value - 1) * pageSize
    const pageProducts = products.slice(startIndex, startIndex + pageSize)
    
    if (pageProducts.length === 0) {
      hasMoreRelated.value = false
      return
    }
    
    similarProducts.value = [...similarProducts.value, ...pageProducts]
    page.value++
  } catch (error) {
    console.error('Error loading related products:', error)
    toast.error(i18n.t('productDetails.relatedProductsError'))
  } finally {
    loadingSimilarProducts.value = false
  }
}

const setupInfiniteScroll = () => {
  // No need for infinite scroll since we're not loading related products
  // This function is kept for compatibility but doesn't do anything
  
  // Previous implementation:
  /*
  const options = {
    root: null,
    rootMargin: '0px',
    threshold: 0.1
  }

  observer.value = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !loadingSimilarProducts.value && hasMoreRelated.value) {
        loadRelatedProducts()
      }
    })
  }, options)

  const target = document.querySelector('#related-products-end')
  if (target) {
    observer.value.observe(target)
  }
  */
}

onUnmounted(() => {
  // No need to disconnect observer since we're not using it
  /*
  if (observer.value) {
    observer.value.disconnect()
  }
  */
})

// Update the zoom modal functions
const openZoomModal = (event: Event) => {
  event.stopPropagation()
  showZoomModal.value = true
  document.body.style.overflow = 'hidden'
}

const closeZoomModal = (event: Event) => {
  event.stopPropagation()
  showZoomModal.value = false
  document.body.style.overflow = ''
}

// Check if user is already subscribed to stock alerts
const checkStockAlertSubscription = async (): Promise<void> => {
  if (!product.value || !authStore.user) {
    isSubscribedToAlerts.value = false;
    return;
  }
  
  isCheckingSubscription.value = true;
  try {
    const response = await api.get(`/ProductAvailabilitySubscriptions/check`, {
      params: {
        productId: product.value.id,
        userId: authStore.user.id
      }
    });
    
    isSubscribedToAlerts.value = response.data.isSubscribed;
  } catch (error) {
    console.error('Error checking stock alert subscription:', error);
    isSubscribedToAlerts.value = false;
  } finally {
    isCheckingSubscription.value = false;
  }
};

// Subscribe to stock alerts
const subscribeToStockAlert = async (): Promise<void> => {
  if (!product.value || !authStore.user || isSubscribing.value) return;
  
  if (!authStore.isAuthenticated) {
    toast.info(i18n.t('productDetails.loginRequired'), { 
      position: 'bottom-right',
      autoClose: 5000,
      hideProgressBar: false,
      closeButton: true,
      pauseOnHover: true
    });
    return;
  }
  
  isSubscribing.value = true;
  try {
    await api.post('/ProductAvailabilitySubscriptions', {
      productId: product.value.id,
      userId: authStore.user.id
    });
    
    isSubscribedToAlerts.value = true;
    toast.success(i18n.t('productDetails.stockAlertSuccess'), { 
      position: 'bottom-right',
      autoClose: 5000,
      hideProgressBar: false,
      closeButton: true,
      pauseOnHover: true
    });
  } catch (error: any) {
    console.error('Error subscribing to stock alert:', error);
    
    // If subscription already exists
    if (error.response?.status === 409) {
      isSubscribedToAlerts.value = true;
      toast.info(i18n.t('productDetails.alreadySubscribed'), { 
        position: 'bottom-right',
        autoClose: 5000,
        hideProgressBar: false,
        closeButton: true,
        pauseOnHover: true
      });
    } else {
      toast.error(i18n.t('productDetails.stockAlertError'), { 
        position: 'bottom-right',
        autoClose: 5000,
        hideProgressBar: false,
        closeButton: true,
        pauseOnHover: true
      });
    }
  } finally {
    isSubscribing.value = false;
  }
};

// Add this method to fetch similar products
const fetchSimilarProducts = async () => {
  if (!product.value) return;
  
  try {
    loadingSimilarProducts.value = true;
    console.log('Starting to fetch similar products');
    
    try {
      console.log('Fetching all products');
      const response = await api.get('/product');
      console.log('All products response structure:', Object.keys(response.data));
      
      // Correctly extract products from the nested structure
      let allProducts = [];
      if (response.data && response.data.products && response.data.products.$values) {
        console.log('Found products.$values format in response');
        allProducts = response.data.products.$values;
      } else if (response.data && response.data.$values) {
        console.log('Found $values format in response');
        allProducts = response.data.$values;
      } else if (Array.isArray(response.data)) {
        console.log('Response data is an array');
        allProducts = response.data;
      }
      
      console.log(`Found ${allProducts.length} total products`);
      
      // Filter out the current product - ensure we're comparing string values
      let filteredProducts = allProducts.filter(p => p.id !== product.value?.id);
      console.log(`After filtering current product: ${filteredProducts.length} products`);
      
      // Double-check to make sure current product is not included
      filteredProducts = filteredProducts.filter(p => String(p.id) !== String(product.value?.id));
      
      // Debug product structure
      if (filteredProducts.length > 0) {
        console.log('Sample product structure:', Object.keys(filteredProducts[0]));
        console.log('Sample product category:', filteredProducts[0].category);
        console.log('Current product ID:', product.value?.id);
      }
      
      // First priority: Same category and domain
      let foundSimilarProducts = false;
      if (product.value?.categoryId && product.value?.domainId) {
        // Check if products have category as an object or as an ID
        const sameCategoryAndDomain = filteredProducts.filter(p => {
          // Handle category as object or as ID
          const productCategoryId = p.category ? p.category.id : p.categoryId;
          const productDomainId = p.entreprise ? p.entreprise.id : p.domainId;
          
          return String(productCategoryId) === String(product.value?.categoryId) && 
                 String(productDomainId) === String(product.value?.domainId);
        });
        
        console.log(`Products in same category and domain: ${sameCategoryAndDomain.length}`);
        
        if (sameCategoryAndDomain.length > 0) {
          similarProducts.value = sameCategoryAndDomain.slice(0, 4);
          foundSimilarProducts = true;
          loadingSimilarProducts.value = false;
          return;
        }
      }
      
      // Second priority: Same category
      if (product.value?.categoryId) {
        const sameCategory = filteredProducts.filter(p => {
          // Handle category as object or as ID
          const productCategoryId = p.category ? p.category.id : p.categoryId;
          return String(productCategoryId) === String(product.value?.categoryId);
        });
        
        console.log(`Products in same category: ${sameCategory.length}`);
        
        if (sameCategory.length > 0) {
          similarProducts.value = sameCategory.slice(0, 4);
          foundSimilarProducts = true;
          loadingSimilarProducts.value = false;
          return;
        }
      }
      
      // Third priority: Same domain/entreprise
      if (product.value?.domainId || product.value?.entrepriseId) {
        const sameDomain = filteredProducts.filter(p => {
          // Handle entreprise as object or domainId directly
          const productDomainId = p.entreprise ? p.entreprise.id : p.domainId;
          const currentDomainId = product.value?.entrepriseId || product.value?.domainId;
          
          return String(productDomainId) === String(currentDomainId);
        });
        
        console.log(`Products in same domain: ${sameDomain.length}`);
        
        if (sameDomain.length > 0) {
          similarProducts.value = sameDomain.slice(0, 4);
          foundSimilarProducts = true;
          loadingSimilarProducts.value = false;
          return;
        }
      }
      
      // Check for products in the same category name (for cases where IDs might not match but names do)
      if (product.value?.categoryName) {
        const sameCategoryName = filteredProducts.filter(p => {
          if (!p.category || !p.category.name) return false;
          return p.category.name.toLowerCase() === product.value?.categoryName.toLowerCase();
        });
        
        console.log(`Products with same category name: ${sameCategoryName.length}`);
        
        if (sameCategoryName.length > 0) {
          similarProducts.value = sameCategoryName.slice(0, 4);
          foundSimilarProducts = true;
          loadingSimilarProducts.value = false;
          return;
        }
      }
      
      // Don't show random products if we couldn't find any similar ones
      similarProducts.value = [];
      
    } catch (error) {
      console.error('Error fetching all products:', error);
      similarProducts.value = [];
    }
    
  } catch (error) {
    console.error('Error in fetchSimilarProducts:', error);
    similarProducts.value = [];
  } finally {
    loadingSimilarProducts.value = false;
  }
};

// Add these functions after other functions
const handleZoom = (event: MouseEvent) => {
  if (!productImage.value) return;
  
  // Get the dimensions of the image container
  const rect = productImage.value.getBoundingClientRect();
  
  // Calculate the mouse position relative to the image (as a percentage)
  const x = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
  const y = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
  
  // Update the zoom position for the zoomed view
  zoomPosition.value = { x, y };
  
  // Update the zoom indicator position to match exactly what's shown in the zoomed view
  zoomIndicatorPosition.value = { left: x, top: y };
  
  // Calculate position for the zoom view
  // Position it to the right of the image, but higher up to avoid the price section
  zoomViewPosition.value = {
    top: Math.max(50, Math.min(event.clientY - 200, window.innerHeight - 450)), // Keep it higher in the viewport
    left: rect.right + 20 // 20px to the right of the image
  };
};

const resetZoom = () => {
  isZooming.value = false;
};

// Add zoom control functions
const increaseZoom = () => {
  if (zoomLevel.value < 800) {
    zoomLevel.value += 100;
  }
};

const decreaseZoom = () => {
  if (zoomLevel.value > 200) {
    zoomLevel.value -= 100;
  }
};

// Add these to the script setup section after other functions
const scrollToProductsSection = () => {
  // We'll use localStorage to pass the instruction to scroll to products section
  localStorage.setItem('scrollToProducts', 'true');
  
  // Also store the timestamp to ensure we only scroll if the redirect happens within a reasonable timeframe
  localStorage.setItem('scrollToProductsTimestamp', Date.now().toString());
  
  // Store the target company ID to ensure we only scroll on the correct page
  if (product.value && product.value.entreprise && product.value.entreprise.id) {
    localStorage.setItem('scrollToProductsCompanyId', product.value.entreprise.id);
  }
};

// Add a watcher to handle scrolling when coming from another page
watch(() => route.path, (newPath) => {
  // Check if we're on a company products page and have the scroll flag set
  if (newPath.includes('/entreprise/') && 
      newPath.includes('/products') && 
      localStorage.getItem('scrollToProducts') === 'true') {
    
    // Extract company ID from the URL
    const urlCompanyId = newPath.split('/entreprise/')[1]?.split('/')[0];
    const storedCompanyId = localStorage.getItem('scrollToProductsCompanyId');
    
    // Only proceed if we're on the correct company page
    if (urlCompanyId && urlCompanyId === storedCompanyId) {
      // Check if the timestamp is recent (within the last 30 seconds)
      const timestamp = parseInt(localStorage.getItem('scrollToProductsTimestamp') || '0');
      const isRecent = Date.now() - timestamp < 30000; // 30 seconds
      
      if (isRecent) {
        // Remove the flags from localStorage
        localStorage.removeItem('scrollToProducts');
        localStorage.removeItem('scrollToProductsTimestamp');
        localStorage.removeItem('scrollToProductsCompanyId');
        
        // Wait for the page to load, then scroll to products section
        setTimeout(() => {
          const productsSection = document.querySelector('#company-products-section');
          if (productsSection) {
            console.log('Scrolling to products section');
            productsSection.scrollIntoView({ behavior: 'smooth' });
          } else {
            console.log('Products section not found');
          }
        }, 1000);
      } else {
        // Clear old flags if they're too old
        localStorage.removeItem('scrollToProducts');
        localStorage.removeItem('scrollToProductsTimestamp');
        localStorage.removeItem('scrollToProductsCompanyId');
      }
    }
  }
}, { immediate: true });
</script>

<style scoped>
/* Custom scrollbar */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.05);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.1);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.2);
}

/* Additional custom scrollbar for the characteristics section */
.custom-scrollbar::-webkit-scrollbar {
  width: 4px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: rgba(79, 70, 229, 0.1);
  border-radius: 4px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(217, 70, 239, 0.3);
  border-radius: 4px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(217, 70, 239, 0.5);
}

/* Modal transitions */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-content-enter-active,
.modal-content-leave-active {
  transition: all 0.3s ease;
}

.modal-content-enter-from,
.modal-content-leave-to {
  opacity: 0;
  transform: scale(0.95);
}

/* Image hover effects */
.image-hover {
  transition: transform 0.3s ease;
}

.image-hover:hover {
  transform: scale(1.02);
}

/* Button hover effects */
.button-hover {
  transition: all 0.2s ease;
}

.button-hover:hover {
  transform: translateY(-1px);
}

/* Loading spinner */
.loading-spinner {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* Remove white background */
:deep(body) {
  background: transparent;
}

:deep(.min-h-screen) {
  min-height: 100vh;
  background: linear-gradient(135deg, #1e1b4b 0%, #4c1d95 50%, #9d174d 100%);
}

/* Add these styles for the image magnifier */
.image-magnifier-container {
  overflow: hidden;
}

.magnified-image {
  opacity: 0;
  transition: opacity 0.2s ease;
}

.image-magnifier-container:hover .magnified-image {
  opacity: 1;
}

/* Enhance the cursor to indicate zoom functionality */
.image-magnifier-container {
  cursor: zoom-in;
}

/* Add these styles for the Amazon-style zoom */
.image-zoom-container {
  overflow: hidden;
  position: relative;
}

.amazon-zoom-view {
  opacity: 1;
  transition: opacity 0.2s ease;
  pointer-events: none;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.6) !important;
  transform: translateZ(0);
  will-change: transform;
}

/* Enhance the cursor to indicate zoom functionality */
.image-zoom-container img {
  cursor: crosshair;
}
</style> 