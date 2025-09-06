<template>
  <header class="fixed top-0 left-0 right-0 z-50 text-white py-2 flex flex-col items-center shadow-2xl animate-fadeIn relative bg-gradient-to-b from-indigo-800 to-purple-900 animate-gradient-x" style="box-shadow: 0 4px 20px rgba(0, 0, 0, 0.25);">

    <!-- Animated Background Elements -->
    <div class="absolute inset-0 pointer-events-none">
      <div class="absolute -top-10 -left-10 w-56 h-56 bg-blue-400 rounded-full blur-3xl animate-float opacity-15"></div>
      <div class="absolute top-20 right-10 w-64 h-64 bg-purple-500 rounded-full blur-3xl animate-float-delay opacity-15"></div>
    </div>

    <!-- Top Row: Logo, Search Bar, and Icons -->
    <div class="w-11/12 flex items-center justify-between flex-wrap gap-3 relative z-10 dropdown-parent">
      <!-- Logo with proper left padding -->
      <router-link to="/" class="text-2xl font-bold tracking-wider transition-all duration-300 transform hover:scale-105 flex items-center space-x-2 max-sm:text-xl pl-2">
        <span class="inline-block relative">
          <img src="@/assets/images/logo.png" alt="Platform Logo" class="relative h-16 w-auto filter brightness-0 invert transition-transform duration-500 hover:rotate-180" />
        </span>
      </router-link>

      <!-- Search Bar - Responsive with increased height and padding -->
      <div class="relative flex-1 min-w-[200px] order-1 md:order-none w-full md:w-auto group search-bar-container">
        <input 
          type="text" 
          v-model="searchQuery"
          @input="debouncedSearch"
          @keyup.enter="handleSearch"
          @keydown.down="highlightNextSuggestion"
          @keydown.up="highlightPreviousSuggestion"
          @keydown.esc="clearSuggestions"
          @blur="handleBlur"
          :placeholder="$t('components.navbar.search')" 
          class="w-full px-5 py-2.5 rounded-full bg-white/10 backdrop-blur-lg text-white placeholder-white/70 border border-white/20 focus:outline-none focus:ring-2 focus:border-transparent focus:ring-blue-300 transition-all duration-300 group-hover:bg-white/15"
        />
        <div class="absolute right-4 top-1/2 -translate-y-1/2 flex items-center space-x-2">
          <!-- Loading indicator (shows when fetching suggestions) -->
          <div v-if="isSearching" class="animate-spin h-4 w-4">
            <svg class="h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
          
          <!-- Search button (hidden when loading) -->
          <button 
            v-if="!isSearching"
            @click="handleSearch"
            class="p-2 text-white hover:text-blue-200 transition-all duration-300 pr-3"
          >
            <font-awesome-icon :icon="['fas', 'search']" class="text-lg" />
          </button>
        </div>
        
        <!-- Search Suggestions Dropdown -->
        <div ref="suggestionsContainer" class="relative w-full">
          <SearchSuggestion 
            :suggestions="searchSuggestions" 
            @select="handleSuggestionSelect"
            @viewAll="handleSearch"
          />
        </div>
      </div>

      <!-- User Icons (Login, Cart, Wishlist) with consistent spacing -->
      <div class="flex items-center gap-x-4 max-sm:gap-x-3 user-icons">

        <!-- Language Selector -->
        <div class="relative">
          <LanguageSelector />
        </div>

        <!-- Login/Profile Section -->
        <div class="relative group dropdown-container touch-target" ref="userDropdownContainer" style="z-index: 1000;">
          <div class="cursor-pointer hover:text-blue-200 transition-all duration-300 transform hover:scale-110 flex items-center space-x-1" 
               @click="toggleLoginDropdown">
            <div class="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-lg border border-white/20 hover:bg-white/20 transition-all duration-300" data-dropdown="user">
              <font-awesome-icon :icon="['fas', 'user']" class="text-lg sm-text" />
            </div>
            <span class="hidden md:inline text-sm font-medium">{{ $t('common.compte') }}</span>
          </div>
          
          <!-- Desktop Login Dropdown -->
          <transition 
            name="fade-slide"
            enter-active-class="transition ease-out duration-200 transform"
            enter-from-class="opacity-0 scale-95 -translate-y-2"
            enter-to-class="opacity-100 scale-100 translate-y-0"
            leave-active-class="transition ease-in duration-150 transform"
            leave-from-class="opacity-100 scale-100"
            leave-to-class="opacity-0 scale-95 -translate-y-2"
          >
            <div 
              v-if="isLoginOpen && !isMobile" 
              class="absolute right-0 z-[9999] bg-white shadow-2xl rounded-xl overflow-hidden login-dropdown"
              style="width: 17rem; top: 3rem;"
            >
              <div v-if="isAuthenticated" class="w-full">
                <div class="bg-gradient-to-r from-indigo-800 via-purple-800 to-fuchsia-800 p-4 text-white">
                  <p class="font-medium text-lg flex items-center gap-2">
                    <font-awesome-icon :icon="['fas', 'user-circle']" />
                    {{ user?.fullName }}
                  </p>
                  <p class="text-sm text-white/90 mt-1">{{ $t('common.accountDropdown.welcome') }}</p>
                </div>
                
                <div class="p-2 max-h-[60vh] overflow-y-auto custom-scrollbar">
                  <!-- Client Menu Items -->
                  <template v-if="user?.role === 'Client'">
                    <router-link 
                      to="/factures" 
                      class="flex items-center gap-2 p-2.5 rounded-lg text-gray-700 hover:bg-indigo-100 hover:text-indigo-700 transition-all group"
                      @click="isLoginOpen = false"
                      tabindex="0"
                    >
                      <div class="w-8 h-8 rounded-full flex items-center justify-center bg-indigo-100 text-indigo-600 group-hover:bg-indigo-200 transition-colors">
                        <font-awesome-icon :icon="['fas', 'file-invoice']" />
                      </div>
                      <div>
                        <span class="font-medium text-sm">{{ $t('common.accountDropdown.myInvoices') }}</span>
                      </div>
                    </router-link>
                    
                    <router-link 
                      to="/quotes" 
                      class="flex items-center gap-2 p-2.5 rounded-lg text-gray-700 hover:bg-indigo-100 hover:text-indigo-700 transition-all group"
                      @click="isLoginOpen = false"
                      tabindex="0"
                    >
                      <div class="w-8 h-8 rounded-full flex items-center justify-center bg-indigo-100 text-indigo-600 group-hover:bg-indigo-200 transition-colors">
                        <font-awesome-icon :icon="['fas', 'file-contract']" />
                      </div>
                      <div>
                        <span class="font-medium text-sm">{{ $t('common.accountDropdown.myQuotes') }}</span>
                      </div>
                    </router-link>
                    
                    <router-link 
                      to="/client/followed-enterprises" 
                      class="flex items-center gap-2 p-2.5 rounded-lg text-gray-700 hover:bg-indigo-100 hover:text-indigo-700 transition-all group"
                      @click="isLoginOpen = false"
                      tabindex="0"
                    >
                      <div class="w-8 h-8 rounded-full flex items-center justify-center bg-indigo-100 text-indigo-600 group-hover:bg-indigo-200 transition-colors">
                        <font-awesome-icon :icon="['fas', 'building']" />
                      </div>
                      <div>
                        <span class="font-medium text-sm">{{ $t('common.accountDropdown.followedEnterprises') }}</span>
                      </div>
                    </router-link>
                    
                    <router-link 
                      to="/orders" 
                      class="flex items-center gap-2 p-2.5 rounded-lg text-gray-700 hover:bg-indigo-100 hover:text-indigo-700 transition-all group"
                      @click="isLoginOpen = false"
                      tabindex="0"
                    >
                      <div class="w-8 h-8 rounded-full flex items-center justify-center bg-indigo-100 text-indigo-600 group-hover:bg-indigo-200 transition-colors">
                        <font-awesome-icon :icon="['fas', 'shopping-bag']" />
                      </div>
                      <div>
                        <span class="font-medium text-sm">{{ $t('common.accountDropdown.myOrders') }}</span>
                      </div>
                    </router-link>

                    <!-- Settings for Client only -->
                    <router-link 
                      to="/settings" 
                      class="flex items-center gap-2 p-2.5 rounded-lg text-gray-700 hover:bg-indigo-100 hover:text-indigo-700 transition-all group"
                      @click="isLoginOpen = false"
                      tabindex="0"
                    >
                      <div class="w-8 h-8 rounded-full flex items-center justify-center bg-indigo-100 text-indigo-600 group-hover:bg-indigo-200 transition-colors">
                        <font-awesome-icon :icon="['fas', 'cog']" />
                      </div>
                      <div>
                        <span class="font-medium text-sm">{{ $t('common.accountDropdown.settings') }}</span>
                      </div>
                    </router-link>
                  </template>

                  <!-- Admin/EntrepriseAdmin Menu Items -->
                  <template v-if="user?.role === 'Admin' || user?.role === 'EntrepriseAdmin'">
                    <router-link 
                      :to="user?.role === 'Admin' ? '/dashboard' : '/entreprise-admin-products'"
                      class="flex items-center gap-2 p-2.5 rounded-lg text-gray-700 hover:bg-indigo-100 hover:text-indigo-700 transition-all group"
                      @click="isLoginOpen = false"
                      tabindex="0"
                    >
                      <div class="w-8 h-8 rounded-full flex items-center justify-center bg-indigo-100 text-indigo-600 group-hover:bg-indigo-200 transition-colors">
                        <font-awesome-icon :icon="['fas', 'tachometer-alt']" />
                      </div>
                      <div>
                        <span class="font-medium text-sm">Dashboard</span>
                      </div>
                    </router-link>
                  </template>
                  
                  <div class="border-t border-gray-100 my-2"></div>
                  
                  <button 
                    @click="logout" 
                    class="w-full flex items-center gap-2 p-2.5 rounded-lg text-purple-600 hover:bg-purple-100 hover:text-purple-700 transition-all"
                    tabindex="0"
                  >
                    <div class="w-8 h-8 rounded-full flex items-center justify-center bg-purple-100 text-purple-500">
                      <font-awesome-icon :icon="['fas', 'sign-out-alt']" />
                    </div>
                    <span class="font-medium text-sm">{{ $t('common.accountDropdown.logout') }}</span>
                  </button>
                </div>
              </div>
              <div v-else class="p-4">
                <h3 class="text-indigo-800 font-semibold mb-3 flex items-center text-sm">
                  <font-awesome-icon :icon="['fas', 'user-circle']" class="mr-2" />
                  {{ $t('common.accountDropdown.login') }}
                </h3>
                <router-link to="/login" class="flex items-center gap-2 bg-gradient-to-r from-indigo-800 via-purple-800 to-fuchsia-800 hover:from-indigo-700 hover:to-fuchsia-700 p-2.5 rounded-lg text-white transition-all font-medium shadow-md hover:shadow-lg transform hover:scale-[1.02] text-sm" @click="isLoginOpen = false">
                  <font-awesome-icon :icon="['fas', 'sign-in-alt']" class="text-white" />
                  <span>{{ $t('common.accountDropdown.loginOrRegister') }}</span>
                </router-link>
              </div>
            </div>
          </transition>
          
          <!-- Mobile Login Dropdown -->
          <transition 
            name="fade-slide"
            enter-active-class="transition ease-out duration-200 transform"
            enter-from-class="opacity-0 scale-95 -translate-y-2"
            enter-to-class="opacity-100 scale-100 translate-y-0"
            leave-active-class="transition ease-in duration-150 transform"
            leave-from-class="opacity-100 scale-100"
            leave-to-class="opacity-0 scale-95 -translate-y-2"
          >
            <div 
              v-if="isLoginOpen && isMobile" 
              class="fixed inset-x-0 z-[9999] bg-white shadow-2xl rounded-xl overflow-hidden login-dropdown max-w-[95%] mx-auto mobile-dropdown"
              style="top: 6rem;"
            >
              <div v-if="isAuthenticated" class="w-full">
                <div class="bg-gradient-to-r from-indigo-800 via-purple-800 to-fuchsia-800 p-4 text-white flex justify-between items-center">
                  <div>
                    <p class="font-medium text-lg flex items-center gap-2">
                      <font-awesome-icon :icon="['fas', 'user-circle']" />
                      {{ user?.fullName }}
                    </p>
                    <p class="text-sm text-white/90 mt-1">{{ $t('common.accountDropdown.welcome') }}</p>
                  </div>
                  <button @click="isLoginOpen = false" 
                        class="text-white hover:text-white/80 transition-colors p-2 rounded-full hover:bg-white/10">
                    <font-awesome-icon :icon="['fas', 'times']" />
                  </button>
                </div>
                
                <div class="px-0 py-3 max-h-[60vh] overflow-y-auto hide-scrollbar scrollable-content">
                  <div class="grid grid-cols-2 gap-3">
                    <router-link 
                      to="/factures" 
                      class="flex flex-col items-center gap-3 p-3 rounded-lg text-gray-700 hover:bg-indigo-100 hover:text-indigo-700 transition-all group border border-gray-100"
                      @click="isLoginOpen = false"
                      tabindex="0"
                    >
                      <div class="w-10 h-10 rounded-full flex items-center justify-center bg-indigo-100 text-indigo-600 group-hover:bg-indigo-200 transition-colors">
                        <font-awesome-icon :icon="['fas', 'file-invoice']" />
                      </div>
                      <span class="font-medium text-sm text-center">{{ $t('common.accountDropdown.myInvoices') }}</span>
                    </router-link>
                    
                    <router-link 
                      to="/quotes" 
                      class="flex flex-col items-center gap-3 p-3 rounded-lg text-gray-700 hover:bg-indigo-100 hover:text-indigo-700 transition-all group border border-gray-100"
                      @click="isLoginOpen = false"
                      tabindex="0"
                    >
                      <div class="w-10 h-10 rounded-full flex items-center justify-center bg-indigo-100 text-indigo-600 group-hover:bg-indigo-200 transition-colors">
                        <font-awesome-icon :icon="['fas', 'file-contract']" />
                      </div>
                      <span class="font-medium text-sm text-center">{{ $t('common.accountDropdown.myQuotes') }}</span>
                    </router-link>
                    
                    <router-link 
                      to="/client/followed-enterprises" 
                      class="flex flex-col items-center gap-3 p-3 rounded-lg text-gray-700 hover:bg-indigo-100 hover:text-indigo-700 transition-all group border border-gray-100"
                      @click="isLoginOpen = false"
                      tabindex="0"
                    >
                      <div class="w-10 h-10 rounded-full flex items-center justify-center bg-indigo-100 text-indigo-600 group-hover:bg-indigo-200 transition-colors">
                        <font-awesome-icon :icon="['fas', 'building']" />
                      </div>
                      <span class="font-medium text-sm text-center">{{ $t('common.accountDropdown.followedEnterprises') }}</span>
                    </router-link>
                    
                    <router-link 
                      to="/orders" 
                      class="flex flex-col items-center gap-3 p-3 rounded-lg text-gray-700 hover:bg-indigo-100 hover:text-indigo-700 transition-all group border border-gray-100"
                      @click="isLoginOpen = false"
                      tabindex="0"
                    >
                      <div class="w-10 h-10 rounded-full flex items-center justify-center bg-indigo-100 text-indigo-600 group-hover:bg-indigo-200 transition-colors">
                        <font-awesome-icon :icon="['fas', 'shopping-bag']" />
                      </div>
                      <span class="font-medium text-sm text-center">{{ $t('common.accountDropdown.myOrders') }}</span>
                    </router-link>
                    
                    <router-link 
                      to="/settings" 
                      class="flex flex-col items-center gap-3 p-3 rounded-lg text-gray-700 hover:bg-indigo-100 hover:text-indigo-700 transition-all group border border-gray-100"
                      @click="isLoginOpen = false"
                      tabindex="0"
                    >
                      <div class="w-10 h-10 rounded-full flex items-center justify-center bg-indigo-100 text-indigo-600 group-hover:bg-indigo-200 transition-colors">
                        <font-awesome-icon :icon="['fas', 'cog']" />
                      </div>
                      <span class="font-medium text-sm text-center">{{ $t('common.accountDropdown.settings') }}</span>
                    </router-link>
                  </div>
                  
                  <div class="border-t border-gray-100 my-4"></div>
                  
                  <button 
                    @click="logout" 
                    class="w-full flex items-center justify-center gap-3 p-3 rounded-lg text-white bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 transition-all shadow-md"
                    tabindex="0"
                  >
                    <font-awesome-icon :icon="['fas', 'sign-out-alt']" />
                    <span class="font-medium">{{ $t('common.accountDropdown.logout') }}</span>
                  </button>
                </div>
              </div>
              <div v-else class="p-5">
                <div class="flex justify-between items-center mb-4">
                  <h3 class="text-indigo-800 font-semibold flex items-center">
                    <font-awesome-icon :icon="['fas', 'user-circle']" class="mr-2" />
                    {{ $t('common.accountDropdown.login') }}
                  </h3>
                  <button @click="isLoginOpen = false" 
                          class="text-gray-500 hover:text-gray-700 transition-colors p-2 rounded-full hover:bg-gray-100">
                    <font-awesome-icon :icon="['fas', 'times']" />
                  </button>
                </div>
                <router-link to="/login" class="flex items-center justify-center gap-3 bg-gradient-to-r from-indigo-800 via-purple-800 to-fuchsia-800 hover:from-indigo-700 hover:to-fuchsia-700 p-4 rounded-lg text-white transition-all font-medium shadow-md hover:shadow-lg transform hover:scale-[1.02]" @click="isLoginOpen = false">
                  <font-awesome-icon :icon="['fas', 'sign-in-alt']" class="text-white" />
                  <span>Connexion / Inscription</span>
                </router-link>
              </div>
            </div>
          </transition>
        </div>

        <!-- Wishlist Icon -->
        <router-link to="/wishlist" class="relative cursor-pointer group touch-target" @click.prevent="handleWishlistClick">
          <div class="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-lg border border-white/20 hover:bg-white/20 transition-all duration-300">
            <font-awesome-icon :icon="['fas', 'heart']" class="text-white text-lg sm-text group-hover:text-pink-300 transition-all duration-300" />
          </div>
          <span v-if="wishlistStore.wishlist.length > 0" 
                class="absolute -top-1 -right-1 bg-gradient-to-r from-pink-500 to-pink-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center transform scale-100 group-hover:scale-110 transition-all duration-300 shadow-lg badge-count">
            {{ wishlistStore.wishlist.length }}
          </span>
        </router-link>

