<template>
  <!-- Scroll to top button -->
  <button
    v-show="showScrollTop"
    @click="scrollToTop"
    class="fixed bottom-20 right-20 p-3 bg-indigo-600 text-white rounded-full shadow-lg hover:bg-indigo-700 transition-all duration-300 transform hover:scale-110 z-50 flex items-center justify-center"
    aria-label="Scroll to top"
  >
    <font-awesome-icon :icon="['fas', 'chevron-up']" class="text-xl" />
  </button>
  
  <div class="bg-gradient-to-b from-white via-indigo-100 to-indigo-200 min-h-screen pb-16">

    <!-- Coming Soon Modals -->
    <ComingSoonModal
      :is-open="comingSoonModal === 'flash-deals'"
      @close="comingSoonModal = null"
      :title="$t('comingSoon.flashDeals.title')"
      :description="$t('comingSoon.flashDeals.description')"
      :message="$t('comingSoon.flashDeals.message')"
      :button-text="$t('comingSoon.flashDeals.buttonText')"
      color="orange"
      emoji="🔥"
    />
    
    <ComingSoonModal
      :is-open="comingSoonModal === 'new-arrivals'"
      @close="comingSoonModal = null"
      :title="$t('comingSoon.newArrivals.title')"
      :description="$t('comingSoon.newArrivals.description')"
      :message="$t('comingSoon.newArrivals.message')"
      :button-text="$t('comingSoon.newArrivals.buttonText')"
      color="blue"
      emoji="🆕"
    />
    
    <ComingSoonModal
      :is-open="comingSoonModal === 'best-rated'"
      @close="comingSoonModal = null"
      :title="$t('comingSoon.bestRated.title')"
      :description="$t('comingSoon.bestRated.description')"
      :message="$t('comingSoon.bestRated.message')"
      :button-text="$t('comingSoon.bestRated.buttonText')"
      color="green"
      emoji="🎯"
    />

    <!-- Main Promotional Banner -->
    <div class="w-full min-h-[40vh] md:min-h-[50vh] flex flex-col md:flex-row items-stretch relative overflow-hidden"
 
         :style="currentAd.backgroundColor ? {background: currentAd.backgroundColor} : {}"
         :class="!currentAd.backgroundColor ? 'bg-gradient-to-br from-fuchsia-700 via-indigo-800 to-purple-900' : ''">
      <!-- Gradient Overlay for luxury feel -->
      <div class="absolute inset-0 bg-gradient-to-r from-black/40 via-black/10 to-transparent backdrop-blur-sm z-0"></div>
      <!-- Show ad from advertisement management if available -->
      <div v-if="advertisements.length > 0" class="relative z-10 w-full flex flex-col md:flex-row items-center justify-between">
        <transition name="fade" mode="out-in">
          <div :key="currentAdIndex" class="flex flex-col md:flex-row items-center w-full h-full">
            <div class="w-full md:w-1/2 flex flex-col justify-center items-start px-4 py-6 sm:px-8 sm:py-12 md:p-8 lg:p-12 gap-3 sm:gap-6">
              <h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white drop-shadow-lg mb-2 sm:mb-4 animate-fade-in-up">
                {{ t(currentAd.title) || 'Offres Spéciales' }}
              </h2>
              <!-- Description with line clamp -->
              <div class="max-w-xs sm:max-w-sm md:max-w-md lg:max-w-lg mb-3">
                <p class="text-sm text-white/90 line-clamp-2 description-text">
                  {{ t(currentAd.description) }}
                </p>
              </div>
              <div class="flex flex-col sm:flex-row gap-2 sm:gap-4 w-full sm:w-auto">
                <button 
                  @click="navigateToAdLink" 
                  :style="{ backgroundColor: currentAd.buttonColorHex || '#ec4899' }"
                  class="text-white font-bold px-4 py-2.5 sm:px-6 sm:py-3 rounded-xl shadow-xl hover:opacity-90 transition-all text-sm sm:text-base animate-fade-in-up delay-200 w-full sm:w-auto"
                >
                  {{ t(currentAd.buttonText) || 'Voir les offres' }}
                </button>
                <button 
                  @click="showAdDetails(currentAd)" 
                  class="bg-white/20 backdrop-blur-sm text-white border border-white/30 font-bold px-4 py-2.5 sm:px-6 sm:py-3 rounded-xl shadow-xl hover:bg-white/30 transition-all text-sm sm:text-base animate-fade-in-up delay-300 w-full sm:w-auto"
                >
                  {{ $t('common.viewMore') || 'View More' }}
                </button>
              </div>
            </div>
            <div class="w-full md:w-1/2 flex justify-center items-center px-4 py-6 sm:px-8 sm:py-12 md:p-8 lg:p-12">
              <img 
                :src="currentAd.imageUrl" 
                :alt="currentAd.title || 'Promotion spéciale'" 
                class="w-full max-w-[200px] sm:max-w-xs md:max-w-md lg:max-w-lg h-[20vh] sm:h-[24vh] md:h-[28vh] lg:h-[30vh] object-contain rounded-2xl shadow-2xl transform transition-transform duration-500 hover:scale-105 animate-fade-in-right"
                @error="handleImageError"
              />
            </div>
          </div>
        </transition>
      </div>
      
      <!-- Default banner if no ads available -->
      <div v-else class="relative z-10 w-full flex flex-col md:flex-row items-center justify-between">
        <div class="w-full md:w-1/2 flex flex-col justify-center items-start px-4 py-6 sm:px-8 sm:py-12 md:p-8 lg:p-12 gap-3 sm:gap-6">
          <h2 class="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-white drop-shadow-lg mb-2 sm:mb-4 animate-fade-in-up">
            Offres Spéciales
          </h2>
          <p class="text-sm sm:text-base md:text-lg lg:text-xl text-indigo-100 mb-3 sm:mb-6 animate-fade-in-up delay-100 line-clamp-3">
            Découvrez nos produits en promotion avec des réductions exceptionnelles jusqu'à 50%.
          </p>
          <button 
            @click="showPromotions" 
            style="background-color: #ec4899;" 
            class="text-white font-bold px-4 py-2.5 sm:px-6 sm:py-3 rounded-xl shadow-xl hover:opacity-90 transition-all text-sm sm:text-base animate-fade-in-up delay-200 w-full sm:w-auto"
          >
            Voir les offres
          </button>
        </div>
        <div class="w-full md:w-1/2 flex justify-center items-center px-4 py-6 sm:px-8 sm:py-12 md:p-8 lg:p-12">
          <img 
            src="../assets/pub/p1.jpg" 
            alt="Promotion spéciale" 
            class="w-full max-w-[200px] sm:max-w-xs md:max-w-md lg:max-w-lg h-[20vh] sm:h-[24vh] md:h-[28vh] lg:h-[30vh] object-contain rounded-2xl shadow-2xl transform transition-transform duration-500 hover:scale-105 animate-fade-in-right"
            @error="handleImageError" 
          />
        </div>
      </div>
      
      <!-- Carousel Navigation Dots -->
      <div v-if="advertisements.length > 1" class="absolute bottom-4 sm:bottom-6 left-0 right-0 flex justify-center space-x-2 sm:space-x-3 z-20">
        <button 
          v-for="(ad, i) in advertisements" 
          :key="i"
          @click="currentAdIndex = i"
          class="w-3 h-3 sm:w-4 sm:h-4 rounded-full border-2 border-white transition-all duration-300 focus:outline-none"
          :class="i === currentAdIndex ? 'bg-white scale-125 shadow-xl' : 'bg-white/40 hover:bg-white/70'"
          :aria-label="`View advertisement ${i + 1}`"
        ></button>
      </div>
    </div>

    <!-- Ad Detail Modal -->
    <AdDetailModal 
      :is-open="isAdModalOpen" 
      :ad="selectedAd" 
      @close="closeAdModal"
      @navigate="navigateFromModal"
    />

    <!-- Promo Boxes Row (completely outside the ad container) -->
    <div class="w-full flex flex-col sm:flex-row gap-4 justify-center items-stretch mt-8 mb-8 px-4 z-10">
      <!-- Flash Deals Box -->
      <div 
        @click="showComingSoon('flash-deals')" 
        class="flex-1 bg-gradient-to-br from-orange-400 to-red-500 rounded-2xl shadow-lg p-6 flex flex-col items-center justify-between min-h-[140px] max-h-[180px] transition-transform hover:-translate-y-2 hover:shadow-2xl cursor-pointer group flash-deals-box"
      >
        <div class="flex items-center gap-2 text-white text-xl font-bold mb-2">
          <span>🔥</span> {{ $t('promoBoxes.flashDeals.title') }}
        </div>
        <button class="mt-auto bg-white text-orange-600 font-semibold px-4 py-2 rounded-lg shadow group-hover:bg-orange-100 transition">
          {{ $t('promoBoxes.shopNow') }}
        </button>
      </div>
      
      <!-- New Arrivals Box -->
      <div 
        @click="showComingSoon('new-arrivals')" 
        class="flex-1 bg-gradient-to-br from-blue-400 to-indigo-500 rounded-2xl shadow-lg p-6 flex flex-col items-center justify-between min-h-[140px] max-h-[180px] transition-transform hover:-translate-y-2 hover:shadow-2xl cursor-pointer group new-arrivals-box"
      >
        <div class="flex items-center gap-2 text-white text-xl font-bold mb-2">
          <span>🆕</span> {{ $t('promoBoxes.newArrivals.title') }}
        </div>
        <button class="mt-auto bg-white text-blue-600 font-semibold px-4 py-2 rounded-lg shadow group-hover:bg-blue-100 transition">
          {{ $t('promoBoxes.shopNow') }}
        </button>
      </div>
      
      <!-- Best Rated Box -->
      <div 
        @click="showComingSoon('best-rated')" 
        class="flex-1 bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl shadow-lg p-6 flex flex-col items-center justify-between min-h-[140px] max-h-[180px] transition-transform hover:-translate-y-2 hover:shadow-2xl cursor-pointer group best-rated-box"
      >
        <div class="flex items-center gap-2 text-white text-xl font-bold mb-2">
          <span>🎯</span> {{ $t('promoBoxes.bestRated.title') }}
        </div>
        <button class="mt-auto bg-white text-green-600 font-semibold px-4 py-2 rounded-lg shadow group-hover:bg-green-100 transition">
          {{ $t('promoBoxes.shopNow') }}
        </button>
      </div>
    </div>

    <!-- Page Header -->
    <div class="bg-transparent" id="products">
      <div class="container mx-auto py-6 px-4">
        <h1 class="text-3xl font-bold text-gray-900">
          <span class="bg-gradient-to-r from-purple-700 to-pink-500 bg-clip-text text-transparent">
            {{ $t('products.discover') }}
          </span>
        </h1>
        <p class="mt-2 text-gray-600">{{ $t('products.exploreDescription') }}</p>
      </div>
    </div>

    <div class="container mx-auto px-4 pt-8 bg-transparent">
      <div class="w-full">
        <!-- Search & Sort Controls -->
        <div class="bg-white/70 backdrop-blur-md rounded-xl shadow-xl ring-1 ring-indigo-200 p-3 sm:p-4 mb-6 transition-all duration-300">
          <div class="flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
            <!-- Search -->
            <div class="w-full sm:flex-1 relative">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <font-awesome-icon :icon="['fas', 'search']" class="text-gray-400" />
              </div>
              <input type="text" v-model="searchInput" :placeholder="$t('products.search')" 
                     @keyup.enter="searchProducts"
                     class="block w-full pl-10 pr-3 py-2.5 sm:py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 text-sm" />
            </div>
            <!-- Sort By Dropdown -->
            <div class="w-full sm:w-48">
              <select v-model="sortOption" @change="sortProducts" class="block w-full px-3 py-2.5 sm:py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 text-sm">
                <option value="recommended">{{ $t('components.productList.recommended') }}</option>
                <option value="newest">{{ $t('components.productList.newest') }}</option>
                <option value="priceAsc">{{ $t('components.productList.priceLowToHigh') }}</option>
                <option value="priceDesc">{{ $t('components.productList.priceHighToLow') }}</option>
                <option value="rating">{{ $t('components.productList.rating') }}</option>
                <option value="bestseller">{{ $t('components.productList.bestseller') }}</option>
                <option value="mostViewed">{{ $t('components.productList.mostViewed') }}</option>
              </select>
            </div>
          </div>
          
          <!-- Quick Filter Buttons -->
          <div class="mt-3 sm:mt-4 flex flex-wrap gap-2">
            <button 
              @click="applyQuickFilter('discount')" 
              :class="{'bg-rose-600 text-white': filterOptions.discountedOnly, 'bg-gray-100 text-gray-700 hover:bg-gray-200': !filterOptions.discountedOnly}"
              class="px-3 py-2 sm:py-1.5 rounded-full text-sm font-medium flex items-center gap-1.5 transition-colors"
            >
              <span>🔥</span> Discounted
            </button>
            <button 
              @click="applyQuickFilter('new')" 
              :class="{'bg-emerald-600 text-white': filterOptions.newestOnly, 'bg-gray-100 text-gray-700 hover:bg-gray-200': !filterOptions.newestOnly}"
              class="px-3 py-2 sm:py-1.5 rounded-full text-sm font-medium flex items-center gap-1.5 transition-colors"
            >
              <span>🆕</span> New
            </button>
            <button 
              @click="applyQuickFilter('popular')" 
              :class="{'bg-blue-600 text-white': sortOption === 'bestseller', 'bg-gray-100 text-gray-700 hover:bg-gray-200': sortOption !== 'bestseller'}"
              class="px-3 py-2 sm:py-1.5 rounded-full text-sm font-medium flex items-center gap-1.5 transition-colors"
            >
              <span>📈</span> Popular
            </button>
          </div>
        </div>
        
        <!-- Advanced Filter Options -->
        <div class="bg-white/70 backdrop-blur-md rounded-xl shadow-xl ring-1 ring-indigo-200 p-4 mb-6 flex flex-wrap gap-4 items-center">
          <div class="text-sm font-medium text-gray-600 mr-2">Filter:</div>
          
          <div class="flex items-center">
            <input 
              id="inStockOnly" 
              type="checkbox" 
              v-model="filterOptions.inStockOnly" 
              @change="applyFilters"
              class="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            <label for="inStockOnly" class="ml-2 text-sm text-gray-700">In Stock</label>
          </div>
          
          <div class="flex items-center">
            <input 
              id="discountedOnly" 
              type="checkbox" 
              v-model="filterOptions.discountedOnly" 
              @change="applyFilters"
              class="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            <label for="discountedOnly" class="ml-2 text-sm text-gray-700">With Discount</label>
          </div>
          
          <div class="flex items-center">
            <input 
              id="topRatedOnly" 
              type="checkbox" 
              v-model="filterOptions.topRatedOnly" 
              @change="applyFilters"
              class="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            <label for="topRatedOnly" class="ml-2 text-sm text-gray-700">Rated 4★ and above</label>
          </div>
          
          <div class="flex items-center">
            <input 
              id="newestOnly" 
              type="checkbox" 
              v-model="filterOptions.newestOnly" 
              @change="applyFilters"
              class="rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            <label for="newestOnly" class="ml-2 text-sm text-gray-700">New Products (last 30 days)</label>
          </div>
          
          <!-- Display View Toggle -->
          <div class="ml-auto flex gap-2">
            <button 
              @click="setDisplayMode('grid')" 
              :class="{'bg-indigo-600 text-white': displayMode === 'grid', 'bg-gray-100 text-gray-700': displayMode !== 'grid'}" 
              class="p-2.5 sm:p-2 rounded-lg transition-colors flex items-center justify-center w-10 h-10 sm:w-8 sm:h-8"
              title="Grid View"
            >
              <font-awesome-icon :icon="['fas', 'th-large']" class="text-base sm:text-sm" />
            </button>
            <button 
              @click="setDisplayMode('list')" 
              :class="{'bg-indigo-600 text-white': displayMode === 'list', 'bg-gray-100 text-gray-700': displayMode !== 'list'}" 
              class="p-2.5 sm:p-2 rounded-lg transition-colors flex items-center justify-center w-10 h-10 sm:w-8 sm:h-8"
              title="List View"
            >
              <font-awesome-icon :icon="['fas', 'list']" class="text-base sm:text-sm" />
            </button>
          </div>
          
          <!-- Reset filters button -->
          <button 
            v-if="hasActiveFilters"
            @click="resetFilters" 
            class="px-3 py-1 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-all duration-300 text-sm"
          >
            Clear Filters
          </button>
        </div>
        
        <!-- Active Filters Display -->
        <div v-if="hasActiveFilters" class="bg-indigo-50 rounded-xl p-3 mb-4 flex flex-wrap gap-2 items-center text-sm">
          <span class="font-medium text-indigo-700">Active Filters:</span>
          <div v-if="filterOptions.inStockOnly" class="px-2 py-1 bg-white rounded-full flex items-center gap-1 border border-indigo-200">
            <span>In Stock</span>
            <button @click="filterOptions.inStockOnly = false; applyFilters()" class="text-gray-500 hover:text-gray-700">
              <font-awesome-icon :icon="['fas', 'times-circle']" />
            </button>
          </div>
          <div v-if="filterOptions.discountedOnly" class="px-2 py-1 bg-white rounded-full flex items-center gap-1 border border-indigo-200">
            <span>Discounted</span>
            <button @click="filterOptions.discountedOnly = false; applyFilters()" class="text-gray-500 hover:text-gray-700">
              <font-awesome-icon :icon="['fas', 'times-circle']" />
            </button>
          </div>
          <div v-if="filterOptions.topRatedOnly" class="px-2 py-1 bg-white rounded-full flex items-center gap-1 border border-indigo-200">
            <span>4★ and above</span>
            <button @click="filterOptions.topRatedOnly = false; applyFilters()" class="text-gray-500 hover:text-gray-700">
              <font-awesome-icon :icon="['fas', 'times-circle']" />
            </button>
          </div>
          <div v-if="filterOptions.newestOnly" class="px-2 py-1 bg-white rounded-full flex items-center gap-1 border border-indigo-200">
            <span>New Products</span>
            <button @click="filterOptions.newestOnly = false; applyFilters()" class="text-gray-500 hover:text-gray-700">
              <font-awesome-icon :icon="['fas', 'times-circle']" />
            </button>
          </div>
          <div v-if="sortOption !== 'recommended'" class="px-2 py-1 bg-white rounded-full flex items-center gap-1 border border-indigo-200">
            <span>Sort: {{ getSortOptionLabel() }}</span>
            <button @click="sortOption = 'recommended'; applyFilters()" class="text-gray-500 hover:text-gray-700">
              <font-awesome-icon :icon="['fas', 'times-circle']" />
            </button>
          </div>
        </div>

        <!-- Loading State -->
        <div v-if="productStore.loading" class="flex justify-center items-center py-20">
          <div class="spinner">
            <div class="double-bounce1"></div>
            <div class="double-bounce2"></div>
          </div>
        </div>

        <!-- Error Message -->
        <div v-else-if="productStore.error" 
             class="bg-red-50 rounded-xl p-6 text-center border border-red-100 shadow-sm">
          <font-awesome-icon :icon="['fas', 'exclamation-circle']" class="text-red-500 text-3xl mb-3" />
          <p class="text-red-700 mb-4">{{ productStore.error }}</p>
          <button 
            @click="fetchFilteredProducts"
            class="px-5 py-2 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-all duration-300">
            {{ $t('common.actions.retry') }}
          </button>
        </div>

        <!-- Products Grid -->
        <div v-else>
          <!-- Items per page selector -->
          <div class="flex items-center justify-end mb-4">
            <label for="itemsPerPage" class="text-sm text-gray-600 mr-2">{{ $t('products.itemsPerPage') }}:</label>
            <select 
              id="itemsPerPage"
              v-model="itemsPerPage"
              @change="handleItemsPerPageChange(Number($event.target.value))"
              class="text-sm border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option v-for="option in itemsPerPageOptions" :key="option" :value="option">
                {{ option }}
              </option>
            </select>
          </div>

          <!-- Grid View -->
          <div v-if="displayMode === 'grid'" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
            <!-- Product Card -->
            <div v-for="product in paginatedProducts" :key="product.id" class="group bg-gray-50 rounded-xl shadow-md hover:shadow-lg border border-indigo-100 overflow-hidden transition-all duration-300">
              <!-- Product Image with Lazy Loading -->
              <div class="relative h-40 sm:h-48 overflow-hidden">
                <router-link :to="`/product/${generateSlug(product.name)}-${product.id}`"
                            class="block absolute inset-0 z-10"
                            @click.native="trackProductView(product.id)">
                  <img 
                    :src="product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls[0] : '/default-product.jpg'" 
                    :alt="product.name"
                    class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                    :data-src="product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls[0] : '/default-product.jpg'"
                  />
                </router-link>
                
                <!-- Discount Badge -->
                <div v-if="product.discount" 
                     class="absolute top-2 left-2 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs font-bold px-2 py-1 rounded-full shadow-sm z-20">
                  -{{ Math.round(product.discount) }}%
                </div>
                
                <!-- Quick Actions -->
                <div class="absolute inset-0 bg-black bg-opacity-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2 sm:gap-3 z-20 pointer-events-none">
                  <button @click.stop="toggleWishlist(product)" 
                          :disabled="!authStore.apiKey" 
                          :title="wishlistStore.isInWishlist(product.id) ? $t('products.removeFromWishlist') : $t('products.addToWishlist')"
                          class="p-2.5 sm:p-2 rounded-full bg-white text-gray-800 hover:bg-gray-100 shadow-md hover:scale-110 transition-all pointer-events-auto">
                    <font-awesome-icon :icon="['fas', 'heart']" 
                                      :class="{'text-red-500': wishlistStore.isInWishlist(product.id)}" />
                  </button>
                  <button @click.stop="$router.push(`/product/${generateSlug(product.name)}-${product.id}`)"
                          class="p-2.5 sm:p-2 rounded-full bg-white text-gray-800 hover:bg-gray-100 shadow-md hover:scale-110 transition-all pointer-events-auto">
                    <font-awesome-icon :icon="['fas', 'eye']" />
                  </button>
                  <button @click.stop="addToCart(product)"
                          :disabled="product.stockQuantity <= 0"
                          :title="product.stockQuantity > 0 ? $t('products.addToCart') : $t('products.outOfStock')"
                          class="px-3 py-2.5 sm:py-2 rounded-full text-white shadow-md transition-all duration-300 transform hover:scale-110 flex items-center gap-1 pointer-events-auto"
                          :class="product.stockQuantity > 0 
                                  ? 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700' 
                                  : 'bg-gray-300 cursor-not-allowed'"
                  >
                    <span v-if="product.stockQuantity > 0">
                      <font-awesome-icon :icon="['fas', 'cart-plus']" />
                    </span>
                    <span v-else>
                      <font-awesome-icon :icon="['fas', 'ban']" />
                    </span>
                    <span class="text-xs sm:text-sm">{{ $t('products.addToCart') }}</span>
                  </button>
                </div>
              </div>
              
              <!-- Product Details -->
              <div class="p-3 sm:p-4">
                <!-- Product Name -->
                <router-link :to="`/product/${generateSlug(product.name)}-${product.id}`" class="block mb-1"
                             @click.native="trackProductView(product.id)">
                  <h3 class="text-sm sm:text-base font-semibold text-gray-800 hover:text-indigo-600 transition-colors line-clamp-2">
                    {{ product.name }}
                  </h3>
                </router-link>

                <!-- Product Description -->
                <p class="text-xs text-gray-500 mb-2 line-clamp-2">
                  {{ product.description }}
                </p>

                <!-- Seller Info & Stock -->
                <div class="mb-2 flex items-center justify-between text-xs">
                  <div class="flex items-center text-gray-500">
                    <font-awesome-icon :icon="['fas', 'store']" class="mr-1 text-indigo-400 w-3.5 h-3.5" />
                    <span v-if="loadingEnterprises">Chargement...</span>
                    <span v-else class="truncate max-w-[120px]" :title="getEnterpriseNameForDisplay(product)">
                      {{ getEnterpriseNameForDisplay(product) }}
                    </span>
                  </div>
                  <div :class="product.stockQuantity > 0 ? 'text-green-500' : 'text-red-500'" class="flex items-center">
                    <font-awesome-icon :icon="product.stockQuantity > 0 ? ['fas', 'check-circle'] : ['fas', 'times-circle']" class="mr-1 w-3.5 h-3.5" />
                    {{ product.stockQuantity > 0 ? $t('products.inStock') : $t('products.outOfStock') }}
                  </div>
                </div>

                <!-- Rating Stars -->
                <div class="flex items-center mb-2">
                  <div class="flex items-center">
                    <font-awesome-icon 
                      v-for="n in 5" 
                      :key="n" 
                      :icon="['fas', n <= Math.round(reviewStore.getProductRating(product.id)) ? 'star' : 'star']" 
                      :class="n <= Math.round(reviewStore.getProductRating(product.id)) ? 'text-yellow-400' : 'text-gray-300'"
                      class="w-3 h-3 sm:w-4 sm:h-4 mr-0.5 sm:mr-1"
                    />
                  </div>
                  <span class="text-xs text-gray-500 ml-1">({{ reviewStore.getProductReviewCount(product.id) }})</span>
                </div>

                <!-- Price Section with Discounts -->
                <div class="flex justify-between items-center">
                  <div>
                    <span class="text-base sm:text-lg font-bold text-indigo-700">
                      {{ formatPrice(calculateDiscountedPrice(product)) }}
                    </span>
                    <span v-if="product.discount" class="text-xs sm:text-sm text-gray-500 line-through ml-2">
                      {{ formatPrice(product.price) }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- List View -->
          <div v-else-if="displayMode === 'list'" class="space-y-3 sm:space-y-4">
            <div v-for="product in paginatedProducts" :key="product.id" 
                 class="flex flex-col md:flex-row bg-white rounded-xl shadow-md hover:shadow-lg border border-indigo-100 overflow-hidden transition-all duration-300">
              
              <!-- Product Image -->
              <div class="relative w-full md:w-72 h-48 sm:h-60 md:h-auto overflow-hidden flex-shrink-0">
                <router-link :to="`/product/${generateSlug(product.name)}-${product.id}`"
                          class="block absolute inset-0 z-10">
                  <img 
                    :src="product.imageUrls && product.imageUrls.length > 0 ? product.imageUrls[0] : '/default-product.jpg'" 
                    :alt="product.name"
                    class="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    loading="lazy"
                  />
                </router-link>
                
                <!-- Discount Badge -->
                <div v-if="product.discount" 
                     class="absolute top-2 left-2 sm:top-3 sm:left-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white text-xs sm:text-sm font-bold px-2 sm:px-3 py-1 rounded-full shadow-md z-20">
                  -{{ Math.round(product.discount) }}%
                </div>
              </div>
              
              <!-- Product Details -->
              <div class="flex-1 p-3 sm:p-4 md:p-6 flex flex-col justify-between">
                <div>
                  <!-- Header: Name, Rating, & Price -->
                  <div class="flex flex-col mb-3">
                    <!-- Product Name -->
                    <router-link :to="`/product/${generateSlug(product.name)}-${product.id}`" class="block mb-1"
                                 @click.native="trackProductView(product.id)">
                      <h3 class="text-base sm:text-lg md:text-xl font-semibold text-gray-800 hover:text-indigo-600 transition-colors">
                        {{ product.name }}
                      </h3>
                    </router-link>
                    
                    <!-- Seller Info & Stock Status -->
                    <div class="flex items-center justify-between text-xs sm:text-sm mb-2">
                      <div class="flex items-center text-gray-600">
                        <font-awesome-icon :icon="['fas', 'store']" class="mr-1 text-indigo-400" />
                        <span v-if="loadingEnterprises">Chargement...</span>
                        <span v-else :title="getEnterpriseNameForDisplay(product)">
                          {{ getEnterpriseNameForDisplay(product) }}
                        </span>
                      </div>
                      <div :class="product.stockQuantity > 0 ? 'text-green-600' : 'text-red-600'" class="flex items-center">
                        <font-awesome-icon :icon="product.stockQuantity > 0 ? ['fas', 'check-circle'] : ['fas', 'times-circle']" class="mr-1" />
                        {{ product.stockQuantity > 0 ? $t('products.inStock') : $t('products.outOfStock') }}
                      </div>
                    </div>
                    
                    <!-- Rating Stars -->
                    <div class="flex items-center mb-3">
                      <div class="flex items-center">
                        <font-awesome-icon 
                          v-for="n in 5" 
                          :key="n" 
                          :icon="['fas', n <= Math.round(reviewStore.getProductRating(product.id)) ? 'star' : 'star']" 
                          :class="n <= Math.round(reviewStore.getProductRating(product.id)) ? 'text-yellow-400' : 'text-gray-300'"
                          class="w-3 h-3 sm:w-4 sm:h-4 md:w-5 md:h-5 mr-0.5 sm:mr-1"
                        />
                      </div>
                      <span class="text-xs sm:text-sm text-gray-500 ml-1">({{ reviewStore.getProductReviewCount(product.id) }})</span>
                    </div>
                  </div>
                  
                  <!-- Product Description - shown more fully in list view -->
                  <p class="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4 line-clamp-2 md:line-clamp-3">
                    {{ product.description }}
                  </p>
                  
                  <!-- Product Characteristics - if available -->
                  <div v-if="product.characteristics && product.characteristics.length > 0" class="grid grid-cols-2 gap-2 mb-3 sm:mb-4 text-xs sm:text-sm text-gray-600">
                    <div v-for="(char, index) in product.characteristics.slice(0, 4)" :key="index">
                      <span class="font-medium">{{ char.key }}:</span> {{ char.value }}
                    </div>
                  </div>
                </div>
                
                <!-- Bottom: Price and Actions -->
                <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between mt-2 pt-3 border-t border-gray-100 gap-3 sm:gap-0">
                  <!-- Price Section with Discounts -->
                  <div class="flex items-baseline">
                    <span class="text-lg sm:text-xl font-bold text-indigo-700">
                      {{ formatPrice(calculateDiscountedPrice(product)) }}
                    </span>
                    <span v-if="product.discount" class="text-xs sm:text-sm text-gray-500 line-through ml-2">
                      {{ formatPrice(product.price) }}
                    </span>
                  </div>
                  
                  <!-- Actions -->
                  <div class="flex items-center gap-2 w-full sm:w-auto">
                    <button @click="toggleWishlist(product)" 
                            :disabled="!authStore.apiKey" 
                            :title="wishlistStore.isInWishlist(product.id) ? $t('products.removeFromWishlist') : $t('products.addToWishlist')"
                            class="flex-1 sm:flex-none p-2.5 sm:p-2 rounded-full bg-gray-100 text-gray-800 hover:bg-gray-200">
                      <font-awesome-icon :icon="['fas', 'heart']" 
                                        :class="{'text-red-500': wishlistStore.isInWishlist(product.id)}" />
                    </button>
                    <button @click="$router.push(`/product/${generateSlug(product.name)}-${product.id}`)"
                            class="flex-1 sm:flex-none p-2.5 sm:p-2 rounded-full bg-gray-100 text-gray-800 hover:bg-gray-200"
                            :title="$t('products.viewDetails')">
                      <font-awesome-icon :icon="['fas', 'eye']" />
                    </button>
                    <button @click="addToCart(product)"
                            :disabled="product.stockQuantity <= 0"
                            :title="product.stockQuantity > 0 ? $t('products.addToCart') : $t('products.outOfStock')"
                            class="flex-1 sm:flex-none px-4 py-2.5 sm:py-2 rounded-full text-white flex items-center justify-center gap-2 transition-all duration-300"
                            :class="product.stockQuantity > 0 
                                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700' 
                                    : 'bg-gray-300 cursor-not-allowed'"
                    >
                      <font-awesome-icon :icon="product.stockQuantity > 0 ? ['fas', 'cart-plus'] : ['fas', 'ban']" />
                      <span class="text-xs sm:text-sm">{{ $t('products.addToCart') }}</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Pagination Controls -->
          <div v-if="totalPages > 1" class="flex flex-col sm:flex-row items-center justify-between mt-8 gap-4">
            <div class="text-sm text-gray-600">
              {{ $t('products.pagination', { 
                from: (currentPage - 1) * itemsPerPage + 1, 
                to: Math.min(currentPage * itemsPerPage, sortedProducts.length), 
                total: sortedProducts.length 
              }) }}
            </div>
            <nav class="inline-flex rounded-md shadow-sm">
              <a href="#" @click.prevent="changePage(currentPage - 1)" 
                 :class="{'cursor-not-allowed opacity-50': currentPage === 1}"
                 class="relative inline-flex items-center px-2 py-2 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50">
                <font-awesome-icon :icon="['fas', 'chevron-left']" class="h-5 w-5" />
              </a>
              
              <!-- First page always -->
              <a href="#" @click.prevent="changePage(1)" 
                 :class="{'bg-blue-600 text-white': currentPage === 1, 'bg-white text-gray-700 hover:bg-gray-50': currentPage !== 1}"
                 class="relative inline-flex items-center px-4 py-2 text-sm font-medium">
                1
              </a>
              
              <!-- Ellipsis for skipped pages at start -->
              <span v-if="startEllipsis" class="relative inline-flex items-center px-4 py-2 bg-white text-sm font-medium text-gray-700">
                ...
              </span>
              
              <!-- Middle pages -->
              <a v-for="page in middlePages" :key="page" href="#" @click.prevent="changePage(page)"
                 :class="{'bg-blue-600 text-white': currentPage === page, 'bg-white text-gray-700 hover:bg-gray-50': currentPage !== page}"
                 class="relative inline-flex items-center px-4 py-2 text-sm font-medium">
                {{ page }}
              </a>
              
              <!-- Ellipsis for skipped pages at end -->
              <span v-if="endEllipsis" class="relative inline-flex items-center px-4 py-2 bg-white text-sm font-medium text-gray-700">
                ...
              </span>
              
              <!-- Last page always (if more than 1 page) -->
              <a v-if="totalPages > 1" href="#" @click.prevent="changePage(totalPages)" 
                 :class="{'bg-blue-600 text-white': currentPage === totalPages, 'bg-white text-gray-700 hover:bg-gray-50': currentPage !== totalPages}"
                 class="relative inline-flex items-center px-4 py-2 text-sm font-medium">
                {{ totalPages }}
              </a>
              
              <a href="#" @click.prevent="changePage(currentPage + 1)" 
                 :class="{'cursor-not-allowed opacity-50': currentPage === totalPages}"
                 class="relative inline-flex items-center px-2 py-2 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50">
                <font-awesome-icon :icon="['fas', 'chevron-right']" class="h-5 w-5" />
              </a>
            </nav>
          </div>
        </div>
      </div>
    </div>
    
  </div>
</template>

<script setup lang="ts">
import { onMounted, watch, ref, computed, onUnmounted } from "vue";
import { useProductStore } from "@/stores/productStore";
import { useWishlistStore } from "@/stores/wishlistStore";
import { useAuthStore } from "@/stores/authStore";
import { useCartStore } from "@/stores/cartStore";
import { useDomainStore } from "@/stores/domainStore";
import { toast } from 'vue3-toastify';
import 'vue3-toastify/dist/index.css';
import { useRouter, useRoute } from 'vue-router';
import { library } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { 
  faStore, faBoxOpen, faHeart, faShoppingCart, faCheckCircle, faTimesCircle, 
  faExclamationCircle, faSearch, faFilter, faEye, faCartPlus, 
  faChevronLeft, faChevronRight, faThLarge, faList, faStar, faBan, faChevronUp
} from '@fortawesome/free-solid-svg-icons';
import { useReviewStore } from '@/stores/reviewStore';
import { api } from '@/services/api';
import { advertisementService } from '@/services/advertisementService.js';
import { useI18n } from 'vue-i18n';
import { useEntrepriseStore } from '@/stores/entrepriseStore';
import { formatImageUrl } from '@/services/api';
import type { Product } from '@/types';
import AdDetailModal from './AdDetailModal.vue';
import ComingSoonModal from './ComingSoonModal.vue';

// Add icons to the library
library.add(
  faStore, faBoxOpen, faHeart, faShoppingCart, faCheckCircle, faTimesCircle, 
  faExclamationCircle, faSearch, faFilter, faEye, faCartPlus,
  faChevronLeft, faChevronRight, faThLarge, faList, faStar, faBan, faChevronUp
);

// Coming Soon modal state
const comingSoonModal = ref(null);

// Show Coming Soon modal
const showComingSoon = (type) => {
  comingSoonModal.value = type;
  
  // Haptic feedback if available (for mobile devices)
  if (navigator.vibrate) {
    navigator.vibrate(50);
  }
  
  // Add visual feedback to the clicked box
  const boxClass = `${type}-box`;
  const box = document.querySelector(`.${boxClass}`);
  
  if (box) {
    // First add the click animation
    box.classList.add('clicked');
    
    // After the click animation, add a pulse animation briefly
    setTimeout(() => {
      box.classList.remove('clicked');
      box.classList.add('pulse-animation');
      
      // Remove the pulse animation after a few iterations
      setTimeout(() => {
        box.classList.remove('pulse-animation');
      }, 3000);
    }, 300);
    
    // Create ripple effect
    const ripple = document.createElement('span');
    ripple.classList.add('ripple-effect');
    box.appendChild(ripple);
    
    // Position the ripple at the click position
    const boxRect = box.getBoundingClientRect();
    ripple.style.left = '50%';
    ripple.style.top = '50%';
    
    // Remove the ripple after animation completes
    setTimeout(() => {
      ripple.remove();
    }, 1000);
  }
  
  // Track event for analytics if needed
  console.log(`User clicked on ${type} promo box`);
};

// Scroll to top functionality
const showScrollTop = ref(false);

// Check if user has scrolled past the middle of the page
const checkScroll = () => {
  // Check if we've scrolled past half the page height
  const halfPageHeight = document.documentElement.scrollHeight / 2;
  showScrollTop.value = window.scrollY > halfPageHeight;
};

// Scroll to top function
const scrollToTop = () => {
  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
};

// Define props
defineProps<{
  domainId?: string;
  categoryId?: string;
  searchQuery?: string;
}>();

// Set up stores
const productStore = useProductStore();
const wishlistStore = useWishlistStore();
const authStore = useAuthStore();
const cartStore = useCartStore();
const domainStore = useDomainStore();
const reviewStore = useReviewStore();
const router = useRouter();
const route = useRoute();
const i18n = useI18n();
const entrepriseStore = useEntrepriseStore();

// Define reactive variables
const searchInput = ref('');
const domains = ref([]);
const categories = ref([]);
const sortOption = ref('recommended');
const sortedProducts = ref([]);
const advertisements = ref([]);
const currentAdIndex = ref(0);
const priceRange = ref({
  min: null as number | null,
  max: null as number | null,
  applied: {
    min: null as number | null,
    max: null as number | null
  }
});
const filterOptions = ref({
  inStockOnly: false,
  discountedOnly: false,
  topRatedOnly: false,
  newestOnly: false
});

// Display mode for products (grid or list)
const displayMode = ref('grid');

// Pagination variables
const currentPage = ref(1);
const itemsPerPage = ref(12); // Default to 12 items per page
const itemsPerPageOptions = [12, 24, 36]; // Options for items per page

// Update paginatedProducts computed property
const paginatedProducts = computed(() => {
  const startIndex = (currentPage.value - 1) * itemsPerPage.value;
  const endIndex = startIndex + itemsPerPage.value;
  return sortedProducts.value.slice(startIndex, endIndex);
});

// Update totalPages computed property
const totalPages = computed(() => {
  return Math.ceil(sortedProducts.value.length / itemsPerPage.value);
});

// Is development mode?
const isDevelopment = computed(() => {
  return process.env.NODE_ENV === 'development';
});

// Pagination display logic
const maxVisiblePages = 5;
const middlePages = computed(() => {
  if (totalPages.value <= 1) return [];
  if (totalPages.value <= maxVisiblePages) {
    // Return all pages except first and last
    return Array.from({ length: totalPages.value - 2 }, (_, i) => i + 2);
  }
  
  let start = Math.max(2, currentPage.value - Math.floor(maxVisiblePages / 2));
  let end = Math.min(totalPages.value - 1, start + maxVisiblePages - 3);
  
  // Adjust start if we're near the end
  start = Math.max(2, end - (maxVisiblePages - 3));
  
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
});

const startEllipsis = computed(() => {
  return totalPages.value > maxVisiblePages && middlePages.value[0] > 2;
});

const endEllipsis = computed(() => {
  return totalPages.value > maxVisiblePages && middlePages.value[middlePages.value.length - 1] < totalPages.value - 1;
});

// Change page function
const changePage = (page: number) => {
  if (page < 1 || page > totalPages.value) return;
  currentPage.value = page;
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

// Function to fetch filtered products
const fetchFilteredProducts = async () => {
  // Log and debug URL query parameters
  console.log("URL query parameters:", {
    domain: route.query.domain,
    category: route.query.category,
    domainName: route.query.domainName,
    categoryName: route.query.categoryName
  });
  
  // Handle deprecated sort options from URL
  if (route.query.sort === 'newest') {
    filterOptions.value.newestOnly = true;
    sortOption.value = 'recommended';
  } else if (route.query.sort === 'discount') {
    filterOptions.value.discountedOnly = true;
    sortOption.value = 'recommended';
  } else if (route.query.sort) {
    sortOption.value = route.query.sort.toString();
  }
  
  const filters = {
    domainId: route.query.domain?.toString(),
    categoryId: route.query.category?.toString(),
    searchQuery: route.query.search?.toString(),
    // Include current sort and filter states
    sort: sortOption.value !== 'recommended' ? sortOption.value : undefined,
    inStockOnly: filterOptions.value.inStockOnly || undefined,
    discountedOnly: filterOptions.value.discountedOnly || undefined,
    minRating: filterOptions.value.topRatedOnly ? 4 : undefined,
    newestOnly: filterOptions.value.newestOnly || undefined
  };
  
  // Debug log of filter parameters being sent
  console.log("Sending filter parameters to API:", filters);
  
  try {
    await productStore.fetchProducts(filters);
    
    if (productStore.products.length === 0) {
      console.warn("No products returned from API");
    } else {
      console.log("Products fetched successfully:", {
        count: productStore.products.length,
        firstProduct: productStore.products[0] ? {
          id: productStore.products[0].id,
          name: productStore.products[0].name,
          categoryId: productStore.products[0].categoryId
        } : null
      });
    }
    
    // Update sorted products
    sortedProducts.value = [...productStore.products];
  } catch (error) {
    console.error("Error fetching products:", error);
    toast.error('Erreur lors de la recherche des produits', {
      position: "top-right",
      autoClose: 3000,
    });
  }
};

// Search products function
const searchProducts = () => {
  if (searchInput.value.trim()) {
    router.push({ 
      query: { 
        ...route.query,
        search: searchInput.value.trim() 
      }
    });
  } else {
    // If search input is empty, remove search from query
    const query = { ...route.query };
    delete query.search;
    router.push({ query });
  }
};

// Filter by category function
const filterByCategory = (categoryId: number | null) => {
  const query = { ...route.query };
  
  if (categoryId) {
    query.category = categoryId.toString();
    // Get category name for better UX
    const category = categories.value.find(c => c.id === categoryId);
    if (category) {
      query.categoryName = category.name;
    }
  } else {
    delete query.category;
    delete query.categoryName;
  }
  
  router.push({ query });
};

// Filter by domain function
const filterByDomain = (domainId: number | null) => {
  const query = { ...route.query };
  
  if (domainId) {
    query.domain = domainId.toString();
    // Get domain name for better UX
    const domain = domains.value.find(d => d.id === domainId);
    if (domain) {
      query.domainName = domain.name;
    }
  } else {
    delete query.domain;
    delete query.domainName;
  }
  
  router.push({ query });
};

// Reset all filters
const resetFilters = () => {
  filterOptions.value = {
    inStockOnly: false,
    discountedOnly: false,
    topRatedOnly: false,
    newestOnly: false
  };
  
  sortOption.value = 'recommended';
  
  // Reset price range
  priceRange.value.applied.min = null;
  priceRange.value.applied.max = null;
  
  // Apply reset filters
  sortProducts();
};

// Toggle wishlist function
const toggleWishlist = (product: Product) => {
  if (!authStore.apiKey) {
    toast.info(i18n.t('products.loginRequired'), {
      position: "top-right",
      autoClose: 3000,
    });
    return;
  }

  if (wishlistStore.isInWishlist(product.id)) {
    wishlistStore.removeFromWishlist(product.id);
    toast.success(i18n.t('products.removedFromWishlist'), {
      position: "top-right",
      autoClose: 2000,
    });
  } else {
    wishlistStore.addToWishlist(product.id);
    toast.success(i18n.t('products.addedToWishlist'), {
      position: "top-right",
      autoClose: 2000,
    });
  }
};

// Add to cart function
const addToCart = async (product: Product) => {
  try {
    await cartStore.addToCart(product.id, 1);
    // Toast notification is already handled in the cartStore
  } catch (error) {
    toast.error('Erreur lors de l\'ajout au panier', {
      position: "top-right",
      autoClose: 2000,
    });
  }
};

// Function to track product views
const trackProductView = async (productId) => {
  try {
    await fetch(`${api.baseUrl}/product/${productId}/view`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': authStore.apiKey ? `Bearer ${authStore.apiKey}` : ''
      }
    });
    console.log(`Product view tracked for product ${productId}`);
  } catch (error) {
    console.error('Error tracking product view:', error);
    // Don't show error to user as this is not critical functionality
  }
};

