<template>
  <div class="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 py-12 px-4 sm:px-6 text-gray-100">
    <!-- Notifications -->
    <div class="fixed top-5 right-5 z-50">
      <transition-group name="notification">
        <div 
          v-for="notification in notifications" 
          :key="notification.id"
          class="mb-3 p-3 rounded-lg shadow-lg cursor-pointer flex items-center min-w-[300px] max-w-md backdrop-blur-md transition-transform duration-300 transform hover:scale-105"
          :class="{
            'bg-green-500/80 text-white border-l-4 border-green-700': notification.type === 'success',
            'bg-red-500/80 text-white border-l-4 border-red-700': notification.type === 'error',
            'bg-blue-500/80 text-white border-l-4 border-blue-700': notification.type === 'info'
          }"
          @click="removeNotification(notification.id)"
        >
          <div class="mr-3">
            <svg v-if="notification.type === 'success'" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <svg v-if="notification.type === 'error'" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <svg v-if="notification.type === 'info'" xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>{{ notification.message }}</div>
        </div>
      </transition-group>
    </div>

    <div class="max-w-3xl mx-auto">
      <h1 class="text-4xl sm:text-5xl font-extrabold text-center mb-8 animate-fade-in-down">
        <span class="block text-purple-400 hover:text-purple-300 transition-colors duration-300">{{ $t('adRequest.title') }}</span>
      </h1>
      
      <div v-if="submissionSuccess" class="bg-purple-900 bg-opacity-50 border border-purple-400 text-purple-200 px-4 py-3 rounded-lg mb-6 animate-fade-in">
        <p class="font-medium">{{ $t('adRequest.successMessage') }}</p>
        <p class="text-gray-300">{{ $t('adRequest.successDescription') }}</p>
      </div>
      
      <form @submit.prevent="submitForm" v-if="!submissionSuccess" class="bg-gray-800 rounded-2xl shadow-xl p-8 animate-slide-up">
        <!-- Personal Information -->
        <div class="mb-8">
          <h2 class="text-2xl font-bold mb-6 inline-block px-4 py-2 rounded-lg bg-gray-900/50 text-purple-300">{{ $t('adRequest.personalInfo.title') }}</h2>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label for="name" class="block text-sm font-medium text-purple-200 mb-1">{{ $t('adRequest.personalInfo.name') }} *</label>
              <div class="relative rounded-md shadow-sm">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <input 
                  type="text" 
                  id="name" 
                  v-model="formData.name" 
                  class="pl-10 focus:ring-purple-500 focus:border-purple-500 block w-full sm:text-sm border-gray-600 bg-gray-700 text-white rounded-md py-3 transform transition-all duration-200 hover:translate-x-1 hover:shadow-purple-glow"
                  required
                >
              </div>
              <p v-if="errors.name" class="text-red-500 text-xs mt-1">{{ $t('adRequest.validation.nameRequired') }}</p>
            </div>
            <div>
              <label for="email" class="block text-sm font-medium text-purple-200 mb-1">{{ $t('adRequest.personalInfo.email') }} *</label>
              <div class="relative rounded-md shadow-sm">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <input 
                  type="email" 
                  id="email" 
                  v-model="formData.email" 
                  class="pl-10 focus:ring-purple-500 focus:border-purple-500 block w-full sm:text-sm border-gray-600 bg-gray-700 text-white rounded-md py-3 transform transition-all duration-200 hover:translate-x-1 hover:shadow-purple-glow"
                  required
                >
              </div>
              <p v-if="errors.email" class="text-red-500 text-xs mt-1">{{ $t('adRequest.validation.emailRequired') }}</p>
            </div>
          </div>
        </div>
        
        <!-- Advertisement Details -->
        <div class="mb-8">
          <h2 class="text-2xl font-bold mb-6 inline-block px-4 py-2 rounded-lg bg-gray-900/50 text-purple-300">{{ $t('adRequest.adDetails.title') }}</h2>
          
          <div class="mb-6">
            <label for="title" class="block text-sm font-medium text-purple-200 mb-1">{{ $t('adRequest.adDetails.adTitle') }} *</label>
            <div class="relative rounded-md shadow-sm">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                </svg>
              </div>
              <input 
                type="text" 
                id="title" 
                v-model="formData.title" 
                class="pl-10 focus:ring-purple-500 focus:border-purple-500 block w-full sm:text-sm border-gray-600 bg-gray-700 text-white rounded-md py-3 transform transition-all duration-200 hover:translate-x-1 hover:shadow-purple-glow"
                required
              >
            </div>
            <p v-if="errors.title" class="text-red-500 text-xs mt-1">{{ $t('adRequest.validation.titleRequired') }}</p>
          </div>
          
          <div class="mb-6">
            <label for="description" class="block text-sm font-medium text-purple-200 mb-1">{{ $t('adRequest.adDetails.description') }} *</label>
            <textarea 
              id="description" 
              v-model="formData.description" 
              rows="3" 
              class="focus:ring-purple-500 focus:border-purple-500 block w-full sm:text-sm border-gray-600 bg-gray-700 text-white rounded-md py-3 transform transition-all duration-200 hover:shadow-purple-glow"
              required
            ></textarea>
            <p v-if="errors.description" class="text-red-500 text-xs mt-1">{{ $t('adRequest.validation.descriptionRequired') }}</p>
          </div>
          
          <div class="mb-6">
            <label for="linkUrl" class="block text-sm font-medium text-purple-200 mb-1">{{ $t('adRequest.adDetails.linkUrl') }} *</label>
            <div class="relative rounded-md shadow-sm">
              <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
              </div>
              <input 
                type="url" 
                id="linkUrl" 
                v-model="formData.linkUrl" 
                placeholder="https://example.com"
                class="pl-10 focus:ring-purple-500 focus:border-purple-500 block w-full sm:text-sm border-gray-600 bg-gray-700 text-white rounded-md py-3 transform transition-all duration-200 hover:translate-x-1 hover:shadow-purple-glow"
                required
              >
            </div>
            <p v-if="errors.linkUrl" class="text-red-500 text-xs mt-1">{{ $t('adRequest.validation.linkUrlRequired') }}</p>
          </div>
          
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label for="startDate" class="block text-sm font-medium text-purple-200 mb-1">{{ $t('adRequest.adDetails.startDate') }} *</label>
              <div class="relative rounded-md shadow-sm">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <input 
                  type="date" 
                  id="startDate" 
                  v-model="formData.startDate" 
                  class="pl-10 focus:ring-purple-500 focus:border-purple-500 block w-full sm:text-sm border-gray-600 bg-gray-700 text-white rounded-md py-3 transform transition-all duration-200 hover:translate-x-1 hover:shadow-purple-glow"
                  required
                >
              </div>
              <p v-if="errors.startDate" class="text-red-500 text-xs mt-1">{{ errors.startDate === 'Start date must be in the future' ? $t('adRequest.validation.startDateFuture') : $t('adRequest.validation.startDateRequired') }}</p>
            </div>
            <div>
              <label for="endDate" class="block text-sm font-medium text-purple-200 mb-1">{{ $t('adRequest.adDetails.endDate') }} *</label>
              <div class="relative rounded-md shadow-sm">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <input 
                  type="date" 
                  id="endDate" 
                  v-model="formData.endDate" 
                  class="pl-10 focus:ring-purple-500 focus:border-purple-500 block w-full sm:text-sm border-gray-600 bg-gray-700 text-white rounded-md py-3 transform transition-all duration-200 hover:translate-x-1 hover:shadow-purple-glow"
                  required
                >
              </div>
              <p v-if="errors.endDate" class="text-red-500 text-xs mt-1">{{ errors.endDate === 'End date must be after start date' ? $t('adRequest.validation.endDateAfterStart') : $t('adRequest.validation.endDateRequired') }}</p>
            </div>
          </div>
          
          <div class="mb-6">
            <label class="block text-sm font-medium text-purple-200 mb-1">{{ $t('adRequest.adDetails.images') }} *</label>
            <div class="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center hover:bg-gray-700/50 transition cursor-pointer" @click="triggerFileInput">
              <input 
                type="file" 
                ref="fileInput" 
                @change="handleFileUpload"
                accept="image/*" 
                class="hidden"
              >
              <div v-if="!formData.imageUrls.length">
                <svg xmlns="http://www.w3.org/2000/svg" class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <p class="mt-2 text-sm text-gray-300">{{ $t('adRequest.adDetails.clickToUpload') }}</p>
                <p class="text-xs text-gray-400">{{ $t('adRequest.adDetails.imageTypes') }}</p>
              </div>
              <div v-else class="flex flex-wrap gap-4">
                <div v-for="(image, index) in uploadedImages" :key="index" class="relative group">
                  <img :src="image.preview" alt="Preview" class="h-24 w-24 object-cover rounded-lg shadow-lg transform transition-all duration-300 group-hover:scale-105">
                  <button 
                    type="button"
                    @click.stop="removeImage(index)" 
                    class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                  >
                    ×
                  </button>
                </div>
                <div class="h-24 w-24 border-2 border-dashed border-gray-600 rounded-lg flex items-center justify-center text-gray-400 hover:bg-gray-700/50 transition">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                </div>
              </div>
            </div>
            <p v-if="errors.imageUrls" class="text-red-500 text-xs mt-1">{{ $t('adRequest.validation.imagesRequired') }}</p>
            <p v-if="uploadProgress > 0 && uploadProgress < 100" class="text-sm text-gray-300 mt-2">
              {{ $t('adRequest.adDetails.uploadingProgress') }} {{ uploadProgress }}%
            </p>
          </div>
          
          <div class="mb-6">
            <label for="notes" class="block text-sm font-medium text-purple-200 mb-1">{{ $t('adRequest.adDetails.notes') }}</label>
            <textarea 
              id="notes" 
              v-model="formData.notes" 
              rows="3" 
              class="focus:ring-purple-500 focus:border-purple-500 block w-full sm:text-sm border-gray-600 bg-gray-700 text-white rounded-md py-3 transform transition-all duration-200 hover:shadow-purple-glow"
            ></textarea>
          </div>
        </div>
        
        <div class="flex justify-end">
          <button 
            type="submit" 
            class="px-6 py-3 bg-purple-600 text-white rounded-md hover:bg-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:opacity-50 transform transition-all duration-300 hover:-translate-y-1 hover:shadow-purple-glow"
            :disabled="isSubmitting"
          >
            <span v-if="isSubmitting" class="flex items-center">
              <svg class="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {{ $t('adRequest.buttons.submitting') }}
            </span>
            <span v-else>{{ $t('adRequest.buttons.submit') }}</span>
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import axios from 'axios';
import { adRequestService, type AdRequestSubmission } from '@/services/adRequestService';

