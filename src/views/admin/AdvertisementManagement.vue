<template>
  <div class="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 p-6 flex">
    <!-- Sidebar -->
    <AdminSidebar :is-open="isSidebarOpen" />

    <!-- Main Content -->
    <div :class="{'ml-0': !isSidebarOpen, 'ml-64': isSidebarOpen}" class="flex-1 transition-all duration-300">
      <!-- Header -->
      <header class="flex justify-between items-center mb-6">
        <div class="flex items-center space-x-4">
          <button @click="toggleSidebar" class="text-gray-300 hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h1 class="text-2xl font-bold text-gray-200">{{ t('advertisementManagement.title') }}</h1>
        </div>
        
        <!-- View Homepage Button -->
        <button 
          @click="viewHomepage" 
          class="px-4 py-2 flex items-center space-x-1 text-indigo-300 border border-indigo-800 rounded-lg hover:bg-indigo-900 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          <span>{{ t('advertisementManagement.viewHomepage') }}</span>
        </button>
      </header>

      <!-- Main Content Area -->
      <div class="bg-gray-800 rounded-lg shadow-md p-6 mb-6 border border-gray-700">
        <div class="mb-6">
          <h2 class="text-xl font-semibold text-gray-200 mb-4">{{ t('advertisementManagement.manageAds') }}</h2>
          <p class="text-gray-400 mb-4">
            {{ t('advertisementManagement.manageDescription') }}
          </p>
        </div>

        <!-- Upload Area -->
        <div 
          class="border-2 border-dashed border-gray-600 rounded-lg p-8 mb-6 text-center"
          :class="{ 'bg-indigo-900/20 border-indigo-700': isDragging }"
          @dragenter.prevent="isDragging = true"
          @dragover.prevent="isDragging = true"
          @dragleave.prevent="isDragging = false"
          @drop.prevent="handleFileDrop"
        >
          <div v-if="!uploading">
            <svg class="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
              <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" 
                stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <p class="mt-4 text-sm text-gray-400">
              <span class="font-medium text-indigo-300 hover:text-indigo-500">
                {{ t('advertisementManagement.upload.clickToUpload') }}
              </span> {{ t('advertisementManagement.upload.dragAndDrop') }}
            </p>
            <p class="mt-1 text-xs text-gray-500">
              {{ t('advertisementManagement.upload.fileTypes') }}
            </p>
            <p class="mt-1 text-xs text-gray-500">
              {{ t('advertisementManagement.upload.recommendedDimensions', { width: RECOMMENDED_IMAGE_DIMENSIONS.width, height: RECOMMENDED_IMAGE_DIMENSIONS.height }) }}
            </p>
            <input 
              type="file" 
              ref="fileInput" 
              @change="handleFileSelect" 
              accept="image/*" 
              class="hidden" 
            />
            <button 
              @click="$refs.fileInput.click()" 
              class="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors"
            >
              {{ t('advertisementManagement.upload.selectFiles') }}
            </button>
          </div>
          <div v-else class="text-center">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p class="mt-4 text-indigo-300 font-semibold">{{ t('advertisementManagement.upload.uploading') }}</p>
          </div>
        </div>

        <!-- Advertisement Configuration -->
        <div v-if="selectedAd" class="mb-8 p-6 border border-gray-700 rounded-lg bg-gray-900 advertisement-edit-panel">
          <h3 class="text-lg font-medium text-gray-200 mb-1">{{ t('advertisementManagement.adConfig.title') }}</h3>
          <p class="text-sm text-gray-400 mb-4">{{ t('advertisementManagement.adConfig.description') }}</p>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <img 
                :src="selectedAd.imageUrl" 
                alt="Selected advertisement" 
                class="w-full h-64 object-cover rounded-lg shadow-md"
              />
              
              <div class="mt-4">
                <label class="block text-sm font-medium text-gray-400 mb-1">{{ t('advertisementManagement.adConfig.displayOrder') }}</label>
                <input 
                  type="number" 
                  v-model.number="selectedAd.displayOrder" 
                  min="1"
                  class="w-full px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <p class="text-xs text-gray-500 mt-1">Lower numbers appear first in rotation</p>
              </div>
              
              <div class="mt-4">
                <label class="block text-sm font-medium text-gray-400 mb-1">{{ t('advertisementManagement.adConfig.isActive') }}</label>
                <input 
                  type="checkbox" 
                  id="is-active" 
                  v-model="selectedAd.active"
                  class="h-4 w-4 text-indigo-300 focus:ring-indigo-500 border-gray-600 rounded"
                />
                <label for="is-active" class="ml-2 block text-sm text-gray-400">{{ t('advertisementManagement.adConfig.isActive') }}</label>
              </div>
              
              <div class="mt-4">
                <label class="block text-sm font-medium text-gray-400 mb-1">{{ t('advertisementManagement.adConfig.backgroundTitle') }}</label>
                <div class="flex items-center space-x-2">
                  <div
                    class="h-8 w-16 border border-gray-600 rounded cursor-pointer"
                    :style="{ background: selectedAd.backgroundColor }"
                    @click="openColorPicker"
                    :title="$t('advertisementManagement.colorPresets.clickToChange')"
                  ></div>
                  <input 
                    ref="bgColorInput"
                    type="color" 
                    v-model="solidBackgroundColor"
                    class="h-8 w-16 border border-gray-600 rounded cursor-pointer hidden"
                    @change="updateBackgroundColor"
                  />
                  <span class="text-sm text-gray-500">{{ selectedAd.backgroundColor }}</span>
                </div>
                <div class="flex items-center mt-2">
                  <button 
                    @click="selectedAd.backgroundColor = 'linear-gradient(to right, #d946ef, #ec4899)'" 
                    class="h-6 w-12 rounded-full bg-gradient-to-r from-fuchsia-600 to-rose-600 border border-white mr-1"
                    :title="$t('advertisementManagement.colorPresets.gradient')"
                  ></button>
                  <button 
                    @click="selectedAd.backgroundColor = '#3b82f6'" 
                    class="h-6 w-6 rounded-full bg-blue-500 border border-white mr-1"
                    title="Blue"
                  ></button>
                  <button 
                    @click="selectedAd.backgroundColor = '#4f46e5'" 
                    class="h-6 w-6 rounded-full bg-indigo-600 border border-white mr-1"
                    title="Indigo"
                  ></button>
                  <button 
                    @click="selectedAd.backgroundColor = '#10b981'" 
                    class="h-6 w-6 rounded-full bg-emerald-500 border border-white mr-1"
                    title="Green"
                  ></button>
                  <button 
                    @click="selectedAd.backgroundColor = '#f59e0b'" 
                    class="h-6 w-6 rounded-full bg-amber-500 border border-white mr-1"
                    title="Amber"
                  ></button>
                  <button 
                    @click="selectedAd.backgroundColor = '#ef4444'" 
                    class="h-6 w-6 rounded-full bg-red-500 border border-white"
                    title="Red"
                  ></button>
                </div>
              </div>

              <div class="mt-4">
                <label class="block text-sm font-medium text-gray-400 mb-1">Button Color</label>
                <div class="flex items-center space-x-2">
                  <input 
                    type="color" 
                    v-model="selectedAd.buttonColorHex"
                    class="h-8 w-16 border border-gray-600 rounded cursor-pointer"
                  />
                  <span class="text-sm text-gray-500">{{ selectedAd.buttonColorHex }}</span>
                </div>
                <div class="flex items-center mt-2">
                  <button 
                    @click="selectedAd.buttonColorHex = '#ec4899'" 
                    class="h-6 w-6 rounded-full bg-pink-500 border border-white mr-1"
                    title="Pink (Default)"
                  ></button>
                  <button 
                    @click="selectedAd.buttonColorHex = '#3b82f6'" 
                    class="h-6 w-6 rounded-full bg-blue-500 border border-white mr-1"
                    title="Blue"
                  ></button>
                  <button 
                    @click="selectedAd.buttonColorHex = '#8b5cf6'" 
                    class="h-6 w-6 rounded-full bg-purple-500 border border-white mr-1"
                    title="Purple"
                  ></button>
                  <button 
                    @click="selectedAd.buttonColorHex = '#10b981'" 
                    class="h-6 w-6 rounded-full bg-emerald-500 border border-white mr-1"
                    title="Green"
                  ></button>
                  <button 
                    @click="selectedAd.buttonColorHex = '#f59e0b'" 
                    class="h-6 w-6 rounded-full bg-amber-500 border border-white mr-1"
                    title="Amber"
                  ></button>
                  <button 
                    @click="selectedAd.buttonColorHex = '#ef4444'" 
                    class="h-6 w-6 rounded-full bg-red-500 border border-white"
                    title="Red"
                  ></button>
                </div>
              </div>
            </div>
            
            <div class="space-y-4">
              <div>
                <label class="block text-sm font-medium text-gray-400 mb-1">{{ t('advertisementManagement.adConfig.titleField') }}</label>
                <input 
                  type="text" 
                  v-model="selectedAd.title" 
                  placeholder="Offres Spéciales"
                  class="w-full px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-400 mb-1">{{ t('advertisementManagement.adConfig.descriptionField') }}</label>
                <textarea 
                  v-model="selectedAd.description" 
                  rows="4"
                  placeholder="Découvrez nos produits en promotion avec des réductions exceptionnelles..."
                  class="w-full px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 max-h-40 overflow-y-auto break-all whitespace-normal"
                ></textarea>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-400 mb-1">{{ t('advertisementManagement.adConfig.buttonText') }}</label>
                <input 
                  type="text" 
                  v-model="selectedAd.buttonText" 
                  placeholder="Voir les offres"
                  class="w-full px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-400 mb-1">{{ t('advertisementManagement.adConfig.buttonUrl') }}</label>
                <input 
                  type="text" 
                  v-model="selectedAd.linkUrl" 
                  placeholder="https://example.com or /products/promotions"
                  class="w-full px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <p class="text-xs text-gray-500 mt-1">{{ t('advertisementManagement.adConfig.urlDescription') }}</p>
              </div>
              
              <div class="grid grid-cols-2 gap-4">
                <div>
                  <label class="block text-sm font-medium text-gray-400 mb-1">{{ t('advertisementManagement.adConfig.startDate') }}</label>
                  <div class="flex flex-col space-y-2">
                    <input 
                      type="date" 
                      v-model="selectedAd.startDate" 
                      :min="minDate"
                      class="w-full px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <input 
                      type="time" 
                      v-model="selectedAd.startTime" 
                      class="w-full px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <p class="text-xs text-gray-500 mt-1">{{ t('advertisementManagement.adConfig.startDateNote') }}</p>
                </div>
                
                <div>
                  <label class="block text-sm font-medium text-gray-400 mb-1">{{ t('advertisementManagement.adConfig.endDate') }}</label>
                  <div class="flex flex-col space-y-2">
                    <input 
                      type="date" 
                      v-model="selectedAd.endDate" 
                      :min="selectedAd.startDate || minDate"
                      class="w-full px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <input 
                      type="time" 
                      v-model="selectedAd.endTime" 
                      class="w-full px-3 py-2 border border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <p class="text-xs text-gray-500 mt-1">{{ t('advertisementManagement.adConfig.endDateNote') }}</p>
                </div>
              </div>
              
              <div class="flex items-center pt-4">
                <button 
                  @click="updateAdConfig" 
                  class="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors mr-2"
                >
                  {{ t('advertisementManagement.adConfig.savePermanently') }}
                </button>
                <button 
                  @click="cancelEditing" 
                  class="px-4 py-2 bg-gray-700 text-gray-400 rounded-md hover:bg-gray-600 transition-colors"
                >
                  {{ t('common.cancel') }}
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Advertisements List -->
        <div>
          <h3 class="text-lg font-medium text-gray-200 mb-4">{{ t('advertisementManagement.adsList.title') }}</h3>
          
          <div v-if="isRefreshing" class="text-center py-12 bg-gray-800 rounded-lg">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
            <p class="mt-4 text-gray-400">{{ t('advertisementManagement.adsList.loading') }}</p>
          </div>
          
          <div v-else-if="advertisements.length === 0" class="text-center py-12 bg-gray-800 rounded-lg">
            <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p class="mt-4 text-gray-400">{{ t('advertisementManagement.adsList.noAds') }}</p>
            <button 
              @click="refreshAllAdvertisements" 
              class="mt-4 px-4 py-2 bg-indigo-100 text-indigo-700 font-medium rounded-md hover:bg-indigo-200 transition-colors"
              :title="$t('advertisementManagement.adsList.loadFromServerTooltip', {defaultValue: 'Chargera toutes les annonces y compris celles inactives'})"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-1 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
              {{ t('advertisementManagement.adsList.loadFromServer') }}
            </button>
            <p class="mt-2 text-xs text-gray-400 text-center">{{ t('advertisementManagement.adsList.loadsInactiveNote', {defaultValue: 'Cette action chargera également les annonces inactives'}) }}</p>
          </div>
          
          <!-- Draggable Ad List -->
          <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div 
              v-for="(ad, index) in advertisements" 
              :key="ad.id"
              class="bg-gray-800 rounded-lg shadow-md overflow-hidden transition-all duration-300 transform hover:scale-105 hover:shadow-lg cursor-move"
              draggable="true"
              @dragstart="handleDragStart($event, index)"
              @dragover.prevent
              @dragenter.prevent="handleDragEnter($event, index)"
              @dragleave.prevent
              @drop.prevent="handleDrop($event, index)"
              @dragend="isDragging = false"
            >
              <div class="relative">
                <img 
                  :src="formatImageUrl(ad.imageUrl || ad.ImageUrl)" 
                  :alt="ad.title || ad.Title || 'Advertisement'"
                  class="w-full h-48 object-cover"
                  @error="e => e.target.src = '/default-product.jpg'"
                />
                <div class="absolute top-2 right-2 flex space-x-1">
                  <button 
                    @click.stop="selectAd(ad)"
                    class="p-1 bg-gray-800 rounded-full text-indigo-300 hover:text-indigo-500 transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                    </svg>
                  </button>
                  <button 
                    @click.stop="removeAd(index)"
                    class="p-1 bg-gray-800 rounded-full text-red-500 hover:text-red-600 transition-colors"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
                    </svg>
                  </button>
                </div>
              </div>
              <div class="p-4">
                <p class="font-medium text-gray-200 truncate">{{ ad.title || ad.Title || 'Untitled Advertisement' }}</p>
                <p class="text-sm text-gray-400 line-clamp-2 mt-1 break-all">{{ ad.description || ad.Description || 'No description' }}</p>
                <div class="flex flex-wrap gap-2 mt-2">
                  <span class="text-xs px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full">
                    {{ t('advertisementManagement.adsList.order') }}: {{ ad.displayOrder || ad.DisplayOrder || index + 1 }}
                  </span>
                  <span v-if="ad.startDate || ad.StartDate" class="text-xs px-2 py-1 bg-purple-100 text-purple-800 rounded-full">
                    {{ t('advertisementManagement.adsList.starts') }}: {{ new Date(ad.startDate || ad.StartDate).toLocaleDateString() }}
                  </span>
                  <span v-if="ad.endDate || ad.EndDate" class="text-xs px-2 py-1 bg-amber-100 text-amber-800 rounded-full">
                    {{ t('advertisementManagement.adsList.ends') }}: {{ new Date(ad.endDate || ad.EndDate).toLocaleDateString() }}
                  </span>
                </div>
                <div class="flex justify-between items-center mt-3">
                  <span class="text-xs text-gray-400">{{ ad.buttonText || ad.ButtonText || t('advertisementManagement.adsList.noButton') }} → {{ (ad.linkUrl || ad.LinkUrl) ? (ad.linkUrl || ad.LinkUrl).substring(0, 15) + ((ad.linkUrl || ad.LinkUrl).length > 15 ? '...' : '') : t('advertisementManagement.adsList.noLink') }}</span>
                  <button 
                    v-if="!(ad.active !== undefined ? ad.active : ad.Active)"
                    @click.stop="toggleAdStatus(index)" 
                    class="px-2 py-1 text-xs rounded-full bg-gray-700 text-gray-400 hover:bg-gray-600 transition-colors"
                  >
                    {{ t('advertisementManagement.adsList.inactive') }}
                  </button>
                  <button 
                    v-else
                    @click.stop="toggleAdStatus(index)" 
                    class="px-2 py-1 text-xs rounded-full bg-green-100 text-green-600 hover:bg-green-200 transition-colors"
                  >
                    {{ t('advertisementManagement.adsList.active') }}
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Expired Advertisements Section -->
          <div class="mt-10 border-t pt-6">
            <div @click="showExpiredAds = !showExpiredAds" class="flex items-center cursor-pointer mb-4">
              <h3 class="text-lg font-medium text-gray-200">{{ t('advertisementManagement.expiredAds.title') }}</h3>
              <svg 
                xmlns="http://www.w3.org/2000/svg" 
                class="h-5 w-5 ml-2 text-gray-400 transition-transform" 
                :class="showExpiredAds ? 'transform rotate-180' : ''"
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
              </svg>
              <span class="ml-2 text-sm text-gray-400">{{ expiredAds.length }} expired</span>
            </div>
            
            <div v-if="showExpiredAds" class="mt-4">
              <div v-if="expiredAds.length === 0" class="p-4 bg-gray-800 rounded-lg text-center text-gray-400">
                {{ t('advertisementManagement.expiredAds.noExpired') }}
              </div>
              
              <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div 
                  v-for="(ad, index) in expiredAds" 
                  :key="ad.id"
                  class="bg-gray-800 rounded-lg shadow-md overflow-hidden transition-all duration-300 border border-gray-700"
                >
                  <div class="relative">
                    <div class="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                      <span class="px-3 py-1 bg-red-500 text-white rounded-full text-sm font-medium">{{ t('advertisementManagement.expiredAds.expired') }}</span>
                    </div>
                    <img 
                      :src="formatImageUrl(ad.imageUrl || ad.ImageUrl)" 
                      :alt="ad.title || ad.Title || 'Expired Advertisement'"
                      class="w-full h-48 object-cover opacity-75"
                      @error="e => e.target.src = '/default-product.jpg'"
                    />
                    <div class="absolute top-2 right-2 flex space-x-1">
                      <button 
                        @click.stop="restoreExpiredAd(ad, index)"
                        class="p-1 bg-gray-800 rounded-full text-green-500 hover:text-green-600 transition-colors"
                        :title="$t('advertisementManagement.expiredAds.restore')"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fill-rule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clip-rule="evenodd" />
                        </svg>
                      </button>
                      <button 
                        @click.stop="removeExpiredAd(index)"
                        class="p-1 bg-gray-800 rounded-full text-red-500 hover:text-red-600 transition-colors"
                        :title="$t('advertisementManagement.expiredAds.delete')"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                          <path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <div class="p-4">
                    <p class="font-medium text-gray-200 truncate">{{ ad.title || ad.Title || 'Untitled Advertisement' }}</p>
                    <p class="text-sm text-gray-400 line-clamp-2 mt-1 break-all">{{ ad.description || ad.Description || 'No description' }}</p>
                    <div class="flex flex-wrap gap-2 mt-2">
                      <span v-if="ad.endDate || ad.EndDate" class="text-xs px-2 py-1 bg-red-100 text-red-800 rounded-full">
                        {{ t('advertisementManagement.expiredAds.expired') }}: {{ new Date(ad.endDate || ad.EndDate).toLocaleDateString() }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Save Button -->
          <div class="mt-6 flex justify-end space-x-2">
            <button 
              @click="discardDrafts" 
              class="px-4 py-2 flex items-center space-x-1 bg-red-100 text-red-700 font-medium rounded-md hover:bg-red-200 transition-colors"
              v-if="hasDrafts"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
              {{ t('advertisementManagement.actions.clearDrafts') }}
            </button>
            <button 
              @click="saveAdvertisements" 
              class="px-6 py-2 bg-indigo-600 text-white font-medium rounded-md hover:bg-indigo-700 transition-colors flex items-center"
              :disabled="isSaving"
            >
              <span v-if="isSaving" class="animate-spin mr-2 h-4 w-4 border-2 border-white border-t-transparent rounded-full"></span>
              {{ isSaving ? t('advertisementManagement.actions.saving') : t('advertisementManagement.actions.saveChanges') }}
            </button>
          </div>
        </div>
      </div>

      <!-- Preview Section -->
      <div class="bg-gray-800 rounded-lg shadow-md p-6">
        <h2 class="text-xl font-semibold text-gray-200 mb-4">{{ t('advertisementManagement.preview.title') }}</h2>
        
        <div class="relative overflow-hidden rounded-xl shadow-lg" 
             :class="advertisements.length > 0 && currentAd.backgroundColor ? '' : 'bg-gradient-to-r from-fuchsia-600 to-rose-600'"
             :style="advertisements.length > 0 && currentAd.backgroundColor ? {background: currentAd.backgroundColor} : {}">
          <div v-if="advertisements.length === 0" class="flex flex-col md:flex-row items-center">
            <div class="md:w-1/2 p-8 md:p-12">
              <h2 class="text-3xl font-bold text-white mb-4">Offres Spéciales</h2>
              <p class="text-blue-100 mb-6">Découvrez nos produits en promotion avec des réductions exceptionnelles jusqu'à 50%.</p>
              <button style="background-color: #ec4899" class="text-white font-semibold px-6 py-3 rounded-lg hover:shadow-md transition-all duration-300">
                Voir les offres
              </button>
            </div>
            <div class="md:w-1/2 p-4">
              <img src="@/assets/pub/p1.jpg" alt="Default advertisement" class="w-full h-64 object-contain rounded-lg shadow-lg" />
            </div>
          </div>
          
          <div v-else class="flex flex-col md:flex-row items-center">
            <div class="md:w-1/2 p-8 md:p-12">
              <h2 class="text-3xl font-bold text-white mb-4">{{ currentAd.title || 'Offres Spéciales' }}</h2>
              <p class="text-blue-100 mb-6 max-h-32 overflow-y-auto whitespace-normal break-all max-w-full">{{ currentAd.description || 'Découvrez nos produits en promotion avec des réductions exceptionnelles jusqu\'à 50%.' }}</p>
              <button 
                @click="navigateToPreviewLink(currentAd.linkUrl)"
                :style="{ backgroundColor: currentAd.buttonColorHex }"
                class="text-white font-semibold px-6 py-3 rounded-lg hover:shadow-md transition-all duration-300"
              >
                {{ currentAd.buttonText || 'Voir les offres' }}
              </button>
            </div>
            <div class="md:w-1/2 p-4">
              <img :src="formatImageUrl(currentAd.imageUrl)" :alt="currentAd.title" class="w-full h-64 object-contain rounded-lg shadow-lg transform transition-transform duration-500 hover:scale-105" @error="e => e.target.src = '/default-product.jpg'" />
            </div>
          </div>
          
          <!-- Carousel Navigation Dots -->
          <div v-if="advertisements.length > 1" class="absolute bottom-4 left-0 right-0 flex justify-center space-x-3">
            <button 
              v-for="(ad, i) in advertisements" 
              :key="i"
              @click="currentAdIndex = i"
              class="w-3 h-3 rounded-full transition-all duration-300 focus:outline-none"
              :class="i === currentAdIndex ? 'bg-white scale-110 shadow-md' : 'bg-white/40 hover:bg-white/70'"
              :aria-label="`View advertisement ${i + 1}`"
            ></button>
          </div>
        </div>
      </div>
    </div>
  </div>
  
  <!-- Add these at the end of your template, before the closing template tag -->
  <ConfirmDialog
    v-model="showRemoveAdDialog"
    :title="$t('common.confirmation')"
    :message="$t('confirm.removeAdvertisement')"
    :dangerous="true"
    @confirm="confirmRemoveAd"
  />
  
  <ConfirmDialog
    v-model="showDiscardDialog"
    :title="$t('common.confirmation')"
    :message="$t('confirm.discardChanges')"
    :dangerous="true"
    @confirm="confirmDiscardChanges"
  />
  
  <ConfirmDialog
    v-model="showRestoreDialog"
    :title="$t('common.confirmation')"
    :message="restoreDialogMessage"
    @confirm="confirmRestoreAd"
  />
  
  <ConfirmDialog
    v-model="showDeleteExpiredDialog"
    :title="$t('common.confirmation')"
    :message="deleteExpiredDialogMessage"
    :dangerous="true"
    @confirm="confirmDeleteExpiredAd"
  />
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, onUnmounted, onBeforeUnmount } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';
import AdminSidebar from '@/components/AdminSidebar.vue';
import { toast } from 'vue3-toastify';
import 'vue3-toastify/dist/index.css';
import { advertisementService } from '@/services/advertisementService.js';
import { api } from '@/services/api';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import { adRequestService } from '@/services/adRequestService';
import { useI18n } from 'vue-i18n';