<!-- Shopping Cart Icon with properly positioned badge -->
<div class="relative cursor-pointer group dropdown-container touch-target" ref="cartDropdownContainer" @click="toggleCartDropdown" style="z-index: 1000;">
  <div class="flex items-center space-x-1 hover:text-blue-200 transition-all duration-300" data-dropdown="cart">
    
    <!-- ICON WRAPPER (should be relative for badge positioning) -->
    <div class="relative w-9 h-9 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-lg border border-white/20 hover:bg-white/20 transition-all duration-300">
      <font-awesome-icon :icon="['fas', 'shopping-cart']" class="text-lg sm-text transform group-hover:scale-110" />

      <!-- Badge directly on top of cart icon -->
      <span v-if="cartStore.getTotalItems() > 0" 
            class="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center transform scale-100 group-hover:scale-110 transition-all duration-300 shadow-md">
        {{ cartStore.getTotalItems() }}
      </span>
    </div>

    <!-- Text label -->
    <span class="ml-1 hidden md:inline text-sm font-medium">{{ $t('components.navbar.cart') }}</span>
  </div>
</div>

        
        <!-- Cart Dropdown Gallery -->
        <transition 
          name="fade-slide"
          enter-active-class="transition ease-out duration-200 transform"
          enter-from-class="opacity-0 scale-95 -translate-y-2"
          enter-to-class="opacity-100 scale-100 translate-y-0"
          leave-active-class="transition ease-in duration-150 transform"
          leave-from-class="opacity-100 scale-100"
          leave-to-class="opacity-0 scale-95 -translate-y-2"
        >
          <div v-if="isCartOpen" 
               class="fixed z-[9999] bg-white shadow-xl rounded-xl overflow-hidden cart-dropdown mobile-dropdown"
               :class="isMobile ? 'inset-x-0 max-w-[90%] mx-auto' : ''"
               :style="isMobile ? 'top: 6rem;' : 'top: 3.5rem; right: 1rem; width: min(80vw, 30rem);'"
          >
            <!-- Header -->
            <div class="bg-gradient-to-r from-indigo-800 via-purple-800 to-fuchsia-800 p-2.5 text-white">
              <div class="flex justify-between items-center">
                <h3 class="font-bold text-base text-white flex items-center">
                  <font-awesome-icon :icon="['fas', 'shopping-cart']" class="mr-2" />
                  {{ $t('components.navbar.cartDropdown.title') }}
                  <span class="ml-2 bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded-full text-xs font-medium">
                    {{ cartStore.getTotalItems() }} {{ $t('components.navbar.cartDropdown.items') }}
                  </span>
                </h3>
                <button @click="isCartOpen = false" 
                        class="text-white hover:text-white/80 transition-colors p-1.5 rounded-full hover:bg-white/10">
                  <font-awesome-icon :icon="['fas', 'times']" />
                </button>
              </div>
            </div>
            
            <!-- Empty Cart State -->
            <div v-if="cartStore.cartItems.length === 0" class="p-6 text-center text-gray-500">
              <div class="bg-indigo-50 w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3">
                <font-awesome-icon :icon="['fas', 'shopping-cart']" class="text-2xl text-indigo-300" />
              </div>
              <p class="font-medium text-sm">{{ $t('components.navbar.cartDropdown.empty') }}</p>
              <p class="text-xs text-gray-400 mt-1">{{ $t('components.navbar.cartDropdown.addItems') }}</p>
            </div>
            
            <!-- Cart Items Gallery -->
            <div v-else class="flex flex-col">
              <!-- Horizontal Scrolling Gallery with Navigation -->
              <div class="relative">
                <!-- Left Arrow -->
                <button 
                  @click="scrollGalleryLeft" 
                  class="absolute left-0 top-1/2 transform -translate-y-1/2 z-10 bg-white/80 rounded-r-lg shadow-md p-1.5 text-indigo-600 hover:bg-indigo-50 transition-colors"
                >
                  <font-awesome-icon :icon="['fas', 'chevron-left']" />
                </button>
                
                <!-- Scrollable Gallery -->
                <div id="cartGallery" class="py-3 px-8 overflow-x-auto hide-scrollbar scroll-smooth" 
                     style="scroll-behavior: smooth;" 
                     @wheel.prevent="handleMouseWheel"
                     ref="cartGalleryRef">
                  <div class="flex space-x-2 pb-1">
                    <div v-for="item in cartStore.cartItems" 
                         :key="item.cartItemId" 
                         class="flex-shrink-0 bg-white border border-gray-100 rounded-lg shadow-sm hover:shadow-md transition-all duration-300"
                         :class="isMobile ? 'w-[130px]' : 'w-[150px]'"
                    >
                      <!-- Product Card -->
                      <div class="relative h-full flex flex-col">
                        <!-- Remove Button -->
                        <button 
                          @click.stop="cartStore.removeFromCart(item.cartItemId)"
                          class="absolute top-1 right-1 w-5 h-5 bg-red-100 backdrop-blur-sm rounded-full flex items-center justify-center shadow-sm hover:bg-red-200 text-red-500 transition-all z-10"
                          :class="isMobile ? 'bg-red-100 text-red-500 border border-red-200 w-6 h-6 shadow-md' : ''"
                        >
                          <font-awesome-icon :icon="['fas', 'times']" :class="isMobile ? 'text-sm' : 'text-xs'" />
                        </button>
                        
                        <!-- Product Image -->
                        <div class="relative w-full pt-[75%] overflow-hidden rounded-t-lg">
                          <img 
                            :src="formatImageUrl(item.imageUrl)" 
                            :alt="item.productName"
                            class="absolute inset-0 w-full h-full object-cover"
                            @error="handleImageError"
                          />
                        </div>
                        
                        <!-- Product Info -->
                        <div class="p-2 flex flex-col flex-grow">
                          <h4 class="font-medium text-indigo-600 text-xs line-clamp-2 mb-1 h-8">{{ item.productName }}</h4>
                          <div class="text-indigo-800 font-bold text-xs mt-auto">{{ item.unitPrice.toFixed(3) }} TND</div>
                          
                          <!-- Quantity Controls -->
                          <div class="flex justify-between items-center mt-1.5">
                            <div class="flex items-center gap-1 bg-gray-100 rounded-lg p-0.5">
                              <button 
                                @click.stop="updateCartQuantity(item, item.quantity - 1)"
                                class="text-white bg-gray-400 hover:bg-gray-500 rounded-full w-4 h-4 flex items-center justify-center transition-colors text-xs" 
                                :disabled="item.quantity <= 1"
                              >
                                -
                              </button>
                              <span class="px-1 font-medium text-gray-700 text-xs">{{ item.quantity }}</span>
                              <button 
                                @click.stop="updateCartQuantity(item, item.quantity + 1)"
                                class="text-white bg-indigo-500 hover:bg-indigo-600 rounded-full w-4 h-4 flex items-center justify-center transition-colors text-xs"
                              >
                                +
                              </button>
                            </div>
                            <span class="text-[10px] text-gray-500 whitespace-nowrap">
                              {{ (item.unitPrice * item.quantity).toFixed(3) }} TND
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <!-- Add More Items Card -->
                    <div 
                      class="flex-shrink-0 border border-dashed border-indigo-200 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:bg-indigo-50 transition-all duration-300"
                      :class="isMobile ? 'w-[130px]' : 'w-[150px]'"
                      @click="isCartOpen = false; router.push('/products')"
                    >
                      <div class="p-4 text-center">
                        <div class="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center mx-auto mb-2">
                          <font-awesome-icon :icon="['fas', 'plus']" class="text-xs text-indigo-500" />
                        </div>
                        <p class="font-medium text-indigo-600 text-xs">{{ $t('components.navbar.cartDropdown.addMore') }}</p>
                      </div>
                    </div>
                  </div>
                </div>
                
                <!-- Right Arrow -->
                <button 
                  @click="scrollGalleryRight" 
                  class="absolute right-0 top-1/2 transform -translate-y-1/2 z-10 bg-white/80 rounded-l-lg shadow-md p-1.5 text-indigo-600 hover:bg-indigo-50 transition-colors"
                >
                  <font-awesome-icon :icon="['fas', 'chevron-right']" />
                </button>
              </div>
              
              <!-- Cart Summary and Checkout Button -->
              <div class="p-3 bg-gray-50 border-t border-gray-100">
                <div class="flex justify-between items-center mb-2">
                  <span class="font-medium text-gray-700 text-sm">{{ $t('components.navbar.cartDropdown.subtotal') }} :</span>
                  <span class="font-bold text-indigo-600 text-base">{{ cartStore.getTotalPrice().toFixed(3) }} TND</span>
                </div>
                <div class="grid grid-cols-2 gap-2">
                  <button 
                    @click="isCartOpen = false" 
                    class="py-1.5 px-3 border border-indigo-600 text-indigo-600 rounded-lg hover:bg-indigo-50 transition-all font-medium text-center text-xs"
                  >
                    {{ $t('components.navbar.cartDropdown.continue') }}
                  </button>
                  <button 
                    class="py-1.5 px-3 bg-gradient-to-r from-indigo-800 via-purple-800 to-fuchsia-800 hover:from-indigo-700 hover:to-fuchsia-700 text-white rounded-lg transition-all shadow-md hover:shadow-lg text-center font-medium text-xs"
                    @click="goToCheckout"
                  >
                    {{ $t('components.navbar.cartDropdown.order') }}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </transition>
      </div>
    </div>

    <!-- Menu Items and Enterprise Dropdown with reduced vertical spacing -->
    <div class="w-11/12 mt-3 flex justify-between items-center relative z-10">
      <!-- Menu Items with equal height and style -->
      <nav class="flex space-x-4 overflow-x-auto pb-1 max-md:w-full max-md:justify-start">
        <button v-for="(item, index) in displayMenuItems" 
                :key="index" 
                @click="toggleSidebar(index)" 
                class="group bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-lg px-5 py-1.5 rounded-full text-sm hover:from-white/15 hover:to-white/10 whitespace-nowrap transition-all duration-300 transform hover:scale-105 hover:shadow-lg max-md:flex-shrink-0 max-md:text-xs max-sm:px-3 max-sm:py-1.5 border border-white/10 hover:border-white/20 h-8 flex items-center"
                :class="{
                  'bg-white/20 shadow-inner border-white/30 from-white/20 to-white/10': 
                    (index === 0 && isSidebarOpen) || 
                    (index > 0 && route.query.discountedOnly === 'true' && item === 'Promotions') ||
                    (item === 'Entreprises' && isEnterpriseOpen),
                  'mobile-enterprise-btn': item === 'Entreprises'
                }"
                :data-dropdown="item === 'Entreprises' ? 'enterprise' : null">
          
          <!-- Icons with pulse effect -->
          <span class="inline-block transition-transform duration-300 group-hover:-translate-y-0.5">
            <font-awesome-icon v-if="index === 0" :icon="['fas', 'bars']" class="mr-2" />
            <font-awesome-icon v-else-if="item === 'Promotions'" :icon="['fas', 'tags']" class="mr-2 group-hover:animate-bounce text-pink-300" />
            <font-awesome-icon v-else-if="item === 'Entreprises'" :icon="['fas', 'building']" class="mr-2 text-yellow-300 animate-pulse-slow" />
            <font-awesome-icon v-else-if="item === 'Voir Produits'" :icon="['fas', 'arrow-down']" class="mr-2 text-white" />
            <font-awesome-icon v-else :icon="['fas', 'tag']" class="mr-2 text-blue-300" />
          </span>
          
          <span class="relative">
            {{ item }}
            <span v-if="item === 'Promotions'" class="absolute -top-1 -right-2 w-2.5 h-2.5 bg-gradient-to-r from-red-400 to-pink-500 rounded-full animate-pulse-strong shadow-glow"></span>
            <span v-if="item === 'Entreprises'" class="absolute -top-1 -right-2 w-2.5 h-2.5 bg-gradient-to-r from-yellow-300 to-amber-500 rounded-full animate-pulse-strong shadow-glow"></span>
            <font-awesome-icon v-if="item === 'Entreprises'" :icon="['fas', 'chevron-down']" class="ml-1.5 text-xs opacity-70" />
          </span>
        </button>
        
        <!-- Scroll to Products Button - Only show on root page -->
        <button 
          v-if="isRootPage"
          @click="scrollToProducts" 
          class="group bg-gradient-to-r from-indigo-800 via-purple-800 to-fuchsia-700 backdrop-blur-lg px-5 py-1.5 rounded-full text-sm hover:shadow-xl whitespace-nowrap transition-all duration-300 transform hover:scale-105 max-md:flex-shrink-0 max-md:text-xs max-sm:px-3 max-sm:py-1.5 border border-indigo-400/30 hover:border-purple-400/70 h-8 flex items-center relative overflow-hidden"
        >
          <!-- Animated highlight overlay -->
          <span class="absolute inset-0 bg-gradient-to-r from-yellow-400/20 via-transparent to-yellow-400/20 bg-[length:200%_100%] animate-shimmer"></span>
          
          <span class="inline-block transition-transform duration-300 group-hover:-translate-y-1 group-hover:animate-bounce relative z-10">
            <font-awesome-icon :icon="['fas', 'arrow-down']" class="mr-2 text-yellow-300" />
          </span>
          <span class="relative z-10 font-medium">{{ $t('common.menu.viewProducts') || 'Voir Produits' }}</span>
          
          <!-- Animated dot -->
          <span class="absolute -top-1 -right-1 w-2 h-2 bg-yellow-300 rounded-full animate-ping"></span>
        </button>
      </nav>

      <!-- Enterprise Dropdown (Desktop) with consistent styling -->
      <div class="relative cursor-pointer hidden md:block dropdown-container" ref="enterpriseDropdownContainer" style="z-index: 1000;">
        <button 
          class="bg-gradient-to-r from-white/10 to-white/5 backdrop-blur-lg px-5 py-1.5 rounded-full text-sm hover:from-white/15 hover:to-white/10 transition-all duration-300 transform hover:scale-105 border border-white/10 hover:border-white/20 flex items-center h-8 hover:shadow-glow-gold enterprise-btn"
          @click="toggleEnterpriseDropdown"
          ref="enterpriseDropdownButton"
          data-dropdown="enterprise"
        >
          <span class="inline-block transition-transform duration-300 hover:animate-bounce">
            <font-awesome-icon :icon="['fas', 'building']" class="mr-2 text-yellow-300 animate-pulse-slow" />
          </span>
          <span class="relative">
            Entreprises
            <span class="absolute -top-1 -right-2 w-2.5 h-2.5 bg-gradient-to-r from-yellow-300 to-amber-500 rounded-full animate-pulse-strong shadow-glow"></span>
          </span>
          <font-awesome-icon :icon="isEnterpriseOpen ? ['fas', 'chevron-up'] : ['fas', 'chevron-down']" class="ml-2 transition-transform" />
        </button>
        
        <!-- Desktop Enterprise Dropdown -->
        <transition name="fade-slide">
          <div 
            v-if="isEnterpriseOpen && !isMobile"
            class="absolute right-0 z-[9999] bg-gradient-to-br from-white to-indigo-50/60 shadow-lg rounded-xl overflow-hidden enterprise-dropdown w-80 px-4"
            style="top: 3.5rem;"
          >
            <div class="bg-gradient-to-r from-indigo-600 to-purple-600 py-3 px-4 -mx-4 shadow-md">
              <div class="flex justify-between items-center">
                <div>
                  <h3 class="font-medium text-base flex items-center text-white">
                    <font-awesome-icon :icon="['fas', 'building']" class="mr-2" />
                    {{ $t('enterprise.title') }}
                  </h3>
                  <p class="text-xs text-white/80 mt-0.5">{{ $t('enterprise.subtitle') }}</p>
                </div>
                <button @click="closeEnterpriseDropdown" 
                        class="text-white/80 hover:text-white transition-colors p-1.5 rounded-full hover:bg-white/10">
                  <font-awesome-icon :icon="['fas', 'times']" />
                </button>
              </div>
              <div class="relative mt-3">
                <input
                  v-model="entrepriseSearchQuery"
                  type="text"
                  :placeholder="$t('enterprise.searchPlaceholder')"
                  class="w-full px-3 py-2 bg-white/10 backdrop-blur-sm text-white placeholder-white/70 rounded-lg border border-white/20 focus:outline-none focus:ring-1 focus:ring-white/30 focus:border-transparent transition-all text-sm"
                />
                <font-awesome-icon :icon="['fas', 'search']" class="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/70" />
              </div>
            </div>
            <div class="max-h-[60vh] overflow-y-auto hide-scrollbar py-4 scrollable-content">
              <div
                v-for="(entreprise, index) in filteredEntreprises"
                :key="index"
                class="mb-3.5 bg-white/90 rounded-xl border border-indigo-100/50 hover:border-purple-200 transition-all duration-200 shadow-sm hover:shadow-md relative transform hover:scale-[1.02] hover:translate-y-[-2px] enterprise-card"
              >
                <router-link 
                  :to="`/entreprise/${entreprise.id}/products`"
                  class="block w-full cursor-pointer group"
                  @click="isEnterpriseOpen = false"
                >
                  <div class="flex items-center p-3.5 rounded-xl transition-colors group-hover:bg-purple-50">
                    <!-- Enterprise info section -->
                    <div class="flex items-center gap-3.5 flex-1">
                      <div class="w-12 h-12 rounded-lg bg-white flex items-center justify-center flex-shrink-0 shadow-md transition-all overflow-hidden border border-gray-200 p-1 enterprise-logo-container">
                        <img 
                          v-if="entreprise.logoUrl && entreprise.logoUrl !== '/default-enterprise-logo.png'" 
                          :src="formatImageUrl(entreprise.logoUrl)" 
                          :alt="`${entreprise.name} Logo`"
                          class="w-full h-full object-contain"
                          @error="handleEnterpriseLogoError"
                        />
                        <font-awesome-icon 
                          v-else
                          :icon="['fas', 'store']" 
                          class="text-purple-600 text-xl" 
                        />
                      </div>
                      <div class="min-w-0 flex-1 mr-2">
                        <div class="font-medium text-gray-800 text-[14px] line-clamp-1 mb-0.5 overflow-hidden text-ellipsis group-hover:text-purple-700">{{ entreprise.name }}</div>
                        <div class="text-xs text-gray-500 flex items-center group-hover:text-purple-600">
                          {{ $t('enterprise.viewProducts') }}
                          <font-awesome-icon :icon="['fas', 'arrow-right']" class="ml-1 text-[10px] opacity-0 group-hover:opacity-100 transform translate-x-0 group-hover:translate-x-1 transition-all" />
                        </div>
                      </div>
                    </div>
                  </div>
                </router-link>
                
                <!-- Follow button (outside router-link to prevent navigation) -->
                <div class="absolute top-0 right-0 p-3.5">
                  <button 
                    @click.stop="followEntreprise(entreprise.id)"
                    class="px-4 py-2.5 max-sm:px-2 max-sm:py-2 text-sm max-sm:text-xs font-medium rounded-lg transition-colors whitespace-nowrap flex items-center justify-center gap-2 max-sm:gap-1 min-w-[90px] max-sm:min-w-[70px] shadow-sm flex-shrink-0"
                    :class="isEntrepriseFollowed(entreprise.id) ? 
                      'bg-green-50 text-green-600 border border-green-200 hover:bg-green-100' : 
                      'bg-purple-600 text-white hover:bg-purple-700'"
                  >
                    <font-awesome-icon :icon="isEntrepriseFollowed(entreprise.id) ? ['fas', 'check'] : ['fas', 'plus']" class="text-xs" />
                    {{ isEntrepriseFollowed(entreprise.id) ? $t('enterprise.following') : $t('enterprise.follow') }}
                  </button>
                </div>
              </div>
              <div v-if="filteredEntreprises.length === 0" class="text-center py-6 px-2 text-gray-500">
                <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <font-awesome-icon :icon="['fas', 'search']" class="text-gray-400" />
                </div>
                <p class="text-sm">{{ $t('enterprise.noResults') }}</p>
              </div>
            </div>
          </div>
        </transition>
      </div>
    </div>

    <!-- Mobile Enterprise Dropdown -->
    <transition name="fade-slide">
      <div
        v-if="isEnterpriseOpen && isMobile"
        class="fixed inset-x-0 z-[9999] bg-gradient-to-br from-white to-indigo-50/60 shadow-lg rounded-xl overflow-hidden enterprise-dropdown w-full max-w-[95%] mx-auto px-4"
        style="top: 6.5rem;"
      >
        <div class="bg-gradient-to-r from-indigo-600 to-purple-600 py-3 px-4 -mx-4 shadow-md">
          <div class="flex justify-between items-center">
            <div>
              <h3 class="font-medium text-base flex items-center text-white">
                <font-awesome-icon :icon="['fas', 'building']" class="mr-2" />
                {{ $t('enterprise.title') }}
              </h3>
              <p class="text-xs text-white/80 mt-0.5">{{ $t('enterprise.subtitle') }}</p>
            </div>
            <button @click="closeEnterpriseDropdown" 
                    class="text-white/80 hover:text-white transition-colors p-1.5 rounded-full hover:bg-white/10">
              <font-awesome-icon :icon="['fas', 'times']" />
            </button>
          </div>
        </div>
        <div class="py-3 border-b border-indigo-100/50">
          <div class="relative">
            <input
              v-model="entrepriseSearchQuery"
              type="text"
              :placeholder="$t('enterprise.searchPlaceholder')"
              class="w-full px-3 py-2 bg-gray-50 text-gray-800 placeholder-gray-400 rounded-lg border border-gray-200 focus:outline-none focus:ring-1 focus:ring-purple-300 focus:border-purple-300 transition-all text-sm"
            />
            <font-awesome-icon :icon="['fas', 'search']" class="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          </div>
        </div>
        <div class="py-4 max-h-[60vh] overflow-y-auto hide-scrollbar scrollable-content">
          <div
            v-for="(entreprise, index) in filteredEntreprises"
            :key="index"
            class="mb-3.5 bg-white/90 rounded-xl border border-indigo-100/50 hover:border-purple-200 transition-all duration-200 shadow-sm hover:shadow-md relative transform hover:scale-[1.02] hover:translate-y-[-2px] enterprise-card"
          >
            <router-link 
              :to="`/entreprise/${entreprise.id}/products`"
              class="block w-full cursor-pointer group"
              @click="isEnterpriseOpen = false"
            >
              <div class="flex items-center p-3.5 rounded-xl transition-colors group-hover:bg-purple-50">
                <!-- Enterprise info section -->
                <div class="flex items-center gap-3.5 flex-1">
                  <div class="w-12 h-12 rounded-lg bg-white flex items-center justify-center flex-shrink-0 shadow-md transition-all overflow-hidden border border-gray-200 p-1 enterprise-logo-container">
                    <img 
                      v-if="entreprise.logoUrl && entreprise.logoUrl !== '/default-enterprise-logo.png'" 
                      :src="formatImageUrl(entreprise.logoUrl)" 
                      :alt="`${entreprise.name} Logo`"
                      class="w-full h-full object-contain"
                      @error="handleEnterpriseLogoError"
                    />
                    <font-awesome-icon 
                      v-else
                      :icon="['fas', 'store']" 
                      class="text-purple-600 text-xl" 
                    />
                  </div>
                  <div class="min-w-0 flex-1 mr-2">
                    <div class="font-medium text-gray-800 text-[14px] line-clamp-1 mb-0.5 overflow-hidden text-ellipsis group-hover:text-purple-700">{{ entreprise.name }}</div>
                    <div class="text-xs text-gray-500 flex items-center group-hover:text-purple-600">
                      {{ $t('enterprise.viewProducts') }}
                      <font-awesome-icon :icon="['fas', 'arrow-right']" class="ml-1 text-[10px] opacity-0 group-hover:opacity-100 transform translate-x-0 group-hover:translate-x-1 transition-all" />
                    </div>
                  </div>
                </div>
              </div>
            </router-link>
            
            <!-- Follow button (outside router-link to prevent navigation) -->
            <div class="absolute top-0 right-0 p-3.5">
              <button 
                @click.stop="followEntreprise(entreprise.id)"
                class="px-4 py-2.5 max-sm:px-2 max-sm:py-2 text-sm max-sm:text-xs font-medium rounded-lg transition-colors whitespace-nowrap flex items-center justify-center gap-2 max-sm:gap-1 min-w-[90px] max-sm:min-w-[70px] shadow-sm flex-shrink-0"
                :class="isEntrepriseFollowed(entreprise.id) ? 
                  'bg-green-50 text-green-600 border border-green-200 hover:bg-green-100' : 
                  'bg-purple-600 text-white hover:bg-purple-700'"
              >
                <font-awesome-icon :icon="isEntrepriseFollowed(entreprise.id) ? ['fas', 'check'] : ['fas', 'plus']" class="text-xs" />
                {{ isEntrepriseFollowed(entreprise.id) ? $t('enterprise.following') : $t('enterprise.follow') }}
              </button>
            </div>
          </div>
          <div v-if="filteredEntreprises.length === 0" class="text-center py-8 px-2 text-gray-500">
            <div class="w-14 h-14 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <font-awesome-icon :icon="['fas', 'search']" class="text-gray-400 text-lg" />
            </div>
            <p>{{ $t('enterprise.noResults') }}</p>
          </div>
        </div>
      </div>
    </transition>

    <!-- Sidebar -->
    <transition name="slide">
      <div v-if="isSidebarOpen" 
           class="fixed inset-0 bg-black/40 backdrop-blur-sm z-[99999]"
           @click="closeSidebar">
        <div class="fixed top-0 left-0 w-80 max-sm:w-[85%] h-full bg-gradient-to-br from-indigo-800 via-purple-800 to-fuchsia-800 text-white backdrop-blur-md shadow-2xl transform transition-transform overflow-visible sidebar-mobile" 
             @click.stop>
          <div class="flex justify-between items-center p-5 max-sm:p-4 bg-gradient-to-r from-indigo-800 via-purple-800 to-fuchsia-800 text-white">  <h3 class="font-medium text-lg max-sm:text-base flex items-center text-white">
              <font-awesome-icon :icon="['fas', 'building']" class="mr-2 text-white" />
              Catégories & Domaines
            </h3>
            <button @click="closeSidebar" 
                    class="text-white hover:text-pink-200 transition-colors bg-white/10 p-2 rounded-full hover:bg-white/20 touch-target">
              <font-awesome-icon :icon="['fas', 'times']" />
            </button>
          </div>
          <!-- Main content with scrolling -->
          <div class="h-[calc(100vh-5rem)] overflow-y-auto custom-scrollbar overflow-x-visible">
            <ul class="divide-y divide-indigo-700/30">
              <li
                v-for="domain in domainStore.domains"
                :key="domain.id"
                class="relative group"
                @mouseenter="handleDomainMouseEnter(domain)"
                @mouseleave="handleDomainMouseLeave(domain)"
                @click.stop="isMobile && (selectedDomainId = selectedDomainId === domain.id ? null : domain.id)"
              >
                <div 
                  class="sidebar-domain-item p-4 flex justify-between items-center text-gray-800 cursor-pointer hover:bg-white/10 transition-all duration-150"
                  :data-domain-id="domain.id"
                  @click.stop="navigateToDomain(domain.id, domain.name)"
                >
                  <span class="flex-1 flex items-center" @click.stop="navigateToDomainDirectly(domain.id, domain.name)">
                    <span class="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center mr-3 text-white">
                      <font-awesome-icon :icon="getDomainIcon(domain)" />
                    </span>
                    <span class="font-medium text-white">{{ domain.name }}</span>

                  </span>
                  <span class="bg-white/10 p-1.5 rounded-full text-white">

                    <font-awesome-icon 
                      :icon="['fas', isMobile ? (selectedDomainId === domain.id ? 'chevron-down' : 'chevron-right') : 'chevron-right']" 
                      class="group-hover:text-white transition-all duration-150"
                      @click.stop="isMobile && (selectedDomainId = selectedDomainId === domain.id ? null : domain.id)"
                    />
                  </span>
                </div>

                <!-- Category Dropdown -->
                <div 
                  class="category-dropdown fixed ml-[19rem] bg-gradient-to-br from-indigo-900 via-purple-900 to-fuchsia-900 text-white shadow-xl rounded-xl border border-indigo-500/30 z-[100] w-72 max-md:static max-md:ml-0 max-md:w-full max-md:mt-1 max-md:shadow-none max-md:border-l-2 max-md:border-l-indigo-300 max-md:border-t-0 max-md:border-r-0 max-md:border-b-0 max-md:rounded-none max-md:bg-indigo-900/30"
                  :class="{'active': isMobile && selectedDomainId === domain.id}"
                  :data-domain-id="domain.id"
                >
                  <ul 
                    class="py-2 overflow-y-auto max-h-[65vh] max-md:max-h-[40vh]"
                  >
                    <li
                      v-for="category in domain.categories"
                      :key="category.id"
                      class="px-2 first:pt-1 last:pb-1"
                    >
                      <button
                        @click.stop="navigateToCategory(domain.id, domain.name, category.id, category.name)"
                        class="w-full p-3 text-left text-white hover:bg-white/15 hover:text-pink-300 transition-all duration-150 flex items-center gap-3 group/item rounded-lg"
                      >
                        <span class="w-8 h-8 rounded-full bg-indigo-100/20 flex items-center justify-center text-white group-hover/item:bg-indigo-100/30 transition-colors duration-150">
                          <font-awesome-icon :icon="getCategoryIcon(category)" />
                        </span>
                        <span class="flex-1 font-medium text-white">{{ category.name }}</span>
                        <font-awesome-icon 
                          :icon="['fas', 'arrow-right']" 
                          class="text-indigo-300 opacity-0 group-hover/item:opacity-100 transition-all duration-150"
                          size="sm"
                        />
                      </button>
                    </li>
                  </ul>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </transition>
  </header>

  <!-- Add this at the end of your template, before the closing template tag -->
  <ConfirmDialog
    v-model="showLogoutDialog"
    :title="$t('common.confirmation')"
    :message="$t('confirm.logout')"
    @confirm="confirmLogout"
  />
