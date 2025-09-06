<script setup>
import { ref, onMounted } from 'vue';
import { api, createEnterpriseWithOwner, updateEnterprise as updateEnterpriseApi } from '@/services/api';
import axios from 'axios';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();
const enterprises = ref([]);
const loading = ref(false);
const showCreateForm = ref(false);
// Edit mode state
const editMode = ref(false);
const selectedEnterprise = ref(null);

// Success and error messages
const successMessage = ref('');
const errorMessage = ref('');

// Enterprise with owner form
const enterpriseForm = ref({
  // Enterprise details
  name: '',
  email: '',
  phone: '',
  address: '',
  taxId: '',
  rib: '',
  logoUrl: '',
  
  // Owner details
  ownerFullName: '',
  ownerEmail: '',
  ownerPassword: '',
  ownerPasswordConfirm: ''
});

// Edit form for existing enterprises
const editForm = ref({
  id: '',
  name: '',
  email: '',
  phone: '',
  address: '',
  taxId: '',
  rib: '',
  logoUrl: ''
});

// Form validation
const formErrors = ref({
  name: '',
  email: '',
  taxId: '',
  rib: '',
  ownerFullName: '',
  ownerEmail: '',
  ownerPassword: '',
  ownerPasswordConfirm: ''
});

// Handle logo file upload
const uploadingLogo = ref(false);
const logoUploadProgress = ref(0);

const handleLogoUpload = async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  
  // Validate file type
  const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (!validTypes.includes(file.type)) {
    errorMessage.value = t('enterprises.management.invalidImageType');
    return;
  }
  
  // Validate file size (2MB max)
  if (file.size > 2 * 1024 * 1024) {
    errorMessage.value = t('enterprises.management.imageSizeError');
    return;
  }
  
  uploadingLogo.value = true;
  try {
    // Create FormData for Cloudinary upload
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'pfe_nexus');
    
    const response = await axios.post(
      'https://api.cloudinary.com/v1_1/dhrm2ivon/image/upload',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            logoUploadProgress.value = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          }
        }
      }
    );
    
    if (response.data && response.data.secure_url) {
      // Set the logo URL in the form
      enterpriseForm.value.logoUrl = response.data.secure_url;
      successMessage.value = t('enterprises.management.logoUploadSuccess');
    }
  } catch (error) {
    console.error('Error uploading logo:', error);
    errorMessage.value = t('enterprises.management.logoUploadError');
  } finally {
    uploadingLogo.value = false;
    logoUploadProgress.value = 0;
  }
};

// Handle logo file upload for edit form
const handleEditLogoUpload = async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  
  // Validate file type
  const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  if (!validTypes.includes(file.type)) {
    errorMessage.value = t('enterprises.management.invalidImageType');
    return;
  }
  
  // Validate file size (2MB max)
  if (file.size > 2 * 1024 * 1024) {
    errorMessage.value = t('enterprises.management.imageSizeError');
    return;
  }
  
  uploadingLogo.value = true;
  try {
    // Create FormData for Cloudinary upload
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'pfe_nexus');
    
    const response = await axios.post(
      'https://api.cloudinary.com/v1_1/dhrm2ivon/image/upload',
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data'
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            logoUploadProgress.value = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          }
        }
      }
    );
    
    if (response.data && response.data.secure_url) {
      // Set the logo URL in the edit form
      editForm.value.logoUrl = response.data.secure_url;
      successMessage.value = t('enterprises.management.logoUploadSuccess');
    }
  } catch (error) {
    console.error('Error uploading logo:', error);
    errorMessage.value = t('enterprises.management.logoUploadError');
  } finally {
    uploadingLogo.value = false;
    logoUploadProgress.value = 0;
  }
};

// Fetch all enterprises
const fetchEnterprises = async () => {
  loading.value = true;
  try {
    const response = await api.get('/entreprises');
    enterprises.value = response.data.$values || response.data;
    errorMessage.value = '';
  } catch (error) {
    console.error('Error fetching enterprises:', error);
    errorMessage.value = t('enterprises.management.errorMessage');
  } finally {
    loading.value = false;
  }
};

