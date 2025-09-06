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
          <h1 class="text-2xl font-bold text-gray-200">{{ $t('admin.adRequests.title') }}</h1>
        </div>
        
        <div class="flex items-center space-x-2">
          <button 
            @click="refreshAdRequests" 
            class="px-4 py-2 flex items-center space-x-1 text-indigo-300 border border-indigo-800 rounded-lg hover:bg-indigo-900 transition-colors"
            :disabled="isLoading"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" :class="{'animate-spin': isLoading}" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>{{ isLoading ? $t('admin.adRequests.refreshing') : $t('admin.adRequests.refresh') }}</span>
          </button>
        </div>
      </header>

      <!-- Main Content Area -->
      <div class="bg-gray-800 rounded-lg shadow-md p-6 mb-6 border border-gray-700">
        <!-- Filters -->
        <div class="mb-6 flex flex-col md:flex-row gap-4">
          <div class="flex-1">
            <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('admin.adRequests.filters.search') }}</label>
            <input 
              type="text" 
              v-model="filters.search" 
              :placeholder="$t('admin.adRequests.filters.searchPlaceholder')" 
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          
          <div class="w-full md:w-48">
            <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('admin.adRequests.filters.status') }}</label>
            <select 
              v-model="filters.status" 
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="">{{ $t('admin.adRequests.filters.allStatuses') }}</option>
              <option value="Pending">{{ $t('admin.adRequests.filters.pending') }}</option>
              <option value="Approved">{{ $t('admin.adRequests.filters.approved') }}</option>
              <option value="Rejected">{{ $t('admin.adRequests.filters.rejected') }}</option>
            </select>
          </div>
          
          <div class="w-full md:w-48">
            <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('admin.adRequests.filters.sortBy') }}</label>
            <select 
              v-model="filters.sortBy" 
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="CreatedAt">{{ $t('admin.adRequests.filters.createdDate') }}</option>
              <option value="StartDate">{{ $t('admin.adRequests.filters.startDate') }}</option>
              <option value="EndDate">{{ $t('admin.adRequests.filters.endDate') }}</option>
            </select>
          </div>
          
          <div class="w-full md:w-48">
            <label class="block text-sm font-medium text-gray-400 mb-1">{{ $t('admin.adRequests.filters.sortOrder') }}</label>
            <select 
              v-model="filters.sortOrder" 
              class="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="desc">{{ $t('admin.adRequests.filters.newestFirst') }}</option>
              <option value="asc">{{ $t('admin.adRequests.filters.oldestFirst') }}</option>
            </select>
          </div>
        </div>
        
        <!-- Ad Requests Table -->
        <div class="overflow-x-auto">
          <table class="w-full text-sm text-left text-gray-300 resizable-table">
            <thead class="text-xs uppercase bg-gray-700 text-gray-400">
              <tr>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider relative">
                  <div class="flex items-center">
                    {{ $t('admin.adRequests.table.name') }}
                    <div class="resize-handle"></div>
                  </div>
                </th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider relative">
                  <div class="flex items-center">
                    {{ $t('admin.adRequests.table.email') }}
                    <div class="resize-handle"></div>
                  </div>
                </th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider relative">
                  <div class="flex items-center">
                    {{ $t('admin.adRequests.table.title') }}
                    <div class="resize-handle"></div>
                  </div>
                </th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider relative">
                  <div class="flex items-center">
                    {{ $t('admin.adRequests.table.startDate') }}
                    <div class="resize-handle"></div>
                  </div>
                </th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider relative">
                  <div class="flex items-center">
                    {{ $t('admin.adRequests.table.endDate') }}
                    <div class="resize-handle"></div>
                  </div>
                </th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider relative">
                  <div class="flex items-center">
                    {{ $t('admin.adRequests.table.status') }}
                    <div class="resize-handle"></div>
                  </div>
                </th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider relative">
                  <div class="flex items-center">
                    {{ $t('admin.adRequests.table.createdDate') }}
                    <div class="resize-handle"></div>
                  </div>
                </th>
                <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider relative">
                  <div class="flex items-center">
                    {{ $t('admin.adRequests.table.actions') }}
                    <div class="resize-handle"></div>
                  </div>
                </th>
              </tr>
            </thead>
            <tbody class="bg-gray-800 divide-y divide-gray-700">
              <tr v-if="isLoading" class="bg-gray-800 border-b border-gray-700">
                <td colspan="8" class="px-6 py-4 text-center">
                  <div class="flex justify-center items-center">
                    <svg class="animate-spin h-5 w-5 mr-3 text-indigo-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>{{ $t('admin.adRequests.table.loading') }}</span>
                  </div>
                </td>
              </tr>
              <tr v-else-if="filteredAdRequests.length === 0" class="bg-gray-800 border-b border-gray-700">
                <td colspan="8" class="px-6 py-4 text-center">
                  <span>{{ $t('admin.adRequests.table.noRequests') }}</span>
                </td>
              </tr>
              <tr v-for="request in filteredAdRequests" :key="request.Id" class="hover:bg-gray-700">
                <td class="px-6 py-4 overflow-hidden text-ellipsis">
                  <div class="text-sm font-medium text-gray-200">{{ request.Name }}</div>
                </td>
                <td class="px-6 py-4 overflow-hidden text-ellipsis">
                  <div class="text-sm text-gray-200">{{ request.Email }}</div>
                </td>
                <td class="px-6 py-4 overflow-hidden text-ellipsis">
                  <div class="text-sm text-gray-200">{{ request.Title }}</div>
                </td>
                <td class="px-6 py-4 overflow-hidden text-ellipsis">
                  <div class="text-sm text-gray-200">{{ formatDate(request.StartDate) }}</div>
                </td>
                <td class="px-6 py-4 overflow-hidden text-ellipsis">
                  <div class="text-sm text-gray-200">{{ formatDate(request.EndDate) }}</div>
                </td>
                <td class="px-6 py-4">
                  <div class="flex flex-col">
                    <span class="px-2 py-1 text-xs font-medium rounded-full inline-block w-fit" 
                      :class="{
                        'bg-yellow-100 text-yellow-800': request.Status === 'Pending',
                        'bg-green-100 text-green-800': request.Status === 'Approved',
                        'bg-red-100 text-red-800': request.Status === 'Rejected'
                      }">
                      {{ request.Status }}
                    </span>
                    <!-- Show rejection reason preview for rejected requests -->
                    <div v-if="request.Status === 'Rejected' && request.RejectionReason" class="mt-1 text-xs text-red-400 overflow-hidden text-ellipsis whitespace-nowrap">
                      <span class="cursor-pointer hover:underline" @click="showReasonDialog(request.RejectionReason)">
                        {{ truncateReason(request.RejectionReason) }}
                      </span>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 overflow-hidden text-ellipsis">
                  <div class="text-sm text-gray-200">{{ formatDate(request.CreatedAt) }}</div>
                </td>
                <td class="px-6 py-4 text-right">
                  <div class="flex flex-wrap justify-end gap-2">
                    <button @click="viewAdRequest(request)" class="px-2.5 py-1 text-xs font-medium text-indigo-400 hover:text-white hover:bg-indigo-600 rounded transition-colors whitespace-nowrap">
                      {{ $t('admin.adRequests.actions.view') }}
                    </button>
                    <button v-if="request.Status === 'Pending'" @click="approveAdRequest(request.Id)" class="px-2.5 py-1 text-xs font-medium text-green-400 hover:text-white hover:bg-green-600 rounded transition-colors whitespace-nowrap">
                      {{ $t('admin.adRequests.actions.approve') }}
                    </button>
                    <button v-if="request.Status === 'Pending'" @click="rejectAdRequest(request.Id)" class="px-2.5 py-1 text-xs font-medium text-red-400 hover:text-white hover:bg-red-600 rounded transition-colors whitespace-nowrap">
                      {{ $t('admin.adRequests.actions.reject') }}
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
  
  <!-- Ad Request Details Modal -->
  <div v-if="selectedAdRequest" class="fixed inset-0 z-40 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
    <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
      <!-- Background overlay -->
      <div class="fixed inset-0 bg-gray-900 bg-opacity-75 transition-opacity"></div>
      
      <!-- Modal panel -->
      <div class="inline-block align-bottom bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
        <div class="bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
          <div class="flex justify-between items-start">
            <h3 class="text-lg leading-6 font-medium text-gray-200">
              {{ $t('admin.adRequests.details.title') }}
            </h3>
            <button @click="selectedAdRequest = null" type="button" class="bg-gray-800 rounded-md text-gray-400 hover:text-gray-300">
              <span class="sr-only">Close</span>
              <svg class="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div class="mt-4">
            <div class="flex justify-between mb-2">
              <span class="text-sm font-medium text-gray-400">{{ $t('admin.adRequests.details.status') }}</span>
              <span :class="{
                'bg-yellow-800 text-yellow-200': selectedAdRequest.Status === 'Pending',
                'bg-green-800 text-green-200': selectedAdRequest.Status === 'Approved',
                'bg-red-800 text-red-200': selectedAdRequest.Status === 'Rejected'
              }" class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full">
                {{ selectedAdRequest.Status }}
              </span>
            </div>
            
            <!-- Rejection Reason (only shown for rejected requests) -->
            <div v-if="selectedAdRequest.Status === 'Rejected' && selectedAdRequest.RejectionReason" class="mb-4 p-3 bg-red-900 bg-opacity-10 rounded-md">
              <h4 class="text-sm font-medium text-red-300 mb-1">{{ $t('admin.adRequests.details.rejectionReason') }}</h4>
              <p class="text-sm text-gray-300 break-words max-h-24 overflow-y-auto pr-1">{{ selectedAdRequest.RejectionReason }}</p>
            </div>
            
            <div class="mb-4">
              <h4 class="text-sm font-medium text-gray-300 mb-1">{{ $t('admin.adRequests.details.advertiserInfo') }}</h4>
              <div class="grid grid-cols-2 gap-2 text-sm">
                <div class="text-gray-400">{{ $t('admin.adRequests.table.name') }}:</div>
                <div class="text-gray-200">{{ selectedAdRequest.Name }}</div>
                <div class="text-gray-400">{{ $t('admin.adRequests.table.email') }}:</div>
                <div class="text-gray-200">{{ selectedAdRequest.Email }}</div>
              </div>
            </div>
            
            <div class="mb-4">
              <h4 class="text-sm font-medium text-gray-300 mb-1">{{ $t('admin.adRequests.details.adDetails') }}</h4>
              <div class="grid grid-cols-2 gap-2 text-sm">
                <div class="text-gray-400">{{ $t('admin.adRequests.table.title') }}:</div>
                <div class="text-gray-200">{{ selectedAdRequest.Title }}</div>
                <div class="text-gray-400">{{ $t('admin.adRequests.details.description') }}</div>
                <div class="text-gray-200 whitespace-normal break-words max-h-40 overflow-y-auto">{{ selectedAdRequest.Description }}</div>
                <div class="text-gray-400">{{ $t('admin.adRequests.details.linkUrl') }}</div>
                <div class="text-gray-200">
                  <a :href="selectedAdRequest.LinkUrl" target="_blank" class="text-blue-400 hover:underline">{{ selectedAdRequest.LinkUrl }}</a>
                </div>
                <div class="text-gray-400">{{ $t('admin.adRequests.details.startDate') }}</div>
                <div class="text-gray-200">{{ formatDate(selectedAdRequest.StartDate) }}</div>
                <div class="text-gray-400">{{ $t('admin.adRequests.details.endDate') }}</div>
                <div class="text-gray-200">{{ formatDate(selectedAdRequest.EndDate) }}</div>
                <div class="text-gray-400">{{ $t('admin.adRequests.details.createdAt') }}</div>
                <div class="text-gray-200">{{ formatDate(selectedAdRequest.CreatedAt) }}</div>
              </div>
            </div>
            
            <div class="mb-4">
              <h4 class="text-sm font-medium text-gray-300 mb-1">{{ $t('admin.adRequests.details.notes') }}</h4>
              <p class="text-sm text-gray-200">{{ selectedAdRequest.Notes || $t('admin.adRequests.details.noNotes') }}</p>
            </div>
            
            <div>
              <h4 class="text-sm font-medium text-gray-300 mb-1">{{ $t('admin.adRequests.details.images') }}</h4>
              <div v-if="selectedAdRequest.ImageUrls && selectedAdRequest.ImageUrls.length > 0" class="grid grid-cols-2 gap-2">
                <div v-for="(imageUrl, index) in selectedAdRequest.ImageUrls" :key="index" class="relative">
                  <img 
                    :src="imageUrl" 
                    :alt="`Ad image ${index + 1}`" 
                    class="w-full h-32 object-cover rounded-md cursor-pointer" 
                    @error="handleImageError"
                    @click="openImageInNewTab(imageUrl)"
                  />
                  <button 
                    @click="openImageInNewTab(imageUrl)" 
                    class="absolute bottom-2 right-2 bg-gray-800 bg-opacity-75 p-1 rounded-full"
                  >
                    <svg class="h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </button>
                </div>
              </div>
              <p v-else class="text-sm text-gray-400">{{ $t('admin.adRequests.details.noImages') }}</p>
            </div>
          </div>
        </div>
        
        <div class="bg-gray-900 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
          <!-- Show approve/reject buttons only if status is Pending -->
          <div v-if="selectedAdRequest.Status === 'Pending'">
            <button 
              @click="approveAdRequest(selectedAdRequest.Id)" 
              type="button" 
              class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-green-600 text-base font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 sm:ml-3 sm:w-auto sm:text-sm"
            >
              {{ $t('admin.adRequests.actions.approve') }}
            </button>
            <button 
              @click="rejectAdRequest(selectedAdRequest.Id)" 
              type="button" 
              class="mt-3 w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
            >
              {{ $t('admin.adRequests.actions.reject') }}
            </button>
          </div>
          <button 
            @click="selectedAdRequest = null" 
            type="button" 
            class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-600 shadow-sm px-4 py-2 bg-gray-800 text-base font-medium text-gray-300 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:w-auto sm:text-sm"
          >
            {{ $t('admin.adRequests.details.close') }}
          </button>
        </div>
      </div>
    </div>
  </div>
  
  <!-- Confirmation Modal -->
  <div v-if="showConfirmation" class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="modal-title" role="dialog" aria-modal="true">
    <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
      <!-- Background overlay -->
      <div class="fixed inset-0 bg-gray-900 bg-opacity-75 transition-opacity"></div>
      
      <!-- Modal panel -->
      <div class="inline-block align-bottom bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
        <div class="bg-gray-800 px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
          <div class="sm:flex sm:items-start">
            <div class="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full sm:mx-0 sm:h-10 sm:w-10"
                 :class="{'bg-red-100': confirmationType === 'reject', 'bg-green-100': confirmationType === 'approve'}">
              <svg v-if="confirmationType === 'reject'" class="h-6 w-6 text-red-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
              <svg v-else class="h-6 w-6 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div class="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
              <h3 class="text-lg leading-6 font-medium text-gray-200" id="modal-title">
                {{ confirmationType === 'reject' ? $t('admin.adRequests.confirmation.reject.title') : $t('admin.adRequests.confirmation.approve.title') }}
              </h3>
              <div class="mt-2">
                <p class="text-sm text-gray-400">
                  {{ confirmationType === 'reject' 
                    ? $t('admin.adRequests.confirmation.reject.message') 
                    : $t('admin.adRequests.confirmation.approve.message') }}
                </p>
                
                <!-- Rejection Reason Input (only shown for reject action) -->
                <div v-if="confirmationType === 'reject'" class="mt-4">
                  <label for="rejectionReason" class="block text-sm font-medium text-gray-300">
                    {{ $t('admin.adRequests.confirmation.reject.reasonLabel') }} <span class="text-red-500">*</span>
                  </label>
                  <textarea
                    id="rejectionReason"
                    v-model="rejectionReason"
                    rows="3"
                    :placeholder="$t('admin.adRequests.confirmation.reject.reasonPlaceholder')"
                    class="mt-1 block w-full bg-gray-700 border border-gray-600 rounded-md shadow-sm py-2 px-3 text-gray-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                    required
                  ></textarea>
                  <p v-if="showRejectionReasonError" class="mt-1 text-sm text-red-500">
                    {{ $t('admin.adRequests.confirmation.reject.reasonRequired') }}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="bg-gray-900 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
          <button 
            @click="confirmAction" 
            type="button" 
            :class="[
              'w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 text-base font-medium text-white focus:outline-none focus:ring-2 focus:ring-offset-2 sm:ml-3 sm:w-auto sm:text-sm',
              confirmationType === 'reject' ? 'bg-red-600 hover:bg-red-700 focus:ring-red-500' : 'bg-green-600 hover:bg-green-700 focus:ring-green-500'
            ]"
          >
            {{ confirmationType === 'reject' ? $t('admin.adRequests.confirmation.reject.button') : $t('admin.adRequests.confirmation.approve.button') }}
          </button>
          <button 
            @click="cancelConfirmation" 
            type="button" 
            class="mt-3 w-full inline-flex justify-center rounded-md border border-gray-600 shadow-sm px-4 py-2 bg-gray-800 text-base font-medium text-gray-300 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
          >
            {{ $t('admin.adRequests.confirmation.cancel') }}
          </button>
        </div>
      </div>
    </div>
  </div>
  
  <!-- Rejection Reason Dialog -->
  <div v-if="reasonDialogVisible" class="fixed inset-0 z-50 overflow-y-auto" aria-labelledby="reason-dialog-title" role="dialog" aria-modal="true">
    <div class="flex items-end justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
      <!-- Background overlay -->
      <div class="fixed inset-0 bg-gray-900 bg-opacity-75 transition-opacity"></div>
      
      <!-- Modal panel -->
      <div class="inline-block align-bottom bg-gray-800 rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
        <div class="bg-gray-800 px-6 pt-5 pb-4 sm:p-6 sm:pb-4">
          <div class="flex justify-between items-start mb-4">
            <h3 class="text-lg leading-6 font-medium text-gray-200" id="reason-dialog-title">
              {{ $t('admin.adRequests.reasonDialog.title') }}
            </h3>
            <button @click="reasonDialogVisible = false" type="button" class="bg-gray-800 rounded-md text-gray-400 hover:text-gray-300">
              <span class="sr-only">Close</span>
              <svg class="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
          
          <div class="mt-4">
            <div class="bg-gray-700 p-6 rounded-md max-h-60 overflow-y-auto custom-scrollbar">
              <p class="text-gray-200 whitespace-pre-wrap text-base break-words leading-relaxed">{{ currentRejectionReason }}</p>
            </div>
          </div>
        </div>
        
        <div class="bg-gray-900 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
          <button 
            @click="reasonDialogVisible = false" 
            type="button" 
            class="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-6 py-2 bg-indigo-600 text-base font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:w-auto sm:text-sm"
          >
            {{ $t('admin.adRequests.reasonDialog.close') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { adRequestService, type NormalizedAdRequest } from '@/services/adRequestService';
import AdminSidebar from '@/components/AdminSidebar.vue';
import { useI18n } from 'vue-i18n';
import { toast } from 'vue3-toastify';

// Component state
const isSidebarOpen = ref(false);
const isLoading = ref(false);
const adRequests = ref<NormalizedAdRequest[]>([]);
const selectedAdRequest = ref<NormalizedAdRequest | null>(null);
const showConfirmation = ref(false);
const confirmationType = ref<'approve' | 'reject'>('approve');
const confirmationId = ref<number | null>(null);
const rejectionReason = ref('');
const showRejectionReasonError = ref(false);
const reasonDialogVisible = ref(false);
const currentRejectionReason = ref('');

// Filters
const filters = ref({
  search: '',
  status: '',
  sortBy: 'CreatedAt',
  sortOrder: 'desc'
});

const router = useRouter();
const { t } = useI18n();

// Toggle sidebar
const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value;
};

// Format date for display
const formatDate = (dateString: string | null) => {
  if (!dateString) return t('admin.adRequests.notSpecified');
  
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return t('admin.adRequests.invalidDate');
  
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date);
};

