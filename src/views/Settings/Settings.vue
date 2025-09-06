<!-- HelloWorld.vue -->
<template>
  <div class="min-h-screen bg-gray-50 pt-20">
    <!-- Confirmation Modal -->
    <transition name="modal-fade">
      <div v-if="showConfirmModal" class="fixed inset-0 z-50 flex items-center justify-center">
        <!-- Backdrop with blur effect -->
        <div class="absolute inset-0 bg-black/40 backdrop-blur-sm" @click="cancelAction"></div>
        
        <!-- Modal Card -->
        <div class="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-11/12 max-w-md transform transition-all duration-300 ease-in-out scale-100 p-6 border border-gray-100 dark:border-gray-700">
          <!-- Icon -->
          <div class="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-indigo-50 dark:bg-indigo-900/50 mb-6">
            <font-awesome-icon :icon="confirmIcon" class="h-8 w-8" :class="confirmIconColor" />
          </div>
          
          <!-- Title -->
          <h3 class="text-xl font-semibold text-center text-gray-900 dark:text-white mb-2">
            {{ confirmTitle }}
          </h3>
          
          <!-- Message -->
          <p class="text-gray-600 dark:text-gray-300 text-center mb-6">
            {{ confirmMessage }}
          </p>
          
          <!-- Buttons -->
          <div class="flex gap-4 justify-center">
            <button 
              @click="cancelAction" 
              class="px-5 py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-all duration-200"
            >
              {{ $t('common.cancel') }}
            </button>
            <button 
              @click="confirmAction" 
              :class="[
                'px-5 py-2.5 text-white rounded-lg transition-all duration-200 transform hover:scale-105',
                confirmType === 'delete' ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'
              ]"
            >
              {{ confirmButtonText }}
            </button>
          </div>
        </div>
      </div>
    </transition>

    <div class="container mx-auto px-4 py-8">
      <h1 class="text-3xl font-bold text-blue-600 mb-8">{{ $t('account.title') }}</h1>
      
      <!-- Loading state -->
      <div v-if="loading" class="flex justify-center items-center py-20">
        <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>

      <!-- Error state -->
      <div v-else-if="error" class="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative mb-6" role="alert">
        <strong class="font-bold">{{ $t('toast.error') }}</strong>
        <span class="block sm:inline"> {{ error }}</span>
      </div>
      
      <!-- Settings Layout with Sidebar and Content -->
      <div v-else class="flex flex-col md:flex-row gap-8">
        <!-- Settings Menu (Sidebar) -->
        <div class="w-full md:w-64 flex-shrink-0">
          <div class="bg-white rounded-lg shadow-md overflow-hidden">
            <div class="bg-blue-600 p-4">
              <h3 class="text-lg font-medium text-white">{{ $t('common.menu.title') }}</h3>
            </div>
            <nav class="divide-y divide-gray-200">
              <button 
                v-for="(item, index) in settingsMenu" 
                :key="index"
                @click="activeMenu = item.id"
                class="w-full px-4 py-3 flex items-center gap-3 text-left transition-colors"
                :class="activeMenu === item.id ? 'bg-blue-50 text-blue-600' : 'text-gray-700 hover:bg-gray-50'"
              >
                <font-awesome-icon :icon="item.icon" class="w-5 h-5" :class="activeMenu === item.id ? 'text-blue-600' : 'text-gray-500'" />
                <span>{{ item.label }}</span>
              </button>
            </nav>
          </div>
        </div>
        
        <!-- Settings Content -->
        <div class="flex-1 bg-white rounded-lg shadow-md p-6">
          <!-- Success notification -->
          <div v-if="successMessage" class="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded relative mb-6" role="alert">
            <span class="block sm:inline">{{ successMessage }}</span>
            <button @click="successMessage = ''" class="absolute top-0 bottom-0 right-0 px-4 py-3">
              <font-awesome-icon :icon="['fas', 'times']" />
            </button>
          </div>

          <!-- Personal Information -->
          <div v-if="activeMenu === 'personal'" class="space-y-6">
            <h2 class="text-2xl font-semibold text-gray-800 border-b pb-3">{{ $t('account.profile.title') }}</h2>
            <form @submit.prevent="showProfileConfirmation" class="space-y-6">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">{{ $t('account.profile.fullName') }}</label>
                  <input 
                    type="text" 
                    v-model="userProfile.fullName" 
                    required
                    class="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-3 transition-all duration-200 ease-in-out hover:bg-white hover:shadow-md focus:shadow-lg transform focus:translate-y-[-2px]" 
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">{{ $t('account.profile.email') }}</label>
                  <input 
                    type="email" 
                    v-model="userProfile.email" 
                    required
                    class="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-3 transition-all duration-200 ease-in-out hover:bg-white hover:shadow-md focus:shadow-lg transform focus:translate-y-[-2px]" 
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">{{ $t('account.profile.phone') }}</label>
                  <input 
                    type="tel" 
                    v-model="userProfile.phoneNumber" 
                    required
                    class="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-3 transition-all duration-200 ease-in-out hover:bg-white hover:shadow-md focus:shadow-lg transform focus:translate-y-[-2px]" 
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">{{ $t('settings.dateOfBirth') }}</label>
                  <input 
                    type="date" 
                    v-model="formattedDateOfBirth" 
                    required
                    class="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-3 transition-all duration-200 ease-in-out hover:bg-white hover:shadow-md focus:shadow-lg transform focus:translate-y-[-2px]" 
                  />
                </div>
              </div>

              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">{{ $t('account.profile.address1') }}</label>
                  <input 
                    type="text" 
                    v-model="userProfile.address1" 
                    required
                    class="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-3 transition-all duration-200 ease-in-out hover:bg-white hover:shadow-md focus:shadow-lg transform focus:translate-y-[-2px]" 
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">{{ $t('account.profile.address2') }} ({{ $t('settings.optional') }})</label>
                  <input 
                    type="text" 
                    v-model="userProfile.address2" 
                    class="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-3 transition-all duration-200 ease-in-out hover:bg-white hover:shadow-md focus:shadow-lg transform focus:translate-y-[-2px]" 
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">{{ $t('account.profile.city') }}</label>
                  <input 
                    type="text" 
                    v-model="userProfile.city" 
                    required
                    class="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-3 transition-all duration-200 ease-in-out hover:bg-white hover:shadow-md focus:shadow-lg transform focus:translate-y-[-2px]" 
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">{{ $t('account.profile.state') }}</label>
                  <input 
                    type="text" 
                    v-model="userProfile.state" 
                    required
                    class="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-3 transition-all duration-200 ease-in-out hover:bg-white hover:shadow-md focus:shadow-lg transform focus:translate-y-[-2px]" 
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">{{ $t('account.profile.postalCode') }}</label>
                  <input 
                    type="text" 
                    v-model="userProfile.postalCode" 
                    required
                    class="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-3 transition-all duration-200 ease-in-out hover:bg-white hover:shadow-md focus:shadow-lg transform focus:translate-y-[-2px]" 
                  />
                </div>
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">{{ $t('account.profile.country') }}</label>
                  <input 
                    type="text" 
                    v-model="userProfile.country" 
                    required
                    class="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-3 transition-all duration-200 ease-in-out hover:bg-white hover:shadow-md focus:shadow-lg transform focus:translate-y-[-2px]" 
                  />
                </div>
              </div>
              
              <button 
                type="submit" 
                class="mt-6 px-8 py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-lg hover:from-blue-600 hover:to-blue-800 transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
                :disabled="isSubmitting"
              >
                <span v-if="isSubmitting" class="inline-block animate-spin mr-2">⟳</span>
                {{ isSubmitting ? $t('settings.saving') : $t('account.profile.saveChanges') }}
              </button>
            </form>
          </div>
          
          <!-- Security Settings -->
          <div v-if="activeMenu === 'security'" class="space-y-6">
            <h2 class="text-2xl font-semibold text-gray-800 border-b pb-3">{{ $t('account.security.title') }}</h2>
            <div class="space-y-6">
              <div>
                <h3 class="text-lg font-medium text-gray-800 mb-3">{{ $t('account.security.changePassword') }}</h3>
                <form @submit.prevent="showPasswordConfirmation" class="space-y-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">{{ $t('account.security.currentPassword') }}</label>
                    <input 
                      type="password" 
                      v-model="passwordForm.currentPassword" 
                      required 
                      class="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-3 transition-all duration-200 ease-in-out hover:bg-white hover:shadow-md focus:shadow-lg transform focus:translate-y-[-2px]" 
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">{{ $t('account.security.newPassword') }}</label>
                    <input 
                      type="password" 
                      v-model="passwordForm.newPassword" 
                      required 
                      class="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-3 transition-all duration-200 ease-in-out hover:bg-white hover:shadow-md focus:shadow-lg transform focus:translate-y-[-2px]" 
                    />
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">{{ $t('account.security.confirmPassword') }}</label>
                    <input 
                      type="password" 
                      v-model="passwordConfirm" 
                      required 
                      class="w-full bg-gray-50 border border-gray-300 text-gray-900 rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-3 transition-all duration-200 ease-in-out hover:bg-white hover:shadow-md focus:shadow-lg transform focus:translate-y-[-2px]" 
                    />
                    <p v-if="passwordMismatch" class="text-red-500 text-sm mt-1">
                      {{ $t('settings.passwordMismatch') }}
                    </p>
                  </div>
                  <button 
                    type="submit" 
                    class="mt-6 px-8 py-3 bg-gradient-to-r from-blue-500 to-blue-700 text-white rounded-lg hover:from-blue-600 hover:to-blue-800 transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50"
                    :disabled="isSubmitting || passwordMismatch"
                  >
                    <span v-if="isSubmitting" class="inline-block animate-spin mr-2">⟳</span>
                    {{ isSubmitting ? $t('settings.updating') : $t('settings.updatePassword') }}
                  </button>
                </form>
              </div>
            </div>
          </div>
          
          <!-- My Reviews Section -->
          <div v-if="activeMenu === 'reviews'" class="space-y-6">
            <h2 class="text-2xl font-semibold text-gray-800 border-b pb-3">{{ $t('settings.myReviews') }}</h2>
            
            <!-- Loading state for reviews -->
            <div v-if="loadingReviews" class="flex justify-center items-center py-10">
              <div class="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-blue-500"></div>
            </div>
            
            <!-- No reviews message -->
            <div v-else-if="userReviews.length === 0" class="bg-blue-50 p-4 rounded-lg">
              <p class="text-blue-700">{{ $t('settings.noReviews') }}</p>
            </div>
            
            <!-- Reviews list -->
            <div v-else class="space-y-6">
              <div v-for="(review, index) in userReviews" :key="index" class="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden hover:shadow-md transition-shadow duration-200">
                <div class="p-5">
                  <div class="flex flex-col md:flex-row md:items-start gap-8">
                    <!-- Product image - Larger size -->
                    <div class="flex-shrink-0 w-full md:w-72 md:h-72 mb-6 md:mb-0 flex justify-center">
                      <img 
                        :src="review.product.image || '/assets/placeholder-product.jpg'" 
                        :alt="review.product.name" 
                        class="w-full h-full object-cover rounded-lg shadow hover:shadow-lg transition-all duration-300 cursor-pointer" 
                        onerror="this.src='/assets/placeholder-product.jpg'"
                        @click="$router.push(getProductUrl(review.product.id, productDetails[review.product.id]?.slug))"
                      />
                    </div>
                    
                    <!-- Review content -->
                    <div class="flex-1 min-w-0">
                      <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2">
                        <h3 class="text-lg font-medium text-gray-900 truncate">
                          {{ review.product.name }}
                        </h3>
                        <span class="text-sm text-gray-500 mt-1 sm:mt-0">
                          {{ formatDate(review.createdAt) }}
                        </span>
                      </div>
                      
                      <!-- Product details -->
                      <div class="bg-blue-50 p-3 rounded-md mb-3 space-y-2">
                        <!-- Product ID -->
                        <div class="flex items-center justify-between">
                          <span class="text-sm font-medium text-blue-800">ID: {{ review.product.id.substring(0, 8) }}...</span>
                          <span v-if="productDetails[review.product.id]?.discount" class="bg-red-100 text-red-600 px-2 py-1 rounded-md text-xs font-semibold">
                            -{{ productDetails[review.product.id]?.discount }}%
                          </span>
                        </div>
                        
                        <!-- Price and category -->
                        <div v-if="productDetails[review.product.id]" class="grid grid-cols-2 gap-2 text-sm">
                          <div>
                            <span class="text-gray-600">{{ $t('settings.price') }}:</span>
                            <span class="font-medium ml-1">
                              {{ formatPrice(productDetails[review.product.id].price) }}
                            </span>
                            <span v-if="productDetails[review.product.id].discount" class="text-xs text-gray-500 line-through ml-1">
                              {{ formatPrice(calculateDiscountedPrice(productDetails[review.product.id])) }}
                            </span>
                          </div>
                          <div>
                            <span class="text-gray-600">{{ $t('settings.category') }}:</span>
                            <span class="font-medium ml-1">{{ productDetails[review.product.id]?.category?.name || 'N/A' }}</span>
                          </div>
                          <div>
                            <span class="text-gray-600">{{ $t('settings.stock') }}:</span>
                            <span :class="productDetails[review.product.id].stockQuantity > 0 ? 'text-green-600' : 'text-red-600'" class="font-medium ml-1">
                              {{ productDetails[review.product.id].stockQuantity > 0 ? $t('settings.available') : $t('settings.outOfStock') }}
                            </span>
                          </div>
                          <div v-if="productDetails[review.product.id]?.entreprise">
                            <span class="text-gray-600">{{ $t('settings.seller') }}:</span>
                            <span class="font-medium ml-1">{{ productDetails[review.product.id].entreprise.name }}</span>
                          </div>
                        </div>
                      </div>
                      
                      <!-- Enhanced Rating stars with animation -->
                      <div class="rating-container mb-3 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100 transform transition-all duration-300 hover:scale-[1.02] hover:shadow-md animate-fade-in">
                        <h4 class="text-md font-semibold text-blue-800 mb-2">{{ $t('settings.yourRating') }}</h4>
                        <div class="flex items-center">
                          <div class="flex stars-wrapper">
                            <font-awesome-icon 
                              v-for="star in 5" 
                              :key="star" 
                              :icon="['fas', 'star']" 
                              :class="[
                                star <= review.rating ? 'text-yellow-400 animate-star-pulse' : 'text-gray-300',
                                `delay-${star * 100}`
                              ]"
                              class="w-6 h-6 mr-1 transform transition-all duration-300 hover:scale-125"
                            />
                          </div>
                          <span class="ml-3 text-2xl font-bold text-blue-700 animate-rating-pulse">{{ review.rating }}<span class="text-lg font-normal text-gray-600">/5</span></span>
                        </div>
                      </div>
                      
                      <!-- Enhanced Review message -->
                      <div class="message-container relative p-5 mb-4 bg-white rounded-lg border-l-4 border-blue-500 shadow-md hover:shadow-lg transition-all duration-300 animate-slide-in">
                        <div class="absolute -left-2 top-4 w-4 h-4 rotate-45 bg-blue-500"></div>
                        <h4 class="text-md font-semibold text-blue-800 mb-2">{{ $t('settings.yourComment') }}</h4>
                        <p class="text-gray-700 leading-relaxed relative z-10 review-text">{{ review.comment }}</p>
                        <div class="quote-marks absolute top-2 right-3 text-5xl text-blue-100 font-serif">❞</div>
                      </div>
                      
                      <!-- Action buttons -->
                      <div class="flex flex-wrap gap-2 justify-end">
                        <router-link 
                          :to="getProductUrl(review.product.id, productDetails[review.product.id]?.slug)" 
                          class="px-3 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2"
                        >
                          <font-awesome-icon :icon="['fas', 'eye']" />
                          {{ $t('settings.viewProduct') }}
                        </router-link>
                        <button 
                          @click="showDeleteReviewConfirmation(review.id)" 
                          class="px-3 py-2 text-sm bg-red-50 text-red-600 rounded-md hover:bg-red-100 transition-colors flex items-center gap-2"
                        >
                          <font-awesome-icon :icon="['fas', 'trash']" />
                          {{ $t('common.delete') }}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Delete Account -->
          <div v-if="activeMenu === 'deleteAccount'" class="space-y-6">
            <h2 class="text-2xl font-semibold text-gray-800 border-b pb-3">{{ $t('account.deleteAccount.title') }}</h2>
            
            <div class="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <h3 class="text-red-700 font-semibold text-lg mb-2">{{ $t('settings.warningIrreversible') }}</h3>
              <p class="text-red-600 mb-4">
                {{ $t('settings.deleteAccountWarning') }}
              </p>
              <ul class="list-disc pl-5 text-red-600 mb-4">
                <li>{{ $t('settings.orderHistory') }}</li>
                <li>{{ $t('settings.personalInfo') }}</li>
                <li>{{ $t('settings.shippingAddresses') }}</li>
                <li>{{ $t('settings.paymentMethods') }}</li>
              </ul>
              <p class="text-red-600">
                {{ $t('account.deleteAccount.warning') }}
              </p>
            </div>
            
            <div class="space-y-4">
              <div class="flex items-center">
                <input 
                  id="confirm-delete" 
                  type="checkbox" 
                  v-model="confirmDelete"
                  class="w-4 h-4 text-red-600 border-gray-300 rounded focus:ring-red-500"
                />
                <label for="confirm-delete" class="ml-2 text-gray-700">
                  {{ $t('settings.confirmDeleteAccount') }}
                </label>
              </div>
              
              <button
                @click="showDeleteConfirmation"
                :disabled="!confirmDelete || isSubmitting"
                class="px-8 py-3 bg-gradient-to-r from-red-500 to-red-700 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:from-red-600 hover:to-red-800 transition-all duration-300 transform hover:scale-[1.02] hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50"
              >
                <span v-if="isSubmitting" class="inline-block animate-spin mr-2">⟳</span>
                {{ isSubmitting ? $t('settings.deleting') : $t('settings.deleteAccountPermanently') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>
  </template>
  
  <script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useAuthStore } from '@/stores/authStore';
import { useRouter } from 'vue-router';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { library } from '@fortawesome/fontawesome-svg-core';
import { toast } from 'vue3-toastify';
import axios from 'axios';
import { useI18n } from 'vue-i18n';
import {
  faUser, faLock, faBell, faTrashAlt, 
  faEdit, faTrash, faPlus, faTimes,
  faExclamationTriangle, faCheck, faQuestionCircle, faShield,
  faStar, faComment, faEye
} from '@fortawesome/free-solid-svg-icons';

// Add icons to library
library.add(
  faUser, faLock, faBell, faTrashAlt,
  faEdit, faTrash, faPlus, faTimes,
  faExclamationTriangle, faCheck, faQuestionCircle, faShield,
  faStar, faComment, faEye
);

const router = useRouter();
const authStore = useAuthStore();
const userId = computed(() => authStore.user?.id);
const { t } = useI18n();

// States
const loading = ref(false);
const error = ref('');
const successMessage = ref('');
const isSubmitting = ref(false);
const activeMenu = ref('personal');
const confirmDelete = ref(false);

// Reviews section states
const userReviews = ref([]);
const loadingReviews = ref(false);
const reviewToDelete = ref(null);
const productDetails = ref({});  // Store fetched product details

// Confirmation modal states
const showConfirmModal = ref(false);
const confirmType = ref(''); // 'save', 'password', 'notification', 'delete'
const confirmTitle = ref('');
const confirmMessage = ref('');
const confirmButtonText = ref('');
const pendingAction = ref(null);
const confirmIcon = computed(() => {
  switch (confirmType.value) {
    case 'delete':
      return ['fas', 'exclamation-triangle'];
    case 'password':
      return ['fas', 'shield'];
    case 'save':
      return ['fas', 'check'];
    default:
      return ['fas', 'question-circle'];
  }
});
const confirmIconColor = computed(() => {
  switch (confirmType.value) {
    case 'delete':
      return 'text-red-600';
    case 'password':
      return 'text-blue-600';
    case 'save':
      return 'text-green-600';
    default:
      return 'text-indigo-600';
  }
});

// Settings menu items with translations
const settingsMenu = [
  { id: 'personal', label: t('account.profile.title'), icon: ['fas', 'user'] },
  { id: 'security', label: t('account.security.title'), icon: ['fas', 'lock'] },
  { id: 'reviews', label: t('settings.myReviews'), icon: ['fas', 'comment'] },
  { id: 'deleteAccount', label: t('account.deleteAccount.title'), icon: ['fas', 'trash-alt'] }
];

// User profile data
const userProfile = ref({
  fullName: '',
  email: '',
  phoneNumber: '',
  dateOfBirth: null,
  address1: '',
  address2: '',
  city: '',
  state: '',
  postalCode: '',
  country: ''
});

// Password change form
const passwordForm = ref({
  currentPassword: '',
  newPassword: '',
});
const passwordConfirm = ref('');

// Computed properties
const passwordMismatch = computed(() => {
  if (!passwordForm.value.newPassword || !passwordConfirm.value) return false;
  return passwordForm.value.newPassword !== passwordConfirm.value;
});

const formattedDateOfBirth = computed({
  get() {
    if (!userProfile.value.dateOfBirth) return '';
    // Handle both string and Date object formats
    if (typeof userProfile.value.dateOfBirth === 'string') {
      return userProfile.value.dateOfBirth.substring(0, 10);
    }
    return userProfile.value.dateOfBirth.toISOString().substring(0, 10);
  },
  set(value) {
    if (value) {
      // Convert to ISO string format as required by the backend
      userProfile.value.dateOfBirth = new Date(value).toISOString();
    } else {
      // Provide a default date value instead of null
      userProfile.value.dateOfBirth = new Date().toISOString();
    }
  }
});

// Helper functions for product details
const formatPrice = (price) => {
  if (!price && price !== 0) return 'N/A';
  return new Intl.NumberFormat('fr-TN', {
    style: 'currency',
    currency: 'TND',
    minimumFractionDigits: 2
  }).format(price);
};

const calculateDiscountedPrice = (product) => {
  if (!product || !product.price) return 0;
  if (!product.discount) return product.price;
  return product.price * (1 - (product.discount / 100));
};

// Format date for review display
const formatDate = (dateString) => {
  if (!dateString) return '';
  
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  }).format(date);
};