</template>
<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed, watch, nextTick, provide, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { storeToRefs } from 'pinia'
import { useAuthStore } from '@/stores/authStore'
import { useWishlistStore } from '@/stores/wishlistStore'
import { useCartStore } from '@/stores/cartStore'
import { useDomainStore } from '@/stores/domainStore'
import { useProductStore } from '@/stores/productStore'
import { useEntrepriseStore } from '@/stores/entrepriseStore'
import { useEnterpriseFollowStore } from '@/stores/enterpriseFollowStore'
import { formatImageUrl, filterApi } from '@/services/api'
import { toast } from 'vue3-toastify'
import 'vue3-toastify/dist/index.css'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import LanguageSelector from '@/components/LanguageSelector.vue'
import SearchSuggestion from '@/components/SearchSuggestion.vue'
import NotificationBell from '@/components/NotificationBell.vue'

const authStore = useAuthStore()
const cartStore = useCartStore()
const domainStore = useDomainStore()
const entrepriseStore = useEntrepriseStore()
const enterpriseFollowStore = useEnterpriseFollowStore()
const wishlistStore = useWishlistStore()
const { t, locale } = useI18n()

// Provide enterprise dropdown toggle for other components to use
provide('openEnterpriseDropdown', () => {
  console.log('Navbar: openEnterpriseDropdown provide function called');
  isEnterpriseOpen.value = true;
  document.body.classList.add('dropdown-open');
  isCartOpen.value = false;
  isLoginOpen.value = false;
  console.log('Navbar: dropdown state updated, isEnterpriseOpen =', isEnterpriseOpen.value);
});