// Handle image loading errors
const handleImageError = (event: Event) => {
  const target = event.target as HTMLImageElement;
  target.src = '/default-product.jpg';
};

// Open image in new tab
const openImageInNewTab = (url: string) => {
  window.open(url, '_blank');
};

// Filtered ad requests based on search and filters
const filteredAdRequests = computed(() => {
  // Ensure adRequests.value is an array before processing
  if (!Array.isArray(adRequests.value)) {
    return [];
  }
  
  let result = [...adRequests.value];
  
  // Filter by search term
  if (filters.value.search) {
    const searchTerm = filters.value.search.toLowerCase();
    result = result.filter(request => 
      request.Name.toLowerCase().includes(searchTerm) ||
      request.Email.toLowerCase().includes(searchTerm) ||
      request.Title.toLowerCase().includes(searchTerm)
    );
  }
  
  // Filter by status
  if (filters.value.status) {
    result = result.filter(request => request.Status === filters.value.status);
  }
  
  // Sort results
  const sortField = filters.value.sortBy as keyof NormalizedAdRequest;
  const sortOrder = filters.value.sortOrder === 'asc' ? 1 : -1;
  
  result.sort((a, b) => {
    const valueA = a[sortField];
    const valueB = b[sortField];
    
    // Handle null values
    if (valueA === null && valueB === null) return 0;
    if (valueA === null) return sortOrder;
    if (valueB === null) return -sortOrder;
    
    // Sort dates and strings
    if (typeof valueA === 'string' && typeof valueB === 'string') {
      return sortOrder * valueA.localeCompare(valueB);
    }
    
    return 0;
  });
  
  return result;
});