// Confirmation modal methods
const showProfileConfirmation = () => {
  confirmType.value = 'save';
  confirmTitle.value = t('settings.saveChanges');
  confirmMessage.value = t('account.profile.confirmChanges');
  confirmButtonText.value = t('common.save');
  pendingAction.value = updateUserProfile;
  showConfirmModal.value = true;
};

const showPasswordConfirmation = () => {
  if (passwordMismatch.value) return;
  
  confirmType.value = 'update';
  confirmTitle.value = t('settings.updatePasswordConfirm');
  confirmMessage.value = t('settings.passwordChangeWarning');
  confirmButtonText.value = t('settings.update');
  pendingAction.value = updatePassword;
  showConfirmModal.value = true;
};

const showDeleteReviewConfirmation = (reviewId) => {
  confirmType.value = 'delete';
  confirmTitle.value = t('settings.deleteReviewConfirm');
  confirmMessage.value = t('settings.deleteReviewWarning');
  confirmButtonText.value = t('common.delete');
  pendingAction.value = () => deleteReview(reviewId);
  showConfirmModal.value = true;
};

const showDeleteConfirmation = () => {
  if (!confirmDelete.value) return;
  
  confirmType.value = 'delete';
  confirmTitle.value = t('account.deleteAccount.confirm');
  confirmMessage.value = t('settings.deleteAccountFinalWarning');
  confirmButtonText.value = t('settings.deletePermanently');
  pendingAction.value = deleteAccount;
  showConfirmModal.value = true;
};