// Function to navigate to product details
const navigateToProduct = (product: Product) => {
  if (!product?.id) {
    toast.error('Erreur lors de la navigation vers le produit');
    return;
  }

  // Track the product view
  trackProductView(product.id);

  const slug = generateSlug(product.name);
  router.push(`/product/${slug}-${product.id}`);
};

// Generate URL-friendly slug from product name
const generateSlug = (name: string) => {
  if (!name) return 'product';
  
  // First replace special characters with hyphens
  const slug = name.toLowerCase()
    .replace(/[^\w\s-]/g, '') // Remove all non-word chars except spaces and hyphens
    .replace(/[\s_-]+/g, '-') // Replace spaces, underscores and multiple hyphens with single hyphen
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
    
  // Ensure we have a valid slug
  return slug || 'product';
};

// Format price function
const formatPrice = (price: number) => {
  return new Intl.NumberFormat('fr-TN', {
    style: 'currency',
    currency: 'TND',
    minimumFractionDigits: 3,
    maximumFractionDigits: 3
  }).format(price);
};

// Calculate discounted price
const calculateDiscountedPrice = (product: Product) => {
  if (!product.discount) return product.price;
  const discountPercent = Math.min(Math.max(product.discount, 0), 100);
  return product.price * (1 - discountPercent / 100);
};