// Load ad requests
const loadAdRequests = async () => {
  isLoading.value = true;
  
  try {
    const response = await adRequestService.getAllAdRequests();
    
    // Ensure we're setting an array
    adRequests.value = Array.isArray(response.data) ? response.data : [];
  } catch (error) {
    console.error('Error loading ad requests:', error);
    alert('Failed to load ad requests. Please try again.');
    // Set to empty array on error
    adRequests.value = [];
  } finally {
    isLoading.value = false;
  }
};

// Refresh ad requests
const refreshAdRequests = () => {
  loadAdRequests();
};

// View ad request details
const viewAdRequest = (request: NormalizedAdRequest) => {
  selectedAdRequest.value = request;
};

// Show approval confirmation
const approveAdRequest = (id: number) => {
  confirmationType.value = 'approve';
  confirmationId.value = id;
  showConfirmation.value = true;
};

// Show rejection confirmation
const rejectAdRequest = (id: number) => {
  confirmationType.value = 'reject';
  confirmationId.value = id;
  rejectionReason.value = ''; // Reset the rejection reason
  showRejectionReasonError.value = false;
  showConfirmation.value = true;
};

// Confirm action (approve or reject)
const confirmAction = async () => {
  if (!confirmationId.value) return;
  
  // For rejection, validate that a reason is provided
  if (confirmationType.value === 'reject' && !rejectionReason.value.trim()) {
    showRejectionReasonError.value = true;
    return;
  }
  
  isLoading.value = true;
  
  try {
    if (confirmationType.value === 'approve') {
      // Call the API to approve the request first
      await adRequestService.approveAdRequest(confirmationId.value);
      
      // Update the status in the local data
      const index = adRequests.value.findIndex(req => req.Id === confirmationId.value);
      if (index !== -1) {
        adRequests.value[index].Status = 'Approved';
      }
      
      // Close the modal if it was opened
      if (selectedAdRequest.value && selectedAdRequest.value.Id === confirmationId.value) {
        selectedAdRequest.value.Status = 'Approved';
      }
      
      // Then redirect to advertisement management with request ID
      router.push(`/advertisement-management?requestId=${confirmationId.value}`);
    } else {
      // Reject the request with reason
      await adRequestService.rejectAdRequest(confirmationId.value, rejectionReason.value);
      
      // Update the status in the local data
      const index = adRequests.value.findIndex(req => req.Id === confirmationId.value);
      if (index !== -1) {
        adRequests.value[index].Status = 'Rejected';
        adRequests.value[index].RejectionReason = rejectionReason.value;
      }
      
      // Close the modal if it was opened
      if (selectedAdRequest.value && selectedAdRequest.value.Id === confirmationId.value) {
        selectedAdRequest.value.Status = 'Rejected';
        selectedAdRequest.value.RejectionReason = rejectionReason.value;
      }
      
      // Show toast notification - ensure we're using the correct translation key
      console.log("Showing toast notification for ad rejection");
      const message = t('admin.adRequests.confirmation.successWithEmail');
      console.log("Message to display:", message);
      
      try {
        // Show toast notification with correct type
        setTimeout(() => {
          toast.success(message, {
            autoClose: 5000,
            closeOnClick: true
          });
        }, 300);
      } catch (toastError) {
        console.error("Error showing toast:", toastError);
        // Fallback to alert if toast fails
        alert(message);
      }
    }
  } catch (error) {
    console.error('Error processing ad request:', error);
    try {
      toast.error(t('admin.adRequests.confirmation.error'), {
        autoClose: 5000,
        closeOnClick: true
      });
    } catch (toastError) {
      console.error("Error showing error toast:", toastError);
      alert(t('admin.adRequests.confirmation.error'));
    }
  } finally {
    isLoading.value = false;
    showConfirmation.value = false;
    confirmationId.value = null;
  }
};