const confirmAction = () => {
  showConfirmModal.value = false;
  if (pendingAction.value) {
    pendingAction.value();
    pendingAction.value = null;
  }
};

const cancelAction = () => {
  showConfirmModal.value = false;
  pendingAction.value = null;
};

// Methods
const fetchUserSettings = async () => {
  if (!userId.value) return;
  
  loading.value = true;
  error.value = '';
  
  try {
    const response = await axios.get(`http://localhost:5055/api/settings/${userId.value}`, {
      headers: {
        'accept': '*/*',
        'X-API-KEY': authStore.apiKey
      }
    });
    
    // Ensure all required fields have values
    userProfile.value = {
      fullName: response.data.fullName || '',
      email: response.data.email || '',
      phoneNumber: response.data.phoneNumber || '',
      dateOfBirth: response.data.dateOfBirth || new Date().toISOString(),
      address1: response.data.address1 || '',
      address2: response.data.address2 || '',
      city: response.data.city || '',
      state: response.data.state || '',
      postalCode: response.data.postalCode || '',
      country: response.data.country || '',
      promotionalNotifications: response.data.promotionalNotifications ?? false,
      smsNotifications: response.data.smsNotifications ?? false,
      emailNotifications: response.data.emailNotifications ?? false
    };
    
    console.log('User settings retrieved successfully:', response.data);
  } catch (err) {
    console.error('Error fetching user settings:', err);
    error.value = t('account.profile.updateError');
  } finally {
    loading.value = false;
  }
};