// Validate the form
const validateForm = () => {
  let isValid = true;
  formErrors.value = {
    name: '',
    email: '',
    taxId: '',
    rib: '',
    ownerFullName: '',
    ownerEmail: '',
    ownerPassword: '',
    ownerPasswordConfirm: ''
  };
  successMessage.value = '';
  errorMessage.value = '';

  // Enterprise validation
  if (!enterpriseForm.value.name.trim()) {
    formErrors.value.name = t('enterprises.validation.nameRequired');
    isValid = false;
  }

  if (!enterpriseForm.value.email.trim()) {
    formErrors.value.email = t('enterprises.validation.emailRequired');
    isValid = false;
  } else if (!/\S+@\S+\.\S+/.test(enterpriseForm.value.email)) {
    formErrors.value.email = t('enterprises.validation.invalidEmail');
    isValid = false;
  }

  if (!enterpriseForm.value.taxId.trim()) {
    formErrors.value.taxId = t('enterprises.validation.taxIdRequired');
    isValid = false;
  }

  // RIB validation
  if (!enterpriseForm.value.rib.trim()) {
    formErrors.value.rib = t('enterprises.validation.ribRequired');
    isValid = false;
  }

  // Owner validation
  if (!enterpriseForm.value.ownerFullName.trim()) {
    formErrors.value.ownerFullName = t('enterprises.validation.ownerNameRequired');
    isValid = false;
  }

  if (!enterpriseForm.value.ownerEmail.trim()) {
    formErrors.value.ownerEmail = t('enterprises.validation.ownerEmailRequired');
    isValid = false;
  } else if (!/\S+@\S+\.\S+/.test(enterpriseForm.value.ownerEmail)) {
    formErrors.value.ownerEmail = t('enterprises.validation.invalidEmail');
    isValid = false;
  }

  if (!enterpriseForm.value.ownerPassword) {
    formErrors.value.ownerPassword = t('enterprises.validation.passwordRequired');
    isValid = false;
  } else if (enterpriseForm.value.ownerPassword.length < 6) {
    formErrors.value.ownerPassword = t('enterprises.validation.passwordLength');
    isValid = false;
  }

  if (enterpriseForm.value.ownerPassword !== enterpriseForm.value.ownerPasswordConfirm) {
    formErrors.value.ownerPasswordConfirm = t('enterprises.validation.passwordsMismatch');
    isValid = false;
  }

  return isValid;
};

// Create enterprise with owner
const createEnterprise = async () => {
  if (!validateForm()) {
    errorMessage.value = t('enterprises.management.formErrorMessage');
    return;
  }

  loading.value = true;
  try {
    const payload = {
      name: enterpriseForm.value.name,
      email: enterpriseForm.value.email,
      phone: enterpriseForm.value.phone,
      address: enterpriseForm.value.address,
      taxId: enterpriseForm.value.taxId,
      rib: enterpriseForm.value.rib,
      logoUrl: enterpriseForm.value.logoUrl,
      ownerFullName: enterpriseForm.value.ownerFullName,
      ownerEmail: enterpriseForm.value.ownerEmail,
      ownerPassword: enterpriseForm.value.ownerPassword
    };

    await createEnterpriseWithOwner(payload);
    successMessage.value = t('enterprises.management.successMessage');
    
    // Reset form and refresh
    resetForm();
    fetchEnterprises();
  } catch (error) {
    console.error('Error creating enterprise:', error);
    errorMessage.value = error.response?.data || t('enterprises.management.errorMessage');
  } finally {
    loading.value = false;
  }
};

// Toggle edit mode for an enterprise
const toggleEditMode = (enterprise = null) => {
  if (enterprise) {
    // Set edit mode and populate form with enterprise data
    editMode.value = true;
    selectedEnterprise.value = enterprise;
    editForm.value = {
      id: enterprise.id,
      name: enterprise.name,
      email: enterprise.email,
      phone: enterprise.phone || '',
      address: enterprise.address || '',
      taxId: enterprise.taxId,
      rib: enterprise.rib || '',
      logoUrl: enterprise.logoUrl || ''
    };
    errorMessage.value = '';
    successMessage.value = '';
  } else {
    // Cancel edit mode
    editMode.value = false;
    selectedEnterprise.value = null;
    errorMessage.value = '';
    successMessage.value = '';
  }
};