// Cancel confirmation
const cancelConfirmation = () => {
  showConfirmation.value = false;
  confirmationId.value = null;
  rejectionReason.value = '';
  showRejectionReasonError.value = false;
};

// Show rejection reason dialog
const showReasonDialog = (reason: string) => {
  currentRejectionReason.value = reason;
  reasonDialogVisible.value = true;
};

// Truncate rejection reason to half its length for display in table
const truncateReason = (reason: string): string => {
  const maxLength = 25; // Fixed maximum length
  if (reason.length <= maxLength) return reason;
  return reason.substring(0, maxLength) + '...';
};

// Load ad requests on mount
onMounted(() => {
  loadAdRequests();
  nextTick(() => {
    setupResizableColumns();
  });
});

// Setup resizable columns
const setupResizableColumns = () => {
  const table = document.querySelector('.resizable-table');
  if (!table) return;
  
  const cols = table.querySelectorAll('th');
  const tableWidth = table.clientWidth;
  
  // Set initial widths proportionally
  cols.forEach((col, i) => {
    // Default column widths as percentages of table width
    const widths = [13, 12, 12,12, 12, 8, 12, 12]; // Percentages for each column
    const width = Math.floor(tableWidth * widths[i] / 100);
    col.style.width = `${width}px`;
  });
  
  // Add resize functionality
  cols.forEach((col) => {
    const resizer = col.querySelector('.resize-handle');
    if (!resizer) return;
    
    let startX, startWidth;
    
    const mouseDownHandler = function(e) {
      e.preventDefault();
      startX = e.pageX;
      startWidth = col.offsetWidth;
      
      // Add event listeners for mouse move and up
      document.addEventListener('mousemove', mouseMoveHandler);
      document.addEventListener('mouseup', mouseUpHandler);
      
      // Add active class to resizer
      resizer.classList.add('active');
    };
    
    const mouseMoveHandler = function(e) {
      e.preventDefault();
      const width = startWidth + (e.pageX - startX);
      if (width > 50) { // Minimum width
        col.style.width = `${width}px`;
      }
    };
    
    const mouseUpHandler = function() {
      // Remove event listeners
      document.removeEventListener('mousemove', mouseMoveHandler);
      document.removeEventListener('mouseup', mouseUpHandler);
      
      // Remove active class
      resizer.classList.remove('active');
    };
    
    // Add mousedown event listener
    resizer.addEventListener('mousedown', mouseDownHandler);
  });
};
</script>