const updateUserProfile = async () => {
  if (!userId.value) return;
  
  isSubmitting.value = true;
  error.value = '';
  
  try {
    // Make sure the dateOfBirth is properly formatted
    if (!userProfile.value.dateOfBirth) {
      userProfile.value.dateOfBirth = new Date().toISOString();
    } else if (typeof userProfile.value.dateOfBirth === 'object') {
      userProfile.value.dateOfBirth = userProfile.value.dateOfBirth.toISOString();
    }
    
    // Create a complete user profile object to send
    const userProfileToSend = {
      fullName: userProfile.value.fullName || '',
      email: userProfile.value.email || '',
      phoneNumber: userProfile.value.phoneNumber || '',
      dateOfBirth: userProfile.value.dateOfBirth,
      address1: userProfile.value.address1 || '',
      address2: userProfile.value.address2 || '',
      city: userProfile.value.city || '',
      state: userProfile.value.state || '',
      postalCode: userProfile.value.postalCode || '',
      country: userProfile.value.country || '',
      promotionalNotifications: userProfile.value.promotionalNotifications ?? false,
      smsNotifications: userProfile.value.smsNotifications ?? false,
      emailNotifications: userProfile.value.emailNotifications ?? false
    };
    
    await axios.put(`http://localhost:5055/api/settings/${userId.value}`, userProfileToSend, {
      headers: {
        'accept': '*/*',
        'Content-Type': 'application/json',
        'X-API-KEY': authStore.apiKey
      }
    });
    
    successMessage.value = t('account.profile.updateSuccess');
    setTimeout(() => {
      successMessage.value = '';
    }, 5000);
  } catch (err) {
    console.error('Error updating user profile:', err);
    error.value = t('account.profile.updateError');
  } finally {
    isSubmitting.value = false;
  }
};