// Setup i18n
const { t } = useI18n();

// Component state
const isSidebarOpen = ref(false);
const isDragging = ref(false);
const uploading = ref(false);
const isLoading = ref(false);
const advertisements = ref([]);
const selectedAd = ref(null);
const draggedItemIndex = ref(null);
const fileInput = ref(null);
const bgColorInput = ref(null);
const solidBackgroundColor = ref('#ffffff');
const isSaving = ref(false);
const isRefreshing = ref(false);
const currentAdIndex = ref(0);
const isAuthReady = ref(false);
const showExpiredAds = ref(false);
const showRemoveAdDialog = ref(false);
const showDiscardDialog = ref(false);
const showRestoreDialog = ref(false);
const showDeleteExpiredDialog = ref(false);
const adToRemove = ref(null);
const adToRestore = ref(null);
const expiredAdToDelete = ref(null);
const restoreDialogMessage = ref('');
const deleteExpiredDialogMessage = ref('');

// Local storage keys for draft advertisements
const DRAFT_ADS_KEY = 'advertisementDrafts';
const DRAFT_SELECTED_AD_KEY = 'advertisementSelectedDraft';

// Get today's date in YYYY-MM-DD format for date input min attribute
const minDate = computed(() => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
});

const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();

// Check authentication status and try to restore it if needed
const checkAuth = async () => {
  isAuthReady.value = false;
  try {
    // First check if we already have auth
    if (authStore.isAuthenticated && authStore.user?.role === 'Admin') {
      isAuthReady.value = true;
      return true;
    }
    
    // Try to restore authentication from localStorage
    const storedUser = localStorage.getItem('user');
    const storedApiKey = localStorage.getItem('apiKey');
    
    if (storedUser && storedApiKey) {
      try {
        // Try to fetch user data to verify auth is still valid
        await authStore.fetchUserData();
        
        if (authStore.user?.role === 'Admin') {
          isAuthReady.value = true;
          return true;
        } else {
          // User is not an admin
          router.push('/login');
          return false;
        }
      } catch (error) {
        console.error('Authentication verification failed:', error);
        router.push('/login');
        return false;
      }
    } else {
      // No stored auth data
      router.push('/login');
      return false;
    }
  } catch (error) {
    console.error('Auth check error:', error);
    isAuthReady.value = true;
    router.push('/login');
    return false;
  }
};