const { t } = useI18n();

// Form data
const formData = reactive<{
  name: string;
  email: string;
  title: string;
  description: string;
  linkUrl: string;
  imageUrls: string[];
  startDate: string;
  endDate: string;
  notes: string;
}>({
  name: '',
  email: '',
  title: '',
  description: '',
  linkUrl: '',
  imageUrls: [],
  startDate: '',
  endDate: '',
  notes: ''
});

// Uploaded images tracking
interface UploadedImage {
  file: File;
  preview: string;
  url?: string;
}

const uploadedImages = ref<UploadedImage[]>([]);
const fileInput = ref<HTMLInputElement | null>(null);
const uploadProgress = ref(0);
const errors = reactive<Record<string, string>>({});
const isSubmitting = ref(false);
const submissionSuccess = ref(false);

// Notification system
interface Notification {
  id: number;
  type: 'success' | 'error' | 'info';
  message: string;
  timeout?: number;
}

const notifications = ref<Notification[]>([]);
let notificationCounter = 0;

const showNotification = (type: 'success' | 'error' | 'info', message: string, timeout = 5000) => {
  const id = notificationCounter++;
  notifications.value.push({ id, type, message, timeout });
  
  if (timeout > 0) {
    setTimeout(() => {
      removeNotification(id);
    }, timeout);
  }
  
  return id;
};