<style scoped>
/* Add any component-specific styles here */
.resizable-table {
  table-layout: fixed;
  border-collapse: collapse;
  width: 100%;
  background-color: #1f2937;
  border: none;
}

.resizable-table th {
  position: relative;
  min-width: 100px;
  max-width: 250px; /* Set a consistent max width for all columns */
  user-select: none;
  overflow: hidden;
  background-color: #374151; /* Match header background */
  border-right: none;
  padding-right: 8px; /* Make room for resize handle */
}

.resizable-table td {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  background-color: #1f2937; /* dark gray */
  border-right: none;
  max-width: 250px; /* Set a consistent max width for all columns */
}

/* Column-specific width constraints */
/* Name column */
.resizable-table th:nth-child(1),
.resizable-table td:nth-child(1) {
  min-width: 120px;
  max-width: 250px;
}

/* Email column */
.resizable-table th:nth-child(2),
.resizable-table td:nth-child(2) {
  min-width: 120px;
  max-width: 250px;
}

/* Title column */
.resizable-table th:nth-child(3),
.resizable-table td:nth-child(3) {
  min-width: 120px;
  max-width: 250px;
}

/* Start Date column */
.resizable-table th:nth-child(4),
.resizable-table td:nth-child(4) {
  min-width: 100px;
  max-width: 180px;
}