// Get current displayed ad
const currentAd = computed(() => {
  if (advertisements.value.length === 0) {
    return { title: '', description: '', buttonText: '', imageUrl: '', linkUrl: '', backgroundColor: '#3b82f6' };
  }
  
  // Show live preview of the selected ad if it's being edited
  if (selectedAd.value && selectedAd.value.id) {
    const selectedAdIndex = advertisements.value.findIndex(ad => ad.id === selectedAd.value.id);
    if (selectedAdIndex !== -1 && selectedAdIndex === currentAdIndex.value) {
      return mapAdvertisement(selectedAd.value);
    }
  }
  
  // Ensure currentAdIndex is within bounds
  if (currentAdIndex.value >= advertisements.value.length) {
    currentAdIndex.value = 0;
  }
  
  return mapAdvertisement(advertisements.value[currentAdIndex.value]);
});

// Helper function to standardize advertisement object properties
const mapAdvertisement = (ad) => {
  // Handle case when ad is undefined
  if (!ad) {
    return {
      id: null,
      title: 'Untitled Advertisement',
      description: '',
      buttonText: 'View More',
      linkUrl: '#',
      imageUrl: '/default-product.jpg',
      displayOrder: 0,
      active: true,
      backgroundColor: '#3b82f6',
      buttonColorHex: '#ec4899',
      startDate: null,
      startTime: null,
      endDate: null,
      endTime: null
    };
  }
  
  // Extract date and time parts from startDate and endDate
  let startDate = null;
  let startTime = null;
  let endDate = null;
  let endTime = null;
  
  if (ad.startDate || ad.StartDate) {
    const startDateTime = new Date(ad.startDate || ad.StartDate);
    if (!isNaN(startDateTime.getTime())) {
      startDate = startDateTime.toISOString().split('T')[0];
      startTime = startDateTime.toTimeString().slice(0, 5);
    }
  }
  
  if (ad.endDate || ad.EndDate) {
    const endDateTime = new Date(ad.endDate || ad.EndDate);
    if (!isNaN(endDateTime.getTime())) {
      endDate = endDateTime.toISOString().split('T')[0];
      endTime = endDateTime.toTimeString().slice(0, 5);
    }
  }
  
  // Handle both ImageUrl (from backend) and imageUrl (local frontend) casing
  const imageUrl = ad.imageUrl || ad.ImageUrl || '/default-product.jpg';
  
  return {
    id: ad.id || ad.Id,
    title: ad.title || ad.Title || 'Untitled Advertisement',
    description: ad.description || ad.Description || '',
    buttonText: ad.buttonText || ad.ButtonText || 'View More',
    linkUrl: ad.linkUrl || ad.LinkUrl || '#',
    imageUrl: formatImageUrl(imageUrl),  // Format URL to ensure it works
    displayOrder: ad.displayOrder || ad.DisplayOrder || 0,
    active: ad.active !== undefined ? ad.active : (ad.Active !== undefined ? ad.Active : true),
    backgroundColor: ad.backgroundColor || ad.BackgroundColor || '#3b82f6',
    buttonColorHex: ad.buttonColorHex || ad.ButtonColorHex || '#ec4899',
    startDate: startDate,
    startTime: startTime,
    endDate: endDate,
    endTime: endTime
  };
};

