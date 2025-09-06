<template>
  <div class="flex items-center justify-center min-h-screen bg-gray-100 p-4">
    <div class="text-center bg-white p-8 rounded-lg shadow-lg max-w-md w-full">
      <div class="w-24 h-24 mx-auto mb-6 flex items-center justify-center rounded-full bg-indigo-100">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-14 w-14 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      </div>
      
      <h1 class="text-5xl font-bold text-gray-800 mb-2">404</h1>
      <h2 class="text-2xl font-semibold text-gray-700 mb-4">Page Not Found</h2>
      
      <p class="text-gray-600 mb-8">
        The page you are looking for doesn't exist or has been moved.
      </p>
      
      <div class="space-y-3">
        <router-link 
          to="/" 
          class="block w-full py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-lg transition duration-200"
        >
          Back to Home
        </router-link>
        
        <button 
          @click="goBack" 
          class="block w-full py-2 px-4 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-lg transition duration-200"
        >
          Go Back
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';

const router = useRouter();

const goBack = () => {
  router.go(-1);
};
</script>