const removeNotification = (id: number) => {
  const index = notifications.value.findIndex(n => n.id === id);
  if (index !== -1) {
    notifications.value.splice(index, 1);
  }
};

// Trigger file input click
const triggerFileInput = () => {
  if (fileInput.value) {
    fileInput.value.click();
  }
};

// Handle file upload
const handleFileUpload = async (event: Event) => {
  const input = event.target as HTMLInputElement;
  
  // If multiple files were selected, show a notification and don't process them
  if (input.files && input.files.length > 1) {
    showNotification('error', t('adRequest.adDetails.multipleImagesError') || 'Only one image can be uploaded at a time');
    // Reset the input
    if (input) input.value = '';
    return;
  }
  
  if (!input.files || input.files.length === 0) return;
  
  // Take only the first file
  const file = input.files[0];
  
  // Clear existing images first
  if (uploadedImages.value.length > 0) {
    uploadedImages.value = [];
    formData.imageUrls = [];
  }
  
  // Create preview for the file
  const newImage = {
    file,
    preview: URL.createObjectURL(file)
  };
  
  uploadedImages.value = [newImage];
  
  // Try to upload the file to Cloudinary
  try {
    const success = await uploadToCloudinary(newImage);
    if (!success) {
      // Use the local preview URL as fallback
      await useLocalImageFallback(newImage);
      showNotification('info', t('adRequest.adDetails.uploadFailure'));
    } else {
      showNotification('success', t('adRequest.adDetails.uploadSuccess'));
    }
  } catch (error) {
    console.error('Cloudinary upload failed, using local preview instead:', error);
    // Use the local preview URL as fallback
    await useLocalImageFallback(newImage);
    showNotification('error', t('adRequest.adDetails.uploadFailure'));
  }
  
  // Reset file input
  if (input) input.value = '';
};