/* End Date column */
.resizable-table th:nth-child(5),
.resizable-table td:nth-child(5) {
  min-width: 100px;
  max-width: 180px;
}

/* Status column */
.resizable-table th:nth-child(6),
.resizable-table td:nth-child(6) {
  min-width: 120px;
  max-width: 180px;
}

/* Created Date column */
.resizable-table th:nth-child(7),
.resizable-table td:nth-child(7) {
  min-width: 100px;
  max-width: 180px;
}

/* Actions column */
.resizable-table th:nth-child(8),
.resizable-table td:nth-child(8) {
  min-width: 120px;
  max-width: 200px;
}

/* Rest of the styles remain the same */
.resizable-table th,
.resizable-table td {
  box-sizing: border-box;
  border-bottom: 1px solid #4B5563;
}

.resize-handle {
  position: absolute;
  top: 0;
  right: 0;
  width: 8px;
  height: 100%;
  cursor: col-resize;
  z-index: 10;
  background-color: #374151; /* match header background */
  box-sizing: border-box;
  transition: background-color 0.2s;
}

.resize-handle::after {
  content: "";
  position: absolute;
  top: 10%;
  right: 3px;
  width: 2px;
  height: 80%;
  background-color: rgba(255, 255, 255, 0.2);
  transition: background-color 0.2s;
}