// Get rating stars
const getRatingStars = (rating: number) => {
  const stars = [];
  const fullStars = Math.floor(rating);
  const hasHalfStar = rating % 1 >= 0.5;
  
  // Add full stars
  for (let i = 0; i < fullStars; i++) {
    stars.push('★');
  }
  
  // Add half star if needed
  if (hasHalfStar) {
    stars.push('½');
  }
  
  // Add empty stars
  const emptyStars = 5 - stars.length;
  for (let i = 0; i < emptyStars; i++) {
    stars.push('☆');
  }
  
  return stars.join(' ');
};

// Fetch domains and categories
const fetchDomains = async () => {
  try {
    await domainStore.fetchDomains();
    domains.value = domainStore.domains;
  } catch (error) {
    console.error('Error fetching domains:', error);
  }
};

const fetchCategories = async () => {
  try {
    if (domains.value.length > 0) {
      categories.value = domains.value.flatMap(domain => domain.categories || []);
    }
  } catch (error) {
    console.error('Error fetching categories:', error);
  }
};

// Updated sortProducts function to use server-side sorting
const sortProducts = async () => {
  // Prepare filter options for API call
  const filters = {
    domainId: route.query.domain?.toString(),
    categoryId: route.query.category?.toString(),
    searchQuery: route.query.search?.toString(),
    sort: sortOption.value !== 'recommended' ? sortOption.value : undefined,
    inStockOnly: filterOptions.value.inStockOnly || undefined,
    discountedOnly: filterOptions.value.discountedOnly || undefined,
    minRating: filterOptions.value.topRatedOnly ? 4 : undefined,
    newestOnly: filterOptions.value.newestOnly || undefined
  };
  
  console.log("Applying filters and sorting:", filters);
  
  // Reset to first page when filters or sort changes
  currentPage.value = 1;
  
  // Call API with new filters
  await productStore.fetchProducts(filters);
  
  // Update sorted products from the API response
  sortedProducts.value = [...productStore.products];
  
  // If newestOnly is true or sort is newest, ensure products are sorted by createdAt date
  if (filterOptions.value.newestOnly || sortOption.value === 'newest') {
    sortedProducts.value.sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA; // Sort from newest to oldest
    });
  }
};