const updatePassword = async () => {
  if (!userId.value || passwordMismatch.value) return;
  
  isSubmitting.value = true;
  error.value = '';
  
  try {
    await axios.put(`http://localhost:5055/api/settings/${userId.value}/password`, {
      currentPassword: passwordForm.value.currentPassword,
      newPassword: passwordForm.value.newPassword
    }, {
      headers: {
        'accept': '*/*',
        'Content-Type': 'application/json',
        'X-API-KEY': authStore.apiKey
      }
    });
    
    successMessage.value = t('account.security.passwordChanged');
    passwordForm.value = {
      currentPassword: '',
      newPassword: ''
    };
    passwordConfirm.value = '';
    
    setTimeout(() => {
      successMessage.value = '';
    }, 5000);
  } catch (err) {
    console.error('Error updating password:', err);
    if (err.response?.status === 401) {
      error.value = t('settings.incorrectPassword');
    } else {
      error.value = t('account.security.passwordError');
    }
  } finally {
    isSubmitting.value = false;
  }
};

const deleteAccount = async () => {
  if (!userId.value || !confirmDelete.value) return;
  
  isSubmitting.value = true;
  error.value = '';
  
  try {
    await axios.delete(`http://localhost:5055/api/settings/${userId.value}`, {
      headers: {
        'accept': '*/*',
        'X-API-KEY': authStore.apiKey
      }
    });
    
    // Logout user after account deletion
    toast.success(t('settings.accountDeleted'));
    await authStore.logout();
    router.push('/');
  } catch (err) {
    console.error('Error deleting account:', err);
    
    // Display more detailed error information
    if (err.response) {
      // The server responded with a status code outside of 2xx range
      if (err.response.data && err.response.data.message) {
        error.value = `${t('settings.deleteAccountError')}: ${err.response.data.message}`;
      } else if (err.response.status === 500) {
        error.value = t('account.deleteAccount.deleteError');
      } else {
        error.value = `${t('settings.deleteAccountError')}: ${t('settings.error')} ${err.response.status}`;
      }
    } else if (err.request) {
      // The request was made but no response was received
      error.value = t('account.deleteAccount.connectionError');
    } else {
      // Something happened in setting up the request
      error.value = t('settings.genericError');
    }
  } finally {
    isSubmitting.value = false;
  }
};