const { isAuthenticated, user } = storeToRefs(authStore)

const isCartOpen = ref(false)
const isLoginOpen = ref(false)
const isEnterpriseOpen = ref(false)
const isSidebarOpen = ref(false)
const isMdScreen = ref(window.innerWidth >= 768)
const isMobile = ref(window.innerWidth < 768)
const hoveredDomainId = ref<number | null>(null)
const selectedDomainId = ref<number | null>(null)
const searchQuery = ref('')
const menuItems = ref([
  t('common.menu.categories'), 
  t('common.menu.promotions')
])

// Add computed property for dynamic menu items
const dynamicMenuItems = computed(() => {
  return [
    t('common.menu.categories'), 
    t('common.menu.promotions')
  ];
});

// Add computed property to check if we're on the root page
const isRootPage = computed(() => {
  return route.path === '/' || route.path === '/home';
});

// Add computed property for adding Enterprise menu option on mobile
const displayMenuItems = computed(() => {
  // Include 'Entreprise' menu item for mobile only
  if (isMobile.value) {
    // Only include base menu items (Categories, Promotions)
    const mobileItems = [...dynamicMenuItems.value];
    
    // Add Entreprises as the last item
    mobileItems.push("Entreprises");
    
    return mobileItems;
  }
  return dynamicMenuItems.value;
});

// Define interface for menu item configurations
interface MenuItemConfig {
  path: string;
  query: Record<string, string>;
}

// Create a mapping of menu items to their filter configurations
const menuItemConfigs = ref<Record<string, MenuItemConfig>>({
  "Promotions": { path: '/products', query: { discountedOnly: 'true' } },
});

const router = useRouter()
const route = useRoute()

// Refs for dropdown containers
const userDropdownContainer = ref<HTMLElement | null>(null)
const enterpriseDropdownContainer = ref<HTMLElement | null>(null)
const enterpriseDropdownButton = ref<HTMLElement | null>(null)
const cartDropdownContainer = ref<HTMLElement | null>(null)
const suggestionsContainer = ref<HTMLElement | null>(null)

const cartGalleryRef = ref<HTMLElement | null>(null);

// Resize handling
const handleResize = () => {
  isMdScreen.value = window.innerWidth >= 768
  isMobile.value = window.innerWidth < 768
  
  // Reset hover states on mobile to prevent issues with touch interfaces
  if (isMobile.value) {
    hoveredDomainId.value = null
    
    // On small screens, we want to keep the selected domain visible if sidebar is open
    if (!isSidebarOpen.value) {
      selectedDomainId.value = null
    }
  }
}

// Updated dropdown handling with better click detection and body class management
let dropdownClickHandled = false;

const toggleLoginDropdown = (e: MouseEvent) => {
  e.stopPropagation();
  dropdownClickHandled = true;
  setTimeout(() => { dropdownClickHandled = false; }, 100);
  
  // Toggle dropdown state
  isLoginOpen.value = !isLoginOpen.value;
  
  // Toggle body class
  if (isLoginOpen.value) {
    document.body.classList.add('dropdown-open');
    isCartOpen.value = false;
    isEnterpriseOpen.value = false;
  } else {
    document.body.classList.remove('dropdown-open');
  }
}

const toggleEnterpriseDropdown = (e: MouseEvent) => {
  e.stopPropagation();
  dropdownClickHandled = true;
  setTimeout(() => { dropdownClickHandled = false; }, 100);
  
  // Toggle dropdown state
  if (isEnterpriseOpen.value) {
    // If dropdown is already open, close it
    closeEnterpriseDropdown();
  } else {
    // If dropdown is closed, open it
    isEnterpriseOpen.value = true;
    document.body.classList.add('dropdown-open');
    isCartOpen.value = false;
    isLoginOpen.value = false;
  }
}

const toggleCartDropdown = (e: MouseEvent) => {
  e.stopPropagation();
  dropdownClickHandled = true;
  setTimeout(() => { dropdownClickHandled = false; }, 100);
  
  // Toggle dropdown state
  isCartOpen.value = !isCartOpen.value;
  
  // Toggle body class
  if (isCartOpen.value) {
    document.body.classList.add('dropdown-open');
    isLoginOpen.value = false;
    isEnterpriseOpen.value = false;
  } else {
    document.body.classList.remove('dropdown-open');
  }
}

const closeDropdowns = (e: MouseEvent) => {
  if (dropdownClickHandled) return;
  
  const target = e.target as HTMLElement;
  
  // Login dropdown
  if (isLoginOpen.value && !userDropdownContainer.value?.contains(target)) {
    isLoginOpen.value = false;
    document.body.classList.remove('dropdown-open');
  }
  
  // Enterprise dropdown
  if (isEnterpriseOpen.value && !enterpriseDropdownContainer.value?.contains(target) && 
      !document.querySelector('.enterprise-dropdown')?.contains(target)) {
    closeEnterpriseDropdown();
  }
  
  // Cart dropdown
  if (isCartOpen.value && !cartDropdownContainer.value?.contains(target) &&
      !document.querySelector('.cart-dropdown')?.contains(target)) {
    isCartOpen.value = false;
    document.body.classList.remove('dropdown-open');
  }
}

// Add window scroll listener
const handleScroll = () => {
  if (isLoginOpen.value) isLoginOpen.value = false;
  if (isCartOpen.value) isCartOpen.value = false;
  if (isEnterpriseOpen.value) isEnterpriseOpen.value = false;
}

onMounted(async () => {
  // Fetch domains first to ensure we have data for menu items
  await domainStore.fetchDomains()
  
  // Load entreprises
  await entrepriseStore.fetchEntreprises()
  
  // Check window resize for responsive design
  window.addEventListener('resize', handleResize)
  
  // Add scroll listener to close dropdowns
  window.addEventListener('scroll', handleScroll)
  
  // Add click event listener to close dropdown when click is outside
  document.addEventListener('click', closeDropdowns, true)
  
  // Initialize screen size states
  handleResize()
  
  if (authStore.isAuthenticated) {
    await wishlistStore.fetchWishlist()
  }
  
  // Add navigation guard for scrolling to top
  router.afterEach((to, from) => {
    // Check if paths are different (not just query params)
    const toPath = to.path.split('?')[0];
    const fromPath = from.path.split('?')[0];
    
    if (toPath !== fromPath) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });
  
  // Load followed enterprises if user is authenticated
  if (authStore.isAuthenticated) {
    await enterpriseFollowStore.fetchFollowedEnterprises();
  }
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  window.removeEventListener('scroll', handleScroll)
  document.removeEventListener('click', closeDropdowns, true)
})