// Watch for product store changes to update sorted products
watch(
  () => productStore.products,
  (newProducts) => {
    // Update sorted products when the product store changes
    sortedProducts.value = [...newProducts];
  }
);

// Watch for sort option changes
watch(
  () => sortOption.value,
  (newSortOption) => {
    // Handle deprecated sort options gracefully
    if (newSortOption === 'newest') {
      // Instead of sorting by newest, use the filter
      filterOptions.value.newestOnly = true;
      sortOption.value = 'recommended';
    } else if (newSortOption === 'discount') {
      // Instead of sorting by discount, use the filter
      filterOptions.value.discountedOnly = true;
      sortOption.value = 'recommended';
    } else {
      // For other sort options, just apply sorting
      sortProducts();
    }
  }
);

// Watch for filter option changes
watch(
  () => filterOptions.value,
  () => {
    sortProducts();
  },
  { deep: true }
);

// Watch for route changes to update products
watch(
  () => [route.query.domain, route.query.category, route.query.search],
  () => {
    fetchFilteredProducts();
    currentPage.value = 1; // Reset page when route changes
  },
  { immediate: true }
);

// Add the applyPriceFilter function
const applyPriceFilter = () => {
  // Validate and normalize inputs
  let min = priceRange.value.min;
  let max = priceRange.value.max;
  
  // Make sure min is not negative
  if (min !== null && min < 0) min = 0;
  
  // Make sure max is greater than min
  if (min !== null && max !== null && max < min) {
    // Swap values if max is less than min
    [min, max] = [max, min];
    priceRange.value.min = min;
    priceRange.value.max = max;
  }
  
  // Save applied values
  priceRange.value.applied.min = min;
  priceRange.value.applied.max = max;
  
  // Apply filter
  sortProducts();
};