// Reviews methods
const fetchUserReviews = async () => {
  if (!userId.value) return;
  
  loadingReviews.value = true;
  
  try {
    // Fetch user's reviews from API with the correct endpoint
    const response = await axios.get(`http://localhost:5055/api/review/user/${userId.value}`, {
      headers: {
        'accept': '*/*',
        'X-API-KEY': authStore.apiKey
      }
    });
    
    // Handle the specific response structure from the API
    if (response.data && response.data.$values) {
      userReviews.value = response.data.$values.map(review => ({
        id: review.reviewId, // Use the reviewId field from the API
        product: {
          id: review.productId,
          name: review.productName,
          image: null // Will be populated later
        },
        rating: review.rating,
        comment: review.comment,
        createdAt: review.createdAt
      }));
      
      // Fetch product details for each review
      for (const review of userReviews.value) {
        await fetchProductDetails(review.product.id);
      }
    } else if (response.data && response.data.message === "No reviews found for this user.") {
      // This is a valid response - user simply has no reviews
      userReviews.value = [];
      console.log('User has no reviews');
    } else {
      userReviews.value = [];
    }
    
    console.log('User reviews retrieved successfully:', userReviews.value);
  } catch (err) {
    console.error('Error fetching user reviews:', err);
    // Don't show the error toast, just set empty reviews
    userReviews.value = [];
  } finally {
    loadingReviews.value = false;
  }
};