// Upload to Cloudinary
const uploadToCloudinary = async (image: UploadedImage) => {
  const cloudinaryData = new FormData();
  cloudinaryData.append('file', image.file);
  cloudinaryData.append('upload_preset', 'pfe_nexus'); // Use the same preset as in advertisementService.js
  
  try {
    uploadProgress.value = 0;
    
    const response = await axios.post(
      'https://api.cloudinary.com/v1_1/dhrm2ivon/image/upload',
      cloudinaryData,
      {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            uploadProgress.value = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          }
        }
      }
    );
    
    console.log('Cloudinary response:', response.data);
    
    if (response.data && response.data.secure_url) {
      // Store the secure URL
      image.url = response.data.secure_url;
      // Add URL to the formData
      formData.imageUrls.push(response.data.secure_url);
      uploadProgress.value = 100;
      return true;
    } else {
      throw new Error('No secure URL in response');
    }
  } catch (error) {
    console.error('Error uploading image:', error);
    if (axios.isAxiosError(error) && error.response) {
      console.error('Cloudinary error details:', error.response.data);
    }
    return false;
  }
};

// Fallback to use local image encoding if Cloudinary fails
const useLocalImageFallback = async (image: UploadedImage) => {
  return new Promise<void>((resolve, reject) => {
    try {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target && e.target.result) {
          const dataUrl = e.target.result.toString();
          // Store the data URL
          image.url = dataUrl;
          formData.imageUrls.push(dataUrl);
          resolve();
        } else {
          reject(new Error('Failed to read file'));
        }
      };
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(image.file);
    } catch (error) {
      console.error('Error creating local image fallback:', error);
      reject(error);
    }
  });
};

// Remove image
const removeImage = (index: number) => {
  if (formData.imageUrls[index]) {
    formData.imageUrls.splice(index, 1);
  }
  uploadedImages.value.splice(index, 1);
};