// Updated applyFilters function
const applyFilters = () => {
  // Apply all filters and sorting by calling the API
  sortProducts();
};

// Define computed value for current ad
const currentAd = computed(() => {
  if (advertisements.value.length === 0) {
    return { title: '', description: '', buttonText: '', imageUrl: '', linkUrl: '', backgroundColor: '', buttonColorHex: '#ec4899' };
  }
  
  // Make sure currentAdIndex is within bounds
  if (currentAdIndex.value >= advertisements.value.length) {
    currentAdIndex.value = 0;
  }
  
  // Map advertisement properties to handle different casing from backend/localStorage
  const ad = advertisements.value[currentAdIndex.value];
  
  // Handle case where ad might be undefined
  if (!ad) {
    return { title: '', description: '', buttonText: '', imageUrl: '', linkUrl: '', backgroundColor: '', buttonColorHex: '#ec4899' };
  }
  
  return {
    id: ad.id || ad.Id,
    title: ad.title || ad.Title || '',
    description: ad.description || ad.Description || '',
    buttonText: ad.buttonText || ad.ButtonText || 'View Offers',
    linkUrl: ad.linkUrl || ad.LinkUrl || '#',
    imageUrl: formatImageUrl(ad.imageUrl || ad.ImageUrl),
    backgroundColor: ad.backgroundColor || ad.BackgroundColor || '',
    active: ad.active !== undefined ? ad.active : (ad.Active !== undefined ? ad.Active : true),
    displayOrder: ad.displayOrder || ad.DisplayOrder || 0,
    buttonColorHex: ad.buttonColorHex || '#ec4899'
  };
});

