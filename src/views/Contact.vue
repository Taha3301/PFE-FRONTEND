<!-- Contact.vue -->
<template>
  <div class="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 py-12 px-4 sm:px-6 text-gray-100">
    <!-- Hero Section -->
    <div class="max-w-7xl mx-auto text-center mb-12 animate-fade-in-down">
      <h1 class="text-4xl sm:text-5xl font-extrabold text-gray-100 mb-4">
        <span class="block text-purple-400 hover:text-purple-300 transition-colors duration-300">{{ $t('contact.heroTitle') }}</span>
        <span class="block">{{ $t('contact.heroSubtitle') }}</span>
      </h1>
      <p class="mt-3 max-w-xl mx-auto text-xl text-gray-300 sm:mt-4">
        {{ $t('contact.heroDescription') }}
      </p>
    </div>

    <div class="max-w-7xl mx-auto rounded-2xl overflow-hidden shadow-xl bg-gray-800 animate-slide-up">
      <!-- Partner Banner -->
      <div v-if="isPartnerRequest" class="p-4 bg-gradient-to-r from-purple-900 to-indigo-900 text-white text-center relative">
        <div class="absolute top-0 right-0 w-full h-full overflow-hidden opacity-10">
          <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
            <path d="M0,0 L100,0 L100,100 L0,100 Z" fill="url(#confettiGradient)" />
            <defs>
              <linearGradient id="confettiGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="#a855f7" />
                <stop offset="50%" stop-color="#6366f1" />
                <stop offset="100%" stop-color="#ec4899" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <div class="relative z-10">
          <p class="text-lg font-medium">{{ $t('contact.partnerBanner') }}</p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2">
        <!-- Contact Information Side -->
        <div class="bg-gray-800 p-8 lg:p-12 text-white">
          <h2 class="text-2xl font-bold mb-8 inline-block px-4 py-2 rounded-lg bg-gray-900/50 text-purple-300">{{ $t('contact.contactInfo') }}</h2>
          
          <div class="space-y-6">
            <div class="flex items-start p-3 bg-gray-900/30 rounded-lg transform transition-all duration-300 hover:translate-x-2">
              <div class="flex-shrink-0 h-10 w-10 rounded-full bg-purple-700 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
              </div>
              <div class="ml-4">
                <p class="text-lg font-semibold text-purple-200">{{ $t('contact.phone') }}</p>
                <p class="mt-1 text-gray-300">{{ $t('contact.phoneNumber') }}</p>
              </div>
            </div>
            
            <div class="flex items-start p-3 bg-gray-900/30 rounded-lg transform transition-all duration-300 hover:translate-x-2">
              <div class="flex-shrink-0 h-10 w-10 rounded-full bg-purple-700 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <div class="ml-4">
                <p class="text-lg font-semibold text-purple-200">{{ $t('contact.email') }}</p>
                <p class="mt-1 text-gray-300">harrabisouhaib@gmail.com</p>
                <p class="mt-1 text-gray-300">tahadaoud00@gmail.com</p>
              </div>
            </div>
            
            <div class="flex items-start p-3 bg-gray-900/30 rounded-lg transform transition-all duration-300 hover:translate-x-2">
              <div class="flex-shrink-0 h-10 w-10 rounded-full bg-purple-700 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <div class="ml-4">
                <p class="text-lg font-semibold text-purple-200">{{ $t('contact.location') }}</p>
                <p class="mt-1 text-gray-300">{{ $t('contact.locationValue') }}</p>
              </div>
            </div>
          </div>
          
          <div class="mt-12 bg-gray-900/30 p-4 rounded-lg">
            <h3 class="text-xl font-semibold mb-4 text-purple-200 inline-block px-3 py-1 rounded bg-gray-900/50">{{ $t('contact.connectWithUs') }}</h3>
            <div class="flex space-x-4">
              <a href="#" class="h-10 w-10 rounded-full bg-purple-700 flex items-center justify-center hover:bg-purple-600 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M22.675 0h-21.35c-.732 0-1.325.593-1.325 1.325v21.351c0 .731.593 1.324 1.325 1.324h11.495v-9.294h-3.128v-3.622h3.128v-2.671c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.795.143v3.24l-1.918.001c-1.504 0-1.795.715-1.795 1.763v2.313h3.587l-.467 3.622h-3.12v9.293h6.116c.73 0 1.323-.593 1.323-1.325v-21.35c0-.732-.593-1.325-1.325-1.325z" />
                </svg>
              </a>
              <a href="#" class="h-10 w-10 rounded-full bg-purple-700 flex items-center justify-center hover:bg-purple-600 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723 10.059 10.059 0 01-3.13 1.2 4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z" />
                </svg>
              </a>
              <a href="#" class="h-10 w-10 rounded-full bg-purple-700 flex items-center justify-center hover:bg-purple-600 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm-2 16h-2v-6h2v6zm-1-6.891c-.607 0-1.1-.496-1.1-1.109 0-.612.492-1.109 1.1-1.109s1.1.497 1.1 1.109c0 .613-.493 1.109-1.1 1.109zm8 6.891h-1.998v-2.861c0-1.881-2.002-1.722-2.002 0v2.861h-2v-6h2v1.093c.872-1.616 4-1.736 4 1.548v3.359z" />
                </svg>
              </a>
              <a href="#" class="h-10 w-10 rounded-full bg-purple-700 flex items-center justify-center hover:bg-purple-600 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.627 0-12 5.373-12 12s5.373 12 12 12 12-5.373 12-12-5.373-12-12-12zm-2 16h-2v-6h2v6zm-1-6.891c-.607 0-1.1-.496-1.1-1.109 0-.612.492-1.109 1.1-1.109s1.1.497 1.1 1.109c0 .613-.493 1.109-1.1 1.109zm8 6.891h-1.998v-2.861c0-1.881-2.002-1.722-2.002 0v2.861h-2v-6h2v1.093c.872-1.616 4-1.736 4 1.548v3.359z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
        
        <!-- Contact Form Side -->
        <div class="p-8 lg:p-12 bg-gray-800 relative z-10">
          <h2 class="text-2xl font-bold text-gray-100 mb-6 animate-fade-in">{{ $t('contact.sendMessage') }}</h2>
          
          <form @submit.prevent="handleSubmit" class="space-y-6">
            <!-- Name Input -->
            <div>
              <label for="name" class="block text-sm font-medium text-purple-200">{{ $t('contact.fullName') }}</label>
              <div class="mt-1 relative rounded-md shadow-sm">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <input
                  type="text"
                  id="name"
                  v-model="formData.name"
                  required
                  :placeholder="$t('contact.fullNamePlaceholder')"
                  class="pl-10 focus:ring-purple-500 focus:border-purple-500 block w-full sm:text-sm border-gray-600 bg-gray-700 text-white rounded-md py-3 transform transition-all duration-200 hover:translate-x-1 hover:shadow-purple-glow"
                >
              </div>
            </div>
            
            <!-- Email Input -->
            <div>
              <label for="email" class="block text-sm font-medium text-purple-200">{{ $t('contact.emailAddress') }}</label>
              <div class="mt-1 relative rounded-md shadow-sm">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                </div>
                <input
                  type="email"
                  id="email"
                  v-model="formData.email"
                  required
                  :placeholder="$t('contact.emailPlaceholder')"
                  class="pl-10 focus:ring-purple-500 focus:border-purple-500 block w-full sm:text-sm border-gray-600 bg-gray-700 text-white rounded-md py-3 transform transition-all duration-200 hover:translate-x-1 hover:shadow-purple-glow"
                >
              </div>
            </div>
            
            <!-- Subject Input -->
            <div>
              <label for="subject" class="block text-sm font-medium text-purple-200">{{ $t('contact.subject') }}</label>
              <div class="mt-1 relative rounded-md shadow-sm">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                  </svg>
                </div>
                <input
                  type="text"
                  id="subject"
                  v-model="formData.subject"
                  required
                  :placeholder="$t('contact.subjectPlaceholder')"
                  class="pl-10 focus:ring-purple-500 focus:border-purple-500 block w-full sm:text-sm border-gray-600 bg-gray-700 text-white rounded-md py-3 transform transition-all duration-200 hover:translate-x-1 hover:shadow-purple-glow"
                >
              </div>
            </div>
            
            <!-- Phone Number (Optional) -->
            <div>
              <label for="phone" class="block text-sm font-medium text-purple-200">{{ $t('contact.phoneOptional') }}</label>
              <div class="mt-1 relative rounded-md shadow-sm">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </div>
                <input
                  type="tel"
                  id="phone"
                  v-model="formData.phone"
                  :placeholder="$t('contact.phonePlaceholder')"
                  class="pl-10 focus:ring-purple-500 focus:border-purple-500 block w-full sm:text-sm border-gray-600 bg-gray-700 text-white rounded-md py-3 transform transition-all duration-200 hover:translate-x-1 hover:shadow-purple-glow"
                >
              </div>
            </div>
            
            <!-- Order ID (Optional) -->
            <div>
              <label for="orderId" class="block text-sm font-medium text-purple-200">{{ $t('contact.orderIdOptional') }}</label>
              <div class="mt-1 relative rounded-md shadow-sm">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                </div>
                <input
                  type="text"
                  id="orderId"
                  v-model="formData.orderId"
                  :placeholder="$t('contact.orderIdPlaceholder')"
                  class="pl-10 focus:ring-purple-500 focus:border-purple-500 block w-full sm:text-sm border-gray-600 bg-gray-700 text-white rounded-md py-3 transform transition-all duration-200 hover:translate-x-1 hover:shadow-purple-glow"
                >
              </div>
            </div>
            
            <!-- Message Input -->
            <div>
              <label for="message" class="block text-sm font-medium text-purple-200">{{ $t('contact.message') }}</label>
              <div class="mt-1">
                <textarea
                  id="message"
                  v-model="formData.message"
                  rows="5"
                  required
                  :placeholder="$t('contact.messagePlaceholder')"
                  class="focus:ring-purple-500 focus:border-purple-500 block w-full sm:text-sm border-gray-600 bg-gray-700 text-white rounded-md py-3 transform transition-all duration-200 hover:shadow-purple-glow"
                ></textarea>
              </div>
            </div>
            
            <!-- File Attachments -->
            <div>
              <label for="attachments" class="block text-sm font-medium text-purple-200">{{ $t('contact.attachments') }}</label>
              <div class="mt-1" ref="dropZoneRef">
                <div 
                  class="flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-md transition-all duration-300 cursor-pointer"
                  :class="{ 
                    'border-purple-400 bg-purple-900/20 shadow-lg scale-[1.02]': isDragging, 
                    'border-gray-600 hover:border-purple-400 hover:shadow': !isDragging 
                  }"
                  @click="triggerFileInput"
                >
                  <div class="space-y-1 text-center">
                    <svg class="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                      <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <div class="flex text-sm text-gray-300">
                      <label for="file-upload" class="relative cursor-pointer rounded-md font-medium text-purple-400 hover:text-purple-300 focus-within:outline-none transition-all duration-200 transform hover:scale-105">
                        <span>{{ $t('contact.uploadFiles') }}</span>
                        <input 
                          id="file-upload" 
                          name="file-upload" 
                          type="file" 
                          class="sr-only" 
                          multiple 
                          @change="handleFileChange"
                        >
                      </label>
                      <p class="pl-1 text-gray-300">{{ $t('contact.dragAndDrop') }}</p>
                    </div>
                    <p class="text-xs text-gray-400">
                      {{ $t('contact.fileTypes') }}
                    </p>
                  </div>
                </div>
                <div v-if="fileNames.length" class="mt-2">
                  <p class="text-sm font-medium text-purple-200 mb-1">{{ $t('contact.selectedFiles') }}</p>
                  <ul class="text-sm text-gray-300 list-disc pl-5">
                    <li v-for="(file, index) in fileNames" :key="index">{{ file }}</li>
                  </ul>
                </div>
              </div>
            </div>
            
            <!-- Submit Button -->
            <div class="pt-2">
              <button
                type="submit"
                :disabled="loading"
                class="w-full inline-flex justify-center py-3 px-6 border border-transparent shadow-lg text-base font-medium rounded-md text-white bg-purple-600 hover:bg-purple-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-400 transition-all duration-300 transform hover:-translate-y-1 active:translate-y-0 hover:shadow-purple-glow cursor-pointer"
              >
                <span v-if="loading" class="flex items-center">
                  <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {{ $t('contact.sending') }}
                </span>
                <span v-else>{{ $t('contact.sendButton') }}</span>
              </button>
            </div>
          </form>

          <!-- Success Message -->
          <div v-if="submitted" class="mt-8 rounded-md bg-purple-900 bg-opacity-50 p-4 animate-fade-in">
            <div class="flex">
              <div class="flex-shrink-0">
                <svg class="h-5 w-5 text-purple-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd" />
                </svg>
              </div>
              <div class="ml-3">
                <h3 class="text-sm font-medium text-purple-200">{{ $t('contact.successTitle') }}</h3>
                <div class="mt-2 text-sm text-gray-300">
                  <p>{{ $t('contact.successMessage') }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- Map Section -->
    <div class="max-w-7xl mx-auto mt-16 animate-fade-in-up">
      <div class="bg-gray-800 rounded-2xl shadow-lg shadow-purple-900/20 overflow-hidden transform transition-all duration-500 hover:scale-[1.01]">
        <div class="aspect-w-16 aspect-h-9 lg:aspect-h-5 p-4">
          <div class="w-full h-full rounded-xl overflow-hidden bg-gray-900 flex items-center justify-center relative">
            <!-- SVG Map that matches the dark theme with purple accents -->
            <svg class="w-full h-auto max-h-full" viewBox="0 0 800 400" xmlns="http://www.w3.org/2000/svg">
              <!-- Background -->
              <rect width="800" height="400" fill="#1f2937" />
              <!-- Grid lines -->
              <g stroke="#4b5563" stroke-width="0.5" opacity="0.3">
                <line x1="0" y1="0" x2="800" y2="400" />
                <line x1="800" y1="0" x2="0" y2="400" />
                <line x1="400" y1="0" x2="400" y2="400" />
                <line x1="0" y1="200" x2="800" y2="200" />
              </g>
              <!-- Tunisia Map Shape (simplified) -->
              <path d="M400,150 C450,130 480,150 490,200 C500,250 480,280 450,300 C420,320 390,310 370,290 C350,270 340,230 350,190 C360,150 380,140 400,150 Z" 
                fill="#1e1b4b" stroke="#6b46c1" stroke-width="2" opacity="0.8" />
              <!-- Location marker - for Tunis -->
              <circle cx="400" cy="180" r="8" fill="#9061f9" />
              <circle cx="400" cy="180" r="4" fill="#ffffff" />
              <!-- City labels -->
              <text x="420" y="175" font-family="Arial" font-size="14" fill="#e5e7eb">Tunis</text>
              <text x="350" y="250" font-family="Arial" font-size="12" fill="#9ca3af">Sousse</text>
              <text x="470" y="230" font-family="Arial" font-size="12" fill="#9ca3af">Sfax</text>
              <!-- Pulse animation for location -->
              <circle cx="400" cy="180" r="12" fill="none" stroke="#9061f9" stroke-width="2">
                <animate attributeName="r" values="8;20;8" dur="2s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite" />
              </circle>
            </svg>
            <!-- Title overlay -->
            <div class="absolute bottom-4 left-4 bg-gray-900/70 p-2 rounded-lg">
              <p class="text-purple-300 font-semibold">{{ $t('contact.locationValue') }}</p>
              <p class="text-xs text-gray-400">{{ $t('contact.mapTitle') }}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { contactApi } from '@/services/api'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'

const route = useRoute()
const { t, locale } = useI18n()

// Check if this is a partner request
const isPartnerRequest = ref(route.query.partner === 'true')

const formData = ref({
  name: '',
  email: '',
  subject: isPartnerRequest.value ? t('contact.partnerSubject') : '',
  phone: '',
  orderId: '',
  message: '',
  attachments: null
})

const loading = ref(false)
const submitted = ref(false)
const fileNames = ref([])
const isDragging = ref(false)
const dropZoneRef = ref(null)
const fileInputRef = ref(null)

// Handle file selection from the file input
const handleFileChange = (event) => {
  const files = event.target.files
  if (files && files.length > 0) {
    formData.value.attachments = files
    fileNames.value = Array.from(files).map(file => file.name)
  }
}

// Trigger the file input click when the drop zone is clicked
const triggerFileInput = () => {
  document.getElementById('file-upload')?.click()
}

// Handle file drop
const handleDrop = (event) => {
  event.preventDefault()
  isDragging.value = false
  
  const files = event.dataTransfer?.files
  if (files && files.length > 0) {
    formData.value.attachments = files
    fileNames.value = Array.from(files).map(file => file.name)
    
    // Update the file input element for consistency if browser supports it
    try {
      const fileInput = document.getElementById('file-upload')
      if (fileInput) {
        const dataTransfer = new DataTransfer()
        Array.from(files).forEach(file => {
          dataTransfer.items.add(file)
        })
        fileInput.files = dataTransfer.files
      }
    } catch (error) {
      console.warn('Browser does not fully support DataTransfer API', error)
    }
  }
}

// Handle drag events
const handleDragOver = (event) => {
  event.preventDefault()
  isDragging.value = true
}

const handleDragLeave = (event) => {
  // Only set isDragging to false if we're leaving the drop zone
  // (not just moving between children)
  const dropZone = dropZoneRef.value
  if (dropZone && !dropZone.contains(event.relatedTarget)) {
    isDragging.value = false
  }
}

// Set up event listeners
onMounted(() => {
  const dropZone = dropZoneRef.value
  if (dropZone) {
    dropZone.addEventListener('dragover', handleDragOver)
    dropZone.addEventListener('dragleave', handleDragLeave)
    dropZone.addEventListener('drop', handleDrop)
  }
})

// Clean up event listeners
onUnmounted(() => {
  const dropZone = dropZoneRef.value
  if (dropZone) {
    dropZone.removeEventListener('dragover', handleDragOver)
    dropZone.removeEventListener('dragleave', handleDragLeave)
    dropZone.removeEventListener('drop', handleDrop)
  }
})

const handleSubmit = async () => {
  loading.value = true
  
  try {
    // Create FormData object to handle file uploads
    const formDataToSend = new FormData()
    
    // Add form fields to FormData
    formDataToSend.append('Name', formData.value.name)
    formDataToSend.append('Email', formData.value.email)
    formDataToSend.append('Subject', formData.value.subject)
    formDataToSend.append('Message', formData.value.message)
    
    // Always send optional fields as empty strings if they're not provided
    formDataToSend.append('Phone', formData.value.phone ?? '')
    formDataToSend.append('OrderId', formData.value.orderId ?? '')
    
    // Add file attachments if any
    if (formData.value.attachments && formData.value.attachments.length > 0) {
      Array.from(formData.value.attachments).forEach(file => {
        formDataToSend.append('Attachments', file)
      })
    }
    
    // Send the form data to the API
    const response = await contactApi.submitContactForm(formDataToSend)
    console.log('Form submission response:', response)
    
    // Show success message
    submitted.value = true
    
    // Reset form after delay
    setTimeout(() => {
      formData.value = {
        name: '',
        email: '',
        subject: '',
        phone: '',
        orderId: '',
        message: '',
        attachments: null
      }
      fileNames.value = []
      submitted.value = false
    }, 5000)
  } catch (error) {
    console.error('Error submitting form:', error)
    alert('There was an error submitting your form. Please try again later.')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* Custom styling */
.aspect-w-16 {
  position: relative;
  padding-bottom: 56.25%;
}

.aspect-h-9 {
  position: absolute;
  height: 100%;
  width: 100%;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

@media (min-width: 1024px) {
  .aspect-h-5 {
    padding-bottom: 31.25%;
  }
}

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

@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-fade-in-up {
  animation: fadeInUp 1s ease-out forwards;
  animation-delay: 0.3s;
  opacity: 0;
}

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

/* Glow effects */
.hover\:shadow-purple-glow:hover {
  box-shadow: 0 0 15px rgba(139, 92, 246, 0.3);
}

/* Cursor pointer for all interactive elements */
input, textarea, button, select, a, label {
  cursor: pointer;
}

/* Ensure all interactive elements have proper hover effect */
input:hover, textarea:hover, select:hover {
  border-color: #9061F9;
}
</style>