const toggleSidebar = (index: number) => {
  const menuItem = displayMenuItems.value[index]
  
  if (index === 0) {
    isSidebarOpen.value = !isSidebarOpen.value
  } else if (menuItem === "Entreprises") {
    // Handle enterprise dropdown
    isEnterpriseOpen.value = !isEnterpriseOpen.value
  } else {
    // Navigate based on the menu item clicked
    const config = menuItemConfigs.value[menuItem]
    
    if (config) {
      router.push(config).then(() => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    } else {
      // Fallback to showing sidebar for unknown menu items
      isSidebarOpen.value = !isSidebarOpen.value
    }
  }
}
const closeSidebar = () => { 
  isSidebarOpen.value = false 
  selectedDomainId.value = null
}

// Define search variables
const searchTimeout = ref<number | null>(null);
const searchSuggestions = ref([]);
const isSearching = ref(false);

// Debounced search function
const debouncedSearch = async () => {
  console.log('debouncedSearch called with:', searchQuery.value);
  // If search input is empty, clear suggestions
  if (!searchQuery.value || searchQuery.value.length < 2) {
    searchSuggestions.value = [];
    return;
  }
  
  // Clear previous timeout
  if (searchTimeout.value) {
    clearTimeout(searchTimeout.value);
  }
  
  // Set a new timeout to fetch suggestions
  searchTimeout.value = setTimeout(async () => {
    isSearching.value = true;
    try {
      console.log('Fetching search suggestions for:', searchQuery.value);
      const response = await filterApi.getSearchSuggestions(searchQuery.value);
      console.log('Search suggestions received:', response.data);
      
      // Check if response.data is an object with a 'values' property (which is an array)
      if (response.data && response.data.$values) {
        searchSuggestions.value = response.data.$values;
      } else if (Array.isArray(response.data)) {
        searchSuggestions.value = response.data;
      } else {
        console.error('Unexpected response format:', response.data);
        searchSuggestions.value = [];
      }
    } catch (error) {
      console.error('Error fetching search suggestions:', error);
      searchSuggestions.value = [];
    } finally {
      isSearching.value = false;
    }
  }, 300); // 300ms debounce time
};

// Handle search button click or Enter key press
const handleSearch = () => {
  if (searchQuery.value.trim() === '') return;
  
  // Clear suggestions
  searchSuggestions.value = [];
  
  // Navigate to search results page
  router.push({
    path: '/products',
    query: { search: searchQuery.value }
  });
};

// Handle suggestion selection
const handleSuggestionSelect = (suggestion) => {
  console.log('Selected suggestion:', suggestion);
  searchQuery.value = suggestion.name;
  searchSuggestions.value = [];
  
  // Navigate to product page
  const productId = suggestion.id;
  console.log('Product ID from suggestion:', productId);
  
  // Clear search UI
  isSearching.value = false;
  if (searchTimeout.value) {
    clearTimeout(searchTimeout.value);
    searchTimeout.value = null;
  }
  
  // Create slug from product name
  const slug = suggestion.name 
    ? suggestion.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
    : 'product';
  
  // Navigate to the product using the correct URL format: /product/slug-id
  console.log(`Navigating to product: /product/${slug}-${productId}`);
  router.push(`/product/${slug}-${productId}`);
};

// Keyboard navigation for suggestions
let highlightedIndex = -1;

const highlightNextSuggestion = () => {
  if (searchSuggestions.value.length === 0) return;
  highlightedIndex = (highlightedIndex + 1) % searchSuggestions.value.length;
  // You would typically add a class to highlight the suggestion in the UI
};

const highlightPreviousSuggestion = () => {
  if (searchSuggestions.value.length === 0) return;
  highlightedIndex = highlightedIndex <= 0 ? searchSuggestions.value.length - 1 : highlightedIndex - 1;
  // You would typically add a class to highlight the suggestion in the UI
};

// Clear suggestions and reset highlight
const clearSuggestions = () => {
  searchSuggestions.value = [];
  highlightedIndex = -1;
};

// Handle clicks outside of the suggestions dropdown to close it
const handleBlur = (event) => {
  // Use a small delay to allow click events on suggestions to complete
  setTimeout(() => {
    clearSuggestions();
  }, 200);
};

// Handle checkout button click with proper cart initialization
const goToCheckout = async () => {
  try {
    isCartOpen.value = false;
    
    // Check if user is authenticated
    if (!authStore.isAuthenticated) {
      // If not authenticated, redirect to login with return URL
      router.push({ path: '/login', query: { returnUrl: '/panier' } });
      return;
    }
    
    // Check if user is admin or enterprise admin - show longer notification
    if (authStore.user?.role === 'Admin' || authStore.user?.role === 'EntrepriseAdmin') {
      toast.info(authStore.user.role === 'Admin' ? 
        t('toast.adminCannotOrder') : 
        t('toast.enterpriseAdminCannotOrder'), {
        position: "top-center",
        autoClose: 8000, // Even longer duration (8 seconds)
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true
      });
      // Do not redirect admin/enterprise admin users to /panier
      return;
    }
    
    // For authenticated users, ensure the cart is properly initialized
    await cartStore.ensureUserCart();
      
    // If we have local cart items but no server cart items, try to merge them
    if (cartStore.cartItems.length > 0 && !cartStore.cartId) {
      console.log('Attempting to merge cart before checkout');
      await cartStore.mergeCartsAfterLogin();
    }
      
    // Fetch cart items to ensure we have the latest data
    await cartStore.fetchCartItems();
    
    // Navigate to checkout page
    router.push('/panier');
  } catch (error) {
    console.error('Error preparing cart for checkout:', error);
    // Navigate anyway as fallback
    router.push('/panier');
  }
};

// Close suggestions dropdown when clicking outside
onMounted(() => {
  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement;
    if (suggestionsContainer.value && !suggestionsContainer.value.contains(target)) {
      clearSuggestions();
    }
  });
});

onUnmounted(() => {
  document.removeEventListener('click', () => {});
  if (searchTimeout.value) {
    clearTimeout(searchTimeout.value);
  }
});

const updateCartQuantity = async (item: any, newQuantity: number) => {
  if (newQuantity < 1) return
  try {
    await cartStore.updateCartItem(item.cartItemId, newQuantity)
  } catch {
    toast.error('Erreur lors de la mise à jour du panier')
  }
}

const handleImageError = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.src = '/default-product.jpg'
}

const handlePromotionImageError = (event: Event) => {
  const img = event.target as HTMLImageElement
  img.style.display = 'none'
}