// Format image URL to handle various formats
const formatImageUrl = (url) => {
  if (!url) return '/default-product.jpg';
  
  // If it's using Vue alias path (@/assets/...)
  if (url && url.startsWith('@/assets/')) {
    // Vue aliases are handled automatically during build, but keep the reference for runtime
    // Convert @/assets/pub/p1.jpg to /assets/pub/p1.jpg for proper loading in production
    return url.replace('@/assets/', '/assets/');
  }
  
  // If it's already a complete URL with http(s)
  if (url.startsWith('http')) return url;
  
  // If it's a path starting with slash
  if (url.startsWith('/')) {
    // If it's just the default image
    if (url === '/default-product.jpg') return url;
    
    // If it might be a server-relative URL, make it absolute
    return `${window.location.origin}${url}`;
  }
  
  // If it's a Cloudinary URL without http
  if (url.includes('cloudinary.com')) {
    return `https://${url}`;
  }
  
  // Default fallback
  return '/default-product.jpg';
};

// Handle image error
const handleImageError = (event) => {
  const target = event.target;
  target.src = '/default-product.jpg'; // Use absolute path to public folder
};

// Show promotions function
const showPromotions = () => {
  filterOptions.value.discountedOnly = true;
  applyFilters();
  // Scroll to product section
  document.querySelector('.grid')?.scrollIntoView({ behavior: 'smooth' });
};