const fetchProductDetails = async (productId) => {
  try {
    const response = await axios.get(`http://localhost:5055/api/product/${productId}`, {
      headers: {
        'accept': '*/*',
        'X-API-KEY': authStore.apiKey
      }
    });
    
    if (response.data) {
      // Store product details in the map
      productDetails.value[productId] = response.data;
      
      // Update the image URL in the userReviews array
      const reviewIndex = userReviews.value.findIndex(review => review.product.id === productId);
      if (reviewIndex !== -1) {
        userReviews.value[reviewIndex].product.image = 
          response.data.imageUrls && response.data.imageUrls.length > 0 
            ? response.data.imageUrls[0] 
            : null;
      }
    }
  } catch (err) {
    console.error(`Error fetching details for product ${productId}:`, err);
  }
};

const deleteReview = async (reviewId) => {
  if (!reviewId) return;
  
  isSubmitting.value = true;
  
  try {
    // Use the reviewId to delete the review
    const response = await axios.delete(`http://localhost:5055/api/review/${reviewId}`, {
      headers: {
        'accept': '*/*',
        'X-API-KEY': authStore.apiKey
      }
    });
    
    // Check if the deletion was successful
    if (response.data && response.data.message === "Review deleted") {
      // Remove the deleted review from the list
      userReviews.value = userReviews.value.filter(review => review.id !== reviewId);
      toast.success(t('settings.reviewDeleted'));
      
      // Close any open confirmation modal
      showConfirmModal.value = false;
    } else {
      throw new Error(t('settings.deletionFailed'));
    }
  } catch (err) {
    console.error('Error deleting review:', err);
    toast.error(t('settings.errorDeletingReview'));
  } finally {
    isSubmitting.value = false;
    reviewToDelete.value = null;
  }
};