const navigateToDomain = (domainId: number, domainName: string) => {
  // Toggle selectedDomainId when clicking on a domain
  selectedDomainId.value = selectedDomainId.value === domainId ? null : domainId
  
  // On mobile, just toggle the category display without navigation
  if (isMobile.value) {
    return;
  }
  
  // Navigate using query parameters for consistent approach
  router.push({ 
    path: '/products', 
    query: { 
      domain: domainId.toString(),
      domainName: domainName
    } 
  }).then(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  
  // Keep sidebar open to allow category selection
  // Don't close sidebar here to allow category selection
}

const navigateToCategory = (domainId: number, domainName: string, categoryId: number, categoryName: string) => {
  // Navigate using query parameters for consistent approach
  router.push({
    path: '/products',
    query: { 
      domain: domainId.toString(),
      domainName: domainName,
      category: categoryId.toString(),
      categoryName: categoryName
    }
  }).then(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  
  // Reset selected domain
  selectedDomainId.value = null
  closeSidebar()
}

// For direct navigation even in mobile view
const navigateToDomainDirectly = (domainId: number, domainName: string) => {
  // Navigate using query parameters for consistent approach
  router.push({ 
    path: '/products', 
    query: { 
      domain: domainId.toString(),
      domainName: domainName
    } 
  }).then(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  
  // Close sidebar after direct navigation on mobile
  if (isMobile.value) {
    closeSidebar();
  }
}

// Helper functions to convert between IDs and slugs
const getDomainSlug = (id: number, name: string): string => {
  // Generate slug from the name
  return name.toLowerCase().replace(/\s+/g, '-').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

const getCategorySlug = (id: number, name: string): string => {
  // Generate slug from the name
  return name.toLowerCase().replace(/\s+/g, '-').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

// Domain and category icon functions
const getDomainIcon = (domain: any) => {
  if (typeof domain === 'object' && domain !== null) {
    if (domain.iconName) {
      return ['fas', domain.iconName];
    }
    
    // If no iconName in the object, look it up in domainStore by ID
    if (domain.id) {
      const domainFromStore = domainStore.domains.find(d => d.id === domain.id);
      if (domainFromStore?.iconName) {
        return ['fas', domainFromStore.iconName];
      }
    }
    
    return getFallbackDomainIcon(domain.name || '');
  }
  
  // If domain is just an ID number
  if (typeof domain === 'number') {
    const domainFromStore = domainStore.domains.find(d => d.id === domain);
    if (domainFromStore?.iconName) {
      return ['fas', domainFromStore.iconName];
    }
  }
  
  // If domain is a string name, try to find it in domainStore
  if (typeof domain === 'string') {
    const domainObj = domainStore.domains.find(d => d.name.toLowerCase() === domain.toLowerCase());
    if (domainObj && domainObj.iconName) {
      return ['fas', domainObj.iconName];
    }
  }
  
  return getFallbackDomainIcon(domain || '');
}

const getFallbackDomainIcon = (name: string) => {
  if (typeof name !== 'string') return ['fas', 'store'];
  
  name = name.toLowerCase()
  if (name.includes('électronique') || name.includes('electronic')) return ['fas', 'tv']
  if (name.includes('informatique') || name.includes('computer')) return ['fas', 'laptop']
  if (name.includes('téléphonie') || name.includes('phone')) return ['fas', 'mobile-alt']
  if (name.includes('gaming') || name.includes('jeu')) return ['fas', 'gamepad']
  if (name.includes('photo') || name.includes('caméra')) return ['fas', 'camera']
  if (name.includes('audio') || name.includes('son') || name.includes('sound')) return ['fas', 'headphones']
  if (name.includes('accessoire') || name.includes('accessory')) return ['fas', 'plug']
  
  if (name.includes('maison') || name.includes('home')) return ['fas', 'home']
  if (name.includes('jardin') || name.includes('garden')) return ['fas', 'leaf']
  if (name.includes('meuble') || name.includes('furniture')) return ['fas', 'couch']
  if (name.includes('décoration') || name.includes('decoration') || name.includes('decor')) return ['fas', 'paint-roller']
  if (name.includes('cuisine') || name.includes('kitchen')) return ['fas', 'utensils']
  if (name.includes('salle de bain') || name.includes('bathroom')) return ['fas', 'bath']
  if (name.includes('bricolage') || name.includes('tool') || name.includes('hardware')) return ['fas', 'tools']
  if (name.includes('éclairage') || name.includes('lighting')) return ['fas', 'lightbulb']
  
  if (name.includes('mode') || name.includes('fashion')) return ['fas', 'tshirt']
  if (name.includes('beauté') || name.includes('beauty')) return ['fas', 'smile']
  if (name.includes('bijou') || name.includes('jewelry')) return ['fas', 'gem']
  if (name.includes('parfum') || name.includes('fragrance')) return ['fas', 'spray-can']
  if (name.includes('coiffure') || name.includes('hairstyle') || name.includes('hair')) return ['fas', 'cut']
  if (name.includes('accessoire') || name.includes('accessory')) return ['fas', 'shopping-bag']
  
  if (name.includes('sport')) return ['fas', 'running']
  if (name.includes('loisir') || name.includes('leisure')) return ['fas', 'futbol']
  if (name.includes('fitness') || name.includes('musculation')) return ['fas', 'dumbbell']
  if (name.includes('camping') || name.includes('outdoor')) return ['fas', 'leaf']
  
  if (name.includes('auto') || name.includes('voiture') || name.includes('car')) return ['fas', 'car']
  if (name.includes('moto') || name.includes('motorcycle')) return ['fas', 'motorcycle']
  if (name.includes('vélo') || name.includes('bicycle')) return ['fas', 'bicycle']
  if (name.includes('transport')) return ['fas', 'truck']
  
  if (name.includes('enfant') || name.includes('bébé') || name.includes('kids') || name.includes('baby')) return ['fas', 'baby-carriage']
  if (name.includes('jouet') || name.includes('toy')) return ['fas', 'baby']
  
  if (name.includes('alimentation') || name.includes('food') || name.includes('épicerie') || name.includes('grocery')) return ['fas', 'apple-alt']
  if (name.includes('boisson') || name.includes('beverage') || name.includes('drink')) return ['fas', 'wine-glass']
  
  if (name.includes('animal') || name.includes('animalerie') || name.includes('pet')) return ['fas', 'dog']
  
  if (name.includes('livre') || name.includes('book')) return ['fas', 'book']
  if (name.includes('film') || name.includes('movie')) return ['fas', 'video']
  if (name.includes('musique') || name.includes('music')) return ['fas', 'music']
  
  if (name.includes('santé') || name.includes('health')) return ['fas', 'clinic-medical']
  if (name.includes('pharmacie') || name.includes('pharmacy')) return ['fas', 'prescription-bottle-alt']
  
  if (name.includes('bureau') || name.includes('office')) return ['fas', 'briefcase']
  if (name.includes('papeterie') || name.includes('stationery')) return ['fas', 'envelope']
  
  if (name.includes('voyage') || name.includes('travel')) return ['fas', 'suitcase']
  if (name.includes('valise') || name.includes('luggage')) return ['fas', 'luggage-cart']
  
  if (name.includes('art') || name.includes('culture')) return ['fas', 'palette']
  if (name.includes('instrument') || name.includes('music')) return ['fas', 'guitar']
  
  if (name.includes('été') || name.includes('summer')) return ['fas', 'sun']
  if (name.includes('hiver') || name.includes('winter')) return ['fas', 'snowflake']
  if (name.includes('pluie') || name.includes('rain')) return ['fas', 'umbrella']
  
  if (name.includes('cadeau') || name.includes('gift')) return ['fas', 'gift']
  if (name.includes('fête') || name.includes('celebration') || name.includes('party')) return ['fas', 'birthday-cake']
  
  return ['fas', 'store']
}

const getCategoryIcon = (category: any) => {
  if (typeof category === 'object' && category !== null) {
    if (category.iconName) {
      return ['fas', category.iconName];
    }
    
    // If no iconName but we have domainId and categoryId, look it up
    if (category.domainId && category.id) {
      const domain = domainStore.domains.find(d => d.id === category.domainId);
      if (domain) {
        const categoryFromDomain = domain.categories.find(c => c.id === category.id);
        if (categoryFromDomain?.iconName) {
          return ['fas', categoryFromDomain.iconName];
        }
      }
    }
    
    return getFallbackCategoryIcon(category.name || '');
  }
  
  // If category is just an ID number and we know the domain
  if (typeof category === 'number' && category > 0) {
    // Try to find in all domains
    for (const domain of domainStore.domains) {
      const categoryFromDomain = domain.categories.find(c => c.id === category);
      if (categoryFromDomain?.iconName) {
        return ['fas', categoryFromDomain.iconName];
      }
    }
  }
  
  return getFallbackCategoryIcon(category || '');
}

const getFallbackCategoryIcon = (name: string) => {
  if (typeof name !== 'string') return ['fas', 'tag'];
  
  name = name.toLowerCase()
  
  if (name.includes('ordinateur') || name.includes('pc') || name.includes('laptop')) return ['fas', 'laptop']
  if (name.includes('téléphone') || name.includes('smartphone') || name.includes('mobile')) return ['fas', 'mobile-alt']
  if (name.includes('tablette') || name.includes('ipad') || name.includes('tablet')) return ['fas', 'tablet-alt']
  if (name.includes('accessoire') || name.includes('accessory')) return ['fas', 'headphones']
  if (name.includes('tv') || name.includes('télé') || name.includes('television')) return ['fas', 'tv']
  if (name.includes('console') || name.includes('jeu vidéo') || name.includes('gaming')) return ['fas', 'gamepad']
  if (name.includes('appareil photo') || name.includes('caméra') || name.includes('camera')) return ['fas', 'camera']
  if (name.includes('imprimante') || name.includes('printer')) return ['fas', 'print']
  if (name.includes('moniteur') || name.includes('écran') || name.includes('screen')) return ['fas', 'desktop']
  if (name.includes('clavier') || name.includes('keyboard')) return ['fas', 'keyboard']
  if (name.includes('souris') || name.includes('mouse')) return ['fas', 'mouse']
  if (name.includes('stockage') || name.includes('disque') || name.includes('storage') || name.includes('disk')) return ['fas', 'hdd']
  if (name.includes('ram') || name.includes('mémoire') || name.includes('memory')) return ['fas', 'memory']
  if (name.includes('serveur') || name.includes('server')) return ['fas', 'server']
  if (name.includes('carte mémoire') || name.includes('sd') || name.includes('memory card')) return ['fas', 'sd-card']
  if (name.includes('batterie') || name.includes('battery')) return ['fas', 'battery-full']
  if (name.includes('réseau') || name.includes('network')) return ['fas', 'network-wired']
  if (name.includes('wifi') || name.includes('routeur') || name.includes('router')) return ['fas', 'wifi']
  if (name.includes('microchip') || name.includes('puce') || name.includes('chip')) return ['fas', 'microchip']
  if (name.includes('chargeur') || name.includes('charger')) return ['fas', 'charging-station']
  if (name.includes('audio') || name.includes('son') || name.includes('sound')) return ['fas', 'headphones']
  if (name.includes('enceinte') || name.includes('speaker')) return ['fas', 'volume-up']
  
  if (name.includes('meuble') || name.includes('furniture')) return ['fas', 'couch']
  if (name.includes('cuisine') || name.includes('kitchen')) return ['fas', 'utensils']
  if (name.includes('jardin') || name.includes('garden') || name.includes('plante') || name.includes('plant')) return ['fas', 'seedling']
  if (name.includes('salle de bain') || name.includes('bathroom')) return ['fas', 'bath']
  if (name.includes('lit') || name.includes('matelas') || name.includes('bed')) return ['fas', 'bed']
  if (name.includes('porte') || name.includes('door')) return ['fas', 'door-open']
  if (name.includes('éclairage') || name.includes('ampoule') || name.includes('light')) return ['fas', 'lightbulb']
  if (name.includes('outil') || name.includes('tool')) return ['fas', 'tools']
  if (name.includes('marteau') || name.includes('hammer')) return ['fas', 'hammer']
  if (name.includes('peinture') || name.includes('paint')) return ['fas', 'paint-roller']
  if (name.includes('mesure') || name.includes('ruler')) return ['fas', 'ruler']
  if (name.includes('savon') || name.includes('soap')) return ['fas', 'soap']
  if (name.includes('toilette') || name.includes('wc')) return ['fas', 'toilet']
  if (name.includes('douche') || name.includes('shower')) return ['fas', 'shower']
  if (name.includes('chaise') || name.includes('chair')) return ['fas', 'chair']
  if (name.includes('table')) return ['fas', 'table']
  if (name.includes('café') || name.includes('coffee')) return ['fas', 'coffee']
  if (name.includes('électroménager') || name.includes('appliance')) return ['fas', 'plug']
  if (name.includes('horloge') || name.includes('montre') || name.includes('clock')) return ['fas', 'clock']
  if (name.includes('décoration') || name.includes('decoration') || name.includes('decor')) return ['fas', 'paint-roller']
  if (name.includes('vaisselle') || name.includes('dishes')) return ['fas', 'utensils']
  if (name.includes('eau') || name.includes('water')) return ['fas', 'tint']
  
  if (name.includes('vêtement') || name.includes('clothing')) return ['fas', 'shirt']
  if (name.includes('chaussure') || name.includes('shoes')) return ['fas', 'shoe-prints']
  if (name.includes('bijou') || name.includes('jewelry')) return ['fas', 'gem']
  if (name.includes('parfum') || name.includes('cosmétique') || name.includes('cosmetic')) return ['fas', 'spray-can']
  if (name.includes('lunette') || name.includes('glasses')) return ['fas', 'glasses']
  if (name.includes('chapeau') || name.includes('hat')) return ['fas', 'hat-wizard']
  if (name.includes('chaussette') || name.includes('socks')) return ['fas', 'socks']
  if (name.includes('écharpe') || name.includes('scarf')) return ['fas', 'tshirt']
  if (name.includes('gant') || name.includes('mitten') || name.includes('glove')) return ['fas', 'mitten']
  if (name.includes('montre') || name.includes('watch')) return ['fas', 'clock']
  if (name.includes('bague') || name.includes('ring')) return ['fas', 'ring']
  if (name.includes('cheveux') || name.includes('coiffure') || name.includes('hair')) return ['fas', 'cut']
  if (name.includes('maquillage') || name.includes('makeup')) return ['fas', 'smile']
  if (name.includes('sac') || name.includes('bag') || name.includes('handbag')) return ['fas', 'shopping-bag']
  if (name.includes('ceinture') || name.includes('belt')) return ['fas', 'tshirt']
  if (name.includes('costume') || name.includes('suit')) return ['fas', 'tshirt']
  if (name.includes('robe') || name.includes('dress')) return ['fas', 'tshirt']
  
  if (name.includes('sport')) return ['fas', 'running']
  if (name.includes('football') || name.includes('soccer')) return ['fas', 'futbol']
  if (name.includes('musculation') || name.includes('fitness')) return ['fas', 'dumbbell']
  if (name.includes('livre') || name.includes('book')) return ['fas', 'book']
  if (name.includes('musique') || name.includes('music')) return ['fas', 'music']
  if (name.includes('film') || name.includes('movie') || name.includes('video')) return ['fas', 'video']
  if (name.includes('jeu de société') || name.includes('board game')) return ['fas', 'chess']
  if (name.includes('camping') || name.includes('outdoor')) return ['fas', 'leaf']
  if (name.includes('piscine') || name.includes('swimming')) return ['fas', 'tint']
  if (name.includes('instrument') || name.includes('guitare')) return ['fas', 'guitar']
  if (name.includes('drum') || name.includes('batterie')) return ['fas', 'drum']
  if (name.includes('théâtre') || name.includes('theater')) return ['fas', 'theater-masks']
  
  if (name.includes('moto') || name.includes('motorcycle')) return ['fas', 'motorcycle']
  if (name.includes('vélo') || name.includes('bicycle')) return ['fas', 'bicycle']
  if (name.includes('auto') || name.includes('voiture') || name.includes('car')) return ['fas', 'car']
  if (name.includes('valise') || name.includes('luggage')) return ['fas', 'suitcase']
  
  if (name.includes('pièce détachée') || name.includes('spare part')) return ['fas', 'cogs']
  if (name.includes('pneu') || name.includes('tire')) return ['fas', 'car']
  
  if (name.includes('jouet') || name.includes('toy')) return ['fas', 'baby']
  if (name.includes('bébé') || name.includes('baby')) return ['fas', 'baby-carriage']
  if (name.includes('couche') || name.includes('diaper')) return ['fas', 'baby']
  if (name.includes('lait') || name.includes('milk')) return ['fas', 'baby-carriage']
  
  if (name.includes('école') || name.includes('school') || name.includes('education')) return ['fas', 'graduation-cap']
  if (name.includes('bureau') || name.includes('office')) return ['fas', 'briefcase']
  if (name.includes('calculatrice') || name.includes('calculator')) return ['fas', 'calculator']
  
  if (name.includes('alimentaire') || name.includes('nourriture') || name.includes('food')) return ['fas', 'apple-alt']
  if (name.includes('poisson') || name.includes('fish')) return ['fas', 'fish']
  if (name.includes('gâteau') || name.includes('cake')) return ['fas', 'birthday-cake']
  if (name.includes('vin') || name.includes('boisson') || name.includes('wine') || name.includes('drink')) return ['fas', 'wine-glass']
  if (name.includes('pizza')) return ['fas', 'pizza-slice']
  if (name.includes('fruit')) return ['fas', 'apple-alt']
  if (name.includes('pain') || name.includes('bread')) return ['fas', 'apple-alt']
  if (name.includes('légume') || name.includes('vegetable')) return ['fas', 'carrot']
  
  if (name.includes('chien') || name.includes('dog')) return ['fas', 'dog']
  if (name.includes('chat') || name.includes('cat')) return ['fas', 'cat']
  if (name.includes('poisson') || name.includes('aquarium') || name.includes('fish')) return ['fas', 'fish']
  if (name.includes('oiseau') || name.includes('bird')) return ['fas', 'feather']
  if (name.includes('nourriture pour animaux') || name.includes('pet food')) return ['fas', 'bone']
  
  if (name.includes('business') || name.includes('entreprise')) return ['fas', 'briefcase']
  if (name.includes('finance') || name.includes('accounting')) return ['fas', 'chart-line']
  if (name.includes('argent') || name.includes('money')) return ['fas', 'money-bill']
  
  if (name.includes('cadeau') || name.includes('gift')) return ['fas', 'gift']
  if (name.includes('fête') || name.includes('celebration') || name.includes('party')) return ['fas', 'birthday-cake']
  if (name.includes('mariage') || name.includes('wedding')) return ['fas', 'ring']
  
  if (name.includes('emballage') || name.includes('packaging')) return ['fas', 'box-open']
  if (name.includes('boîte') || name.includes('box')) return ['fas', 'box']
  if (name.includes('sécurité') || name.includes('security')) return ['fas', 'shield-alt']
  if (name.includes('livraison') || name.includes('delivery')) return ['fas', 'truck']
  
  return ['fas', 'tag']
}

const handleDomainMouseEnter = (domain: any) => {
  hoveredDomainId.value = domain.id;
  // Get the domain element position for better dropdown placement
  // Reduced timeout to make it more responsive
  setTimeout(() => {
    const domainElements = document.querySelectorAll('.sidebar-domain-item');
    domainElements.forEach((el, index) => {
      if (index === domain.id - 1 || el.getAttribute('data-domain-id') == domain.id) {
        const rect = el.getBoundingClientRect();
        const dropdowns = document.querySelectorAll('.category-dropdown');
        dropdowns.forEach(dropdown => {
          if (dropdown.getAttribute('data-domain-id') == domain.id) {
            (dropdown as HTMLElement).style.top = `${rect.top}px`;
          }
        });
      }
    });
  }, 5);
}

const handleDomainMouseLeave = (domain: any) => {
  hoveredDomainId.value = null;
}

const showLogoutDialog = ref(false);

const logout = () => {
  showLogoutDialog.value = true;
}

const confirmLogout = () => {
  authStore.logout();
  isLoginOpen.value = false;
}

const entrepriseSearchQuery = ref('');

const filteredEntreprises = computed(() => {
  return entrepriseStore.entreprises.filter(entreprise => 
    entreprise.name.toLowerCase().includes(entrepriseSearchQuery.value.toLowerCase())
  );
});

const getMenuItemIcon = (item: string) => {
  switch (item) {
    case 'Tous nos rayons':
      return ['fas', 'bars'];
    case 'Promotions':
      return ['fas', 'tags'];
    case 'Entreprise':
      return ['fas', 'building'];
    default:
      // Look up the domain by name
      const domain = domainStore.domains.find(d => d.name === item);
      if (domain) {
        return getDomainIcon(domain);
      }
      // Fallback if no matching domain found
      return ['fas', 'tag'];
  }
};

const getMenuItemIconColor = (item: string) => {
  // Get a deterministic color based on the item name
  const colors = [
    'text-blue-300', 'text-purple-300', 'text-indigo-300', 
    'text-cyan-300', 'text-pink-300', 'text-green-300',
    'text-red-300', 'text-orange-300', 'text-yellow-300',
    'text-teal-300', 'text-emerald-300', 'text-rose-300'
  ];
  
  switch (item) {
    case 'Tous nos rayons':
      return 'text-white';
    case 'Promotions':
      return 'text-pink-300';
    case 'Entreprise':
      return 'text-yellow-300';
    default:
      // Get a consistent color based on the string's hash
      const hash = item.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      return colors[hash % colors.length];
  }
};

// Gallery scroll functions
const scrollGalleryLeft = () => {
  const gallery = document.getElementById('cartGallery');
  if (gallery) {
    // Get card width plus margin (width + space-x-2 = width + 8px)
    const cardWidth = isMobile.value ? 138 : 158; // 130px/150px width + 8px margin
    gallery.scrollLeft -= cardWidth;
  }
};

const scrollGalleryRight = () => {
  const gallery = document.getElementById('cartGallery');
  if (gallery) {
    // Get card width plus margin (width + space-x-2 = width + 8px)
    const cardWidth = isMobile.value ? 138 : 158; // 130px/150px width + 8px margin
    gallery.scrollLeft += cardWidth;
  }
};

// Handle mouse wheel for horizontal scrolling - one product at a time
const handleMouseWheel = (event: WheelEvent) => {
  event.preventDefault();
  const gallery = document.getElementById('cartGallery');
  if (gallery) {
    // Get card width plus margin (width + space-x-2 = width + 8px)
    const cardWidth = isMobile.value ? 138 : 158; // 130px/150px width + 8px margin
    
    // Determine direction and scroll exactly one card
    if (Math.abs(event.deltaY) > 0) {
      const direction = event.deltaY > 0 ? 1 : -1;
      gallery.scrollLeft += cardWidth * direction;
    }
  }
};

const goToEntrepriseProducts = (entrepriseId: number) => {
  // Navigate to enterprise's products page
  router.push({ path: `/entreprise/${entrepriseId}/products` });
  
  // Close the dropdown
  isEnterpriseOpen.value = false;
};

const followEntreprise = async (entrepriseId: number) => {
  // Check if user is authenticated
  if (!authStore.isAuthenticated) {
    // Redirect to login page with return URL
    router.push({ 
      path: '/login', 
      query: { returnUrl: `/entreprise/${entrepriseId}/products` }
    });
    isEnterpriseOpen.value = false;
    return;
  }
  
  try {
    // Convert to string as the API expects string IDs
    const enterpriseIdStr = entrepriseId.toString();
    
    // If the enterprise is already followed, unfollow it
    if (isEntrepriseFollowed(entrepriseId)) {
      await enterpriseFollowStore.unfollowEnterprise(enterpriseIdStr);
      // Toast notifications are already shown in the store
    } else {
      await enterpriseFollowStore.followEnterprise(enterpriseIdStr);
      // Toast notifications are already shown in the store
    }
    
    // Fetch the updated list of followed enterprises
    await enterpriseFollowStore.fetchFollowedEnterprises();
    
  } catch (error) {
    console.error('Error following/unfollowing entreprise:', error);
    // Error messages are handled in the store
  }
};

const isEntrepriseFollowed = (entrepriseId: number) => {
  // Convert to string for comparison with API data
  const enterpriseIdStr = entrepriseId.toString();
  
  // Use the computed getter from the follow store
  return enterpriseFollowStore.isFollowingEnterprise(enterpriseIdStr);
};

const scrollToProducts = () => {
  // Find the product list element
  const productsElement = document.getElementById('products');
  
  if (productsElement) {
    // If we're on a page with the product list, scroll to it smoothly
    productsElement.scrollIntoView({ 
      behavior: 'smooth',
      block: 'start'
    });
  } else {
    // If we're not on a page with products, navigate to the products page
    // and then scroll after the page loads
    router.push('/products').then(() => {
      // Wait for the page to render
      setTimeout(() => {
        const productsElement = document.getElementById('products');
        if (productsElement) {
          productsElement.scrollIntoView({ 
            behavior: 'smooth',
            block: 'start'
          });
        }
      }, 500); // Give the page time to render
    });
  }
};

// Add formatted import for the logo images
const handleEnterpriseLogoError = (event) => {
  const img = event.target;
  const container = img.closest('.enterprise-logo-container');
  
  // Hide the image
  img.style.display = 'none';
  
  // Add a placeholder store icon
  if (container && !container.querySelector('svg')) {
    const icon = document.createElement('span');
    icon.innerHTML = '<svg class="svg-inline--fa fa-store text-purple-600 text-xl" aria-hidden="true" focusable="false" data-prefix="fas" data-icon="store" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512"><path fill="currentColor" d="M575.8 255.5c0 18-15 32.1-32 32.1h-32l.7 160.2c0 2.7-.2 5.4-.5 8.1V472c0 22.1-17.9 40-40 40H456c-1.1 0-2.2 0-3.3-.1c-1.4 .1-2.8 .1-4.2 .1H416 392c-22.1 0-40-17.9-40-40V448 384c0-17.7-14.3-32-32-32H256c-17.7 0-32 14.3-32 32v64 24c0 22.1-17.9 40-40 40H160 128.1c-1.5 0-3-.1-4.5-.2c-1.2 .1-2.4 .2-3.6 .2H104c-22.1 0-40-17.9-40-40V360c0-.9 0-1.9 .1-2.8V287.6H32c-18 0-32-14-32-32.1c0-9 3-17 10-24L266.4 8c7-7 15-8 22-8s15 2 21 7L564.8 231.5c8 7 12 15 11 24z"></path></svg>';
    container.appendChild(icon);
  }
};

// Watch for route changes to detect when to open the enterprises dropdown
watch(() => route.query, (newQuery) => {
  if (newQuery.openEnterprisesDropdown === 'true') {
    isEnterpriseOpen.value = true;
    document.body.classList.add('dropdown-open');
    console.log('Detected openEnterprisesDropdown query param, opening dropdown');
  } else if (!newQuery.openEnterprisesDropdown && isEnterpriseOpen.value) {
    // If the parameter is removed and dropdown is open, close it
    closeEnterpriseDropdown();
    console.log('Parameter removed, closing dropdown');
  }
}, { immediate: true });

// Add this method after the toggleEnterpriseDropdown method
const closeEnterpriseDropdown = () => {
  isEnterpriseOpen.value = false;
  document.body.classList.remove('dropdown-open');
  
  // Remove the URL parameter when dropdown is closed
  if (route.query.openEnterprisesDropdown) {
    const newQuery = { ...route.query };
    delete newQuery.openEnterprisesDropdown;
    router.replace({ query: newQuery });
  }
};

// Add the handler for wishlist click
const handleWishlistClick = () => {
  if (!authStore.isAuthenticated) {
    toast.info(t('products.loginRequiredForWishlist') || 'Please login to use the wishlist feature', {
      autoClose: 3000, // Longer duration (3 seconds)
      position: toast.POSITION.TOP_CENTER,
      theme: 'colored'
    } as any); // Use type assertion to avoid linter errors
    return;
  }

  if (authStore.isRestrictedFromPurchasing) {
    toast.error(t('products.restrictedFromWishlist'), {
      autoClose: 3000,
      position: toast.POSITION.TOP_CENTER,
      theme: 'colored'
    });
    return;
  }

  // User is authenticated and not restricted, proceed to wishlist page
  router.push('/wishlist');
};
</script>

<style scoped>
/* Animations */
.animate-fadeIn {
  animation: fadeIn 0.5s ease-in-out;
}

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

/* Wiggle animation for enterprises button */
@keyframes wiggle {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(3deg); }
  50% { transform: rotate(0deg); }
  75% { transform: rotate(-3deg); }
}

/* Float animations for background elements */
.animate-float {
  animation: float 15s ease-in-out infinite;
}

.animate-float-delay {
  animation: float 18s ease-in-out 2s infinite;
}

@keyframes float {
  0%, 100% { transform: translate(0, 0) rotate(0deg); }
  25% { transform: translate(10px, -15px) rotate(2deg); }
  50% { transform: translate(20px, 10px) rotate(-1deg); }
  75% { transform: translate(-5px, 15px) rotate(1deg); }
}

/* Dropdown styles */
.login-dropdown, .cart-dropdown, .enterprise-dropdown {
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  margin-top: 0.5rem;
  z-index: 9999;
  position: fixed;
  right: 1rem;
  top: 4.5rem;
  transform: none;
  /* These properties help break out of parent constraints */
  isolation: isolate;
  overflow: visible;
  left: auto;
  max-width: calc(100vw - 2rem);
}

/* Mobile-specific dropdown adjustments */
@media (max-width: 767px) {
  .login-dropdown, .cart-dropdown, .enterprise-dropdown {
    right: 0.5rem;
    left: 0.5rem;
    width: auto;
    max-width: calc(100vw - 1rem);
  }
  
  .cart-dropdown {
    width: 100%;
    max-width: calc(100vw - 1rem);
  }
}

/* Dropdown animations */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

/* Dropdown container positioning */
.dropdown-container {
  position: relative;
  z-index: 50;
}

/* Ensure dropdowns stay on top of other content */
.dropdown-parent {
  position: relative;
  overflow: visible;
  z-index: 1000;
}

/* Prevent scrolling when dropdowns are open */
.dropdown-open {
  overflow: hidden !important;
  position: fixed;
  width: 100%;
}

/* Glass morphism effect for dropdowns */
.login-dropdown, .cart-dropdown, .enterprise-dropdown {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

/* Improved shadow for better depth */
.login-dropdown, .cart-dropdown, .enterprise-dropdown {
  box-shadow: 
    0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06),
    0 10px 15px -3px rgba(0, 0, 0, 0.1),
    0 4px 6px -2px rgba(0, 0, 0, 0.05);
}

/* Hover and focus states for dropdown items */
.login-dropdown a,
.cart-dropdown a,
.enterprise-dropdown a,
.login-dropdown button,
.cart-dropdown button,
.enterprise-dropdown button {
  transition: all 0.2s ease;
  outline: none;
}

.login-dropdown a:hover,
.cart-dropdown a:hover,
.enterprise-dropdown a:hover,
.login-dropdown button:hover,
.cart-dropdown button:hover,
.enterprise-dropdown button:hover {
  background-color: rgba(79, 70, 229, 0.1);
  color: rgb(67, 56, 202);
}

/* Focus styles for keyboard navigation */
.login-dropdown a:focus,
.cart-dropdown a:focus,
.enterprise-dropdown a:focus,
.login-dropdown button:focus,
.cart-dropdown button:focus,
.enterprise-dropdown button:focus {
  outline: 2px solid rgb(79, 70, 229);
  outline-offset: 2px;
  background-color: rgba(79, 70, 229, 0.1);
}

/* Ensure proper stacking context */
header {
  position: relative;
  z-index: 1000;
}

/* Fix for dropdown positioning in mobile view */
@media (max-width: 767px) {
  .enterprise-dropdown {
    top: 7rem;
  }
}

/* Shadow glow effect */
.shadow-glow {
  box-shadow: 0 0 8px 2px rgba(239, 68, 68, 0.4);
}

/* Gold shadow glow effect for enterprise button */
.shadow-glow-gold {
  box-shadow: 0 0 10px 2px rgba(255, 215, 0, 0.3);
}

/* Smooth rounded corners for all buttons */
button, a {
  border-radius: 0.5rem;
}

/* Menu items hover effects */
nav button {
  position: relative;
  overflow: hidden;
}

nav button::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 50%;
  width: 0;
  height: 2px;
  background: rgba(255, 255, 255, 0.7);
  transform: translateX(-50%);
  transition: width 0.3s ease;
}

nav button:hover::after {
  width: 70%;
}

/* Add a glow effect to the active menu item */
nav button.bg-white\/20 {
  box-shadow: 0 0 15px rgba(255, 255, 255, 0.2);
}

/* Bounce animation for the promotions icon */
.group:hover .group-hover\:animate-bounce {
  animation: bounce 1s infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-4px); }
}

/* Slide animation for sidebar - faster animation */
.slide-enter-active,
.slide-leave-active {
  transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.slide-enter-from .fixed,
.slide-leave-to .fixed {
  transform: translateX(-100%);
}

.slide-enter-from,
.slide-leave-to {
  opacity: 0;
}

/* Hide scrollbar */
nav::-webkit-scrollbar {
  display: none;
}

nav {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

/* Remove horizontal scrollbar */
html, body {
  overflow-x: hidden;
  max-width: 100%;
}

/* Scale effect for icons */
.scale-on-hover {
  transition: transform 0.2s ease-out;
}

.scale-on-hover:hover {
  transform: scale(1.15);
}

/* Hover effects */
.hover-lift {
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.hover-lift:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
}

/* Pulse animation for notifications */
@keyframes pulse {
  0% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7);
  }
  70% {
    transform: scale(1.1);
    box-shadow: 0 0 0 10px rgba(239, 68, 68, 0);
  }
  100% {
    transform: scale(1);
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0);
  }
}