// Validate edit form
const validateEditForm = () => {
  let isValid = true;
  formErrors.value = {
    name: '',
    email: '',
    taxId: '',
    rib: '',
    ownerFullName: '',
    ownerEmail: '',
    ownerPassword: '',
    ownerPasswordConfirm: ''
  };
  successMessage.value = '';
  errorMessage.value = '';

  // Enterprise validation
  if (!editForm.value.name.trim()) {
    formErrors.value.name = t('enterprises.validation.nameRequired');
    isValid = false;
  }

  if (!editForm.value.email.trim()) {
    formErrors.value.email = t('enterprises.validation.emailRequired');
    isValid = false;
  } else if (!/\S+@\S+\.\S+/.test(editForm.value.email)) {
    formErrors.value.email = t('enterprises.validation.invalidEmail');
    isValid = false;
  }

  if (!editForm.value.taxId.trim()) {
    formErrors.value.taxId = t('enterprises.validation.taxIdRequired');
    isValid = false;
  }

  if (!editForm.value.rib.trim()) {
    formErrors.value.rib = t('enterprises.validation.ribRequired');
    isValid = false;
  }

  return isValid;
};

// Update enterprise
const updateEnterprise = async () => {
  if (!validateEditForm()) {
    errorMessage.value = t('enterprises.management.formErrorMessage');
    return;
  }

  loading.value = true;
  try {
    await updateEnterpriseApi(editForm.value.id, {
      name: editForm.value.name,
      email: editForm.value.email,
      phone: editForm.value.phone,
      address: editForm.value.address,
      taxId: editForm.value.taxId,
      rib: editForm.value.rib,
      logoUrl: editForm.value.logoUrl
    });

    successMessage.value = t('enterprises.management.updateSuccessMessage');
    
    // Refresh the enterprises list
    await fetchEnterprises();
    
    // Exit edit mode after a short delay
    setTimeout(() => {
      toggleEditMode();
    }, 1500);
  } catch (error) {
    console.error('Error updating enterprise:', error);
    errorMessage.value = error.response?.data || t('enterprises.management.updateErrorMessage');
  } finally {
    loading.value = false;
  }
};

// Reset the form
const resetForm = () => {
  enterpriseForm.value = {
    name: '',
    email: '',
    phone: '',
    address: '',
    taxId: '',
    rib: '',
    logoUrl: '',
    ownerFullName: '',
    ownerEmail: '',
    ownerPassword: '',
    ownerPasswordConfirm: ''
  };
  formErrors.value = {
    name: '',
    email: '',
    taxId: '',
    rib: '',
    ownerFullName: '',
    ownerEmail: '',
    ownerPassword: '',
    ownerPasswordConfirm: ''
  };
};

// Toggle form visibility
const toggleCreateForm = () => {
  showCreateForm.value = !showCreateForm.value;
  if (!showCreateForm.value) {
    resetForm();
    successMessage.value = '';
    errorMessage.value = '';
  }
};

onMounted(() => {
  fetchEnterprises();
});
</script>