// Navigate to ad link
const navigateToAdLink = () => {
  if (currentAd.value && currentAd.value.linkUrl) {
    const url = currentAd.value.linkUrl;
    
    // Check if the URL is external (absolute URL)
    if (url.match(/^https?:\/\//) || url.startsWith('www.')) {
      // If it starts with www. but doesn't have a protocol, add https://
      const fullUrl = url.startsWith('www.') ? `https://${url}` : url;
      // Open external URLs in a new tab
      window.open(fullUrl, '_blank');
    } else {
      // Handle internal navigation through Vue Router
      router.push(url);
    }
  } else {
    showPromotions();
  }
};

// Auto-advance carousel
let carouselInterval = null;
const startCarousel = () => {
  // Removing auto-rotation functionality
  // Just clear any existing interval to be safe
  if (carouselInterval) {
    clearInterval(carouselInterval);
  }
  
  // No longer setting a new interval
};

// Navigate to domain products page
const navigateToDomain = (domain) => {
  // Use query params for consistent approach
  router.push({
    path: '/products',
    query: { 
      domain: domain.id, 
      domainName: domain.name 
    }
  });
};

// Navigate to category products page
const navigateToCategory = (category) => {
  // Find the domain for this category
  const domain = domains.value.find(d => d.id === category.domainId);
  
  if (domain) {
    // Use query params for consistent approach
    router.push({
      path: '/products',
      query: { 
        domain: domain.id, 
        domainName: domain.name,
        category: category.id,
        categoryName: category.name
      }
    });
  } else {
    // If domain not found, just filter by category
    router.push({
      path: '/products',
      query: { 
        category: category.id, 
        categoryName: category.name 
      }
    });
  }
};

// Get count of products for a category
const getProductCountForCategory = (categoryId) => {
  return productStore.products.filter(p => p.categoryId === categoryId).length || 0;
};

// Get color class based on domain ID
const getDomainColorClass = (domainId) => {
  const colorMap = {
    1: 'bg-blue-500',
    2: 'bg-pink-500',
    3: 'bg-green-500',
    4: 'bg-yellow-500',
    5: 'bg-purple-500',
    6: 'bg-red-500',
    7: 'bg-indigo-500',
    8: 'bg-teal-500'
  };
  
  return colorMap[domainId] || 'bg-gray-500';
};

// Get domain slug from domain ID
const getDomainSlug = (domainId) => {
  const domainSlugs = {
    1: 'electronics',
    2: 'mode-beaute',
    3: 'maison-jardin',
    4: 'sports-loisirs',
    5: 'alimentation',
    6: 'sante-beaute',
    7: 'auto-moto',
    8: 'culture'
  };
  return domainSlugs[domainId] || '';
};

// Get category slug from category ID
const getCategorySlug = (categoryId) => {
  const categorySlugs = {
    1: 'smartphones',
    2: 'laptops',
    3: 'audio',
    4: 'accessoires',
    5: 'vetements',
    6: 'ordinateurs-bureau',
    7: 'telephonie',
    8: 'high-tech',
    9: 'literie',
    10: 'cuisine',
    11: 'jardin'
  };
  return categorySlugs[categoryId] || '';
};

// Add method to handle items per page change
const handleItemsPerPageChange = (value: number) => {
  itemsPerPage.value = value;
  currentPage.value = 1; // Reset to first page when changing items per page
  scrollToTop();
};

// onMounted hook
onMounted(async () => {
  fetchFilteredProducts();
  await fetchDomains();
  await fetchCategories();
  
  // Add scroll event listener for scroll-to-top functionality
  window.addEventListener('scroll', checkScroll);
  
  // Fetch enterprises data
  try {
    loadingEnterprises.value = true;
    await entrepriseStore.fetchEntreprises();
    console.log('Enterprises loaded:', entrepriseStore.entreprises);
  } catch (error) {
    console.error('Error fetching enterprises:', error);
  } finally {
    loadingEnterprises.value = false;
  }
  
  if (authStore.apiKey) {
    await wishlistStore.fetchWishlist();
  }
  
  // Fetch reviews for all products
  if (productStore.products.length) {
    for (const product of productStore.products) {
      await reviewStore.fetchProductReviews(product.id);
    }
    // Sort products after loading
    sortProducts();
  }
  
  // Set search input from route query
  if (route.query.search) {
    searchInput.value = route.query.search.toString();
  }
  
  // Define the persistent promo ad
  const PROMO_AD = {
    id: 'promo-ad',
    title: 'advertisement.promo.title',
    description: 'advertisement.promo.description',
    buttonText: 'advertisement.promo.buttonText',
    linkUrl: '/ad-request',
    imageUrl: '/default-product.jpg',
    backgroundColor: 'linear-gradient(to right, #3b82f6, #2563eb)',
    buttonColorHex: '#3b82f6',
    active: true,
    displayOrder: 0
  };
  
  // Function to load advertisements (can be called multiple times)
  const loadAdvertisements = async () => {
    let ads = [];
    try {
      // Fetch active advertisements directly from the backend API
      ads = await advertisementService.getActiveAdvertisements();
    } catch (error) {
      console.error('Error loading advertisements from API:', error);
      // If API fails, use only the promo ad
      advertisements.value = [PROMO_AD];
      startCarousel();
      return;
    }
    // Always put PROMO_AD first, then the rest (filter out any accidental duplicates)
    advertisements.value = [
      ...(Array.isArray(ads) ? ads.filter(ad => ad.id !== PROMO_AD.id) : []),
      PROMO_AD
    ];
    startCarousel();
  };
  
  // Initial load
  await loadAdvertisements();
});

// Clean up on unmount
onUnmounted(() => {
  if (carouselInterval) {
    clearInterval(carouselInterval);
  }
  
  // Remove scroll event listener
  window.removeEventListener('scroll', checkScroll);
});

// New function to get enterprise name for display
const getEnterpriseNameForDisplay = (product) => {
  // First check if we have the entreprise object directly on the product
  if (product.entreprise?.name) {
    return product.entreprise.name;
  }

  // If not, try to find it in the entreprise store
  if (product.entrepriseId) {
    const enterprise = entrepriseStore.entreprises.find(e => e.id === product.entrepriseId);
    if (enterprise?.name) {
      return enterprise.name;
    }
  }

  return 'Non spécifié';
};

// New function to toggle loading state for enterprises
const loadingEnterprises = ref(false);

// Apply quick filters
const applyQuickFilter = (filterType) => {
  // Reset filters first
  filterOptions.value = {
    inStockOnly: false,
    discountedOnly: false,
    topRatedOnly: false,
    newestOnly: false
  };
  
  // Apply the selected filter
  switch (filterType) {
    case 'discount':
      filterOptions.value.discountedOnly = true;
      break;
    case 'new':
      filterOptions.value.newestOnly = true;
      sortOption.value = 'newest'; // Set sort option to newest
      break;
    case 'popular':
      // For popular, we change the sort option instead
      sortOption.value = 'bestseller';
      break;
  }
  
  // Apply filters
  sortProducts();
};

// Set display mode
const setDisplayMode = (mode) => {
  displayMode.value = mode;
};

// Check if any filters are active
const hasActiveFilters = computed(() => {
  return filterOptions.value.inStockOnly || 
         filterOptions.value.discountedOnly || 
         filterOptions.value.topRatedOnly || 
         filterOptions.value.newestOnly || 
         sortOption.value !== 'recommended' ||
         priceRange.value.applied.min !== null ||
         priceRange.value.applied.max !== null;
});

// Get sort option display label
const getSortOptionLabel = () => {
  const labels = {
    'priceAsc': 'Price: Low to High',
    'priceDesc': 'Price: High to Low',
    'rating': 'Highest Rated',
    'bestseller': 'Best Sellers',
    'mostViewed': 'Most Viewed'
  };
  
  return labels[sortOption.value] || 'Recommended';
};

const { t } = i18n;

// Ad Detail Modal
const isAdModalOpen = ref(false);
const selectedAd = ref(null);

// Show ad details
const showAdDetails = (ad) => {
  selectedAd.value = {
    id: ad.id || ad.Id,
    title: ad.title || ad.Title || '',
    description: ad.description || ad.Description || '',
    buttonText: ad.buttonText || ad.ButtonText || 'View Offers',
    linkUrl: ad.linkUrl || ad.LinkUrl || '#',
    imageUrl: formatImageUrl(ad.imageUrl || ad.ImageUrl),
    backgroundColor: ad.backgroundColor || ad.BackgroundColor || '',
    buttonColorHex: ad.buttonColorHex || ad.ButtonColorHex || '#ec4899',
    active: ad.active !== undefined ? ad.active : (ad.Active !== undefined ? ad.Active : true),
    displayOrder: ad.displayOrder || ad.DisplayOrder || 0
  };
  isAdModalOpen.value = true;
};

// Close ad modal
const closeAdModal = () => {
  isAdModalOpen.value = false;
};

// Navigate from modal
const navigateFromModal = () => {
  if (selectedAd.value) {
    navigateToAdLink();
  }
  closeAdModal();
};
</script>

<style scoped>
/* Enhanced styling for ProductList.vue */

/* Scroll to top button animation */
button[aria-label="Scroll to top"] {
  transition: opacity 0.3s ease, transform 0.3s ease;
  opacity: 0.9;
  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.3);
  animation: fadeIn 0.3s ease-in-out;
}

button[aria-label="Scroll to top"]:hover {
  opacity: 1;
  transform: scale(1.1) translateY(-2px);
  box-shadow: 0 6px 16px rgba(79, 70, 229, 0.4);
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 0.9; transform: translateY(0); }
}

/* Enhanced Promo Box Animations */
.flex-1.bg-gradient-to-br {
  position: relative;
  overflow: hidden;
}

/* Ripple effect animation */
.ripple-effect {
  position: absolute;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.4);
  width: 100px;
  height: 100px;
  margin-top: -50px; /* Half the height */
  margin-left: -50px; /* Half the width */
  animation: ripple-out 1s;
  opacity: 0;
}

@keyframes ripple-out {
  0% {
    transform: scale(0);
    opacity: 0.5;
  }
  100% {
    transform: scale(6);
    opacity: 0;
  }
}

.flex-1.bg-gradient-to-br::after {
  content: '';
  position: absolute;
  top: 50%;
  left: 50%;
  width: 5px;
  height: 5px;
  background: rgba(255, 255, 255, 0.8);
  opacity: 0;
  border-radius: 100%;
  transform: scale(1, 1) translate(-50%, -50%);
  transform-origin: 50% 50%;
  pointer-events: none;
}

.flex-1.bg-gradient-to-br:active::after {
  animation: ripple 0.6s ease-out;
}

@keyframes ripple {
  0% {
    transform: scale(0, 0);
    opacity: 0.5;
  }
  20% {
    transform: scale(25, 25);
    opacity: 0.5;
  }
  100% {
    opacity: 0;
    transform: scale(40, 40);
  }
}

/* Add pulse animation for promo boxes */
@keyframes pulse-border {
  0% { box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.7); }
  70% { box-shadow: 0 0 0 10px rgba(255, 255, 255, 0); }
  100% { box-shadow: 0 0 0 0 rgba(255, 255, 255, 0); }
}

.pulse-animation {
  animation: pulse-border 1.5s infinite;
}

/* Click animation for promo boxes */
@keyframes click-effect {
  0% { transform: scale(1); }
  50% { transform: scale(0.95); }
  100% { transform: scale(1); }
}

.clicked {
  animation: click-effect 0.3s ease-out;
}

/* Custom scrollbar styling */
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(99, 102, 241, 0.6);
  border-radius: 20px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(79, 70, 229, 0.8);
}