.animate-pulse {
  animation: pulse 2s infinite;
}

/* Mobile-specific improvements */
@media (max-width: 767px) {
  /* Better touch targets for mobile */
  nav button {
    padding: 0.5rem 0.75rem;
  }
  
  /* Ensure menu scrolls smoothly */
  nav {
    -webkit-overflow-scrolling: touch;
    scrollbar-width: none;
    padding-bottom: 0.5rem;
  }
  
  /* Add tap highlight for better feedback */
  .sidebar-domain-item, button {
    -webkit-tap-highlight-color: rgba(59, 130, 246, 0.1);
  }
}

/* Customize scrollbar for webkit browsers */
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 4px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #a5b4fc;
  border-radius: 4px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #818cf8;
}

/* Glass morphism effects */
.glass-effect {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

/* Backdrop blur effect for modals */
.backdrop-blur {
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}

/* Category hover fix */
.category-dropdown {
  display: none;
  pointer-events: auto;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  transition: all 0.15s ease-out;
}

.sidebar-domain-item {
  position: relative;
  transition: all 0.15s ease-out;
}

.sidebar-domain-item:hover {
  background-color: rgba(255, 255, 255, 0.15);
}

@media (min-width: 768px) {
  li:hover .category-dropdown {
    display: block !important;
    animation: fadeIn 0.15s ease-out;
  }
}

@media (max-width: 767px) {
  .category-dropdown.active {
    display: block !important;
    animation: fadeIn 0.15s ease-out;
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Button hover states */
button:active {
  transform: scale(0.97);
}

/* Improved dropdown animation */
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.3s;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

/* Prevent scrolling when dropdowns are open */
.dropdown-open {
  overflow: hidden !important;
}

/* Make sure dropdowns stay on top */
.dropdown-container {
  position: relative;
  z-index: 50;
}

/* Dropdown positioning to ensure proper display */
.dropdown-container {
  position: static !important; /* Force static positioning on the container */
}

/* Ensure all dropdowns break out properly */
.login-dropdown, .cart-dropdown, .enterprise-dropdown {
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
  margin-top: 0.5rem;
}

/* Clean up additional positioning styles */
header {
  overflow: visible !important;
}

/* Helper for dropdown positioning */
.dropdown-parent {
  position: relative;
  overflow: visible;
}

/* Enhanced hover effects */
.login-dropdown a,
.cart-dropdown a,
.enterprise-dropdown a,
.login-dropdown button,
.cart-dropdown button,
.enterprise-dropdown button {
  transition: all 0.2s ease;
  outline: none;
}

.login-dropdown a:hover,
.cart-dropdown a:hover,
.enterprise-dropdown a:hover,
.login-dropdown button:hover,
.cart-dropdown button:hover,
.enterprise-dropdown button:hover {
  background-color: rgba(79, 70, 229, 0.1);
  color: rgb(67, 56, 202);
}

/* Focus styles for keyboard navigation */
.login-dropdown a:focus,
.cart-dropdown a:focus,
.enterprise-dropdown a:focus,
.login-dropdown button:focus,
.cart-dropdown button:focus,
.enterprise-dropdown button:focus {
  outline: 2px solid rgb(79, 70, 229);
  outline-offset: 2px;
  background-color: rgba(79, 70, 229, 0.1);
}

/* Mobile optimizations */
@media (max-width: 480px) {
  .login-dropdown .p-3,
  .cart-dropdown .p-3,
  .enterprise-dropdown .p-3 {
    padding: 0.75rem !important;
  }
  
  .login-dropdown span,
  .cart-dropdown span,
  .enterprise-dropdown span,
  .login-dropdown p,
  .cart-dropdown p,
  .enterprise-dropdown p {
    font-size: 0.85rem;
  }
  
  .login-dropdown .w-10,
  .cart-dropdown .w-10,
  .enterprise-dropdown .w-10 {
    width: 2rem;
    height: 2rem;
  }
  
  .login-dropdown .text-lg,
  .cart-dropdown .text-lg,
  .enterprise-dropdown .text-lg {
    font-size: 1rem;
  }
}

/* Improved transitions */
.login-dropdown,
.cart-dropdown,
.enterprise-dropdown {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

/* Enhanced mobile dropdown positioning */
@media (max-width: 767px) {
  .login-dropdown,
  .cart-dropdown,
  .enterprise-dropdown {
    max-height: 80vh;
    overflow-y: auto;
  }
}

/* Enhanced scrollbar styles for enterprise dropdown */
.enterprise-dropdown .custom-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: #a5b4fc #f1f5f9;
}

.enterprise-dropdown .custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.enterprise-dropdown .custom-scrollbar::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 4px;
}

.enterprise-dropdown .custom-scrollbar::-webkit-scrollbar-thumb {
  background: #a5b4fc;
  border-radius: 4px;
}

.enterprise-dropdown .custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #818cf8;
}

/* Fix enterprise dropdown specific issues */
.enterprise-dropdown {
  overflow: hidden !important;
  box-sizing: border-box !important;
  border-right: none !important;
}

.enterprise-dropdown .scrollable-content,
.enterprise-dropdown .hide-scrollbar,
.enterprise-dropdown .overflow-y-auto {
  scrollbar-width: none !important;
  -ms-overflow-style: none !important;
  overflow-x: hidden !important;
  margin-right: 0 !important;
  padding-right: 0 !important;
  box-sizing: border-box !important;
}

.enterprise-dropdown .scrollable-content::-webkit-scrollbar,
.enterprise-dropdown .hide-scrollbar::-webkit-scrollbar,
.enterprise-dropdown .overflow-y-auto::-webkit-scrollbar {
  display: none !important;
  width: 0 !important;
  height: 0 !important;
  background: transparent !important;
}

/* Ensure enterprise items fit within container */
.enterprise-dropdown .my-1\.5,
.enterprise-dropdown .mb-2\.5,
.enterprise-dropdown .p-3 {
  width: 100% !important;
  margin-left: 0 !important;
  margin-right: 0 !important;
  box-sizing: border-box !important;
}

/* Apply border-box to all enterprise dropdown elements */
.enterprise-dropdown * {
  box-sizing: border-box !important;
}

/* Prevent any possible right side artifacts */
.enterprise-dropdown .bg-white {
  border-right: none !important;
}

/* Mobile-specific scrollbar adjustments */
@media (max-width: 767px) {
  .enterprise-dropdown .custom-scrollbar {
    max-height: 50vh;
  }
}

/* Mobile-specific enterprise dropdown enhancements */
@media (max-width: 767px) {
  .enterprise-dropdown {
    max-width: 95%;
    margin-left: auto;
    margin-right: auto;
    border-radius: 0.75rem;
    box-shadow: 
      0 10px 15px -3px rgba(0, 0, 0, 0.1),
      0 4px 6px -2px rgba(0, 0, 0, 0.05),
      0 20px 25px -5px rgba(0, 0, 0, 0.1);
    top: 7rem !important;
  }
  
  /* Larger touch targets for mobile */
  .enterprise-dropdown .grid router-link {
    padding: 0.75rem 1rem;
  }
  
  /* Improved mobile search experience */
  .enterprise-dropdown input {
    padding: 0.75rem 1rem;
    font-size: 1rem;
  }
  
  /* Better focus handling for touch */
  .enterprise-dropdown router-link:active {
    background-color: rgba(79, 70, 229, 0.1);
  }
}

/* Safe area inset padding for modern mobile browsers */
@supports (padding: max(0px)) {
  .enterprise-dropdown {
    padding-left: max(1rem, env(safe-area-inset-left));
    padding-right: max(1rem, env(safe-area-inset-right));
  }
}

/* Enhanced backdrop blur for dropdowns */
.enterprise-dropdown {
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: 
    0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06),
    0 10px 15px -3px rgba(0, 0, 0, 0.1),
    0 4px 6px -2px rgba(0, 0, 0, 0.05),
    0 0 0 1px rgba(79, 70, 229, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.3);
  background-image: radial-gradient(
    circle at top right,
    rgba(236, 233, 255, 0.5),
    rgba(255, 255, 255, 0.8)
  );
}