// Form validation
const validateForm = () => {
  errors.name = formData.name ? '' : 'Name is required';
  errors.email = formData.email ? '' : 'Email is required';
  errors.title = formData.title ? '' : 'Title is required';
  errors.description = formData.description ? '' : 'Description is required';
  errors.linkUrl = formData.linkUrl ? '' : 'Link URL is required';
  errors.imageUrls = formData.imageUrls.length > 0 ? '' : 'At least one image is required';
  
  // Validate dates
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const startDate = formData.startDate ? new Date(formData.startDate) : null;
  const endDate = formData.endDate ? new Date(formData.endDate) : null;
  
  if (!startDate) {
    errors.startDate = 'Start date is required';
  } else if (startDate < today) {
    errors.startDate = 'Start date must be in the future';
  } else {
    errors.startDate = '';
  }
  
  if (!endDate) {
    errors.endDate = 'End date is required';
  } else if (startDate && endDate <= startDate) {
    errors.endDate = 'End date must be after start date';
  } else {
    errors.endDate = '';
  }
  
  // Check if there are any errors
  return !Object.values(errors).some(error => error);
};

// Submit form
const submitForm = async () => {
  if (!validateForm()) return;
  
  try {
    isSubmitting.value = true;
    
    // Format dates for API and map to the correct property names
    const apiFormData: AdRequestSubmission = {
      Name: formData.name,
      Email: formData.email,
      Title: formData.title,
      Description: formData.description,
      LinkUrl: formData.linkUrl,
      ImageUrls: formData.imageUrls,
      StartDate: formData.startDate ? new Date(formData.startDate).toISOString() : null,
      EndDate: formData.endDate ? new Date(formData.endDate).toISOString() : null,
      Notes: formData.notes
    };
    
    await adRequestService.submitAdRequest(apiFormData);
    
    // Reset form on success
    formData.name = '';
    formData.email = '';
    formData.title = '';
    formData.description = '';
    formData.linkUrl = '';
    formData.imageUrls = [];
    formData.startDate = '';
    formData.endDate = '';
    formData.notes = '';
    
    uploadedImages.value = [];
    submissionSuccess.value = true;
    
    // Scroll to top of the page
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
  } catch (error) {
    console.error('Error submitting ad request:', error);
    showNotification('error', t('adRequest.errors.submission'));
  } finally {
    isSubmitting.value = false;
  }
};
</script>

<style scoped>
/* Animations */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-fade-in {
  animation: fadeIn 0.8s ease-out forwards;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-slide-up {
  animation: slideUp 0.8s ease-out forwards;
}

@keyframes fadeInDown {
  from { opacity: 0; transform: translateY(-20px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-fade-in-down {
  animation: fadeInDown 1s ease-out forwards;
}

/* Glow effects */
.hover\:shadow-purple-glow:hover {
  box-shadow: 0 0 15px rgba(139, 92, 246, 0.3);
}

/* Form element animations */
form > div {
  animation: fadeIn 0.5s ease-out forwards;
  opacity: 0;
}

form > div:nth-child(1) { animation-delay: 0.1s; }
form > div:nth-child(2) { animation-delay: 0.2s; }
form > div:nth-child(3) { animation-delay: 0.3s; }
form > div:nth-child(4) { animation-delay: 0.4s; }
form > div:nth-child(5) { animation-delay: 0.5s; }
form > div:nth-child(6) { animation-delay: 0.6s; }
form > div:nth-child(7) { animation-delay: 0.7s; }
form > div:nth-child(8) { animation-delay: 0.8s; }

/* Cursor pointer for all interactive elements */
input, textarea, button, select, a, label {
  cursor: pointer;
}

/* Ensure all interactive elements have proper hover effect */
input:hover, textarea:hover, select:hover {
  border-color: #9061F9;
}

/* Notification animations */
.notification-enter-active,
.notification-leave-active {
  transition: all 0.5s ease;
}
.notification-enter-from {
  opacity: 0;
  transform: translateX(30px);
}
.notification-leave-to {
  opacity: 0;
  transform: translateX(30px);
}
</style> 