/* Fix for the white gap */
.resizable-table thead tr {
  background-color: #374151;
}

.resizable-table tbody tr {
  background-color: #1f2937;
}

.resizable-table th:last-child .resize-handle {
  display: none; /* Hide the last resize handle */
}

/* Rest of the styles remain the same */
.resize-handle:hover::after,
.resize-handle.active::after {
  background-color: rgba(99, 102, 241, 0.8);
}

.resize-handle:hover {
  background-color: rgba(99, 102, 241, 0.3);
}

/* But allow content to wrap in status column */
.resizable-table td:nth-child(6) .mt-1 {
  white-space: nowrap;
  max-width: 100%;
  font-size: 0.7rem;
}

/* Add a visual indicator that the column is resizable */
.resizable-table th:hover .resize-handle::after {
  background-color: rgba(99, 102, 241, 0.5);
}

/* Ensure no white space shows through */
.overflow-x-auto {
  background-color: #1f2937;
}

/* Style for the rejection reason in the modal */
.bg-red-900.bg-opacity-10 {
  border-left: 3px solid rgba(220, 38, 38, 0.5);
}

.bg-red-900.bg-opacity-10 p {
  line-height: 1.4;
  padding: 0.25rem 0;
}

/* Custom scrollbar for the rejection reason */
.max-h-24, .custom-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: rgba(156, 163, 175, 0.5) rgba(31, 41, 55, 0.5);
}

.max-h-24::-webkit-scrollbar, .custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.max-h-24::-webkit-scrollbar-track, .custom-scrollbar::-webkit-scrollbar-track {
  background: rgba(31, 41, 55, 0.5);
  border-radius: 4px;
}

.max-h-24::-webkit-scrollbar-thumb, .custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: rgba(156, 163, 175, 0.5);
  border-radius: 4px;
}

/* Style for the rejection reason dialog */
.bg-gray-700.p-6 {
  border-left: 3px solid rgba(79, 70, 229, 0.5);
}

.bg-gray-700.p-6 p {
  font-size: 0.95rem;
  line-height: 1.5;
}
</style> 