// Watch for active menu changes to load reviews when needed
watch(() => activeMenu.value, (newValue) => {
  if (newValue === 'reviews' && userReviews.value.length === 0) {
    fetchUserReviews();
  }
});

// Load user settings when component mounts
onMounted(() => {
  if (authStore.isAuthenticated) {
    fetchUserSettings();
    
    // Also fetch reviews if we're starting on the reviews tab
    if (activeMenu.value === 'reviews') {
      fetchUserReviews();
    }
  } else {
    router.push('/login');
  }
});

// Watch for user ID changes (e.g., after login)
watch(() => userId.value, (newUserId) => {
  if (newUserId) {
    fetchUserSettings();
  }
});

// Helper function to get product URL
const getProductUrl = (productId, slug) => {
  if (slug) {
    return `/product/${slug}-${productId}`;
  }
  
  // If no slug, convert name to slug from product name
  const product = productDetails.value[productId];
  if (product && product.name) {
    const generatedSlug = product.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return `/product/${generatedSlug}-${productId}`;
  }
  
  // Fallback to just ID
  return `/product/${productId}`;
};
  </script>
  
  <style scoped>
/* Custom styling for the settings page */
.min-h-screen {
  padding-bottom: 2rem;
}

/* Input styling */
input[type="text"],
input[type="email"],
input[type="password"],
input[type="tel"],
input[type="date"] {
  position: relative;
  overflow: hidden;
}

input[type="text"]::after,
input[type="email"]::after,
input[type="password"]::after,
input[type="tel"]::after,
input[type="date"]::after {
  content: '';
  position: absolute;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 2px;
  background: linear-gradient(to right, #3b82f6, #1d4ed8);
  transform: translateX(-100%);
  transition: transform 0.3s ease;
}

input[type="text"]:focus::after,
input[type="email"]:focus::after,
input[type="password"]:focus::after,
input[type="tel"]:focus::after,
input[type="date"]:focus::after {
  transform: translateX(0);
}

/* Button styling */
button.bg-gradient-to-r:hover:not(:disabled) {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
}

/* Disabled button styling */
button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* Focus styles */
input:focus {
  box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.3);
  outline: none;
}

/* Label animation */
label {
  transition: all 0.3s ease;
}

input:focus + label,
input:not(:placeholder-shown) + label {
  transform: translateY(-1.5rem);
  font-size: 0.75rem;
  color: #3b82f6;
}

/* Modal Animation */
.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: all 0.3s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-from .bg-white,
.modal-fade-leave-to .bg-white {
  transform: scale(0.9);
  opacity: 0;
}

/* New animations for ratings and reviews */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slideIn {
  from { 
    transform: translateX(-20px);
    opacity: 0;
  }
  to { 
    transform: translateX(0);
    opacity: 1;
  }
}

@keyframes starPulse {
  0% { transform: scale(1); }
  50% { transform: scale(1.2); }
  100% { transform: scale(1); }
}

@keyframes ratingPulse {
  0% { 
    transform: scale(1);
    text-shadow: 0 0 0 rgba(59, 130, 246, 0);
  }
  50% { 
    transform: scale(1.1); 
    text-shadow: 0 0 10px rgba(59, 130, 246, 0.4);
  }
  100% { 
    transform: scale(1);
    text-shadow: 0 0 0 rgba(59, 130, 246, 0);
  }
}

.animate-fade-in {
  animation: fadeIn 0.6s ease-in-out forwards;
}

.animate-slide-in {
  animation: slideIn 0.6s ease-out forwards;
}

.animate-star-pulse {
  animation: starPulse 1.5s ease-in-out infinite;
}

.animate-rating-pulse {
  animation: ratingPulse 2s ease-in-out infinite;
}

/* Animation delays for stars */
.delay-100 { animation-delay: 0.1s; }
.delay-200 { animation-delay: 0.2s; }
.delay-300 { animation-delay: 0.3s; }
.delay-400 { animation-delay: 0.4s; }
.delay-500 { animation-delay: 0.5s; }

/* Rating container styling */
.rating-container {
  position: relative;
  overflow: hidden;
}

.rating-container::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(135deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0) 100%);
  pointer-events: none;
}

/* Message container styling */
.message-container {
  position: relative;
  overflow: hidden;
}

.message-container:hover {
  transform: translateY(-3px);
}

.review-text {
  font-size: 1.05rem;
  line-height: 1.6;
}

.quote-marks {
  opacity: 0.4;
  user-select: none;
  pointer-events: none;
}

/* Stars wrapper */
.stars-wrapper {
  display: inline-flex;
  background: linear-gradient(to right, rgba(255,255,255,0.8), rgba(255,255,255,0.2));
  padding: 0.5rem 1rem;
  border-radius: 2rem;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
}
  </style>
  