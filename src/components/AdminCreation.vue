<script setup>
import { ref } from 'vue';
import { authApi } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import { useI18n } from 'vue-i18n';

const authStore = useAuthStore();
const { t } = useI18n();
const loading = ref(false);
const showCreateForm = ref(false);

// Admin creation form
const adminForm = ref({
  fullName: '',
  email: '',
  password: '',
  passwordConfirm: ''
});

// Form validation
const formErrors = ref({
  fullName: '',
  email: '',
  password: '',
  passwordConfirm: ''
});

// Success and error messages
const successMessage = ref('');
const errorMessage = ref('');

// Validate the form
const validateForm = () => {
  let isValid = true;
  formErrors.value = {
    fullName: '',
    email: '',
    password: '',
    passwordConfirm: ''
  };
  successMessage.value = '';
  errorMessage.value = '';

  // Name validation
  if (!adminForm.value.fullName.trim()) {
    formErrors.value.fullName = t('admin.creation.validation.fullNameRequired');
    isValid = false;
  }

  // Email validation
  if (!adminForm.value.email.trim()) {
    formErrors.value.email = t('admin.creation.validation.emailRequired');
    isValid = false;
  } else if (!/\S+@\S+\.\S+/.test(adminForm.value.email)) {
    formErrors.value.email = t('admin.creation.validation.invalidEmail');
    isValid = false;
  }

  // Password validation
  if (!adminForm.value.password) {
    formErrors.value.password = t('admin.creation.validation.passwordRequired');
    isValid = false;
  } else if (adminForm.value.password.length < 6) {
    formErrors.value.password = t('admin.creation.validation.passwordLength');
    isValid = false;
  }

  // Password confirmation
  if (adminForm.value.password !== adminForm.value.passwordConfirm) {
    formErrors.value.passwordConfirm = t('admin.creation.validation.passwordsMismatch');
    isValid = false;
  }

  return isValid;
};

// Create admin
const createAdmin = async () => {
  if (!validateForm()) {
    errorMessage.value = t('admin.creation.formErrorMessage');
    return;
  }

  loading.value = true;
  try {
    const payload = {
      fullName: adminForm.value.fullName,
      email: adminForm.value.email,
      password: adminForm.value.password
    };

    const response = await authApi.createAdmin(payload);
    successMessage.value = t('admin.creation.successMessage');
    
    // Reset form
    resetForm();
  } catch (error) {
    console.error('Error creating admin:', error);
    errorMessage.value = error.response?.data || t('admin.creation.errorMessage');
  } finally {
    loading.value = false;
  }
};

// Reset the form
const resetForm = () => {
  adminForm.value = {
    fullName: '',
    email: '',
    password: '',
    passwordConfirm: ''
  };
  formErrors.value = {
    fullName: '',
    email: '',
    password: '',
    passwordConfirm: ''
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
</script>

<template>
  <div class="bg-gray-800 p-6 rounded-lg shadow-md mb-6 border border-gray-700">
    <div class="flex justify-between items-center mb-4">
      <h2 class="text-lg font-semibold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400">{{ $t('admin.creation.title') }}</h2>
      <button 
        @click="toggleCreateForm" 
        class="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white px-4 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg"
      >
        {{ showCreateForm ? $t('common.cancel') : $t('admin.creation.createAdmin') }}
      </button>
    </div>

    <!-- Admin Creation Form -->
    <div v-if="showCreateForm" class="mb-6 border border-gray-700 p-4 rounded-lg animate-fadeIn bg-gray-900/80">
      <h3 class="text-md font-medium mb-4 text-indigo-300">{{ $t('admin.creation.createNewAdmin') }}</h3>
      
      <!-- Success Message -->
      <div v-if="successMessage" class="mb-4 p-3 bg-green-900/50 text-green-300 rounded-lg">
        {{ successMessage }}
      </div>
      
      <!-- Error Message -->
      <div v-if="errorMessage" class="mb-4 p-3 bg-red-900/50 text-red-300 rounded-lg">
        {{ errorMessage }}
      </div>
      
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <!-- Full Name -->
        <div class="mb-3">
          <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('admin.creation.form.fullName') }} *</label>
          <input 
            v-model="adminForm.fullName" 
            type="text" 
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 transition-all duration-200 hover:border-indigo-300" 
            :class="{'border-red-500': formErrors.fullName}"
          />
          <p v-if="formErrors.fullName" class="text-red-500 text-xs mt-1">{{ formErrors.fullName }}</p>
        </div>
        
        <!-- Email -->
        <div class="mb-3">
          <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('admin.creation.form.email') }} *</label>
          <input 
            v-model="adminForm.email" 
            type="email" 
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 transition-all duration-200 hover:border-indigo-300"
            :class="{'border-red-500': formErrors.email}"
          />
          <p v-if="formErrors.email" class="text-red-500 text-xs mt-1">{{ formErrors.email }}</p>
        </div>
        
        <!-- Password -->
        <div class="mb-3">
          <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('admin.creation.form.password') }} *</label>
          <input 
            v-model="adminForm.password" 
            type="password" 
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 transition-all duration-200 hover:border-indigo-300"
            :class="{'border-red-500': formErrors.password}"
          />
          <p v-if="formErrors.password" class="text-red-500 text-xs mt-1">{{ formErrors.password }}</p>
        </div>
        
        <!-- Confirm Password -->
        <div class="mb-3">
          <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('admin.creation.form.confirmPassword') }} *</label>
          <input 
            v-model="adminForm.passwordConfirm" 
            type="password" 
            class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 transition-all duration-200 hover:border-indigo-300"
            :class="{'border-red-500': formErrors.passwordConfirm}"
          />
          <p v-if="formErrors.passwordConfirm" class="text-red-500 text-xs mt-1">{{ formErrors.passwordConfirm }}</p>
        </div>
      </div>
      
      <!-- Submit Button -->
      <div class="flex justify-end">
        <button 
          @click="createAdmin" 
          class="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white px-4 py-2 rounded-md transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg flex items-center"
          :disabled="loading"
        >
          <span v-if="loading">{{ $t('admin.creation.creating') }}</span>
          <span v-else>{{ $t('admin.creation.createAdmin') }}</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.animate-fadeIn {
  animation: fadeIn 0.3s ease-out;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>