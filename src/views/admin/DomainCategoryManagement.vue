<template>
  <div class="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white p-8 admin-page admin-scrollbar">
    <!-- AdminSidebar -->
    <AdminSidebar :is-open="isSidebarOpen" />
    
    <div class="container mx-auto">
      <!-- Header -->
      <header :class="['flex justify-between items-center mb-6 admin-header', isSidebarOpen ? 'ml-64' : 'ml-0']">
        <div class="flex items-center space-x-4">
          <button @click="toggleSidebar" class="text-gray-300 hover:text-white transition-all duration-200 transform hover:rotate-180">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h1 class="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-indigo-500 admin-heading">{{ t('admin.domainCategory.pageTitle') }}</h1>
        </div>
      </header>

      <!-- Main Content -->
      <div :class="{'ml-0': !isSidebarOpen, 'ml-64': isSidebarOpen}" class="flex-1 transition-all duration-300">
        <!-- Domain Management -->
        <div class="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700 hover:shadow-xl transition-all duration-300">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-lg font-semibold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400 flex items-center">
              <span class="bg-indigo-900 text-indigo-200 p-1 rounded-md mr-2">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                </svg>
              </span>
              {{ t('admin.domainCategory.domain.management') }}
            </h2>
            <button 
              @click="toggleDomainForm" 
              class="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white px-4 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg"
            >
              {{ showDomainForm ? t('admin.domainCategory.domain.cancel') : t('admin.domainCategory.domain.createDomain') }}
            </button>
          </div>

          <!-- Domain Creation Form -->
          <div v-if="showDomainForm" class="mb-6 border border-indigo-900 p-4 rounded-lg animate-slideDown bg-gray-900/80">
            <h3 class="text-md font-medium mb-4 text-indigo-300">{{ t('admin.domainCategory.domain.createNew') }}</h3>
            
            <!-- Success Message -->
            <div v-if="domainSuccessMessage" class="mb-4 p-3 bg-green-900/50 text-green-300 rounded-lg animate-pulse-success">
              {{ domainSuccessMessage }}
            </div>
            
            <!-- Error Message -->
            <div v-if="domainErrorMessage" class="mb-4 p-3 bg-red-900/50 text-red-300 rounded-lg animate-pulse-error">
              {{ domainErrorMessage }}
            </div>
            
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-400 mb-1">{{ t('admin.domainCategory.domain.name') }} *</label>
              <input 
                v-model="domainForm.name" 
                type="text" 
                class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 transition-all duration-200 hover:border-indigo-300" 
                :class="{'border-red-500': domainFormErrors.name}"
              />
              <p v-if="domainFormErrors.name" class="text-red-500 text-xs mt-1">{{ domainFormErrors.name }}</p>
            </div>
            
            <!-- Icon Selector -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-400 mb-1">{{ t('admin.domainCategory.domain.icon') }}</label>
              <div class="relative">
                <div 
                  @click="toggleIconSelector('domain')" 
                  class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 hover:border-indigo-300 cursor-pointer flex justify-between items-center"
                >
                  <div class="flex items-center">
                    <font-awesome-icon 
                      v-if="domainForm.iconName" 
                      :icon="['fas', domainForm.iconName]" 
                      class="mr-2 text-indigo-400"
                    />
                    <span v-if="domainForm.iconName">{{ domainForm.iconName }}</span>
                    <span v-else class="text-gray-400">{{ t('admin.domainCategory.domain.selectIcon') }}</span>
                  </div>
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400 transition-transform duration-300" :class="{'rotate-180': showDomainIconSelector}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
                
                <!-- Icon Dropdown -->
                <div 
                  v-if="showDomainIconSelector" 
                  class="absolute z-50 w-full mt-1 bg-gray-800 border border-indigo-900 rounded-lg shadow-lg overflow-hidden animate-fadeIn"
                >
                  <!-- Icon Search -->
                  <div class="sticky top-0 p-2 border-b bg-gray-900 z-10">
                    <div class="relative">
                      <input 
                        v-model="iconSearch"
                        type="text" 
                        :placeholder="t('admin.domainCategory.domain.searchIcons')" 
                        class="w-full pl-8 pr-3 py-2 bg-gray-800 border border-gray-700 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 text-sm"
                      />
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 absolute left-2.5 top-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      <button 
                        v-if="iconSearch" 
                        @click="iconSearch = ''" 
                        class="absolute right-2 top-2.5 text-gray-400 hover:text-indigo-400"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  
                  <!-- Icon Grid -->
                  <div class="max-h-60 overflow-y-auto fancy-scrollbar p-2">
                    <div class="grid grid-cols-5 gap-2">
                      <div 
                        v-for="icon in filteredIcons" 
                        :key="icon"
                        @click="selectIcon('domain', icon)"
                        class="p-2 rounded-md text-center hover:bg-gray-700 cursor-pointer transition-colors"
                        :class="{'bg-indigo-900': domainForm.iconName === icon}"
                      >
                        <font-awesome-icon 
                          :icon="['fas', icon]" 
                          class="text-lg mb-1 text-indigo-400"
                        />
                        <div class="text-xs truncate text-gray-300">{{ icon }}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="flex justify-end">
              <button 
                @click="createDomain" 
                :disabled="isSubmitting"
                class="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white px-4 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg disabled:opacity-50"
              >
                <span v-if="isSubmitting" class="inline-block animate-spin mr-2">⟳</span>
                {{ isSubmitting ? t('admin.domainCategory.domain.creating') : t('admin.domainCategory.domain.createDomain') }}
              </button>
            </div>
          </div>

          <!-- Domains List -->
          <div v-if="domains.length > 0" class="animate-fadeIn">
            <h3 class="text-md font-medium mb-4 text-indigo-300">{{ t('admin.domainCategory.domain.existingDomains') }}</h3>
            <div class="domains-container max-h-[350px] overflow-y-auto custom-scrollbar pr-1">
              <table class="w-full border-collapse">
                <thead class="sticky top-0 z-10">
                  <tr class="bg-gradient-to-r from-gray-900 to-indigo-900 border-b border-gray-700">
                    <th class="px-4 py-2 text-left text-sm text-gray-300 font-medium">{{ t('admin.domainCategory.domain.id') }}</th>
                    <th class="px-4 py-2 text-left text-sm text-gray-300 font-medium">{{ t('admin.domainCategory.domain.icon') }}</th>
                    <th class="px-4 py-2 text-left text-sm text-gray-300 font-medium">{{ t('common.name') }}</th>
                    <th class="px-4 py-2 text-left text-sm text-gray-300 font-medium">{{ t('admin.domainCategory.domain.categories') }}</th>
                    <th class="px-4 py-2 text-right text-sm text-gray-300 font-medium">{{ t('admin.domainCategory.domain.actions') }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="domain in sortedDomains" :key="domain.id" class="border-b border-gray-700 hover:bg-gray-700 transition-colors hover:shadow-inner">
                    <td class="px-4 py-3 text-sm text-gray-300">{{ domain.id }}</td>
                    <td class="px-4 py-3 w-10">
                      <font-awesome-icon 
                        v-if="domain.iconName" 
                        :icon="['fas', domain.iconName]" 
                        class="text-indigo-400"
                      />
                      <span v-else class="text-gray-500">-</span>
                    </td>
                    <td class="px-4 py-3 font-medium text-gray-200">{{ domain.name }}</td>
                    <td class="px-4 py-3 text-sm">
                      <span class="bg-indigo-900 text-indigo-300 py-1 px-2 rounded-full text-xs font-bold">{{ domain.categories.length }}</span>
                    </td>
                    <td class="px-4 py-3 text-sm text-right">
                      <div class="flex justify-end space-x-2">
                        <button 
                          @click="editDomain(domain)" 
                          class="p-1 bg-gray-700 hover:bg-gray-600 text-gray-200 rounded transition-colors"
                          :title="t('admin.domainCategory.domain.edit')"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button 
                          @click="confirmDeleteDomain(domain)" 
                          class="p-1 bg-red-900/50 hover:bg-red-800 text-red-300 rounded transition-colors"
                          :title="t('admin.domainCategory.domain.delete')"
                          :disabled="domain.categories.length > 0"
                          :class="{'opacity-50 cursor-not-allowed': domain.categories.length > 0}"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
          
          <div v-else-if="!isLoading" class="text-center py-6 text-gray-500 animate-fadeIn">
            <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <p class="mt-2 text-lg">{{ t('admin.domainCategory.domain.noDomains') }}</p>
            <p>{{ t('admin.domainCategory.domain.clickToAdd') }}</p>
          </div>
          
          <div v-if="isLoading" class="text-center py-10 animate-pulse">
            <div class="inline-block w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <p class="mt-2 text-gray-600">{{ t('admin.domainCategory.domain.loading') }}</p>
          </div>
        </div>

        <!-- Domain Edit Modal -->
        <Teleport to="body">
          <div v-if="showDomainEditModal" class="fixed inset-0 flex items-center justify-center z-50">
            <div class="absolute inset-0 bg-black bg-opacity-50" @click="showDomainEditModal = false"></div>
            <div class="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md m-4 z-10 animate-fadeIn border border-gray-700">
              <h3 class="text-lg font-medium mb-4 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400 flex items-center">
                <font-awesome-icon :icon="['fas', 'edit']" class="mr-2 text-indigo-400" />
                {{ t('admin.domainCategory.domain.updateDomain') }}
              </h3>

              <!-- Error Message -->
              <div v-if="domainErrorMessage" class="mb-4 p-3 bg-red-900/50 text-red-300 rounded-lg animate-pulse-error">
                {{ domainErrorMessage }}
              </div>
              
              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-400 mb-1">{{ t('admin.domainCategory.domain.name') }} *</label>
                <input 
                  v-model="editingDomainForm.name" 
                  type="text" 
                  class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200" 
                  :class="{'border-red-500': domainFormErrors.name}"
                />
                <p v-if="domainFormErrors.name" class="text-red-500 text-xs mt-1">{{ domainFormErrors.name }}</p>
              </div>
              
              <!-- Icon Selector -->
              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-400 mb-1">{{ t('admin.domainCategory.domain.icon') }}</label>
                <div class="relative">
                  <div 
                    @click="toggleIconSelector('editDomain')" 
                    class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 hover:border-indigo-300 cursor-pointer flex justify-between items-center"
                  >
                    <div class="flex items-center">
                      <font-awesome-icon 
                        v-if="editingDomainForm.iconName" 
                        :icon="['fas', editingDomainForm.iconName]" 
                        class="mr-2 text-indigo-400"
                      />
                      <span v-if="editingDomainForm.iconName">{{ editingDomainForm.iconName }}</span>
                      <span v-else class="text-gray-400">{{ t('admin.domainCategory.domain.selectIcon') }}</span>
                    </div>
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                  
                  <!-- Icon Dropdown -->
                  <div 
                    v-if="showEditDomainIconSelector" 
                    class="absolute z-50 w-full mt-1 bg-gray-800 border border-indigo-900 rounded-lg shadow-lg overflow-hidden animate-fadeIn"
                    style="max-height: 300px; bottom: -250px;"
                  >
                    <!-- Icon Search -->
                    <div class="sticky top-0 p-2 border-b bg-gray-900 z-10">
                      <div class="relative">
                        <input 
                          v-model="iconSearch"
                          type="text" 
                          :placeholder="t('admin.domainCategory.domain.searchIcons')" 
                          class="w-full pl-8 pr-3 py-2 bg-gray-800 border border-gray-700 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 text-sm"
                        />
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 absolute left-2.5 top-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <button 
                          v-if="iconSearch" 
                          @click="iconSearch = ''" 
                          class="absolute right-2 top-2.5 text-gray-400 hover:text-gray-600"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    
                    <!-- Icon Grid -->
                    <div class="max-h-60 overflow-y-auto fancy-scrollbar p-2">
                      <div class="grid grid-cols-5 gap-2">
                        <div 
                          v-for="icon in filteredIcons" 
                          :key="icon"
                          @click="selectIcon('editDomain', icon)"
                          class="p-2 rounded-md text-center hover:bg-gray-700 cursor-pointer transition-colors"
                          :class="{'bg-indigo-900': editingDomainForm.iconName === icon}"
                        >
                          <font-awesome-icon :icon="['fas', icon]" class="text-lg mb-1 text-indigo-400" />
                          <div class="text-xs truncate text-gray-300">{{ icon }}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="flex justify-end space-x-3">
                <button 
                  @click="showDomainEditModal = false" 
                  class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  {{ t('admin.domainCategory.domain.cancel') }}
                </button>
                <button 
                  @click="updateDomain" 
                  :disabled="isSubmitting"
                  class="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white px-4 py-2 rounded-lg shadow-md hover:shadow-lg disabled:opacity-50"
                >
                  <span v-if="isSubmitting" class="inline-block animate-spin mr-2">⟳</span>
                  {{ isSubmitting ? t('admin.domainCategory.domain.updating') : t('admin.domainCategory.domain.updateDomain') }}
                </button>
              </div>
            </div>
          </div>
        </Teleport>

        <!-- Delete Domain Confirmation Modal -->
        <Teleport to="body">
          <div v-if="showDeleteDomainModal" class="fixed inset-0 flex items-center justify-center z-50">
            <div class="absolute inset-0 bg-black bg-opacity-50" @click="showDeleteDomainModal = false"></div>
            <div class="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md m-4 z-10 animate-fadeIn border border-gray-700">
              <h3 class="text-lg font-medium mb-2 text-red-400 flex items-center">
                <font-awesome-icon :icon="['fas', 'exclamation-triangle']" class="mr-2 text-red-400" />
                {{ t('admin.domainCategory.domain.confirmDelete') }}
              </h3>
              
              <p class="mb-4 text-gray-300">
                {{ t('admin.domainCategory.domain.confirmDeleteMessage') }} <span class="font-medium text-white">{{ domainToDelete?.name }}</span>?
              </p>

              <!-- Error Message -->
              <div v-if="deleteErrorMessage" class="mb-4 p-3 bg-red-900/50 text-red-300 rounded-lg animate-pulse-error">
                {{ deleteErrorMessage }}
              </div>

              <div class="flex justify-end space-x-3">
                <button 
                  @click="showDeleteDomainModal = false" 
                  class="px-4 py-2 border border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-300 bg-gray-700 hover:bg-gray-600"
                >
                  {{ t('admin.domainCategory.domain.cancel') }}
                </button>
                <button 
                  @click="deleteDomain" 
                  :disabled="isSubmitting"
                  class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg shadow-md hover:shadow-lg disabled:opacity-50"
                >
                  <span v-if="isSubmitting" class="inline-block animate-spin mr-2">⟳</span>
                  {{ isSubmitting ? t('admin.domainCategory.domain.deleting') : t('common.delete') }}
                </button>
              </div>
            </div>
          </div>
        </Teleport>

        <!-- Category Management -->
        <div class="bg-gray-800 p-6 rounded-lg shadow-lg border border-gray-700 hover:shadow-xl transition-all duration-300">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-lg font-semibold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400 flex items-center">
              <span class="bg-indigo-900 text-indigo-200 p-1 rounded-md mr-2">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
              </span>
              {{ t('admin.domainCategory.category.management') }}
            </h2>
            <button 
              @click="toggleCategoryForm" 
              class="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white px-4 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg"
            >
              {{ showCategoryForm ? t('admin.domainCategory.category.cancel') : t('admin.domainCategory.category.createCategory') }}
            </button>
          </div>

          <!-- Category Creation Form -->
          <div v-if="showCategoryForm" class="mb-6 border border-indigo-900 p-4 rounded-lg animate-slideDown bg-gray-900/80">
            <h3 class="text-md font-medium mb-4 text-indigo-300">{{ t('admin.domainCategory.category.createNew') }}</h3>
            
            <!-- Success Message -->
            <div v-if="categorySuccessMessage" class="mb-4 p-3 bg-green-900/50 text-green-300 rounded-lg animate-pulse-success">
              {{ categorySuccessMessage }}
            </div>
            
            <!-- Error Message -->
            <div v-if="categoryErrorMessage" class="mb-4 p-3 bg-red-900/50 text-red-300 rounded-lg animate-pulse-error">
              {{ categoryErrorMessage }}
            </div>
            
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-400 mb-1">{{ t('admin.domainCategory.category.name') }} *</label>
              <input 
                v-model="categoryForm.name" 
                type="text" 
                class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 transition-all duration-200 hover:border-indigo-300" 
                :class="{'border-red-500': categoryFormErrors.name}"
              />
              <p v-if="categoryFormErrors.name" class="text-red-500 text-xs mt-1">{{ categoryFormErrors.name }}</p>
            </div>
            
            <!-- Icon Selector for Category -->
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-400 mb-1">{{ t('admin.domainCategory.category.icon') }}</label>
              <div class="relative">
                <div 
                  @click="toggleIconSelector('category')" 
                  class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 hover:border-indigo-300 cursor-pointer flex justify-between items-center"
                >
                  <div class="flex items-center">
                    <font-awesome-icon 
                      v-if="categoryForm.iconName" 
                      :icon="['fas', categoryForm.iconName]" 
                      class="mr-2 text-indigo-400"
                    />
                    <span v-if="categoryForm.iconName">{{ categoryForm.iconName }}</span>
                    <span v-else class="text-gray-400">{{ t('admin.domainCategory.category.selectIcon') }}</span>
                  </div>
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400 transition-transform duration-300" :class="{'rotate-180': showCategoryIconSelector}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
                
                <!-- Icon Dropdown -->
                <div 
                  v-if="showCategoryIconSelector" 
                  class="absolute z-50 w-full mt-1 bg-gray-800 border border-indigo-900 rounded-lg shadow-lg overflow-hidden animate-fadeIn"
                >
                  <!-- Icon Search -->
                  <div class="sticky top-0 p-2 border-b bg-gray-900 z-10">
                    <div class="relative">
                      <input 
                        v-model="iconSearch"
                        type="text" 
                        :placeholder="t('admin.domainCategory.category.searchIcons')" 
                        class="w-full pl-8 pr-3 py-2 bg-gray-800 border border-gray-700 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 text-sm"
                      />
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 absolute left-2.5 top-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      <button 
                        v-if="iconSearch" 
                        @click="iconSearch = ''" 
                        class="absolute right-2 top-2.5 text-gray-400 hover:text-gray-600"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  
                  <!-- Icon Grid -->
                  <div class="max-h-60 overflow-y-auto fancy-scrollbar p-2">
                    <div class="grid grid-cols-5 gap-2">
                      <div 
                        v-for="icon in filteredIcons" 
                        :key="icon"
                        @click="selectIcon('category', icon)"
                        class="p-2 rounded-md text-center hover:bg-gray-700 cursor-pointer transition-colors"
                        :class="{'bg-indigo-900': categoryForm.iconName === icon}"
                      >
                        <font-awesome-icon :icon="['fas', icon]" class="text-lg mb-1 text-indigo-400" />
                        <div class="text-xs truncate text-gray-300">{{ icon }}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-400 mb-1">{{ t('admin.domainCategory.category.domain') }} *</label>
              
              <!-- Custom Dropdown with Search -->
              <div class="relative">
                <div 
                  @click="toggleDomainDropdown" 
                  class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 hover:border-indigo-300 cursor-pointer flex justify-between items-center"
                  :class="{'border-red-500': categoryFormErrors.domainId, 'border-indigo-500 ring-2 ring-indigo-200': showDomainDropdown}"
                >
                  <span v-if="selectedDomainName" class="truncate">{{ selectedDomainName }}</span>
                  <span v-else class="text-gray-400">{{ t('admin.domainCategory.category.selectDomain') }}</span>
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400 transition-transform duration-300" :class="{'rotate-180': showDomainDropdown}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
                
                <!-- Dropdown Menu -->
                <div 
                  v-if="showDomainDropdown" 
                  class="absolute z-50 w-full mt-1 bg-gray-800 border border-indigo-900 rounded-lg shadow-lg overflow-hidden animate-fadeIn"
                >
                  <!-- Search Input -->
                  <div class="sticky top-0 p-2 border-b bg-gray-900 z-10">
                    <div class="relative">
                      <input 
                        v-model="domainSearch"
                        type="text" 
                        :placeholder="t('admin.domainCategory.category.searchDomains')" 
                        class="w-full pl-8 pr-3 py-2 border border-gray-700 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 text-sm"
                        @input="filterDomains"
                      />
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 absolute left-2.5 top-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                      <button 
                        v-if="domainSearch" 
                        @click="clearDomainSearch" 
                        class="absolute right-2 top-2.5 text-gray-400 hover:text-gray-600"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  
                  <!-- Dropdown Items -->
                  <div class="max-h-60 overflow-y-auto fancy-scrollbar">
                    <template v-if="filteredDomains.length > 0">
                      <div 
                        v-for="domain in filteredDomains" 
                        :key="domain.id" 
                        @click="selectDomain(domain)"
                        class="px-4 py-2 cursor-pointer hover:bg-gray-700 transition-colors flex items-center space-x-2 border-b border-gray-700 last:border-b-0 domain-item"
                        :class="{'bg-gray-700': categoryForm.domainId === domain.id}"
                      >
                        <font-awesome-icon 
                          v-if="domain.iconName" 
                          :icon="['fas', domain.iconName]" 
                          class="text-indigo-400 mr-2" 
                        />
                        <span v-else class="h-2 w-2 rounded-full" :class="getRandomBgColor(domain.id)"></span>
                        <span class="font-medium">{{ domain.name }}</span>
                        <span class="text-xs text-indigo-400 bg-gray-700 px-2 py-0.5 rounded-full ml-auto">
                          {{ domain.categories.length }} categories
                        </span>
                      </div>
                    </template>
                    <div v-else class="px-4 py-6 text-center text-gray-500">
                      <svg class="mx-auto h-6 w-6 mb-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                      </svg>
                      <p>{{ t('admin.domainCategory.category.noDomains') }}</p>
                    </div>
                  </div>
                </div>
              </div>
              <p v-if="categoryFormErrors.domainId" class="text-red-500 text-xs mt-1">{{ categoryFormErrors.domainId }}</p>
            </div>
            
            <div class="flex justify-end">
              <button 
                @click="createCategory" 
                :disabled="isSubmitting"
                class="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white px-4 py-2 rounded-lg transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg disabled:opacity-50"
              >
                <span v-if="isSubmitting" class="inline-block animate-spin mr-2">⟳</span>
                {{ isSubmitting ? t('admin.domainCategory.category.creating') : t('admin.domainCategory.category.createCategory') }}
              </button>
            </div>
          </div>

          <!-- Categories List by Domain -->
          <div v-if="domains.length > 0" class="animate-fadeIn">
            <h3 class="text-md font-medium mb-4 text-indigo-300">{{ t('admin.domainCategory.category.existingCategories') }}</h3>
            
            <div class="categories-container max-h-[350px] overflow-y-auto custom-scrollbar pr-1">
              <div v-for="domain in sortedDomains" :key="domain.id" class="mb-4 card-hover">
                <h4 class="font-medium text-gray-300 mb-2 bg-gradient-to-b from-gray-800 to-gray-900 py-2 px-3 rounded-md flex items-center border border-gray-700">
                  <font-awesome-icon 
                    v-if="domain.iconName" 
                    :icon="['fas', domain.iconName]" 
                    class="text-indigo-400 mr-2"
                  />
                  <span v-else class="text-indigo-400 mr-2">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" />
                    </svg>
                  </span>
                  {{ domain.name }}
                </h4>
                
                <div v-if="domain.categories.length > 0" class="overflow-x-auto border border-gray-700 rounded-lg">
                  <table class="w-full border-collapse">
                    <thead class="bg-gray-800">
                      <tr class="border-b border-gray-700">
                        <th class="px-4 py-2 text-left text-sm text-gray-300 font-medium">{{ t('admin.domainCategory.category.id') }}</th>
                        <th class="px-4 py-2 text-left text-sm text-gray-300 font-medium">{{ t('admin.domainCategory.category.icon') }}</th>
                        <th class="px-4 py-2 text-left text-sm text-gray-300 font-medium">{{ t('common.name') }}</th>
                        <th class="px-4 py-2 text-right text-sm text-gray-300 font-medium">{{ t('admin.domainCategory.category.actions') }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="category in sortedCategories(domain)" :key="category.id" class="border-b border-gray-700 hover:bg-gray-700 transition-colors hover:shadow-inner">
                        <td class="px-4 py-2 text-sm text-gray-300">{{ category.id }}</td>
                        <td class="px-4 py-2 w-10">
                          <font-awesome-icon 
                            v-if="category.iconName" 
                            :icon="['fas', category.iconName]" 
                            class="text-indigo-400" 
                          />
                          <span v-else class="text-gray-400">-</span>
                        </td>
                        <td class="px-4 py-2 font-medium text-gray-200">{{ category.name }}</td>
                        <td class="px-4 py-2 text-sm text-right">
                          <div class="flex justify-end space-x-2">
                            <button 
                              @click="editCategory(category, domain.id)" 
                              class="p-1 bg-gray-700 hover:bg-gray-600 text-indigo-400 rounded transition-colors"
                              :title="t('admin.domainCategory.category.edit')"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button 
                              @click="confirmDeleteCategory(category)" 
                              class="p-1 bg-red-900/50 hover:bg-red-800 text-red-300 rounded transition-colors"
                              :title="t('admin.domainCategory.category.delete')"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                
                <div v-else class="text-center py-4 text-gray-400 border border-gray-700 rounded-lg bg-gray-800">
                  <svg class="mx-auto h-6 w-6 mb-2 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  <p>{{ t('admin.domainCategory.category.noCategories') }}</p>
                </div>
              </div>
            </div>
          </div>
          
          <div v-else-if="!isLoading" class="text-center py-6 text-gray-500 animate-fadeIn">
            <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <p class="mt-2 text-lg">{{ t('admin.domainCategory.category.noDomainsOrCategories') }}</p>
            <p>{{ t('admin.domainCategory.category.createDomainsFirst') }}</p>
          </div>
        </div>

        <!-- Category Edit Modal -->
        <Teleport to="body">
          <div v-if="showCategoryEditModal" class="fixed inset-0 flex items-center justify-center z-50">
            <div class="absolute inset-0 bg-black bg-opacity-50" @click="showCategoryEditModal = false"></div>
            <div class="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md m-4 z-10 animate-fadeIn border border-gray-700">
              <h3 class="text-lg font-medium mb-4 text-indigo-700 flex items-center">
                <font-awesome-icon :icon="['fas', 'edit']" class="mr-2 text-indigo-400" />
                {{ t('admin.domainCategory.category.updateCategory') }}
              </h3>

              <!-- Error Message -->
              <div v-if="categoryErrorMessage" class="mb-4 p-3 bg-red-900/50 text-red-300 rounded-lg animate-pulse-error">
                {{ categoryErrorMessage }}
              </div>

              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-400 mb-1">{{ t('admin.domainCategory.category.name') }} *</label>
                <input 
                  v-model="editingCategoryForm.name" 
                  type="text" 
                  class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 transition-all duration-200 hover:border-indigo-300" 
                  :class="{'border-red-500': categoryFormErrors.name}"
                />
                <p v-if="categoryFormErrors.name" class="text-red-500 text-xs mt-1">{{ categoryFormErrors.name }}</p>
              </div>

              <!-- Domain Selector -->
              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-400 mb-1">{{ t('admin.domainCategory.category.domain') }} *</label>
                <div class="relative">
                  <div 
                    @click="toggleEditCategoryDomainDropdown" 
                    class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 hover:border-indigo-300 cursor-pointer flex justify-between items-center"
                    :class="{'border-red-500': categoryFormErrors.domainId, 'border-indigo-500 ring-2 ring-indigo-200': showEditCategoryDomainDropdown}"
                  >
                    <span v-if="editCategorySelectedDomainName" class="truncate">{{ editCategorySelectedDomainName }}</span>
                    <span v-else class="text-gray-400">{{ t('admin.domainCategory.category.selectDomain') }}</span>
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400 transition-transform duration-300" :class="{'rotate-180': showEditCategoryDomainDropdown}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                  
                  <!-- Dropdown Menu -->
                  <div 
                    v-if="showEditCategoryDomainDropdown" 
                    class="absolute z-50 w-full mt-1 bg-gray-800 border border-indigo-900 rounded-lg shadow-lg overflow-hidden animate-fadeIn"
                  >
                    <!-- Search Input -->
                    <div class="sticky top-0 p-2 border-b bg-gray-900 z-10">
                      <div class="relative">
                        <input 
                          v-model="domainSearch"
                          type="text" 
                          :placeholder="t('admin.domainCategory.category.searchDomains')" 
                          class="w-full pl-8 pr-3 py-2 border border-gray-700 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 text-sm"
                          @input="filterDomains"
                        />
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 absolute left-2.5 top-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <button 
                          v-if="domainSearch" 
                          @click="clearDomainSearch" 
                          class="absolute right-2 top-2.5 text-gray-400 hover:text-gray-600"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    
                    <!-- Dropdown Items -->
                    <div class="max-h-60 overflow-y-auto fancy-scrollbar">
                      <template v-if="filteredDomains.length > 0">
                        <div 
                          v-for="domain in filteredDomains" 
                          :key="domain.id" 
                          @click="selectEditCategoryDomain(domain)"
                          class="px-4 py-2 cursor-pointer hover:bg-gray-700 transition-colors flex items-center space-x-2 border-b border-gray-700 last:border-b-0 domain-item"
                          :class="{'bg-gray-700': editingCategoryForm.domainId === domain.id}"
                        >
                          <font-awesome-icon 
                            v-if="domain.iconName" 
                            :icon="['fas', domain.iconName]" 
                            class="text-indigo-400 mr-2" 
                          />
                          <span v-else class="h-2 w-2 rounded-full" :class="getRandomBgColor(domain.id)"></span>
                          <span class="font-medium">{{ domain.name }}</span>
                          <span class="text-xs text-indigo-400 bg-gray-700 px-2 py-0.5 rounded-full ml-auto">
                            {{ domain.categories.length }} categories
                          </span>
                        </div>
                      </template>
                      <div v-else class="px-4 py-6 text-center text-gray-500">
                        <svg class="mx-auto h-6 w-6 mb-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                        </svg>
                        <p>{{ t('admin.domainCategory.category.noDomains') }}</p>
                      </div>
                    </div>
                  </div>
                </div>
                <p v-if="categoryFormErrors.domainId" class="text-red-500 text-xs mt-1">{{ categoryFormErrors.domainId }}</p>
              </div>

              <!-- Icon Selector -->
              <div class="mb-4">
                <label class="block text-sm font-medium text-gray-400 mb-1">{{ t('admin.domainCategory.category.icon') }}</label>
                <div class="relative">
                  <div 
                    @click="toggleIconSelector('editCategory')" 
                    class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md focus:ring-indigo-500 focus:border-indigo-500 transition-all duration-200 hover:border-indigo-300 cursor-pointer flex justify-between items-center"
                  >
                    <div class="flex items-center">
                      <font-awesome-icon 
                        v-if="editingCategoryForm.iconName" 
                        :icon="['fas', editingCategoryForm.iconName]" 
                        class="mr-2 text-indigo-400"
                      />
                      <span v-if="editingCategoryForm.iconName">{{ editingCategoryForm.iconName }}</span>
                      <span v-else class="text-gray-400">{{ t('admin.domainCategory.category.selectIcon') }}</span>
                    </div>
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                  
                  <!-- Icon Dropdown -->
                  <div 
                    v-if="showEditCategoryIconSelector" 
                    class="absolute z-50 w-full mt-1 bg-gray-800 border border-indigo-900 rounded-lg shadow-lg overflow-hidden animate-fadeIn"
                    style="max-height: 300px; bottom: -200px;"
                  >
                    <!-- Icon Search -->
                    <div class="sticky top-0 p-2 border-b bg-gray-900 z-10">
                      <div class="relative">
                        <input 
                          v-model="iconSearch"
                          type="text" 
                          :placeholder="t('admin.domainCategory.category.searchIcons')" 
                          class="w-full pl-8 pr-3 py-2 border border-gray-700 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-gray-200 text-sm"
                        />
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 absolute left-2.5 top-3 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                        <button 
                          v-if="iconSearch" 
                          @click="iconSearch = ''" 
                          class="absolute right-2 top-2.5 text-gray-400 hover:text-gray-600"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    
                    <!-- Icon Grid -->
                    <div class="max-h-60 overflow-y-auto fancy-scrollbar p-2">
                      <div class="grid grid-cols-5 gap-2">
                        <div 
                          v-for="icon in filteredIcons" 
                          :key="icon"
                          @click="selectIcon('editCategory', icon)"
                          class="p-2 rounded-md text-center hover:bg-gray-700 cursor-pointer transition-colors"
                          :class="{'bg-indigo-900': editingCategoryForm.iconName === icon}"
                        >
                          <font-awesome-icon :icon="['fas', icon]" class="text-lg mb-1 text-indigo-400" />
                          <div class="text-xs truncate text-gray-300">{{ icon }}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div class="flex justify-end space-x-3">
                <button 
                  @click="showCategoryEditModal = false" 
                  class="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                >
                  {{ t('admin.domainCategory.category.cancel') }}
                </button>
                <button 
                  @click="updateCategory" 
                  :disabled="isSubmitting"
                  class="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 text-white px-4 py-2 rounded-lg shadow-md hover:shadow-lg disabled:opacity-50"
                >
                  <span v-if="isSubmitting" class="inline-block animate-spin mr-2">⟳</span>
                  {{ isSubmitting ? t('admin.domainCategory.category.updating') : t('admin.domainCategory.category.updateCategory') }}
                </button>
              </div>
            </div>
          </div>
        </Teleport>

        <!-- Delete Category Confirmation Modal -->
        <Teleport to="body">
          <div v-if="showDeleteCategoryModal" class="fixed inset-0 flex items-center justify-center z-50">
            <div class="absolute inset-0 bg-black bg-opacity-50" @click="showDeleteCategoryModal = false"></div>
            <div class="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md m-4 z-10 animate-fadeIn border border-gray-700">
              <h3 class="text-lg font-medium mb-2 text-red-400 flex items-center">
                <font-awesome-icon :icon="['fas', 'exclamation-triangle']" class="mr-2 text-red-400" />
                {{ t('admin.domainCategory.category.confirmDelete') }}
              </h3>
              
              <p class="mb-4 text-gray-300">
                {{ t('admin.domainCategory.category.confirmDeleteMessage') }} <span class="font-medium text-white">{{ categoryToDelete?.name }}</span>?
              </p>

              <!-- Error Message -->
              <div v-if="deleteErrorMessage" class="mb-4 p-3 bg-red-900/50 text-red-300 rounded-lg animate-pulse-error">
                {{ deleteErrorMessage }}
              </div>

              <div class="flex justify-end space-x-3">
                <button 
                  @click="showDeleteCategoryModal = false" 
                  class="px-4 py-2 border border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-300 bg-gray-700 hover:bg-gray-600"
                >
                  {{ t('admin.domainCategory.category.cancel') }}
                </button>
                <button 
                  @click="deleteCategory" 
                  :disabled="isSubmitting"
                  class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg shadow-md hover:shadow-lg disabled:opacity-50"
                >
                  <span v-if="isSubmitting" class="inline-block animate-spin mr-2">⟳</span>
                  {{ isSubmitting ? t('admin.domainCategory.category.deleting') : t('common.delete') }}
                </button>
              </div>
            </div>
          </div>
        </Teleport>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import AdminSidebar from '@/components/AdminSidebar.vue'
import { api } from '@/services/api'
import { useDomainStore } from '@/stores/domainStore'
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { library } from '@fortawesome/fontawesome-svg-core'
import { 
  faMobileAlt, faLaptop, faDesktop, faTabletAlt, faHeadphones, 
  faCamera, faGamepad, faTshirt, faShoppingBag, faShoePrints, 
  faGem, faSprayCan, faHome, faBed, faCouch, faChair, 
  faUtensils, faDumbbell, faRunning, faFootballBall, faBasketballBall, 
  faAppleAlt, faCarrot, faCheese, faBeer, faCoffee, faWineBottle, 
  faPills, faSyringe, faNotesMedical, faCut, faSpinner,
  faCar, faMotorcycle, faBus, faBicycle, faShuttleVan, faPlane, 
  faBook, faMusic, faFilm, faPaintBrush, faTheaterMasks,
  faHeart, faStar, faShoppingCart, faUser, faEnvelope,
  faPhone, faMapMarkerAlt, faCalendar, faClock, faBell,
  faCog, faWrench, faTools, faBox, faGift,
  faTag, faTags, faSearch, faFilter, faSort,
  faPlus, faMinus, faTimes, faCheck, faTrash,
  faEdit, faSave, faDownload, faUpload, faPrint,
  faFolder, faFile, faImage, faVideo, faLink,
  faShare, faComment, faThumbsUp, faThumbsDown, faSmile,
  faFrown, faMeh, faExclamationCircle, faQuestionCircle, faInfoCircle
} from '@fortawesome/free-solid-svg-icons'

// Register Font Awesome icons
library.add(
  faMobileAlt, faLaptop, faDesktop, faTabletAlt, faHeadphones, 
  faCamera, faGamepad, faTshirt, faShoppingBag, faShoePrints, 
  faGem, faSprayCan, faHome, faBed, faCouch, faChair, 
  faUtensils, faDumbbell, faRunning, faFootballBall, faBasketballBall, 
  faAppleAlt, faCarrot, faCheese, faBeer, faCoffee, faWineBottle, 
  faPills, faSyringe, faNotesMedical, faCut, faSpinner,
  faCar, faMotorcycle, faBus, faBicycle, faShuttleVan, faPlane,
  faBook, faMusic, faFilm, faPaintBrush, faTheaterMasks,
  faHeart, faStar, faShoppingCart, faUser, faEnvelope,
  faPhone, faMapMarkerAlt, faCalendar, faClock, faBell,
  faCog, faWrench, faTools, faBox, faGift,
  faTag, faTags, faSearch, faFilter, faSort,
  faPlus, faMinus, faTimes, faCheck, faTrash,
  faEdit, faSave, faDownload, faUpload, faPrint,
  faFolder, faFile, faImage, faVideo, faLink,
  faShare, faComment, faThumbsUp, faThumbsDown, faSmile,
  faFrown, faMeh, faExclamationCircle, faQuestionCircle, faInfoCircle
)

const { t } = useI18n()
const domainStore = useDomainStore()
const isSidebarOpen = ref(false)
const isLoading = ref(false)
const isSubmitting = ref(false)

// Icon selector state
const iconSearch = ref('')
const showDomainIconSelector = ref(false)
const showCategoryIconSelector = ref(false)
const showEditDomainIconSelector = ref(false)
const showEditCategoryIconSelector = ref(false)

// Define available icons
const availableIcons = [
  'mobile-alt', 'laptop', 'desktop', 'tablet-alt', 'headphones', 
  'camera', 'gamepad', 'tshirt', 'shopping-bag', 'shoe-prints', 
  'gem', 'spray-can', 'home', 'bed', 'couch', 'chair', 
  'utensils', 'dumbbell', 'running', 'football-ball', 'basketball-ball', 
  'apple-alt', 'carrot', 'cheese', 'beer', 'coffee', 'wine-bottle', 
  'pills', 'syringe', 'notes-medical', 'cut', 'spinner',
  'car', 'motorcycle', 'bus', 'bicycle', 'shuttle-van', 'plane', 
  'book', 'music', 'film', 'paint-brush', 'theater-masks',
  'heart', 'star', 'shopping-cart', 'user', 'envelope',
  'phone', 'map-marker-alt', 'calendar', 'clock', 'bell',
  'cog', 'wrench', 'tools', 'box', 'gift',
  'tag', 'tags', 'search', 'filter', 'sort',
  'plus', 'minus', 'times', 'check', 'trash',
  'edit', 'save', 'download', 'upload', 'print',
  'folder', 'file', 'image', 'video', 'link',
  'share', 'comment', 'thumbs-up', 'thumbs-down', 'smile',
  'frown', 'meh', 'exclamation-circle', 'question-circle', 'info-circle'
]

// Domain management
const domains = ref([])
const showDomainForm = ref(false)
const domainSuccessMessage = ref('')
const domainErrorMessage = ref('')
const domainForm = ref({ name: '', iconName: '' })
const domainFormErrors = ref({ name: '' })

// Category management
const showCategoryForm = ref(false)
const categorySuccessMessage = ref('')
const categoryErrorMessage = ref('')
const categoryForm = ref({ name: '', domainId: '', iconName: '' })
const categoryFormErrors = ref({ name: '', domainId: '' })

// Domain dropdown state
const showDomainDropdown = ref(false)
const domainSearch = ref('')
const filteredDomains = ref([])

// Filtered icons based on search
const filteredIcons = computed(() => {
  if (!iconSearch.value.trim()) {
    // When no search, return all icons by default
    return availableIcons
  }
  
  const searchTerm = iconSearch.value.toLowerCase().trim()
  return availableIcons.filter(icon => 
    icon.toLowerCase().includes(searchTerm)
  )
})

// Get selected domain name for display
const selectedDomainName = computed(() => {
  if (!categoryForm.value.domainId) return ''
  const domain = domains.value.find(d => d.id === Number(categoryForm.value.domainId))
  return domain ? domain.name : ''
})

// Sort domains and categories
const sortedDomains = computed(() => {
  return [...domains.value].sort((a, b) => a.id - b.id)
})

const sortedCategories = (domain) => {
  return [...domain.categories].sort((a, b) => a.id - b.id)
}

const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value
}

// Toggle icon selectors
const toggleIconSelector = (type) => {
  console.log(`Toggle icon selector for ${type}, availableIcons count: ${availableIcons.length}`)
  
  // Check if we need to close the currently open selector
  const shouldClose = 
    (type === 'domain' && showDomainIconSelector.value) ||
    (type === 'category' && showCategoryIconSelector.value) ||
    (type === 'editDomain' && showEditDomainIconSelector.value) ||
    (type === 'editCategory' && showEditCategoryIconSelector.value);
  
  // Reset all icon selectors
  showDomainIconSelector.value = false
  showCategoryIconSelector.value = false
  showEditDomainIconSelector.value = false
  showEditCategoryIconSelector.value = false
  showDomainDropdown.value = false
  showEditCategoryDomainDropdown.value = false
  
  // If it was already open, we just closed it, so exit here
  if (shouldClose) {
    return;
  }
  
  // Set the selected icon selector
  if (type === 'domain') {
    showDomainIconSelector.value = true
  } else if (type === 'category') {
    showCategoryIconSelector.value = true
  } else if (type === 'editDomain') {
    showEditDomainIconSelector.value = true
  } else if (type === 'editCategory') {
    showEditCategoryIconSelector.value = true
  }
  
  // Reset icon search when opening
  iconSearch.value = ''
  console.log(`Opened ${type} icon selector, reset search`)
  
  // Close dropdown when clicking outside
  // Close dropdown when clicking outside
  setTimeout(() => {
    const handleOutsideClick = (e) => {
      if (!e.target.closest('.relative')) {
        showDomainIconSelector.value = false
        showCategoryIconSelector.value = false
        showEditDomainIconSelector.value = false
        showEditCategoryIconSelector.value = false
        document.removeEventListener('click', handleOutsideClick)
      }
    }
    document.addEventListener('click', handleOutsideClick)
  }, 0)
}

// Select icon
const selectIcon = (type, icon) => {
  if (type === 'domain') {
    domainForm.value.iconName = icon
    showDomainIconSelector.value = false
  } else if (type === 'category') {
    categoryForm.value.iconName = icon
    showCategoryIconSelector.value = false
  } else if (type === 'editDomain') {
    editingDomainForm.value.iconName = icon
    showEditDomainIconSelector.value = false
  } else if (type === 'editCategory') {
    editingCategoryForm.value.iconName = icon
    showEditCategoryIconSelector.value = false
  }
}

// --- DOMAIN ---
const toggleDomainForm = () => {
  showDomainForm.value = !showDomainForm.value
  if (!showDomainForm.value) resetDomainForm()
}

const resetDomainForm = () => {
  domainForm.value = { name: '', iconName: '' }
  domainFormErrors.value = { name: '' }
  domainSuccessMessage.value = ''
  domainErrorMessage.value = ''
}

const validateDomainForm = (isEdit = false) => {
  const form = isEdit ? editingDomainForm.value : domainForm.value
  domainFormErrors.value = { name: '' }
  
  if (!form.name.trim()) {
    domainFormErrors.value.name = t('admin.domainCategory.validation.nameRequired')
    return false
  }
  return true
}

const createDomain = async () => {
  if (!validateDomainForm()) return

  isSubmitting.value = true
  domainErrorMessage.value = ''
  domainSuccessMessage.value = ''

  try {
    await domainStore.fetchDomains()
    const exists = domainStore.domains.find(d => d.name.trim().toLowerCase() === domainForm.value.name.trim().toLowerCase())
    if (exists) {
      domainErrorMessage.value = t('admin.domainCategory.domain.errorMessage')
      return
    }

    await api.post('/domains', { 
      name: domainForm.value.name.trim(),
      iconName: domainForm.value.iconName || null
    })
    domainSuccessMessage.value = t('admin.domainCategory.domain.successMessage')
    resetDomainForm()
    fetchDomains()
  } catch (error) {
    console.error('Error creating domain:', error)
    domainErrorMessage.value = error.response?.data || t('admin.domainCategory.domain.errorMessage')
  } finally {
    isSubmitting.value = false
  }
}

// --- CATEGORY ---
const toggleCategoryForm = () => {
  showCategoryForm.value = !showCategoryForm.value
  if (!showCategoryForm.value) resetCategoryForm()
}

const resetCategoryForm = () => {
  categoryForm.value = { name: '', domainId: '', iconName: '' }
  categoryFormErrors.value = { name: '', domainId: '' }
  categorySuccessMessage.value = ''
  categoryErrorMessage.value = ''
}

const validateCategoryForm = (isEdit = false) => {
  const form = isEdit ? editingCategoryForm.value : categoryForm.value
  categoryFormErrors.value = { name: '', domainId: '' }
  let valid = true

  if (!form.name.trim()) {
    categoryFormErrors.value.name = t('admin.domainCategory.validation.nameRequired')
    valid = false
  }
  if (!form.domainId) {
    categoryFormErrors.value.domainId = t('admin.domainCategory.validation.domainRequired')
    valid = false
  }
  return valid
}

const createCategory = async () => {
  if (!validateCategoryForm()) return

  isSubmitting.value = true
  categoryErrorMessage.value = ''
  categorySuccessMessage.value = ''

  try {
    await domainStore.fetchDomains()
    const selectedDomain = domainStore.domains.find(d => d.id === Number(categoryForm.value.domainId))

    if (selectedDomain) {
      const exists = selectedDomain.categories.find(c => c.name.trim().toLowerCase() === categoryForm.value.name.trim().toLowerCase())
      if (exists) {
        categoryErrorMessage.value = t('admin.domainCategory.category.errorMessage')
        return
      }
    }

    // Send payload with icon
    const payload = {
      name: categoryForm.value.name.trim(),
      domainId: Number(categoryForm.value.domainId),
      iconName: categoryForm.value.iconName || null
    }
    console.log('Sending payload:', payload)

    await api.post('/categories', payload)
    categorySuccessMessage.value = t('admin.domainCategory.category.successMessage')
    resetCategoryForm()
    fetchDomains()
  } catch (error) {
    console.error('Error creating category:', error)
    categoryErrorMessage.value = error.response?.data || t('admin.domainCategory.category.errorMessage')
  } finally {
    isSubmitting.value = false
  }
}

// --- FETCH DOMAINS ---
const fetchDomains = async () => {
  isLoading.value = true
  try {
    await domainStore.fetchDomains()
    domains.value = domainStore.domains
  } catch (error) {
    console.error('Error fetching domains:', error)
  } finally {
    isLoading.value = false
  }
}

const toggleDomainDropdown = () => {
  // Check if we need to close the currently open dropdown
  const shouldClose = showDomainDropdown.value;
  
  // Reset all dropdowns first
  showDomainDropdown.value = false
  showEditCategoryDomainDropdown.value = false
  showDomainIconSelector.value = false
  showCategoryIconSelector.value = false
  showEditDomainIconSelector.value = false
  showEditCategoryIconSelector.value = false
  
  // If it was already open, we just closed it, so exit here
  if (shouldClose) {
    document.removeEventListener('click', closeDomainDropdown)
    return;
  }
  
  // Now open the dropdown
  showDomainDropdown.value = true
  
  // Reset filter on open
  filterDomains()
  
  // Close dropdown when clicking outside
  setTimeout(() => {
    document.addEventListener('click', closeDomainDropdown)
  }, 0)
}

const closeDomainDropdown = (e) => {
  if (!e.target.closest('.relative')) {
    showDomainDropdown.value = false
    document.removeEventListener('click', closeDomainDropdown)
  }
}

const filterDomains = () => {
  if (!domainSearch.value.trim()) {
    filteredDomains.value = sortedDomains.value
    return
  }
  
  const searchTerm = domainSearch.value.toLowerCase().trim()
  filteredDomains.value = sortedDomains.value.filter(domain => 
    domain.name.toLowerCase().includes(searchTerm)
  )
}

const clearDomainSearch = () => {
  domainSearch.value = ''
  filterDomains()
}

const selectDomain = (domain) => {
  categoryForm.value.domainId = domain.id
  showDomainDropdown.value = false
  document.removeEventListener('click', closeDomainDropdown)
}

// Generate random background color based on domain id for visual variety
const getRandomBgColor = (id) => {
  const colors = [
    'bg-blue-500', 'bg-indigo-500', 'bg-purple-500', 'bg-pink-500', 
    'bg-red-500', 'bg-orange-500', 'bg-amber-500', 'bg-yellow-500',
    'bg-lime-500', 'bg-green-500', 'bg-emerald-500', 'bg-teal-500', 
    'bg-cyan-500', 'bg-sky-500', 'bg-violet-500', 'bg-fuchsia-500'
  ]
  return colors[id % colors.length]
}

onMounted(() => {
  fetchDomains()
  filterDomains()
})

// Domain edit state
const showDomainEditModal = ref(false)
const editingDomainForm = ref({ id: null, name: '', iconName: '' })
const showDeleteDomainModal = ref(false)
const domainToDelete = ref(null)
const deleteErrorMessage = ref('')

// Category edit state
const showCategoryEditModal = ref(false)
const editingCategoryForm = ref({ id: null, name: '', domainId: null, iconName: '' })
const showDeleteCategoryModal = ref(false)
const categoryToDelete = ref(null)
const showEditCategoryDomainDropdown = ref(false)
const editCategorySelectedDomainName = computed(() => {
  if (!editingCategoryForm.value.domainId) return ''
  const domain = domains.value.find(d => d.id === editingCategoryForm.value.domainId)
  return domain ? domain.name : ''
})

// Edit domain
const editDomain = (domain) => {
  editingDomainForm.value = {
    id: domain.id,
    name: domain.name,
    iconName: domain.iconName || ''
  }
  showDomainEditModal.value = true
}

// Update domain
const updateDomain = async () => {
  if (!validateDomainForm(true)) return

  isSubmitting.value = true
  domainErrorMessage.value = ''

  try {
    await domainStore.updateDomain(editingDomainForm.value.id, {
      name: editingDomainForm.value.name.trim(),
      iconName: editingDomainForm.value.iconName || null
    })
    showDomainEditModal.value = false
    fetchDomains()
  } catch (error) {
    console.error('Error updating domain:', error)
    domainErrorMessage.value = error.response?.data || t('admin.domainCategory.domain.errorMessage')
  } finally {
    isSubmitting.value = false
  }
}

// Confirm delete domain
const confirmDeleteDomain = (domain) => {
  domainToDelete.value = domain
  showDeleteDomainModal.value = true
}

// Delete domain
const deleteDomain = async () => {
  if (!domainToDelete.value) return

  isSubmitting.value = true
  deleteErrorMessage.value = ''

  try {
    await domainStore.deleteDomain(domainToDelete.value.id)
    showDeleteDomainModal.value = false
    domainToDelete.value = null
    fetchDomains()
  } catch (error) {
    console.error('Error deleting domain:', error)
    deleteErrorMessage.value = error.response?.data || t('admin.domainCategory.domain.errorMessage')
  } finally {
    isSubmitting.value = false
  }
}

// Edit category
const editCategory = (category, domainId) => {
  editingCategoryForm.value = {
    id: category.id,
    name: category.name,
    domainId: domainId,
    iconName: category.iconName || ''
  }
  showCategoryEditModal.value = true
}

// Toggle edit category domain dropdown
const toggleEditCategoryDomainDropdown = () => {
  showEditCategoryDomainDropdown.value = !showEditCategoryDomainDropdown.value
  if (showEditCategoryDomainDropdown.value) {
    showDomainIconSelector.value = false
    showCategoryIconSelector.value = false
    showDomainDropdown.value = false
    // Reset filter on open
    filterDomains()
    // Close dropdown when clicking outside
    setTimeout(() => {
      document.addEventListener('click', closeEditCategoryDomainDropdown)
    }, 0)
  }
}

const closeEditCategoryDomainDropdown = (e) => {
  if (!e.target.closest('.relative')) {
    showEditCategoryDomainDropdown.value = false
    document.removeEventListener('click', closeEditCategoryDomainDropdown)
  }
}

// Select domain for edit category
const selectEditCategoryDomain = (domain) => {
  editingCategoryForm.value.domainId = domain.id
  showEditCategoryDomainDropdown.value = false
  document.removeEventListener('click', closeEditCategoryDomainDropdown)
}

// Update category
const updateCategory = async () => {
  if (!validateCategoryForm(true)) return

  isSubmitting.value = true
  categoryErrorMessage.value = ''

  try {
    await domainStore.updateCategory(editingCategoryForm.value.id, {
      name: editingCategoryForm.value.name.trim(),
      domainId: editingCategoryForm.value.domainId,
      iconName: editingCategoryForm.value.iconName || null
    })
    showCategoryEditModal.value = false
    fetchDomains()
  } catch (error) {
    console.error('Error updating category:', error)
    categoryErrorMessage.value = error.response?.data || t('admin.domainCategory.category.errorMessage')
  } finally {
    isSubmitting.value = false
  }
}

// Confirm delete category
const confirmDeleteCategory = (category) => {
  categoryToDelete.value = category
  showDeleteCategoryModal.value = true
}

// Delete category
const deleteCategory = async () => {
  if (!categoryToDelete.value) return

  isSubmitting.value = true
  deleteErrorMessage.value = ''

  try {
    await domainStore.deleteCategory(categoryToDelete.value.id)
    showDeleteCategoryModal.value = false
    categoryToDelete.value = null
    fetchDomains()
  } catch (error) {
    console.error('Error deleting category:', error)
    deleteErrorMessage.value = error.response?.data || t('admin.domainCategory.category.errorMessage')
  } finally {
    isSubmitting.value = false
  }
}
</script>


<style scoped>
/* Base animations */
.animate-fadeIn {
  animation: fadeIn 0.5s ease-out;
}

.animate-slideDown {
  animation: slideDown 0.4s ease-out;
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

.animate-pulse-success {
  animation: pulseSuccess 2s ease-in-out;
}

.animate-pulse-error {
  animation: pulseError 2s ease-in-out;
}

.animate-spin {
  animation: spin 1s linear infinite;
}

/* Custom scrollbar */
.custom-scrollbar::-webkit-scrollbar {
  width: 8px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* Card hover effects */
.card-hover {
  transition: all 0.3s ease;
}

.card-hover:hover {
  transform: translateY(-2px);
}

/* Animations */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(15px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes slideDown {
  from { opacity: 0; transform: translateY(-20px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.8; }
}

@keyframes pulseSuccess {
  0%, 100% { background-color: rgba(220, 252, 231, 0.8); }
  50% { background-color: rgba(187, 247, 208, 1); }
}

@keyframes pulseError {
  0%, 100% { background-color: rgba(254, 226, 226, 0.8); }
  50% { background-color: rgba(254, 202, 202, 1); }
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* Fancy scrollbar for domain dropdown */
.fancy-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.fancy-scrollbar::-webkit-scrollbar-track {
  background: rgba(241, 245, 249, 0.8);
}

.fancy-scrollbar::-webkit-scrollbar-thumb {
  background: rgba(99, 102, 241, 0.6);
  border-radius: 20px;
}

.fancy-scrollbar::-webkit-scrollbar-thumb:hover {
  background: rgba(79, 70, 229, 0.8);
}

/* Insane scroll animations */
.fancy-scrollbar {
  scroll-behavior: smooth;
}

.domain-item {
  transition: all 0.2s ease;
}

.domain-item:hover {
  transform: translateX(5px);
  box-shadow: inset 3px 0 0 0 rgba(99, 102, 241, 0.6);
}

/* Dropdown animation */
@keyframes dropdownOpen {
  from { opacity: 0; transform: translateY(-10px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-dropdownOpen {
  animation: dropdownOpen 0.3s ease forwards;
}
</style>