// Format image URL to handle various formats
const formatImageUrl = (url) => {
  if (!url) return '/default-product.jpg';
  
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

// Auto-advance carousel in preview
let carouselInterval = null;
const startCarousel = () => {
  // Removing auto-rotation functionality in preview
  // Just clear any existing interval to be safe
  if (carouselInterval) {
    clearInterval(carouselInterval);
  }
  
  // No longer setting a new interval
};

// Toggle sidebar
const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value;
};

// Add these constants for image dimensions
const RECOMMENDED_IMAGE_DIMENSIONS = {
  width: 800,  // Base width for optimal display
  height: 600, // Base height for optimal display
  aspectRatio: 4/3, // Maintain this aspect ratio for best display
  maxFileSize: 10 * 1024 * 1024, // 10MB in bytes
};

// Add validation function
const validateImage = (file: File): Promise<{ valid: boolean; message?: string }> => {
  return new Promise((resolve) => {
    if (file.size > RECOMMENDED_IMAGE_DIMENSIONS.maxFileSize) {
      resolve({ valid: false, message: t('advertisementManagement.validation.fileTooLarge') });
      return;
    }

    const img = new Image();
    img.onload = () => {
      const aspectRatio = img.width / img.height;
      const isAspectRatioValid = Math.abs(aspectRatio - RECOMMENDED_IMAGE_DIMENSIONS.aspectRatio) < 0.1;

      if (!isAspectRatioValid) {
        resolve({ 
          valid: false, 
          message: `Image aspect ratio should be close to 4:3 (current: ${img.width}:${img.height})` 
        });
        return;
      }

      if (img.width < RECOMMENDED_IMAGE_DIMENSIONS.width || img.height < RECOMMENDED_IMAGE_DIMENSIONS.height) {
        resolve({ 
          valid: false, 
          message: `Image dimensions should be at least ${RECOMMENDED_IMAGE_DIMENSIONS.width}x${RECOMMENDED_IMAGE_DIMENSIONS.height}px` 
        });
        return;
      }

      resolve({ valid: true });
    };

    img.onerror = () => {
      resolve({ valid: false, message: 'Invalid image file' });
    };

    img.src = URL.createObjectURL(file);
  });
};

// Modify the handleFileSelect function
const handleFileSelect = async (event: Event) => {
  const input = event.target as HTMLInputElement;
  if (!input.files?.length) return;

  const file = input.files[0];
  const validation = await validateImage(file);

  if (!validation.valid) {
    // Show error message
    alert(validation.message);
    input.value = ''; // Clear the input
    return;
  }

  // Continue with the upload if validation passes
  uploading.value = true;
  try {
    // Create a FileList-like object to pass to uploadFiles
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(file);
    await uploadFiles(dataTransfer.files);
  } catch (error) {
    console.error('Upload failed:', error);
    alert('Failed to upload image. Please try again.');
  } finally {
    uploading.value = false;
  }
};

// Modify the handleFileDrop function
const handleFileDrop = async (event: DragEvent) => {
  isDragging.value = false;
  const files = event.dataTransfer?.files;
  if (!files?.length) return;

  const file = files[0];
  const validation = await validateImage(file);

  if (!validation.valid) {
    alert(validation.message);
    return;
  }

  // Continue with the upload if validation passes
  uploading.value = true;
  try {
    // Create a FileList-like object to pass to uploadFiles
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(file);
    await uploadFiles(dataTransfer.files);
  } catch (error) {
    console.error('Upload failed:', error);
    alert('Failed to upload image. Please try again.');
  } finally {
    uploading.value = false;
  }
};

// Cloudinary upload with backend integration
const uploadFiles = async (files) => {
  uploading.value = true;
  let uploadedCount = 0;
  let localPreviewCount = 0;
  
  // Ensure advertisements.value is an array
  if (!Array.isArray(advertisements.value)) {
    advertisements.value = [];
  }
  
  try {
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      // Verify we have a real File object, not a string
      console.log('File type check:', file);
      console.log('Is File?', file instanceof File);
      console.log('File size:', file.size, 'bytes');
      
      try {
        // Step 1: Upload the file to Cloudinary - we pass the actual File object
        const cloudinaryUrl = await advertisementService.uploadToCloudinary(file);
        console.log(`Uploaded to Cloudinary: ${cloudinaryUrl}`);
        
        // Step 2: Create advertisement data with the secure URL
        const newAd = {
          Title: 'Offres Spéciales',
          Description: 'Découvrez nos produits en promotion avec des réductions exceptionnelles.',
          ButtonText: 'Voir les offres',
          LinkUrl: '/products?discountedOnly=true',
          ImageUrl: cloudinaryUrl, // Step 3: Use the Cloudinary URL
          BackgroundColor: 'linear-gradient(to right, #d946ef, #ec4899)', // from-fuchsia-600 to-rose-600 gradient
          ButtonColorHex: '#ec4899', // Pink button color by default
          Active: true,
          DisplayOrder: advertisements.value.length + 1,
          StartDate: null,
          EndDate: null
        };
        
        try {
          // Step 4: POST clean object to API
          const response = await api.post('/Advertisement', newAd);
          
          // Success - use the returned advertisement
          uploadedCount++;
          advertisements.value.push(response.data);
        } catch (apiError) {
          console.error('Error saving to API, using local only:', apiError);
          
          // If API fails, add to local list only with a temporary ID
          advertisements.value.push({
            ...newAd,
            id: `temp_${Date.now()}_${i}`,
            createdAt: new Date().toISOString()
          });
          localPreviewCount++;
        }
      } catch (uploadError) {
        console.warn(`Error uploading image ${i+1} to Cloudinary:`, uploadError);
         
        // Use default image as fallback
        const fallbackAd = {
          ImageUrl: '/default-product.jpg',
          Title: 'New Offer',
          Description: 'Product promotion',
          ButtonText: 'View Offers',
          LinkUrl: '/products?discountedOnly=true',
          BackgroundColor: 'linear-gradient(to right, #d946ef, #ec4899)', // from-fuchsia-600 to-rose-600 gradient
          ButtonColorHex: '#ec4899', // Pink button color by default
          Active: true,
          DisplayOrder: advertisements.value.length + 1,
          StartDate: null,
          EndDate: null
        };
        
        try {
          // Try to save to the backend
          const savedAd = await advertisementService.createAdvertisement(fallbackAd);
          advertisements.value.push(savedAd);
        } catch (apiError) {
          // If API fails, add to local list only
          advertisements.value.push({
            ...fallbackAd,
            id: `temp_${Date.now()}_${i}`,
            createdAt: new Date().toISOString()
          });
        }
      }
    }
    
    // Save drafts after adding new advertisements
    saveDrafts();
    
    if (uploadedCount === files.length && localPreviewCount === 0) {
      toast.success(t('advertisementManagement.notifications.uploadSuccess'), {
        position: "top-right",
        autoClose: 3000,
      });
    } else if (uploadedCount > 0 && localPreviewCount > 0) {
      toast.info(t('advertisementManagement.notifications.uploadPartial', { count: uploadedCount, local: localPreviewCount }), {
        position: "top-right",
        autoClose: 4000,
      });
    } else if (localPreviewCount > 0) {
      toast.warning(t('advertisementManagement.notifications.uploadLocal', { count: localPreviewCount }), {
        position: "top-right",
        autoClose: 5000,
      });
    } else {
      toast.warning(t('advertisementManagement.notifications.uploadFailed'), {
        position: "top-right",
        autoClose: 3000,
      });
    }
  } catch (error) {
    console.error('Upload batch error:', error);
    toast.error('Failed to process uploads. Please try again.', {
      position: "top-right",
      autoClose: 3000,
    });
  } finally {
    uploading.value = false;
  }
};