/* Main container enhancements */
.bg-gradient-to-b.from-white.to-indigo-50 {
  background: linear-gradient(to bottom, #f9fafb, #f3f4f6);
}

/* Banner enhancements */
.bg-gradient-to-r.from-blue-600.to-indigo-600 {
  background-image: linear-gradient(135deg, #3b82f6, #4f46e5, #6366f1);
  box-shadow: 0 10px 25px -5px rgba(59, 130, 246, 0.3);
  transform: translateZ(0);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

/* Add transition for carousel images and content */
.md\:w-1\/2 img {
  transition: opacity 0.7s ease-in-out, transform 0.7s ease-in-out;
}

/* Fade transition for carousel slides */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.8s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.carousel-content {
  animation: fadeIn 0.7s ease-in-out;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.bg-gradient-to-r.from-blue-600.to-indigo-600:hover {
  transform: translateY(-2px) translateZ(0);
  box-shadow: 0 15px 30px -5px rgba(59, 130, 246, 0.4);
}

/* Product card enhancements */
.grid.grid-cols-1.md\:grid-cols-2.lg\:grid-cols-3 > div {
  transform: translateZ(0);
  transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
  backface-visibility: hidden;
}

.grid.grid-cols-1.md\:grid-cols-2.lg\:grid-cols-3 > div:hover {
  transform: translateY(-8px) translateZ(0);
  box-shadow: 0 15px 30px -10px rgba(0, 0, 0, 0.15);
}

/* Product image effects */
.aspect-\[4\/3\] img {
  transition: transform 0.7s cubic-bezier(0.33, 1, 0.68, 1);
}

.aspect-\[4\/3\]:hover img {
  transform: scale(1.08);
}

/* Quick action buttons with glowing effect */
.absolute.inset-0 button {
  transition: all 0.3s ease;
  box-shadow: 0 0 0 0 rgba(255, 255, 255, 0);
}

.absolute.inset-0 button:hover {
  transform: scale(1.15);
  box-shadow: 0 0 15px 3px rgba(255, 255, 255, 0.6);
}

/* Discount badge enhancement */
.absolute.top-2.left-2.bg-gradient-to-r.from-pink-500.to-purple-600 {
  animation: pulse 2s infinite;
  transform: translateZ(0);
}

@keyframes pulse {
  0% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7); }
  70% { box-shadow: 0 0 0 10px rgba(239, 68, 68, 0); }
  100% { box-shadow: 0 0 0 0 rgba(239, 68, 68, 0); }
}

/* Add to cart button enhancement */
button.bg-blue-600 {
  transition: all 0.3s ease;
  background-image: linear-gradient(135deg, #3b82f6, #2563eb);
  position: relative;
  overflow: hidden;
}

button.bg-blue-600:hover {
  background-image: linear-gradient(135deg, #2563eb, #1d4ed8);
  transform: translateY(-2px);
}

button.bg-blue-600::after {
  content: '';
  position: absolute;
  top: -50%;
  left: -50%;
  width: 200%;
  height: 200%;
  background: rgba(255, 255, 255, 0.2);
  transform: rotate(30deg);
  transition: transform 0.6s ease;
  opacity: 0;
}

button.bg-blue-600:hover::after {
  transform: rotate(30deg) translate(10%, 10%);
  opacity: 1;
}

/* Filters section enhancement */
.sticky.top-4 {
  border-radius: 16px;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.sticky.top-4:hover {
  box-shadow: 0 15px 35px -5px rgba(0, 0, 0, 0.1);
}

/* Price filter inputs enhancement */
input[type="number"] {
  transition: all 0.3s ease;
}

input[type="number"]:focus {
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.3);
}

/* Enhanced pagination */
nav[aria-label="Pagination"] {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  border-radius: 10px;
  overflow: hidden;
  padding: 2px;
  background: white;
}

nav[aria-label="Pagination"] a {
  transition: all 0.3s ease;
  font-weight: 500;
}

nav[aria-label="Pagination"] a:hover:not(.bg-blue-600) {
  background-color: #eef2ff;
}

/* Enhanced loading spinner */
.spinner {
  width: 60px;
  height: 60px;
  position: relative;
  margin: 100px auto;
}

.double-bounce1, .double-bounce2 {
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background-color: #3b82f6;
  opacity: 0.6;
  position: absolute;
  top: 0;
  left: 0;
  animation: sk-bounce 2.0s infinite cubic-bezier(0.45, 0.05, 0.55, 0.95);
}

.double-bounce2 {
  background-color: #4f46e5;
  animation-delay: -1.0s;
}

@keyframes sk-bounce {
  0%, 100% { 
    transform: scale(0.0);
    opacity: 0.7;
  } 
  50% { 
    transform: scale(1.0);
    opacity: 0.3;
  }
}

/* Improved fade in animation */
@keyframes fadeIn {
  from { 
    opacity: 0; 
    transform: translateY(20px); 
    filter: blur(5px);
  }
  to { 
    opacity: 1; 
    transform: translateY(0); 
    filter: blur(0);
  }
}

/* Improved scale in animation */
@keyframes scaleIn {
  from { 
    transform: scale(0.9); 
    opacity: 0; 
    filter: blur(5px);
  }
  to { 
    transform: scale(1); 
    opacity: 1; 
    filter: blur(0);
  }
}

.animate-fadeIn {
  animation: fadeIn 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
}

.animate-scaleIn {
  animation: scaleIn 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
}

/* Staggered animation for product cards */
.grid > div {
  opacity: 0;
  animation: fadeIn 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94) forwards;
}

.grid > div:nth-child(1) { animation-delay: 0.1s; }
.grid > div:nth-child(2) { animation-delay: 0.2s; }
.grid > div:nth-child(3) { animation-delay: 0.3s; }
.grid > div:nth-child(4) { animation-delay: 0.4s; }
.grid > div:nth-child(5) { animation-delay: 0.5s; }
.grid > div:nth-child(6) { animation-delay: 0.6s; }
.grid > div:nth-child(7) { animation-delay: 0.7s; }
.grid > div:nth-child(8) { animation-delay: 0.8s; }
.grid > div:nth-child(9) { animation-delay: 0.9s; }

/* No results found enhancement */
.bg-blue-50 {
  background: linear-gradient(135deg, #eff6ff, #dbeafe);
  border: none;
  box-shadow: 0 10px 25px -5px rgba(59, 130, 246, 0.2);
}

.bg-blue-50 svg {
  filter: drop-shadow(0 4px 6px rgba(59, 130, 246, 0.3));
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
  100% { transform: translateY(0px); }
}

/* Star rating enhancement */
.text-amber-400 {
  text-shadow: 0 2px 4px rgba(245, 158, 11, 0.3);
}

/* Secondary promo banner */
.from-amber-500.to-red-500 {
  background-image: linear-gradient(135deg, #f59e0b, #ef4444);
  box-shadow: 0 10px 25px -5px rgba(239, 68, 68, 0.3);
  transform: translateZ(0);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.from-amber-500.to-red-500:hover {
  transform: translateY(-2px) translateZ(0);
  box-shadow: 0 15px 30px -5px rgba(239, 68, 68, 0.4);
}

/* Search input enhancement */
input[type="text"] {
  transition: all 0.3s ease;
}

input[type="text"]:focus {
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.3);
  transform: translateY(-1px);
}

/* Sort dropdown enhancement */
select {
  transition: all 0.3s ease;
  cursor: pointer;
  background-image: linear-gradient(to bottom, #ffffff, #f9fafb);
}

select:focus {
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.3);
  transform: translateY(-1px);
}

/* Better carousel dots styling */
.rounded-full {
  transition: all 0.2s ease;
}

.rounded-full:hover {
  transform: none;
}

.absolute.bottom-4 {
  padding: 6px;
  backdrop-filter: blur(0);
  border-radius: 20px;
  background-color: rgba(0, 0, 0, 0);
  width: fit-content;
  margin: 0 auto;
}

.domain-item, .category-item {
  position: relative;
  overflow: hidden;
}

.domain-item::after, .category-item::after {
  content: '';
  position: absolute;
  z-index: 0;
  left: 0;
  right: 100%;
  bottom: 0;
  height: 2px;
  transition: right 0.3s ease;
}

.domain-item::after {
  background: linear-gradient(to right, #3b82f6, #6366f1);
}

.category-item::after {
  background: linear-gradient(to right, #8b5cf6, #6366f1);
}

.domain-item:hover::after, .category-item:hover::after {
  right: 0;
}

/* Animations for creative effect */
@keyframes fade-in-up {
  0% { opacity: 0; transform: translateY(40px); }
  100% { opacity: 1; transform: translateY(0); }
}
.animate-fade-in-up {
  animation: fade-in-up 0.8s cubic-bezier(0.23, 1, 0.32, 1) both;
}
@keyframes fade-in-right {
  0% { opacity: 0; transform: translateX(60px); }
  100% { opacity: 1; transform: translateX(0); }
}
.animate-fade-in-right {
  animation: fade-in-right 1s cubic-bezier(0.23, 1, 0.32, 1) both;
}
html, body {
  margin: 0;
  padding: 0;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  background-color: transparent;
}

.bg-gradient-to-b {
  margin-top: -1px; /* clean edge fix */
  border-top: none;
}
html {
  transition: background 0.5s ease, color 0.5s ease;
}

/* Add transition for carousel images and content */
.carousel-content {
  transition: all 0.5s ease;
}

/* Fade transitions for carousel slides */
.fade-enter-active, .fade-leave-active {
  transition: opacity 0.5s ease;
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

/* Enhanced line-clamp with fade effect */
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  position: relative;
  text-overflow: ellipsis;
  word-break: break-word;
  max-width: 100%;
}

/* Description text styling */
.description-text {
  max-height: 2.6em;
  line-height: 1.3;
  overflow: hidden;
  position: relative;
  text-shadow: 0 1px 2px rgba(0,0,0,0.4);
}

.description-text::after {
  content: '';
  position: absolute;
  bottom: 0;
  right: 0;
  width: 30%;
  height: 1.3em;
  /*background: linear-gradient(to right, transparent, var(--overlay-color, rgba(0,0,0,0.5)));*/
  pointer-events: none;
}
</style>