<template>
  <div class="bg-gray-800 p-6 rounded-lg shadow-md mb-6 border border-gray-700">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-lg font-semibold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400">{{ $t('enterprises.management.title') }}</h2>
      <button 
        @click="toggleCreateForm" 
        class="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white px-4 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg"
      >
        {{ showCreateForm ? $t('enterprises.management.cancel') : $t('enterprises.management.createEnterprise') }}
      </button>
    </div>

    <!-- Enterprise Creation Form -->
    <div v-if="showCreateForm" class="mb-6 border border-gray-700 p-4 rounded-lg animate-fadeIn bg-gray-900/80">
      <h3 class="text-md font-medium mb-4 text-indigo-300">{{ $t('enterprises.management.createNew') }}</h3>
      
      <!-- Success Message -->
      <div v-if="successMessage" class="mb-4 p-3 bg-green-900/50 text-green-300 rounded-lg">
        {{ successMessage }}
      </div>
      
      <!-- Error Message -->
      <div v-if="errorMessage" class="mb-4 p-3 bg-red-900/50 text-red-300 rounded-lg">
        {{ errorMessage }}
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <h4 class="text-sm font-semibold col-span-full text-gray-300 border-b border-gray-700 pb-2">{{ $t('enterprises.form.enterpriseDetails') }}</h4>
        
        <!-- Enterprise Name -->
        <div class="mb-3">
          <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('enterprises.form.name') }}</label>
          <input 
            v-model="enterpriseForm.name" 
            type="text" 
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 transition-all duration-200 hover:border-indigo-300" 
            :class="{'border-red-500': formErrors.name}"
          />
          <p v-if="formErrors.name" class="text-red-500 text-xs mt-1">{{ formErrors.name }}</p>
        </div>
        
        <!-- Enterprise Email -->
        <div class="mb-3">
          <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('enterprises.form.email') }}</label>
          <input 
            v-model="enterpriseForm.email" 
            type="email" 
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 transition-all duration-200 hover:border-indigo-300"
            :class="{'border-red-500': formErrors.email}"
          />
          <p v-if="formErrors.email" class="text-red-500 text-xs mt-1">{{ formErrors.email }}</p>
        </div>
        
        <!-- Enterprise Phone -->
        <div class="mb-3">
          <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('enterprises.form.phone') }}</label>
          <input 
            v-model="enterpriseForm.phone" 
            type="text" 
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 transition-all duration-200 hover:border-indigo-300"
          />
        </div>
        
        <!-- Enterprise Address -->
        <div class="mb-3">
          <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('enterprises.form.address') }}</label>
          <input 
            v-model="enterpriseForm.address" 
            type="text" 
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 transition-all duration-200 hover:border-indigo-300"
          />
        </div>
        
        <!-- Tax ID -->
        <div class="mb-3">
          <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('enterprises.form.taxId') }}</label>
          <input 
            v-model="enterpriseForm.taxId" 
            type="text" 
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 transition-all duration-200 hover:border-indigo-300"
            :class="{'border-red-500': formErrors.taxId}"
          />
          <p v-if="formErrors.taxId" class="text-red-500 text-xs mt-1">{{ formErrors.taxId }}</p>
        </div>
        
        <!-- RIB -->
        <div class="mb-3">
          <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('enterprises.form.rib') }}</label>
          <input 
            v-model="enterpriseForm.rib" 
            type="text" 
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 transition-all duration-200 hover:border-indigo-300"
            :class="{'border-red-500': formErrors.rib}"
          />
          <p v-if="formErrors.rib" class="text-red-500 text-xs mt-1">{{ formErrors.rib }}</p>
        </div>
        
        <!-- Enterprise Logo -->
        <div class="mb-3 col-span-full">
          <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('enterprises.form.logo') }}</label>
          <div class="flex items-center space-x-4">
            <div 
              class="w-24 h-24 border border-gray-600 rounded-md flex items-center justify-center overflow-hidden bg-gray-800"
            >
              <img 
                v-if="enterpriseForm.logoUrl" 
                :src="enterpriseForm.logoUrl" 
                alt="Enterprise Logo Preview"
                class="max-w-full max-h-full object-contain"
              />
              <span v-else class="text-gray-500 text-xs text-center px-2">
                {{ $t('enterprises.management.noLogoUploaded') }}
              </span>
            </div>
            
            <div class="flex-1">
              <input
                type="file"
                accept="image/*"
                @change="handleLogoUpload"
                class="hidden"
                id="logo-upload"
                :disabled="uploadingLogo"
              />
              <label 
                for="logo-upload" 
                class="px-4 py-2 bg-gray-700 text-gray-200 rounded-md cursor-pointer hover:bg-gray-600 inline-block"
                :class="{'opacity-50 cursor-not-allowed': uploadingLogo}"
              >
                {{ uploadingLogo ? $t('enterprises.form.uploading') : $t('enterprises.form.uploadLogo') }}
              </label>
              
              <div v-if="uploadingLogo" class="mt-2">
                <div class="w-full bg-gray-700 rounded-full h-2.5">
                  <div class="bg-indigo-600 h-2.5 rounded-full" :style="`width: ${logoUploadProgress}%`"></div>
                </div>
                <p class="text-xs text-gray-400 mt-1">{{ logoUploadProgress }}{{ $t('enterprises.management.uploadingProgress') }}</p>
              </div>
              
              <p class="text-xs text-gray-400 mt-1">
                {{ $t('enterprises.management.logoRecommendation') }}
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <h4 class="text-sm font-semibold col-span-full text-gray-300 border-b border-gray-700 pb-2">{{ $t('enterprises.form.ownerDetails') }}</h4>
        
        <!-- Owner Name -->
        <div class="mb-3">
          <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('enterprises.form.ownerFullName') }}</label>
          <input 
            v-model="enterpriseForm.ownerFullName" 
            type="text" 
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 transition-all duration-200 hover:border-indigo-300"
            :class="{'border-red-500': formErrors.ownerFullName}"
          />
          <p v-if="formErrors.ownerFullName" class="text-red-500 text-xs mt-1">{{ formErrors.ownerFullName }}</p>
        </div>
        
        <!-- Owner Email -->
        <div class="mb-3">
          <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('enterprises.form.ownerEmail') }}</label>
          <input 
            v-model="enterpriseForm.ownerEmail" 
            type="email" 
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 transition-all duration-200 hover:border-indigo-300"
            :class="{'border-red-500': formErrors.ownerEmail}"
          />
          <p v-if="formErrors.ownerEmail" class="text-red-500 text-xs mt-1">{{ formErrors.ownerEmail }}</p>
        </div>
        
        <!-- Owner Password -->
        <div class="mb-3">
          <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('enterprises.form.password') }}</label>
          <input 
            v-model="enterpriseForm.ownerPassword" 
            type="password" 
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 transition-all duration-200 hover:border-indigo-300"
            :class="{'border-red-500': formErrors.ownerPassword}"
          />
          <p v-if="formErrors.ownerPassword" class="text-red-500 text-xs mt-1">{{ formErrors.ownerPassword }}</p>
        </div>
        
        <!-- Confirm Password -->
        <div class="mb-3">
          <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('enterprises.form.confirmPassword') }}</label>
          <input 
            v-model="enterpriseForm.ownerPasswordConfirm" 
            type="password" 
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 transition-all duration-200 hover:border-indigo-300"
            :class="{'border-red-500': formErrors.ownerPasswordConfirm}"
          />
          <p v-if="formErrors.ownerPasswordConfirm" class="text-red-500 text-xs mt-1">{{ formErrors.ownerPasswordConfirm }}</p>
        </div>
      </div>
      
      <div class="flex justify-end">
        <button 
          @click="createEnterprise" 
          :disabled="loading"
          class="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white px-4 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed relative"
        >
          <span v-if="loading" class="inline-block animate-spin mr-2">⟳</span>
          <span class="relative z-10">{{ loading ? $t('enterprises.management.creating') : $t('enterprises.form.createEnterprise') }}</span>
        </button>
      </div>
    </div>

    <!-- Enterprise Edit Form -->
    <div v-if="editMode" class="mb-6 border border-gray-700 p-4 rounded-lg animate-fadeIn bg-gray-900/80">
      <h3 class="text-md font-medium mb-4 text-indigo-300">{{ $t('common.edit') }}</h3>
      
      <!-- Success Message -->
      <div v-if="successMessage" class="mb-4 p-3 bg-green-900/50 text-green-300 rounded-lg">
        {{ successMessage }}
      </div>
      
      <!-- Error Message -->
      <div v-if="errorMessage" class="mb-4 p-3 bg-red-900/50 text-red-300 rounded-lg">
        {{ errorMessage }}
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <h4 class="text-sm font-semibold col-span-full text-gray-300 border-b border-gray-700 pb-2">{{ $t('enterprises.form.enterpriseDetails') }}</h4>
        
        <!-- Enterprise Name -->
        <div class="mb-3">
          <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('enterprises.form.name') }}</label>
          <input 
            v-model="editForm.name" 
            type="text" 
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 transition-all duration-200 hover:border-indigo-300" 
            :class="{'border-red-500': formErrors.name}"
          />
          <p v-if="formErrors.name" class="text-red-500 text-xs mt-1">{{ formErrors.name }}</p>
        </div>
        
        <!-- Enterprise Email -->
        <div class="mb-3">
          <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('enterprises.form.email') }}</label>
          <input 
            v-model="editForm.email" 
            type="email" 
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 transition-all duration-200 hover:border-indigo-300"
            :class="{'border-red-500': formErrors.email}"
          />
          <p v-if="formErrors.email" class="text-red-500 text-xs mt-1">{{ formErrors.email }}</p>
        </div>
        
        <!-- Enterprise Phone -->
        <div class="mb-3">
          <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('enterprises.form.phone') }}</label>
          <input 
            v-model="editForm.phone" 
            type="text" 
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 transition-all duration-200 hover:border-indigo-300"
          />
        </div>
        
        <!-- Enterprise Address -->
        <div class="mb-3">
          <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('enterprises.form.address') }}</label>
          <input 
            v-model="editForm.address" 
            type="text" 
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 transition-all duration-200 hover:border-indigo-300"
          />
        </div>
        
        <!-- Tax ID -->
        <div class="mb-3">
          <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('enterprises.form.taxId') }}</label>
          <input 
            v-model="editForm.taxId" 
            type="text" 
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 transition-all duration-200 hover:border-indigo-300"
            :class="{'border-red-500': formErrors.taxId}"
          />
          <p v-if="formErrors.taxId" class="text-red-500 text-xs mt-1">{{ formErrors.taxId }}</p>
        </div>
        
        <!-- RIB -->
        <div class="mb-3">
          <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('enterprises.form.rib') }}</label>
          <input 
            v-model="editForm.rib" 
            type="text" 
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 transition-all duration-200 hover:border-indigo-300"
            :class="{'border-red-500': formErrors.rib}"
          />
          <p v-if="formErrors.rib" class="text-red-500 text-xs mt-1">{{ formErrors.rib }}</p>
        </div>
        
        <!-- Enterprise Logo (Edit Mode) -->
        <div class="mb-3 col-span-full">
          <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('enterprises.form.logo') }}</label>
          <div class="flex items-center space-x-4">
            <div 
              class="w-24 h-24 border border-gray-600 rounded-md flex items-center justify-center overflow-hidden bg-gray-800"
            >
              <img 
                v-if="editForm.logoUrl" 
                :src="editForm.logoUrl" 
                alt="Enterprise Logo Preview"
                class="max-w-full max-h-full object-contain"
              />
              <span v-else class="text-gray-500 text-xs text-center px-2">
                {{ $t('enterprises.management.noLogoUploaded') }}
              </span>
            </div>
            
            <div class="flex-1">
              <input
                type="file"
                accept="image/*"
                @change="handleEditLogoUpload"
                class="hidden"
                id="edit-logo-upload"
                :disabled="uploadingLogo"
              />
              <label 
                for="edit-logo-upload" 
                class="px-4 py-2 bg-gray-700 text-gray-200 rounded-md cursor-pointer hover:bg-gray-600 inline-block"
                :class="{'opacity-50 cursor-not-allowed': uploadingLogo}"
              >
                {{ uploadingLogo ? $t('enterprises.form.uploading') : $t('enterprises.form.changeLogo') }}
              </label>
              
              <div v-if="uploadingLogo" class="mt-2">
                <div class="w-full bg-gray-700 rounded-full h-2.5">
                  <div class="bg-indigo-600 h-2.5 rounded-full" :style="`width: ${logoUploadProgress}%`"></div>
                </div>
                <p class="text-xs text-gray-400 mt-1">{{ logoUploadProgress }}{{ $t('enterprises.management.uploadingProgress') }}</p>
              </div>
              
              <p class="text-xs text-gray-400 mt-1">
                {{ $t('enterprises.management.logoRecommendation') }}
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <div class="flex justify-end space-x-3">
        <button 
          @click="toggleEditMode()" 
          class="border border-gray-600 hover:border-gray-500 text-gray-300 px-4 py-2 rounded-lg transition-all duration-300"
        >
          {{ $t('enterprises.management.cancel') }}
        </button>
        <button 
          @click="updateEnterprise" 
          :disabled="loading"
          class="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white px-4 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span v-if="loading" class="inline-block animate-spin mr-2">⟳</span>
          <span>{{ loading ? $t('enterprises.management.updating') : $t('enterprises.form.updateEnterprise') }}</span>
        </button>
      </div>
    </div>

    <!-- Enterprises List -->
    <div v-if="enterprises.length > 0" class="animate-fadeIn">
      <h3 class="text-md font-medium mb-4 text-indigo-300">{{ $t('enterprises.list.title') }}</h3>
      <div class="overflow-x-auto">
        <table class="w-full border-collapse text-left">
          <thead>
            <tr class="bg-gray-800 border-b border-gray-700">
              <th class="px-4 py-2 text-sm text-gray-300 font-medium">{{ $t('enterprises.list.logo') }}</th>
              <th class="px-4 py-2 text-sm text-gray-300 font-medium">{{ $t('enterprises.list.name') }}</th>
              <th class="px-4 py-2 text-sm text-gray-300 font-medium">{{ $t('enterprises.list.email') }}</th>
              <th class="px-4 py-2 text-sm text-gray-300 font-medium">{{ $t('enterprises.list.phone') }}</th>
              <th class="px-4 py-2 text-sm text-gray-300 font-medium">{{ $t('enterprises.list.taxId') }}</th>
              <th class="px-4 py-2 text-sm text-gray-300 font-medium">{{ $t('enterprises.list.rib') }}</th>
              <th class="px-4 py-2 text-sm text-gray-300 font-medium">{{ $t('enterprises.list.status') }}</th>
              <th class="px-4 py-2 text-sm text-gray-300 font-medium">{{ $t('enterprises.list.actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="enterprise in enterprises" :key="enterprise.id" class="border-b border-gray-700 hover:bg-gray-700 transition-colors">
              <td class="px-4 py-3 text-gray-200">
                <div class="w-10 h-10 rounded-full overflow-hidden bg-gray-800 flex items-center justify-center">
                  <img 
                    v-if="enterprise.logoUrl" 
                    :src="enterprise.logoUrl" 
                    :alt="`${enterprise.name} Logo`"
                    class="w-full h-full object-cover"
                  />
                  <span v-else class="text-gray-500 text-xs">{{ $t('enterprises.list.noLogo') }}</span>
                </div>
              </td>
              <td class="px-4 py-3 text-gray-200">{{ enterprise.name }}</td>
              <td class="px-4 py-3 text-gray-200">{{ enterprise.email }}</td>
              <td class="px-4 py-3 text-gray-200">{{ enterprise.phone || 'N/A' }}</td>
              <td class="px-4 py-3 text-gray-200">{{ enterprise.taxId }}</td>
              <td class="px-4 py-3 text-gray-200">{{ enterprise.rib || 'N/A' }}</td>
              <td class="px-4 py-3">
                <span 
                  class="bg-green-900/50 text-green-300 px-2 py-1 rounded-full text-xs font-medium"
                >
                  {{ $t('enterprises.list.approved') }}
                </span>
              </td>
              <td class="px-4 py-3">
                <button 
                  @click="toggleEditMode(enterprise)" 
                  class="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 rounded-md text-xs transition-colors"
                >
                  {{ $t('enterprises.list.edit') }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    
    <div v-else-if="!loading" class="text-center py-6 text-gray-400 animate-fadeIn">
      <svg class="mx-auto h-12 w-12 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
      </svg>
      <p class="mt-2 text-lg">{{ $t('enterprises.list.noEnterprisesYet') }}</p>
      <p>{{ $t('enterprises.list.clickToAdd') }}</p>
    </div>
    
    <div v-if="loading && !showCreateForm" class="text-center py-10 animate-pulse">
      <div class="inline-block w-8 h-8 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
      <p class="mt-2 text-gray-400">{{ $t('enterprises.list.loading') }}</p>
    </div>
  </div>
</template>

<style scoped>
.animate-fadeIn {
  animation: fadeIn 0.3s ease-out;
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.8; }
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>