// Drag and drop reordering
const handleDragStart = (event, index) => {
  draggedItemIndex.value = index;
  isDragging.value = true;
  event.dataTransfer.effectAllowed = 'move';
};

const handleDragEnter = (event, index) => {
  event.target.closest('[draggable]').classList.add('bg-indigo-900');
};

const handleDrop = (event, index) => {
  event.target.closest('[draggable]').classList.remove('bg-indigo-900');
  
  if (draggedItemIndex.value !== null && draggedItemIndex.value !== index) {
    // Reorder the advertisements array
    const items = [...advertisements.value];
    const draggedItem = items[draggedItemIndex.value];
    
    // Remove the dragged item
    items.splice(draggedItemIndex.value, 1);
    
    // Insert it at the new position
    items.splice(index, 0, draggedItem);
    
    // Update the advertisements array
    advertisements.value = items;
    
    // Reset the currentAdIndex if needed
    if (currentAdIndex.value === draggedItemIndex.value) {
      currentAdIndex.value = index;
    }
    
    // Update the displayOrder properties based on the new array order
    updateDisplayOrder();
    
    // Save the updated order to drafts
    saveDrafts();
  }
  
  draggedItemIndex.value = null;
  isDragging.value = false;
};

// New function to update displayOrder properties after reordering
const updateDisplayOrder = () => {
  advertisements.value.forEach((ad, index) => {
    // Update the displayOrder property to match the new position (1-based)
    ad.displayOrder = index + 1;
    ad.DisplayOrder = index + 1; // For compatibility with backend format
  });
};

// Ad management functions
const selectAd = (ad) => {
  selectedAd.value = { ...ad };
  
  // Save the selected ad to drafts
  saveDrafts();
};

const updateAdConfig = () => {
  // Validate dates before updating
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Reset time for comparison
  
  // Combine date and time for validation
  let startDateTime = null;
  let endDateTime = null;
  
  if (selectedAd.value.startDate) {
    startDateTime = new Date(selectedAd.value.startDate);
    if (selectedAd.value.startTime) {
      const [hours, minutes] = selectedAd.value.startTime.split(':');
      startDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    } else {
      startDateTime.setHours(0, 0, 0, 0); // Default to start of day if no time specified
    }
  }
  
  if (selectedAd.value.endDate) {
    endDateTime = new Date(selectedAd.value.endDate);
    if (selectedAd.value.endTime) {
      const [hours, minutes] = selectedAd.value.endTime.split(':');
      endDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    } else {
      endDateTime.setHours(23, 59, 59, 999); // Default to end of day if no time specified
    }
  }
  
  // Validate start date is not in the past
  if (startDateTime && startDateTime < today) {
    toast.error(t('advertisementManagement.notifications.startDateInPast'), {
      position: "top-right",
      autoClose: 4000,
    });
    return;
  }
  
  // Validate end date is after start date
  if (startDateTime && endDateTime && endDateTime <= startDateTime) {
    toast.error(t('advertisementManagement.notifications.endDateBeforeStart'), {
      position: "top-right",
      autoClose: 4000,
    });
    return;
  }
  
  // Create a copy of the selected ad with combined datetime for API
  const updatedAd = { ...selectedAd.value };
  
  // Set combined datetime ISO strings for backend
  if (startDateTime) {
    updatedAd.startDate = startDateTime.toISOString();
  } else {
    updatedAd.startDate = null;
  }
  
  if (endDateTime) {
    updatedAd.endDate = endDateTime.toISOString();
  } else {
    updatedAd.endDate = null;
  }
  
  const index = advertisements.value.findIndex(ad => ad.id === selectedAd.value.id);
  if (index !== -1) {
    // Update the actual advertisement in the array for permanent storage
    advertisements.value[index] = updatedAd;
    
    // Save the updated ad to drafts
    saveDrafts();
    
    toast.success(t('advertisementManagement.notifications.adSaved'), {
      position: "top-right",
      autoClose: 2000,
    });
    selectedAd.value = null;
  }
};

const removeAd = (index) => {
  adToRemove.value = index;
  showRemoveAdDialog.value = true;
};

const confirmRemoveAd = async () => {
  try {
    const index = adToRemove.value;
    const adToDelete = advertisements.value[index];
    
    // If the ad has a real ID (not a temporary one), delete it from the database
    if (adToDelete && adToDelete.id && !adToDelete.id.toString().startsWith('temp_')) {
      try {
        await advertisementService.deleteAdvertisement(adToDelete.id);
        
        // Also remove from allAdvertisements array to prevent reappearing
        const adIndex = allAdvertisements.value.findIndex(ad => ad.id === adToDelete.id);
        if (adIndex !== -1) {
          allAdvertisements.value.splice(adIndex, 1);
        }
      } catch (error) {
        console.error('Error deleting advertisement:', error);
        toast.error(t('advertisementManagement.notifications.deleteServerFailed'), {
          position: "top-right",
          autoClose: 3000,
        });
        return;
      }
    }
    
    // Remove from local array
    advertisements.value.splice(index, 1);
    
    // Update currentAdIndex if needed
    if (currentAdIndex.value >= advertisements.value.length) {
      currentAdIndex.value = Math.max(0, advertisements.value.length - 1);
    }
    
    // Save the updated list to drafts
    saveDrafts();
    
    // Update localStorage for other pages
    await refreshHomePageAdvertisements();
    
    // Show a single success notification
    toast.success(t('advertisementManagement.notifications.adDeleted'), {
      position: "top-right",
      autoClose: 3000,
    });
    
    adToRemove.value = null;
  } catch (error) {
    console.error('Error in confirmRemoveAd:', error);
    toast.error('Failed to remove advertisement', {
      position: "top-right",
      autoClose: 3000,
    });
  }
};

// Toggle ad active status
const toggleAdStatus = async (index) => {
  try {
    const ad = advertisements.value[index];
    
    // Only use the API for ads that are already saved (have a real ID)
    if (ad.id && !ad.id.toString().startsWith('temp_')) {
      // Show loading toast
      const loadingToastId = toast.loading(t('advertisementManagement.notifications.toggling'), {
        position: "top-right"
      });
      
      try {
        // Call the API to toggle active state
        const response = await advertisementService.toggleActive(ad.id);
        
        // Update the local state based on the response
        if (response && response.active !== undefined) {
          ad.active = response.active;
        } else {
          // If we don't get the state back, just toggle it
          ad.active = !ad.active;
        }
        
        // Close the loading toast and show success
        toast.update(loadingToastId, {
          render: ad.active 
            ? t('advertisementManagement.notifications.activated')
            : t('advertisementManagement.notifications.deactivated'),
          type: "success",
          isLoading: false,
          autoClose: 2000
        });
      } catch (error) {
        console.error('Error toggling ad status:', error);
        toast.update(loadingToastId, {
          render: t('advertisementManagement.notifications.toggleFailed'),
          type: "error",
          isLoading: false,
          autoClose: 3000
        });
      }
    } else {
      // For unsaved ads, just toggle the state locally
      ad.active = !ad.active;
      
      // Show a toast indicating local change only
      toast.info(t('advertisementManagement.notifications.localToggle'), {
        position: "top-right",
        autoClose: 3000
      });
    }
    
    // Save drafts after toggling
    saveDrafts();
  } catch (error) {
    console.error('Error in toggleAdStatus:', error);
    toast.error(t('advertisementManagement.notifications.toggleFailed'), {
      position: "top-right",
      autoClose: 3000
    });
  }
};

// Load saved advertisements on mount
onMounted(async () => {
  let loadingToastId = null;
  
  try {
    // First check authentication
    const isAuthorized = await checkAuth();
    if (!isAuthorized) return;
    
    // Show loading toast - make sure we capture the ID
    loadingToastId = toast.loading('Loading advertisements...', {
      position: "top-right",
      autoClose: false
    });
    console.log('Toast ID:', loadingToastId);
    
    // Load all advertisements including expired ones
    await loadAllAdvertisements();
    
    // Start the expiration checker to automatically deactivate expired ads
    startExpirationChecker();
    
    // If we have advertisements loaded properly, update the toast
    if (advertisements.value.length > 0) {
      if (loadingToastId) {
        toast.update(loadingToastId, {
          render: 'Advertisements loaded successfully!',
          type: 'success',
          isLoading: false,
          autoClose: 2000
        });
      }
      
      // Start the carousel for preview
      startCarousel();
    } else {
      // No ads found, show appropriate message
      if (loadingToastId) {
        toast.update(loadingToastId, {
          render: t('advertisementManagement.adsList.noAds'),
          type: 'info',
          isLoading: false,
          autoClose: 3000
        });
      }
    }
  } catch (error) {
    console.error('Error in onMounted:', error);
    
    // Make sure to close the loading toast
    if (loadingToastId) {
      try {
        toast.update(loadingToastId, {
          render: t('advertisementManagement.notifications.initFailed'),
          type: 'error',
          isLoading: false,
          autoClose: 3000
        });
      } catch (toastError) {
        console.error('Error updating toast:', toastError);
        toast.error(t('advertisementManagement.notifications.initFailed'), {
          position: "top-right",
          autoClose: 3000
        });
      }
    } else {
      toast.error(t('advertisementManagement.notifications.initFailed'), {
        position: "top-right",
        autoClose: 3000
      });
    }
  } finally {
    // Ensure the loading toast is always closed (after a short delay to show any updates)
    if (loadingToastId) {
      setTimeout(() => {
        try {
          // Use the correct method for vue3-toastify to close a specific toast
          toast.remove(loadingToastId);
          console.log('Toast removed successfully');
        } catch (e) {
          console.error('Error removing toast:', e);
          
          // Try alternative methods
          try {
            // Try to clear all toasts as a last resort
            toast.clearAll();
            console.log('Cleared all toasts');
          } catch (e2) {
            console.error('Failed to clear toasts:', e2);
          }
        }
      }, 3500);
    }
    
    isAuthReady.value = true;
  }
  
  // Load ad request data if redirected from ad requests management
  loadAdRequestData();
});