/* Better scrolling on mobile */
.enterprise-dropdown .custom-scrollbar {
  -webkit-overflow-scrolling: touch;
}

/* Add subtle pattern to enterprise dropdown */
.enterprise-dropdown::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  opacity: 0.03;
  pointer-events: none;
  background-image: url("data:image/svg+xml,%3Csvg width='20' height='20' viewBox='0 0 20 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%236366f1' fill-opacity='0.2' fill-rule='evenodd'%3E%3Ccircle cx='3' cy='3' r='3'/%3E%3Ccircle cx='13' cy='13' r='3'/%3E%3C/g%3E%3C/svg%3E");
}

/* Enhance card appearance */
.enterprise-dropdown .mb-3\.5 {
  position: relative;
  transition: all 0.3s ease;
  transform: translateZ(0);
}

.enterprise-dropdown .mb-3\.5:hover {
  transform: translateY(-4px);
}

/* Add subtle inner shadow to cards */
.enterprise-dropdown .mb-3\.5::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  background: linear-gradient(to bottom right, rgba(255, 255, 255, 0.5), rgba(79, 70, 229, 0.1));
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
}

/* Hide scrollbar while allowing scrolling */
.hide-scrollbar {
  scrollbar-width: none !important; /* Firefox */
  -ms-overflow-style: none !important; /* IE/Edge */
  -webkit-overflow-scrolling: touch;
  overflow-x: hidden !important; /* Ensure no horizontal scrollbar */
  margin-right: 0 !important; /* Prevents right margin causing scroll */
  padding-right: 0 !important; /* Ensures no right padding causing overflow */
  box-sizing: border-box;
}

.hide-scrollbar::-webkit-scrollbar {
  display: none !important; /* Chrome, Safari, Opera */
  width: 0 !important;
  height: 0 !important;
  background: transparent !important;
}

/* Improved enterprise dropdown styling */
.enterprise-dropdown {
  overflow: hidden !important; /* Ensures no content bleeds outside */
  border: none;
  box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.1),
              0 4px 10px -5px rgba(0, 0, 0, 0.04);
  box-sizing: border-box;
  width: 100%;
}

.enterprise-dropdown > div:not(:first-child) {
  border-left: none;
  border-right: none;
}

/* Fix for enterprise dropdown items */
.enterprise-dropdown .my-1\.5,
.enterprise-dropdown .mb-2\.5 {
  width: 100% !important;
  margin-left: 0 !important;
  margin-right: 0 !important;
  box-sizing: border-box;
}

/* Fix padding and margins in dropdown */
.enterprise-dropdown .p-3, 
.enterprise-dropdown .px-3,
.enterprise-dropdown .py-2 {
  box-sizing: border-box;
  width: 100% !important;
}

.enterprise-dropdown .scrollable-content {
  border: none !important;
  background-color: white !important;
  overflow-x: hidden !important;
  margin: 0 !important;
  padding-right: 0 !important;
  scrollbar-width: none !important;
  box-sizing: border-box;
}

/* Add box-sizing to all elements to prevent overflow */
.enterprise-dropdown * {
  box-sizing: border-box;
}

/* Prevent right side gaps in overflow */
.enterprise-dropdown .overflow-y-auto {
  margin-right: 0 !important;
  padding-right: 0 !important;
  overflow-x: hidden !important;
}

/* Ensure no horizontal scrolling anywhere */
html, body, .enterprise-dropdown, .scrollable-content, .hide-scrollbar {
  overflow-x: hidden !important;
}

/* Apply border-box to all enterprise dropdown elements */
.enterprise-dropdown * {
  box-sizing: border-box !important;
}

/* Prevent any possible right side artifacts */
.enterprise-dropdown .bg-white {
  border-right: none !important;
}

/* Additional fixes for enterprise dropdown */
.enterprise-dropdown .px-3 {
  padding-right: 0.75rem !important;
}

/* Ensure padding symmetry in items */
.enterprise-dropdown .flex.items-center.justify-between {
  padding-right: 12px !important;
  padding-left: 12px !important;
  width: 100% !important;
}

/* Ensure proper rounding and overflow for item containers */
.enterprise-dropdown .rounded-lg {
  border-radius: 0.5rem !important;
  overflow: hidden !important;
}

/* Remove box shadow that might be causing artifacts */
.enterprise-dropdown .overflow-y-auto {
  box-shadow: none !important;
}

/* Fix max width for consistent display */
.enterprise-dropdown.max-w-\[90\%\],
.enterprise-dropdown.max-w-\[95\%\],
.enterprise-dropdown.max-w-\[92\%\] {
  box-sizing: border-box !important;
  overflow: hidden !important;
  border-right: none !important;
}

/* Ensure smooth rendering */
.enterprise-dropdown {
  -webkit-transform: translateZ(0);
  -moz-transform: translateZ(0);
  -ms-transform: translateZ(0);
  -o-transform: translateZ(0);
  transform: translateZ(0);
  -webkit-backface-visibility: hidden;
  -moz-backface-visibility: hidden;
  -ms-backface-visibility: hidden;
  backface-visibility: hidden;
}

/* Mobile-specific scrollbar adjustments */
@media (max-width: 767px) {
  .enterprise-dropdown .custom-scrollbar {
    max-height: 50vh;
    overflow: hidden !important;
    box-sizing: border-box !important;
    border-right: none !important;
    margin-right: 0 !important;
    padding-right: 0 !important;
    scrollbar-width: none;
    -ms-overflow-style: none;
    &::-webkit-scrollbar {
      width: 0;
      height: 0;
    }
  }
}

/* Apply border-box to all enterprise dropdown elements */
.enterprise-dropdown * {
  box-sizing: border-box !important;
}

/* Prevent any possible right side artifacts */
.enterprise-dropdown .bg-white {
  border-right: none !important;
}

/* Enhanced pulse animation for the promotions dot */
@keyframes pulse-strong {
  0% {
    transform: scale(0.95);
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.7);
  }
  50% {
    transform: scale(1.2);
    box-shadow: 0 0 0 5px rgba(239, 68, 68, 0);
  }
  100% {
    transform: scale(0.95);
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0);
  }
}

.animate-pulse-strong {
  animation: pulse-strong 1.5s infinite;
}

/* Slow pulse animation for the scroll to products button */
@keyframes pulse-slow {
  0% {
    box-shadow: 0 0 0 0 rgba(219, 39, 119, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(219, 39, 119, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(219, 39, 119, 0);
  }
}

.animate-pulse-slow {
  animation: pulse-slow 3s infinite;
}

/* Mobile-specific scrollbar adjustments */

/* Enhanced responsive behavior for mobile */
@media (max-width: 640px) {
  .w-11\/12 {
    width: 95%;
  }
  
  /* Stack search bar on smaller screens */
  .flex-wrap {
    gap: 0.5rem;
  }
  
  /* Adjust search bar height on mobile */
  input.py-2\.5 {
    padding-top: 0.5rem;
    padding-bottom: 0.5rem;
  }
  
  /* Ensure icons are properly sized */
  .w-9.h-9 {
    width: 2rem;
    height: 2rem;
  }
  
  /* Better spacing for menu items */
  .space-x-4 {
    gap: 0.5rem;
  }
  
  /* Improve menu button appearance */
  nav button {
    height: auto;
    min-height: 2rem;
  }
  
  /* Adjust mobile dropdown positions */
  .mobile-dropdown {
    top: 5.5rem !important;
  }
  
  /* Adjust logo size on very small screens */
  @media (max-width: 380px) {
    .h-16 {
      height: 3.5rem;
    }
  }
}

/* Ensure clean stacking on very small screens */
@media (max-width: 380px) {
  .user-icons {
    width: 100%;
    justify-content: space-around;
    margin-top: 0.25rem;
  }
  
  .search-bar-container {
    width: 100%;
  }
  
  /* Adjust vertical spacing */
  .mt-3 {
    margin-top: 0.5rem;
  }
  
  /* Make buttons more compact */
  nav button {
    padding-top: 0.25rem;
    padding-bottom: 0.25rem;
    height: 1.75rem;
  }
}

/* Add interactive indicators for enterprise cards */
.enterprise-dropdown router-link {
  position: relative;
  z-index: 1;
}

.enterprise-dropdown router-link::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  opacity: 0;
  background-color: rgba(124, 58, 237, 0.05);
  transition: opacity 0.2s ease;
  z-index: -1;
}

.enterprise-dropdown router-link:hover::before {
  opacity: 1;
}

/* Fix hover background color */
.enterprise-dropdown .router-link-active,
.enterprise-dropdown a {
  position: relative;
  z-index: 1;
}

.enterprise-dropdown a:hover {
  background-color: rgba(124, 58, 237, 0.1) !important;
}

/* Fix hover background color */
.enterprise-dropdown .hover-card {
  position: relative;
  z-index: 1;
}

.enterprise-dropdown .hover-card:hover {
  background-color: rgba(124, 58, 237, 0.1) !important;
}

/* Enhanced enterprise item hover effects */
.enterprise-dropdown .mb-3\.5 {
  position: relative;
  overflow: hidden;
}

.enterprise-dropdown .router-link-active,
.enterprise-dropdown a {
  display: block;
  width: 100%;
}

.enterprise-dropdown .group {
  position: relative;
  z-index: 1;
  transition: all 0.2s ease;
}

.enterprise-dropdown .group:hover::before {
  content: '';
  position: absolute;
  inset: 0;
  background-color: rgba(124, 58, 237, 0.05);
  border-radius: 0.75rem;
  z-index: -1;
}

.enterprise-dropdown .group:active {
  transform: scale(0.98);
}

/* Make the entire card clickable */
.enterprise-dropdown .mb-3\.5 .router-link-active,
.enterprise-dropdown .mb-3\.5 a {
  position: relative;
  z-index: 1;
}

/* Ensure hover effect applies to entire card */
.enterprise-dropdown .mb-3\.5:hover {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 
              0 4px 6px -2px rgba(0, 0, 0, 0.05);
  transform: translateY(-2px);
}

/* Ensure the follow button stays on top */
.enterprise-dropdown .absolute {
  z-index: 2;
}

.enterprise-logo-container {
  position: relative;
  transition: all 0.3s ease;
  background-color: white;
  display: flex;
  align-items: center;
  justify-content: center;
}

.enterprise-logo-container:hover {
  box-shadow: 0 8px 16px -2px rgba(0, 0, 0, 0.1), 0 4px 8px -2px rgba(0, 0, 0, 0.05);
  transform: translateY(-2px);
}

/* Style for the logo image */
.enterprise-logo-container img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  object-position: center;
  transition: transform 0.3s ease;
}

.enterprise-logo-container:hover img {
  transform: scale(1.05);
}

/* Style for the fallback icon */
.enterprise-logo-container svg {
  font-size: 1.5rem;
  color: #7c3aed;
  transition: transform 0.3s ease;
}

.enterprise-logo-container:hover svg {
  transform: scale(1.2);
}

/* Glow effect for the enterprise button */
.enterprise-btn {
  box-shadow: 0 0 8px 2px rgba(255, 215, 0, 0.4);
  animation: wiggle 3s ease-in-out infinite;
  position: relative;
  overflow: hidden;
}

/* Glow effect for the enterprise button on hover */
.enterprise-btn:hover {
  box-shadow: 0 0 16px 4px rgba(255, 215, 0, 0.6);
}

.enterprise-btn::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(45deg, rgba(255, 215, 0, 0.1), rgba(255, 255, 255, 0.2), rgba(255, 215, 0, 0.1));
  opacity: 0;
  transition: opacity 0.5s ease;
}

.enterprise-btn:hover::after {
  opacity: 1;
}

@media (max-width: 767px) {
  button[data-dropdown="enterprise"] {
    animation: wiggle 2s ease-in-out infinite;
  }
}

/* Enterprise card hover effects */
.enterprise-card {
  transition: all 0.3s ease-out;
}

.enterprise-card:hover {
  box-shadow: 0 10px 20px rgba(79, 70, 229, 0.15);
}

.enterprise-card:nth-child(3n+1):hover {
  border-color: rgba(139, 92, 246, 0.5);
}

.enterprise-card:nth-child(3n+2):hover {
  border-color: rgba(236, 72, 153, 0.5);
}

.enterprise-card:nth-child(3n+3):hover {
  border-color: rgba(14, 165, 233, 0.5);
}

/* Add gold hover for mobile enterprise menu item */
.mobile-enterprise-btn {
  box-shadow: 0 0 8px 2px rgba(255, 215, 0, 0.2) !important;
  transition: all 0.3s ease;
  position: relative;
  overflow: hidden;
}

.mobile-enterprise-btn::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(45deg, rgba(255, 215, 0, 0.1), rgba(255, 255, 255, 0.2), rgba(255, 215, 0, 0.1));
  opacity: 0;
  transition: opacity 0.5s ease;
}

.mobile-enterprise-btn:hover {
  box-shadow: 0 0 12px 3px rgba(255, 215, 0, 0.4) !important;
  animation: wiggle 0.5s ease-in-out;
}

.mobile-enterprise-btn:hover::after {
  opacity: 1;
}

/* Add animation for the icon */
.mobile-enterprise-btn:hover .text-yellow-300 {
  animation: bounce 0.8s infinite;
}

@media (max-width: 767px) {
  button[data-dropdown="enterprise"] {
    animation: wiggle 2s ease-in-out infinite;
  }
}

/* Add shimmer animation for the products button */
@keyframes shimmer {
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
}

.animate-shimmer {
  animation: shimmer 3s infinite linear;
}
</style>