// Watch for changes in advertisements to restart carousel
watch(advertisements, () => {
  startCarousel();
}, { deep: true });

// Clean up on unmount
onUnmounted(() => {
  if (carouselInterval) {
    clearInterval(carouselInterval);
  }
});

// View Homepage function
const viewHomepage = () => {
  // First, make sure local storage is updated with latest changes
  refreshHomePageAdvertisements().then(() => {
    // Trigger storage event to refresh ads on any open pages
    try {
      // This is a hack to trigger the storage event on the same window
      // Normally storage events only fire on other tabs/windows
      localStorage.setItem('homeAdvertisements_timestamp', Date.now().toString());
    } catch (e) {
      console.warn('Could not trigger storage event:', e);
    }
    
    // Open homepage in a new tab
    window.open('/', '_blank');
  });
};

// Helper function to navigate to links properly
const navigateToPreviewLink = (url) => {
  if (!url) return;
  
  // Check if the URL is external (absolute URL)
  if (url.match(/^https?:\/\//) || url.startsWith('www.')) {
    // If it starts with www. but doesn't have a protocol, add https://
    const fullUrl = url.startsWith('www.') ? `https://${url}` : url;
    // Open external URLs in a new tab
    window.open(fullUrl, '_blank');
  } else {
    // For internal links, open with router base URL
    window.open(`${window.location.origin}${url}`, '_blank');
  }
};

// Helper function to save drafts - no longer using localStorage
const saveDrafts = () => {
  try {
    // This function is kept for compatibility but does nothing now
    console.log('Draft saving disabled - advertisements only saved to API');
    return true;
  } catch (error) {
    console.warn('Failed to save advertisement drafts:', error);
    return false;
  }
};

// Helper function to clear drafts after successful save
const clearDrafts = () => {
  try {
    // Clear advertisement drafts from component state only
    console.log('Clearing draft advertisements');
    return true;
  } catch (error) {
    console.warn('Failed to clear advertisement drafts:', error);
    return false;
  }
};

// Watch for changes to advertisements and selectedAd to save drafts
watch([advertisements, selectedAd], () => {
  saveDrafts();
}, { deep: true });

// Add a new debug function to trace what's happening with advertisement saving
// const debugSaveProcess = (message, data = null) => {
//   const timestamp = new Date().toISOString().slice(11, 19); // HH:MM:SS
//   console.log(`[${timestamp}] 🔍 ${message}`, data !== null ? data : '');
// };

// Save advertisements function - remove debugging but keep functionality
const saveAdvertisements = async () => {
  isSaving.value = true;
  let savedCount = 0;
  let failedCount = 0;
  let validationErrors = 0;
  
  try {
    // Special case: If advertisements array is empty, clear everything
    if (advertisements.value.length === 0) {
      try {
        // Get existing advertisements to delete them
        const existingAds = await advertisementService.getAllAdvertisements();
        
        // Delete each advertisement
        for (const ad of existingAds) {
          if (ad.id) {
            await advertisementService.deleteAdvertisement(ad.id);
          }
        }
        
        toast.success(t('advertisementManagement.notifications.allCleared'), {
          position: "top-right",
          autoClose: 3000,
        });
        
        isSaving.value = false;
        return;
      } catch (clearError) {
        console.error('Error clearing advertisements:', clearError);
        toast.error(t('advertisementManagement.notifications.clearFailed'), {
          position: "top-right",
          autoClose: 3000,
        });
        isSaving.value = false;
        return;
      }
    }
    
    // Ensure display order matches array order before saving
    updateDisplayOrder();
    
    // Process each advertisement individually
    for (let i = 0; i < advertisements.value.length; i++) {
      const ad = advertisements.value[i];
      
      try {
        // Validate dates
        const now = new Date();
        
        // Only validate start dates for new advertisements (without ID) 
        // Allow existing advertisements to have start dates in the past
        if (!ad.id && ad.startDate && new Date(ad.startDate) < now) {
          console.warn(`New advertisement "${ad.title || ad.Title}" has a start date/time in the past. Skipping.`);
          validationErrors++;
          continue;
        }
        
        // Still validate end dates being before start dates for all ads
        if (ad.startDate && ad.endDate && new Date(ad.endDate) <= new Date(ad.startDate)) {
          console.warn(`Advertisement "${ad.title || ad.Title}" has an end date/time before start date/time. Skipping.`);
          validationErrors++;
          continue;
        }
        
        // Make a clean copy of the ad with standardized property names for backend
        const cleanAd = {
          Title: ad.title || ad.Title || '',
          Description: ad.description || ad.Description || '',
          ButtonText: ad.buttonText || ad.ButtonText || '',
          LinkUrl: ad.linkUrl || ad.LinkUrl || '',
          ImageUrl: ad.imageUrl || ad.ImageUrl || '/default-product.jpg',
          DisplayOrder: ad.displayOrder !== undefined ? ad.displayOrder : (ad.DisplayOrder !== undefined ? ad.DisplayOrder : i + 1),
          Active: ad.active !== undefined ? ad.active : (ad.Active !== undefined ? ad.Active : true),
          BackgroundColor: ad.backgroundColor || ad.BackgroundColor || '#3b82f6',
          ButtonColorHex: ad.buttonColorHex || ad.ButtonColorHex || '#ec4899',
          StartDate: ad.startDate ? new Date(ad.startDate).toISOString() : null,
          EndDate: ad.endDate ? new Date(ad.endDate).toISOString() : null
        };
        
        if (ad.id && !ad.id.toString().startsWith('temp_')) {
          // Update existing ad in the database
          await advertisementService.updateAdvertisement(ad.id, cleanAd);
        } else {
          // Create new ad in the database
          const savedAd = await advertisementService.createAdvertisement(cleanAd);
          
          // Replace the temporary ID with the real one
          if (savedAd && savedAd.id) {
            advertisements.value[i].id = savedAd.id;
          }
        }
        savedCount++;
      } catch (individualError) {
        console.error(`Error saving ad: ${ad.title || ad.Title}`, individualError);
        failedCount++;
      }
    }
    
    // After all advertisements are saved, update all advertisements list including expired ones
    await loadAllAdvertisements();
    
    // Clear the drafts since we've successfully saved
    if (failedCount === 0) {
      clearDrafts();
    }
    
    if (validationErrors > 0) {
      toast.warning(t('advertisementManagement.notifications.invalidDates', { count: validationErrors }), {
        position: "top-right",
        autoClose: 4000,
      });
    }
    
    if (failedCount === 0) {
      toast.success(t('advertisementManagement.notifications.savedCount', { count: savedCount }), {
        position: "top-right",
        autoClose: 3000,
      });
    } else {
      toast.warning(t('advertisementManagement.notifications.partialSave', { success: savedCount, failed: failedCount }), {
        position: "top-right",
        autoClose: 4000,
      });
    }
  } catch (error) {
    console.error('Save error:', error);
    toast.error(t('advertisementManagement.notifications.saveFailed'), {
      position: "top-right",
      autoClose: 3000,
    });
  } finally {
    isSaving.value = false;
  }
};

// Function to refresh home page advertisements
const refreshHomePageAdvertisements = async () => {
  console.log('Refreshing home page advertisements');
  
  // No longer using localStorage - just log the action
  console.log('Advertisement changes will be saved to API only');
  
  return true;
};

// Function to refresh and reload all advertisements
const refreshAllAdvertisements = async () => {
  isRefreshing.value = true;
  try {
    // Reload from API
    const ads = await advertisementService.getAllAdvertisements();
    advertisements.value = Array.isArray(ads) ? ads : [];
    
    // Update local storage with active ads
    await refreshHomePageAdvertisements();
    
    // Save the freshly loaded ads as drafts
    saveDrafts();
    
    toast.success(t('advertisementManagement.notifications.refreshSuccess'), {
      position: "top-right",
      autoClose: 2000,
    });
  } catch (error) {
    console.error('Error refreshing advertisements:', error);
    toast.error(t('advertisementManagement.notifications.refreshFailed'), {
      position: "top-right",
      autoClose: 3000,
    });
  } finally {
    isRefreshing.value = false;
  }
};

// Add a warning for unsaved changes when leaving the page
onBeforeUnmount(() => {
  // Keep the draft state even when navigating away
  saveDrafts();
});

// Add a function to discard drafts and reload advertisements
const discardDrafts = async () => {
  showDiscardDialog.value = true;
};

const confirmDiscardChanges = async () => {
  isRefreshing.value = true;
  try {
    // Clear drafts first
    clearDrafts();
    
    // Also clear localStorage for home page advertisements
    localStorage.removeItem('homeAdvertisements');
    localStorage.removeItem('homeAdvertisements_timestamp');
    
    // Dispatch a custom event to notify other components
    window.dispatchEvent(new CustomEvent('advertisementUpdated', {
      detail: { 
        timestamp: Date.now(),
        source: 'admin-panel',
        action: 'cleared',
        count: 0
      }
    }));
    
    // Reset the UI state
    advertisements.value = [];
    selectedAd.value = null;
    
    // No longer reload from API - instead show empty state
    toast.success(t('advertisementManagement.notifications.draftsDiscarded'), {
      position: "top-right",
      autoClose: 3000,
    });
    
    // Add a refresh button to the toast to allow manual refresh if needed
    toast.info(
      t('advertisementManagement.notifications.manualRefresh'),
      {
        position: "top-right",
        autoClose: 5000,
        onClick: () => refreshAllAdvertisements()
      }
    );
  } catch (error) {
    console.error('Error discarding drafts:', error);
    toast.error(t('advertisementManagement.notifications.discardFailed'), {
      position: "top-right",
      autoClose: 3000,
    });
  } finally {
    isRefreshing.value = false;
  }
};

// Add a computed property to check for drafts
const hasDrafts = computed(() => {
  try {
    return !!localStorage.getItem(DRAFT_ADS_KEY);
  } catch (e) {
    console.warn('Error accessing localStorage:', e);
    return false;
  }
});

// Watch for changes in the selectedAd to update the preview in real-time
watch(selectedAd, (newValue) => {
  if (newValue) {
    const index = advertisements.value.findIndex(ad => ad.id === newValue.id);
    if (index !== -1) {
      // Set currentAdIndex to the selected ad to see changes in preview
      currentAdIndex.value = index;
      
      // No need to update the actual advertisements array here
      // The preview will use the selectedAd value directly via the currentAd computed property
      
      // Still save the draft state
      saveDrafts();
    }
  }
}, { deep: true });

// Add a function to handle canceling edits
const cancelEditing = () => {
  // Reset the selectedAd to null
  selectedAd.value = null;
  
  // Show success message
  toast.info(t('advertisementManagement.notifications.editingCanceled'), {
    position: "top-right",
    autoClose: 2000,
  });
};

// Function to open the color picker
const openColorPicker = () => {
  // If current background is a gradient, set a default color
  if (selectedAd.value.backgroundColor.includes('gradient')) {
    solidBackgroundColor.value = '#3b82f6'; // Default blue color
  } else {
    // For solid colors, use the current background color
    solidBackgroundColor.value = selectedAd.value.backgroundColor;
  }
  // Trigger the native color picker click
  bgColorInput.value.click();
};

// Function to update the background color when the color picker changes
const updateBackgroundColor = () => {
  // Update the background with the selected solid color
  selectedAd.value.backgroundColor = solidBackgroundColor.value;
};

// Add a computed property for expired ads
const expiredAds = computed(() => {
  const now = new Date();
  const allAds = [];
  
  // First try to get expired ads from the current advertisements array
  const currentExpired = allAdvertisements.value.filter(ad => {
    // Check if it has an end date and it's in the past
    const endDate = ad.endDate || ad.EndDate;
    if (!endDate) return false;
    
    if (ad.endTime) {
      const endDateTime = new Date(endDate);
      const [hours, minutes] = ad.endTime.split(':');
      endDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
      return endDateTime < now;
    } else {
      const endDateObj = new Date(endDate);
      endDateObj.setHours(23, 59, 59, 999); // End of day
      return endDateObj < now;
    }
  });
  
  allAds.push(...currentExpired);
  
  // Sort by end date (most recently expired first)
  return allAds.sort((a, b) => {
    const dateA = new Date(a.endDate || a.EndDate);
    const dateB = new Date(b.endDate || b.EndDate);
    return dateB - dateA; // Descending order
  });
});

// Store all ads including expired ones
const allAdvertisements = ref([]);

// Function to load all advertisements including expired ones
const loadAllAdvertisements = async () => {
  try {
    console.log('Loading all advertisements including expired ones...');
    const ads = await advertisementService.getAllAdvertisements();
    
    if (Array.isArray(ads) && ads.length > 0) {
      // Check for expired ads and update their status
      const now = new Date();
      const updatedAds = await Promise.all(ads.map(async ad => {
        // Check if the ad has an end date and it's in the past
        const endDate = ad.endDate || ad.EndDate;
        if (endDate) {
          const endDateTime = new Date(endDate);
          if (ad.endTime) {
            const [hours, minutes] = ad.endTime.split(':');
            endDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
          } else {
            endDateTime.setHours(23, 59, 59, 999); // End of day
          }
          
          // If end date has passed and ad is still active, update it to inactive
          if (endDateTime < now && (ad.active === true || ad.Active === true)) {
            console.log(`Ad "${ad.title || ad.Title}" has expired. Setting to inactive.`);
            
            // Update the ad status in our local object
            ad.active = false;
            ad.Active = false;
            
            // If it has a real ID (not a temporary one), update it in the database
            if (ad.id && !ad.id.toString().startsWith('temp_')) {
              try {
                await advertisementService.updateAdvertisement(ad.id, {
                  ...ad,
                  Active: false
                });
                console.log(`Updated ad ${ad.id} status to inactive in database`);
              } catch (updateError) {
                console.error(`Failed to update expired ad ${ad.id} status:`, updateError);
              }
            }
          }
        }
        return ad;
      }));
      
      allAdvertisements.value = updatedAds;
      console.log(`Loaded ${ads.length} total advertisements`);
      
      // Now filter the active ones for the main display
      const validAds = updatedAds.filter(ad => {
        // First check if active
        const isActive = ad.active !== undefined ? ad.active : (ad.Active !== undefined ? ad.Active : true);
        if (!isActive) return false;
        
        // Check if expired
        const endDate = ad.endDate || ad.EndDate;
        if (endDate) {
          if (ad.endTime) {
            const endDateTime = new Date(endDate);
            const [hours, minutes] = ad.endTime.split(':');
            endDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
            return endDateTime >= now;
          } else {
            const endDateObj = new Date(endDate);
            endDateObj.setHours(23, 59, 59, 999); // End of day
            return endDateObj >= now;
          }
        }
        
        // No end date means not expired
        return true;
      });
      
      advertisements.value = validAds;
      console.log(`Filtered to ${validAds.length} active, non-expired advertisements`);
      
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error loading all advertisements:', error);
    return false;
  }
};

// Add a function to restore an expired ad by updating its end date
const restoreExpiredAd = async (ad, index) => {
  adToRestore.value = { ad, index };
  restoreDialogMessage.value = t('confirm.restoreAdvertisement', { title: ad.title || ad.Title });
  showRestoreDialog.value = true;
};

const confirmRestoreAd = async () => {
  try {
    const { ad, index } = adToRestore.value;
    
    // Set a new end date 30 days in the future
    const newEndDate = new Date();
    newEndDate.setDate(newEndDate.getDate() + 30);
    
    // Create a copy of the ad with the updated end date
    const updatedAd = { ...ad };
    updatedAd.endDate = newEndDate.toISOString().split('T')[0]; // Format as YYYY-MM-DD
    updatedAd.EndDate = updatedAd.endDate; // For compatibility
    
    // If it was inactive, make it active again
    updatedAd.active = true;
    updatedAd.Active = true;
    
    // Save to API if it has an ID
    if (updatedAd.id && !updatedAd.id.toString().startsWith('temp_')) {
      toast.info(t('advertisementManagement.notifications.updatingEndDate', { date: newEndDate.toLocaleDateString() }), {
        position: "top-right",
        autoClose: 2000,
      });
      
      try {
        await advertisementService.updateAdvertisement(updatedAd.id, updatedAd);
        toast.success(t('advertisementManagement.notifications.adRestored'), {
          position: "top-right",
          autoClose: 3000,
        });
      } catch (error) {
        console.error('Error updating advertisement:', error);
        toast.error(t('advertisementManagement.notifications.updateServerFailed'), {
          position: "top-right",
          autoClose: 3000,
        });
        return;
      }
    }
    
    // Remove from expired ads
    const expiredAdsCopy = [...expiredAds.value];
    expiredAdsCopy.splice(index, 1);
    
    // Update the all advertisements array
    const adIndex = allAdvertisements.value.findIndex(a => a.id === updatedAd.id);
    if (adIndex !== -1) {
      allAdvertisements.value[adIndex] = updatedAd;
    }
    
    // Add to active advertisements
    advertisements.value.push(updatedAd);
    
    // Save drafts
    saveDrafts();
    
    // Update localStorage for other pages
    await refreshHomePageAdvertisements();
    
    // Force recomputation of expiredAds
    await nextTick();
    
    adToRestore.value = null;
  } catch (error) {
    console.error('Error restoring expired ad:', error);
    toast.error('Failed to restore advertisement', {
      position: "top-right",
      autoClose: 3000,
    });
  }
};

// Add a function to remove an expired ad
const removeExpiredAd = async (index) => {
  const ad = expiredAds.value[index];
  expiredAdToDelete.value = { ad, index };
  deleteExpiredDialogMessage.value = t('confirm.deleteAdvertisement', { title: ad.title || ad.Title });
  showDeleteExpiredDialog.value = true;
};

const confirmDeleteExpiredAd = async () => {
  try {
    const { ad, index } = expiredAdToDelete.value;
    
    // If it has an ID and it's not a temporary one, delete from the API
    if (ad.id && !ad.id.toString().startsWith('temp_')) {
      toast.info('Deleting advertisement from server...', {
        position: "top-right",
        autoClose: 2000,
      });
      
      try {
        await advertisementService.deleteAdvertisement(ad.id);
        toast.success('Advertisement deleted successfully!', {
          position: "top-right",
          autoClose: 3000,
        });
      } catch (error) {
        console.error('Error deleting advertisement:', error);
        toast.error('Failed to delete advertisement from server', {
          position: "top-right",
          autoClose: 3000,
        });
        return;
      }
    }
    
    // Remove from all advertisements array
    const adIndex = allAdvertisements.value.findIndex(a => a.id === ad.id);
    if (adIndex !== -1) {
      allAdvertisements.value.splice(adIndex, 1);
    }
    
    // Save drafts
    saveDrafts();
    
    // Update localStorage for other pages
    await refreshHomePageAdvertisements();
    
    // Force recomputation of expiredAds
    await nextTick();
    
    toast.success('Expired advertisement removed', {
      position: "top-right",
      autoClose: 2000,
    });
    
    expiredAdToDelete.value = null;
  } catch (error) {
    console.error('Error removing expired ad:', error);
    toast.error('Failed to remove expired advertisement', {
      position: "top-right",
      autoClose: 3000,
    });
  }
};

// Add these after the existing ref declarations (around line 633)
const advertisement = ref({
  title: '',
  description: '',
  url: '',
  imageUrls: [],
  startDate: new Date(),
  endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Default to 30 days from now
  status: 'Active',
  isExpired: false,
  isDraft: false,
});

const imagePreviews = ref<Array<{url: string}>>([]);

// Clean up loadAdRequestData function - remove debugging but keep functionality
const loadAdRequestData = async () => {
  const requestId = route.query.requestId;
  if (requestId) {
    isLoading.value = true;
    try {
      // First check if this ad request has already been processed
      // by trying to get it and checking its status
      const response = await adRequestService.getAdRequestById(parseInt(requestId as string));
      const adRequest = response.data;
      
      // If the ad request has already been processed/approved, don't create a new advertisement
      if (adRequest.status === 'Approved') {
        toast.info('Cette demande a déjà été traitée. Aucune nouvelle publicité n\'a été créée.', {
          position: "top-right",
          autoClose: 5000,
        });
        
        // Remove the requestId from URL to prevent creating duplicate ads on refresh
        router.replace({ query: {} });
        
        isLoading.value = false;
        return;
      }
      
      // Extract imageUrls, handling both normalized format and raw API format
      let imageUrls = [];
      if (Array.isArray(adRequest.ImageUrls)) {
        imageUrls = adRequest.ImageUrls;
      } else if (adRequest.imageUrls && adRequest.imageUrls.$values) {
        // Handle raw API format
        imageUrls = adRequest.imageUrls.$values;
      }
      
      // Create a clean ad object ready for the backend
      const cleanAd = {
        Title: adRequest.Title || adRequest.title || '',
        Description: adRequest.Description || adRequest.description || '',
        ButtonText: 'View More',
        LinkUrl: adRequest.LinkUrl || adRequest.linkUrl || '#',
        ImageUrl: imageUrls.length > 0 ? imageUrls[0] : '/default-product.jpg',
        BackgroundColor: 'linear-gradient(to right, #d946ef, #ec4899)', // Default gradient
        ButtonColorHex: '#ec4899', // Default pink button
        Active: true, // Explicitly set to true for active ads
        DisplayOrder: advertisements.value.length + 1,
        StartDate: adRequest.StartDate || adRequest.startDate 
          ? new Date(adRequest.StartDate || adRequest.startDate).toISOString() 
          : new Date().toISOString(),
        EndDate: adRequest.EndDate || adRequest.endDate 
          ? new Date(adRequest.EndDate || adRequest.endDate).toISOString() 
          : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      };
      
      // Immediately create the advertisement in the database
      try {
        // Create the advertisement in the database right away
        const savedAd = await advertisementService.createAdvertisement(cleanAd);
        
        // Create a local version with the real ID
        const newAd = {
          id: savedAd.id,
          ...cleanAd
        };
        
        // Add the new advertisement to the list
        advertisements.value.push(newAd);
        
        // Set it as the selected ad to open edit panel
        const mappedAd = mapAdvertisement(newAd);
        selectedAd.value = mappedAd;
        
        // Approve the ad request on the backend
        await adRequestService.approveAdRequest(parseInt(requestId as string));
        
        // Remove the requestId from URL to prevent creating duplicate ads on refresh
        router.replace({ query: {} });
        
        // Refresh the advertisements list
        await loadAllAdvertisements();
        
        toast.success(
          'Advertisement was created and published successfully! You can now customize it further if needed.\n\n' +
          'The advertisement is already active and visible on the homepage.',
          {
            position: "top-right",
            autoClose: 8000,
          }
        );
        
        // Generate image previews if there are additional images
        if (imageUrls.length > 1) {
          // If we have more than one image in the ad request, we'll make those available
          const additionalImages = imageUrls.slice(1);
          if (additionalImages.length > 0) {
            // Save these for potential later use
            localStorage.setItem('additionalAdImages', JSON.stringify(additionalImages));
            
            // Inform the user about additional images
            toast.info(`${additionalImages.length} additional image(s) are available from this request. You can upload them manually if needed.`, {
              position: "top-right",
              autoClose: 5000,
            });
          }
        }
      } catch (error) {
        console.error('Failed to create advertisement:', error);
        
        // If direct creation fails, fall back to the old flow with manual saving
        toast.warning(
          'Failed to create the advertisement automatically. Please complete the form manually and save.',
          {
            position: "top-right",
            autoClose: 5000,
          }
        );
        
        // Create a temporary ad for manual editing
        const tempAd = {
          id: `temp_${Date.now()}`,
          ...cleanAd
        };
        
        // Add the new advertisement to the list
        advertisements.value.push(tempAd);
        
        // Set it as the selected ad to open edit panel
        const mappedAd = mapAdvertisement(tempAd);
        selectedAd.value = mappedAd;
        
        // Generate image previews if there are additional images
        if (imageUrls.length > 1) {
          const additionalImages = imageUrls.slice(1);
          if (additionalImages.length > 0) {
            localStorage.setItem('additionalAdImages', JSON.stringify(additionalImages));
            
            toast.info(`${additionalImages.length} additional image(s) are available from this request. You can upload them manually if needed.`, {
              position: "top-right",
              autoClose: 5000,
            });
          }
        }
        
        // Approve the ad request on the backend
        await adRequestService.approveAdRequest(parseInt(requestId as string));
        
        // Remove the requestId from URL to prevent creating duplicate ads on refresh
        router.replace({ query: {} });
      }
      
      // Scroll to the edit panel
      setTimeout(() => {
        // Try to find the edit panel by various selectors
        const editPanel = document.querySelector('.bg-gray-900') || 
                         document.querySelector('.advertisement-edit-panel') ||
                         document.querySelector('.bg-gray-800.rounded-lg');
        if (editPanel) {
          editPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 500);
      
    } catch (error) {
      console.error('Error loading ad request data:', error);
      toast.error('Failed to load ad request data', {
        position: "top-right",
        autoClose: 3000,
      });
      
      // Remove the requestId from URL to prevent further attempts
      router.replace({ query: {} });
    } finally {
      isLoading.value = false;
    }
  }
};

// Add a function to check for expired ads periodically
const startExpirationChecker = () => {
  // Check once on page load
  checkForExpiredAds();
  
  // Then check every minute
  const expirationInterval = setInterval(checkForExpiredAds, 60000);
  
  // Clean up the interval when component is unmounted
  onBeforeUnmount(() => {
    clearInterval(expirationInterval);
  });
};

// Function to check for ads that have expired and update their status
const checkForExpiredAds = async () => {
  const now = new Date();
  let hasChanges = false;
  
  // Check all advertisements for expired end dates
  advertisements.value.forEach(async (ad, index) => {
    const endDate = ad.endDate || ad.EndDate;
    if (!endDate) return;
    
    let endDateTime = new Date(endDate);
    if (ad.endTime) {
      const [hours, minutes] = ad.endTime.split(':');
      endDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    } else {
      endDateTime.setHours(23, 59, 59, 999); // End of day
    }
    
    // If end date has passed and ad is still active, update it
    if (endDateTime < now && (ad.active === true || ad.Active === true)) {
      console.log(`Ad "${ad.title || ad.Title}" has expired during session. Setting to inactive.`);
      
      // Update the ad status in our local array
      advertisements.value[index].active = false;
      advertisements.value[index].Active = false;
      
      // If it has a real ID (not a temporary one), update it in the database
      if (ad.id && !ad.id.toString().startsWith('temp_')) {
        try {
          await advertisementService.updateAdvertisement(ad.id, {
            ...ad,
            Active: false
          });
          hasChanges = true;
        } catch (error) {
          console.error(`Failed to update expired ad ${ad.id} status:`, error);
        }
      }
    }
  });
  
  // If any ads were updated, refresh the advertisements list
  if (hasChanges) {
    await loadAllAdvertisements();
  }
};
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

[draggable] {
  transition: all 0.3s ease;
}

/* Animation for advertisement card hover */
.cursor-move:hover {
  box-shadow: 0 10px 25px -5px rgba(59, 130, 246, 0.5);
  transform: translateY(-5px) scale(1.03);
}

/* Animation for carousel image */
.transform.transition-transform.duration-500 {
  transition: transform 0.7s cubic-bezier(0.33, 1, 0.68, 1);
}

/* Custom animation for the upload area */
@keyframes pulse-border {
  0%, 100% {
    border-color: rgba(59, 130, 246, 0.6);
  }
  50% {
    border-color: rgba(59, 130, 246, 1);
  }
}

.border-dashed.border-gray-600 {
  animation: pulse-border 2s infinite;
}

/* Better carousel navigation styling */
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
</style>