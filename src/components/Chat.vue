<template>
  <div v-if="shouldShowChat" class="fixed bottom-4 right-4 z-[9999]">
    <!-- Chat Button -->
    <button
      v-if="!isChatOpen"
      @click="openChat"
      class="bg-gradient-to-r from-slate-700 to-indigo-700 text-white px-3 sm:px-5 py-2 sm:py-3 rounded-lg shadow-xl hover:shadow-indigo-500/20 transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 relative flex items-center gap-2 border border-slate-500/30 text-sm sm:text-base"
    >
      <!-- Show total unread count across all chats -->
      <span v-if="totalUnreadCount > 0" 
        class="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center animate-pulse shadow-lg border border-red-400"
      >
        {{ totalUnreadCount }}
      </span>
      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 sm:h-6 sm:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
      </svg>
      <span class="font-medium hidden sm:inline">
        <span v-if="!authStore.isAuthenticated">{{ $t('chat.chatWithSupport') }}</span>
        <span v-else>{{ $t('chat.supportChat') }}</span>
      </span>
      <span v-if="unreadCount > 0" 
        class="ml-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center animate-pulse border border-red-400"
      >
        {{ unreadCount }}
      </span>
    </button>

    <!-- Chat Window -->
    <div v-else 
      class="fixed inset-0 sm:inset-auto sm:bottom-4 sm:right-4 z-[9999] bg-gradient-to-br from-slate-900/95 via-indigo-900/80 to-slate-900/95 backdrop-blur-md rounded-none sm:rounded-lg shadow-2xl w-full sm:w-96 h-full sm:h-[600px] flex flex-col transform transition-all duration-500 ease-in-out border border-slate-700/50"
    >
      <!-- Header -->
      <div class="bg-gradient-to-r from-slate-800 to-indigo-800 text-white p-3 sm:p-4 rounded-t-none sm:rounded-t-lg flex justify-between items-center border-b border-slate-700/50 shadow-lg">
        <div class="flex items-center space-x-2">
          <div>
            <h3 class="font-semibold text-base sm:text-lg text-transparent bg-clip-text bg-gradient-to-r from-slate-100 to-indigo-200">
              {{ $t('chat.title') }}
              <span v-if="isAdmin || isEnterpriseAdmin">
                - 
                <span class="text-xs sm:text-sm font-normal text-indigo-200">
                  {{ chatStore.activeChats.find(chat => chat.clientId === selectedEntrepriseId.value)?.clientName || $t('chat.client') }}
                </span>
              </span>
            </h3>
          </div>

          <span v-if="props.productId && props.productId !== 'general'" 
            class="text-xs sm:text-sm bg-indigo-500/30 px-2 py-1 rounded-full flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 sm:h-4 sm:w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
            {{ $t('chat.productChat') }}
          </span>
          <span v-else class="text-xs sm:text-sm bg-indigo-500/30 px-2 py-1 rounded-full">
            {{ $t('chat.generalSupport') }}
          </span>
          <!-- Connection/refresh status indicator -->
          <template v-if="isRefreshing || chatStore.isConnecting" class="text-xs bg-amber-500/50 px-2 py-1 rounded-full flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 mr-1 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {{ chatStore.isConnecting ? 'Connecting...' : 'Refreshing...' }}
          </template>
        </div>
        <div class="flex items-center">
          <!-- Close chat button -->
          <button @click="closeChat" 
            class="text-indigo-200 hover:text-fuchsia-300 transition-colors duration-200 p-1 hover:bg-indigo-700/50 rounded"
            title="Close chat">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 sm:h-5 sm:w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Authentication Check -->
      <div v-if="!isAuthenticated" class="flex-1 flex items-center justify-center p-8 bg-gradient-to-br from-indigo-900/50 via-blue-900/50 to-indigo-900/50 backdrop-blur-md">
        <div class="text-center space-y-6 animate-fadeIn">
          <div class="text-blue-400 mb-2">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 mx-auto drop-shadow-lg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <h3 class="text-2xl font-semibold text-transparent bg-clip-text bg-gradient-to-r from-indigo-100 to-blue-100">{{ $t('chat.customerSupportTitle') }}</h3>
          <p class="text-indigo-300 mb-6">{{ $t('chat.loginPrompt') }}</p>
          <router-link 
            to="/login" 
            class="inline-block bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-6 py-3 rounded-lg hover:from-blue-500 hover:to-indigo-500 transition-all duration-300 transform hover:scale-105 hover:-translate-y-1 font-medium shadow-xl border border-blue-500/30"
          >
            {{ $t('chat.loginButton') }}
          </router-link>
          <div class="mt-4">
            <router-link 
              to="/signup" 
              class="text-blue-400 hover:text-blue-300 transition-colors"
            >
              {{ $t('chat.registerPrompt') }}
            </router-link>
          </div>
        </div>
      </div>

      <!-- Chat Content -->
      <template v-else>
        <!-- Connection Status -->
        <ChatConnectionStatus :showStatus="false" errorMessage="Chat connection error. Please refresh." />
        
        <!-- Client List for Admins -->
        <div v-if="isAdmin || isEnterpriseAdmin" class="border-b border-slate-700/50 bg-gradient-to-br from-slate-800/80 via-indigo-800/70 to-slate-800/80">
          <div class="p-4 border-b border-slate-700/50">
            <h2 class="text-lg font-medium text-transparent bg-clip-text bg-gradient-to-r from-slate-100 to-indigo-200">{{ $t('chat.activeChats') }}</h2>
          </div>
          <div class="max-h-48 overflow-y-auto pr-1 custom-scrollbar divide-y divide-slate-700/30">
            <div
              v-for="chat in chatStore.activeChats"
              :key="chat.clientId"
              @click="selectClient(chat.clientId)"
              role="button"
              tabindex="0"
              :class="[ 
                'w-full p-4 text-left hover:bg-slate-700/30 transition-all duration-300 relative group cursor-pointer',
                selectedEntrepriseId === chat.clientId ? 'bg-gradient-to-r from-slate-700/50 to-indigo-700/40 border-l-4 border-indigo-500' : ''
              ]"
            >
              <div class="flex justify-between items-start">
                <div>
                  <p class="font-medium text-slate-100">{{ chat.clientName }}</p>
                  <p class="text-sm text-slate-300 truncate">{{ chat.lastMessage || $t('chat.noMessages') }}</p>
                </div>
                <div class="flex flex-col items-end">
                  <span class="text-xs text-slate-400">
                    {{ chat.lastMessageTime ? formatTimestamp(chat.lastMessageTime) : '' }}
                  </span>
                  <span v-if="chat.unreadCount > 0" 
                    class="bg-gradient-to-r from-indigo-500 to-slate-600 text-white text-xs rounded-full px-2 py-1 mt-1 shadow-md transform hover:scale-105 transition-all">
                    {{ chat.unreadCount }}
                  </span>
                </div>
              </div>

              <!-- Delete button -->
              <button 
                @click.stop="deleteChat(chat.clientId)"
                class="absolute top-2 right-2 text-slate-400 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
                :title="$t('chat.deleteConversation')"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <!-- Enterprise Select for Non-Admins (including Enterprise Admins) -->
        <div v-if="!isAdmin && !isEnterpriseAdmin" class="p-4 border-b bg-gradient-to-r from-slate-800/90 to-indigo-800/80 backdrop-blur-sm relative z-[1000]">
          <div class="flex flex-col space-y-2">
            <!-- Product context indicator if on a product page -->
            <div v-if="detectedProductId" class="mb-2 text-sm text-slate-300 bg-slate-800/50 p-2 rounded-lg border border-slate-700/50">
              <div class="flex items-center gap-2">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                <span>{{ $t('chat.productSupportSelect') }}</span>
              </div>
            </div>
            
            <!-- Enterprise selection label -->
            <label for="enterprise-search" class="text-sm font-medium text-slate-100">{{ $t('chat.selectEnterprise') }}</label>
            
            <!-- Unread count indicator -->
            <div v-if="selectedEntrepriseId && chatStore.unreadMessages[selectedEntrepriseId]" 
              class="text-sm text-indigo-300 font-medium flex items-center gap-1 mb-2">
              <span class="bg-indigo-500 text-white text-xs rounded-full px-2 py-1">
                {{ chatStore.unreadMessages[selectedEntrepriseId] }} {{ $t('chat.new') }}
              </span>
              <span>{{ $t('chat.messages') }}</span>
            </div>
            
            <!-- Enterprise search bar -->
            <div class="relative mb-2">
              <input
                id="enterprise-search"
                v-model="enterpriseSearch"
                type="text"
                :placeholder="$t('chat.searchEnterprisePlaceholder')"
                class="w-full border border-slate-700/50 rounded-lg pl-3 pr-9 sm:pl-4 sm:pr-10 py-2 sm:py-2.5
                      bg-slate-700/40 text-white text-sm sm:text-base
                      focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-transparent 
                      shadow-sm transition-all duration-200"
                :disabled="!chatStore.isConnected || isLoadingMessages"
                @focus="isEnterpriseDropdownOpen = true"
              >
              <!-- Clear search button -->
              <button
                v-if="enterpriseSearch"
                @click="enterpriseSearch = ''"
                class="absolute right-8 sm:right-9 inset-y-0 flex items-center text-slate-400 hover:text-white transition-colors"
                type="button"
                aria-label="Clear search"
              >
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
              <div class="absolute right-2 sm:right-3 inset-y-0 flex items-center pointer-events-none">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 sm:h-5 sm:w-5 text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
            
            <div class="relative w-full enterprise-dropdown-container" 
                 :class="{'dropdown-open': isEnterpriseDropdownOpen}">
              <!-- Custom dropdown -->
              <div 
                class="w-full border border-slate-700/50 rounded-lg px-4 py-3 
                      bg-slate-700/40 text-white cursor-pointer
                      focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-transparent 
                      shadow-sm transition-all duration-200 text-base flex justify-between items-center"
                @click="toggleEnterpriseDropdown"
                @keydown="handleDropdownKeydown"
                :tabindex="!chatStore.isConnected || isLoadingMessages ? -1 : 0"
                :aria-disabled="!chatStore.isConnected || isLoadingMessages"
                role="combobox"
                aria-haspopup="listbox"
                :aria-expanded="isEnterpriseDropdownOpen"
              >
                <span>{{ selectedEntrepriseId ? entreprises.find(e => e.id === selectedEntrepriseId)?.name : $t('chat.selectAnEnterprise') }}</span>
                <svg class="w-5 h-5 text-indigo-300" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                  <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
                </svg>
              </div>
              
              <!-- Dropdown menu - moved outside normal flow -->
              <div 
                v-if="isEnterpriseDropdownOpen"
                class="fixed inset-x-4 sm:absolute sm:inset-x-auto sm:w-full mt-1 bg-slate-800/95 backdrop-blur-md border border-slate-600 rounded-lg shadow-2xl max-h-60 overflow-y-auto custom-scrollbar z-[10000]"
                style="box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.4); backdrop-filter: blur(8px);"
                role="listbox"
              >
                <div 
                  v-for="entreprise in filteredEnterprises" 
                  :key="entreprise.id" 
                  class="px-3 py-2 sm:px-4 sm:py-2 text-sm sm:text-base text-white hover:bg-slate-700/70 cursor-pointer transition-colors flex justify-between items-center"
                  @click="selectEnterprise(entreprise.id)"
                  role="option"
                  :aria-selected="selectedEntrepriseId === entreprise.id"
                >
                  <span class="truncate flex-1">{{ entreprise.name }}</span>
                  <span v-if="chatStore.unreadMessages[entreprise.id]" 
                    class="ml-2 bg-indigo-500 text-white text-xs rounded-full px-2 py-0.5 flex-shrink-0">
                    {{ chatStore.unreadMessages[entreprise.id] }}
                  </span>
                </div>
                <div v-if="filteredEnterprises.length === 0" class="px-3 py-2 sm:px-4 sm:py-2 text-sm sm:text-base text-slate-400 italic">
                  {{ $t('chat.noEnterprisesFound') }}
                </div>
              </div>
              
              <!-- Loading indicator overlay -->
              <div v-if="isLoadingMessages" class="absolute inset-0 bg-slate-900/50 flex items-center justify-center rounded-lg backdrop-blur-sm">
                <div class="animate-spin h-5 w-5 border-2 border-indigo-400 rounded-full border-t-transparent"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Select Client View for Admins -->
        <div v-if="!selectedEntrepriseId && (isAdmin || isEnterpriseAdmin)" class="flex items-center justify-center h-full">
          <div class="text-center p-6 rounded-lg bg-slate-800/50 backdrop-blur-sm border border-slate-700/50 shadow-xl">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 mx-auto text-indigo-300 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
            <p class="text-lg font-medium text-transparent bg-clip-text bg-gradient-to-r from-slate-100 to-indigo-200">
              {{ $t('chat.selectClientToChat') }}
            </p>
            <p class="text-slate-300 text-sm mt-1">{{ $t('chat.clientConversationsHere') }}</p>
          </div>
        </div>

        <!-- Empty State / Start Conversation -->
        <div v-if="selectedEntrepriseId && messages.length === 0 && !isLoadingMessages" class="flex items-center justify-center h-full">
          <div class="mx-auto flex flex-col items-center justify-center p-8 rounded-2xl shadow-2xl bg-gradient-to-br from-indigo-900/80 via-slate-800/80 to-indigo-800/90 border border-indigo-600/20 max-w-xs w-full">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-20 w-20 text-indigo-300 mb-4 animate-pulse-slow" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <p class="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-indigo-200 to-fuchsia-300 mb-2 text-center">
              {{ $t('chat.startConversation') }}
            </p>
            <p class="text-slate-300 text-base text-center">{{ $t('chat.messagesAppearHere') }}</p>
          </div>
        </div>

        <!-- Loading Messages Indicator -->
        <div v-if="isLoadingMessages" class="flex items-center justify-center h-full">
          <div class="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-t-2 border-b-2 border-indigo-500"></div>
        </div>

        <!-- Messages -->
        <div v-if="selectedEntrepriseId || (!mustSelectEnterprise && isAuthenticated)" 
             class="h-full overflow-y-auto px-1 sm:px-2 py-2 sm:py-4 custom-scrollbar relative" 
             ref="messagesContainer" 
             @scroll="checkScroll">
          <!-- Scroll to bottom button -->
          <button 
            v-if="showScrollButton"
            @click="scrollToBottom(true)"
            class="fixed bottom-24 right-6 sm:bottom-28 sm:right-8 bg-gradient-to-r from-indigo-600 to-slate-700 text-white p-2 rounded-full shadow-lg hover:shadow-indigo-500/20 transition-all duration-300 transform hover:scale-110 hover:-translate-y-1 z-50 border border-indigo-500/30"
            :class="{ 'animate-bounce': hasNewMessages }"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 sm:h-6 sm:w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
            </svg>
          </button>

          <div v-if="isLoadingMessages" class="flex items-center justify-center h-full">
            <div class="animate-spin rounded-full h-6 w-6 sm:h-8 sm:w-8 border-t-2 border-b-2 border-indigo-500"></div>
          </div>
          
          <div v-else-if="messages.length === 0" class="flex flex-col items-center justify-center h-full">
            <!-- Removed SVG icon here -->
          </div>
          
          <div v-else>
            <div v-for="(message, index) in filteredMessages" :key="index" class="mb-3 sm:mb-4">
              <!-- Message groups -->
              <div :class="[
                'flex items-start max-w-[90%] sm:max-w-3xl mx-auto',
                message.isAdmin ? 'justify-start' : 'justify-end'
              ]">
                <div
                  :class="[
                    'px-3 sm:px-4 py-2 rounded-lg shadow-lg break-words text-sm sm:text-base',
                    'transition-all duration-300 transform',
                    message.isAdmin
                      ? 'bg-gradient-to-r from-slate-700/90 to-slate-800/90 text-slate-200 rounded-tl-none' 
                      : 'bg-gradient-to-r from-indigo-700/90 to-slate-700/90 text-slate-100 rounded-tr-none'
                  ]"
                  :data-message-id="message.id"
                >
                  <div class="flex items-start">
                    <div v-if="message.isAdmin" class="mr-2 flex-shrink-0">
                      <div class="w-6 h-6 sm:w-8 sm:h-8 rounded-full bg-gradient-to-r from-indigo-500 to-slate-500 flex items-center justify-center text-white text-xs sm:text-sm font-bold">
                        S
                      </div>
                    </div>
                    <div class="flex-1">
                      <div class="mb-1 text-xs flex justify-between gap-2 sm:gap-4">
                        <span class="font-medium text-slate-300">
                          {{ message.isAdmin ? (message.senderName || $t('chat.support')) : $t('chat.you') }}
                        </span>
                        <span class="text-slate-400">{{ formatTimestamp(message.timestamp) }}</span>
                      </div>
                      
                      <!-- Product inquiry notification -->
                      <div v-if="message.showProductNotification" class="mb-2 bg-indigo-600/60 text-white text-xs sm:text-sm py-1 px-2 sm:py-1.5 sm:px-3 rounded border border-indigo-500/50 flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-1.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span>{{ $t('chat.productInquiry', { productName: message.productName }) }}</span>
                      </div>
                      
                      <!-- Product Card -->
                      <div v-if="message.productId && message.productData" class="mb-2 border border-indigo-500/30 rounded-lg p-2 bg-gradient-to-r from-slate-800/70 to-indigo-900/70">
                        <div class="flex items-center gap-2 sm:gap-3">
                          <img v-if="message.productData.imageUrl" :src="message.productData.imageUrl" 
                               class="w-12 h-12 sm:w-16 sm:h-16 rounded-md object-cover" :alt="message.productData.name" />
                          <div class="flex-1">
                            <h4 class="font-medium text-xs sm:text-sm text-transparent bg-clip-text bg-gradient-to-r from-slate-100 to-indigo-200">
                              {{ message.productData.name }}
                            </h4>
                            <div class="flex justify-between items-center mt-1">
                              <span class="text-fuchsia-300 text-xs sm:text-sm font-medium">{{ formatPrice(message.productData.price) }}</span>
                              <router-link 
                                :to="`/product/${message.productId}`" 
                                class="text-xs bg-indigo-600/80 hover:bg-indigo-500/80 py-0.5 px-1.5 sm:py-1 sm:px-2 rounded transition-colors text-white"
                              >
                                View Product
                              </router-link>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <p class="whitespace-pre-wrap">{{ message.content }}</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Input Area -->
        <div v-if="selectedEntrepriseId || (!mustSelectEnterprise && isAuthenticated)" class="p-2 sm:p-3 bg-gradient-to-r from-slate-800/90 to-indigo-800/80 border-t border-slate-700/50">
          <div class="relative">
            <textarea
              v-model="newMessage"
              :placeholder="$t('chat.typeMessage')"
              class="w-full bg-slate-700/50 text-slate-100 placeholder-slate-400 rounded-lg pl-3 sm:pl-4 pr-8 sm:pr-10 py-2 sm:py-3 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-transparent resize-none max-h-32"
              :rows="Math.min(5, Math.max(1, (newMessage.match(/\n/g) || []).length + 1))"
              @keydown.enter.exact.prevent="sendMessage"
              @keydown.shift.enter="() => {}"
              ref="messageInput"
            ></textarea>
            <button 
              @click="sendMessage" 
              :disabled="!newMessage.trim() || isSending"
              class="absolute right-1 sm:right-2 bottom-1 sm:bottom-2 p-1.5 sm:p-2 rounded-full bg-gradient-to-r from-indigo-600 to-slate-700 text-white shadow-md hover:shadow-indigo-500/20 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
            >
              <svg v-if="isSending" class="animate-spin h-4 w-4 sm:h-5 sm:w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 sm:h-5 sm:w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </button>
          </div>
        </div>
      </template>
    </div>
  </div>

  <!-- Add this at the end of your template, before the closing template tag -->
  <ConfirmDialog
    v-model="showDeleteDialog"
    :title="$t('common.confirmation')"
    :message="$t('confirm.deleteMessages')"
    :dangerous="true"
    @confirm="confirmDeleteMessages"
  />
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, getCurrentInstance, watch, nextTick, watchEffect } from 'vue';
import { useChatStore } from '@/stores/chatStore';
import { useAuthStore } from '@/stores/authStore';
import { useEntrepriseStore } from '@/stores/entrepriseStore';
import { useToast } from 'vue-toastification';
import { debounce } from 'lodash';
import { useRouter } from 'vue-router';
import { api, fetchProductById } from '@/services/api';
import ChatConnectionStatus from './ChatConnectionStatus.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';

const chatStore = useChatStore();
const authStore = useAuthStore();
const entrepriseStore = useEntrepriseStore();
const toast = useToast();
const isChatOpen = ref(false);
const newMessage = ref('');
const selectedEntrepriseId = ref('');
const messagesContainer = ref<HTMLElement | null>(null);
const messageInput = ref<HTMLTextAreaElement | null>(null);
const isInitializing = ref(false);
const isSending = ref(false);
const isLoadingMessages = ref(false);
const unreadMessages = ref(new Set<string>());
const loading = ref(false);
const error = ref(null);
const router = useRouter();
const pollingInterval = ref<number | null>(null);
const scrollPosition = ref(0);
const hasNewMessages = ref(false);
const lastActivityTime = ref(Date.now());
const isActive = ref(true);
const isRefreshing = ref(false);
const detectedProductId = ref<string | null>(null);
const messageObserver = ref<IntersectionObserver | null>(null);
const lastChatLoadTimes = ref<Record<string, number>>({});
const showDeleteDialog = ref(false);
const isEnterpriseDropdownOpen = ref(false);
const enterpriseSearch = ref('');

// Check if we need to select an enterprise before sending messages
const mustSelectEnterprise = computed(() => {
  // If user is an admin, they always need to select a client
  if (isAdmin.value || isEnterpriseAdmin.value) return true;
  
  // If user has access to multiple enterprises, they need to select one
  return entreprises.value.length > 1;
});

// Extract client ID from query params
const clientIdFromQuery = computed(() => router.currentRoute.value.query.chatClientId as string || '');

const isAuthenticated = computed(() => authStore.isAuthenticated);
const unreadCount = computed(() => {
  // Count all unread messages across conversations
  return Object.values(chatStore.unreadMessages).reduce((sum, count) => sum + count, 0);
});
const messages = computed(() => {
  // Get messages for this chat
  const chatMessages = chatStore.getCurrentChatMessages;
  
  // Create a Map to deduplicate messages by ID
  const uniqueMessages = new Map();
  
  // Add each message to the map, overwriting duplicates
  chatMessages.forEach(message => {
    if (message.id.startsWith('temp-')) {
      // For temp messages, check if we already have a non-temp message with matching content and timestamp
      const hasRealMessage = Array.from(uniqueMessages.values()).some(m => 
        !m.id.startsWith('temp-') && 
        m.message === message.message && 
        Math.abs(new Date(m.timestamp).getTime() - new Date(message.timestamp).getTime()) < 2000
      );
      
      if (!hasRealMessage) {
        uniqueMessages.set(message.id, message);
      }
    } else {
      // This is a server message with a real ID, always prefer these
      uniqueMessages.set(message.id, message);
      
      // Remove any temp messages that match this one
      Array.from(uniqueMessages.keys()).forEach(key => {
        const tempMessage = uniqueMessages.get(key);
        if (tempMessage && tempMessage.id.startsWith('temp-') && 
            tempMessage.message === message.message &&
            Math.abs(new Date(tempMessage.timestamp).getTime() - new Date(message.timestamp).getTime()) < 2000) {
          uniqueMessages.delete(key);
        }
      });
    }
  });
  
  // Convert back to array and sort
  return Array.from(uniqueMessages.values())
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
});

const getLastMessage = (chat) => {
  const messages = chatStore.getChatMessages(chat.clientId);
  return messages[messages.length - 1]?.message || 'No messages';
};

const entreprises = computed(() => entrepriseStore.entreprises);

// Add props for enterprise/recipient ID if not already present
const props = defineProps<{
  enterpriseId?: string;
  recipientId?: string;
  productId?: string;
}>();

// Format the timestamp for better display
const formatTimestamp = (timestamp: string) => {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  
  // If the message is from today, just show the time
  if (diff < 24 * 60 * 60 * 1000 && date.getDate() === now.getDate()) {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  
  // If the message is from within the last week, show the day and time
  if (diff < 7 * 24 * 60 * 60 * 1000) {
    return date.toLocaleDateString([], { weekday: 'short' }) + ' ' + 
           date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }
  
  // Otherwise show the full date
  return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

// Add the filteredMessages computed property to fix template reference
const filteredMessages = computed(() => {
  if (!selectedEntrepriseId.value) return [];
  
  // Use the messages computed property as base
  let chatMessages = messages.value || [];
  
  // Filter messages for product-specific view if needed
  if (props.productId && props.productId !== 'general') {
    chatMessages = chatMessages.filter(msg => 
      !msg.productId || msg.productId === props.productId
    );
  }
  
  // Flag to track if we've already shown a product notification
  let productNotificationShown = false;
  
  // Transform messages to match the template expectations
  return chatMessages.map((msg, index) => {
    // Get admin name for display
    let senderName = '';
    if (msg.senderId !== authStore.user?.id) {
      senderName = getAdminName(msg);
    }
    
    // Check if this is a client product message that needs notification
    const isClientMessage = msg.senderId === authStore.user?.id;
    const showProductNotification = isClientMessage && msg.productId && msg.productName && !productNotificationShown;
    
    // Mark that we've shown the notification if this message shows it
    if (showProductNotification) {
      productNotificationShown = true;
    }
    
    return {
      content: msg.message,
      timestamp: msg.timestamp,
      isAdmin: msg.senderId !== authStore.user?.id,
      isAdminEntreprise: chatStore.adminUsers?.some(admin => admin.id === msg.senderId) || false,
      senderName: senderName,
      productId: msg.productId,
      productName: msg.productName,
      productSlug: msg.productSlug,
      showProductNotification
    };
  });
});

// Use loading ref as isLoading for the template
const isLoading = computed(() => loading.value);

// Delete all messages in the current chat
const deleteAllMessages = async () => {
  // Don't do anything if no enterprise is selected
  if (!selectedEntrepriseId.value) {
    toast.warning("Please select a chat first");
    return;
  }
  
  // Show confirmation dialog
  showDeleteDialog.value = true;
};

const confirmDeleteMessages = async () => {
  try {
    loading.value = true;
    
    // Delete messages from the current chat locally
    await chatStore.clearConversation(selectedEntrepriseId.value);
    
    // Also try to delete on the server if connected
    if (chatStore.isConnected && authStore.isAuthenticated) {
      // You can add an API call here to delete messages on the server
      // Example: await api.delete(`/chat/messages/${selectedEntrepriseId.value}`);
      
      // For now we'll just clear local messages
      toast.success("All messages have been deleted");
    } else {
      toast.warning("Messages were removed locally only");
    }
  } catch (error) {
    console.error("Error deleting messages:", error);
    toast.error("Failed to delete messages");
  } finally {
    loading.value = false;
  }
};

const openChat = async () => {
  try {
    isChatOpen.value = true;
    await nextTick();

    // Mark messages as seen when opening chat if an enterprise is selected
    if (selectedEntrepriseId.value) {
      await chatStore.markAllAsSeen(selectedEntrepriseId.value);
    }
    
    // If already authenticated and we have an enterprise selected, focus input
    if (isAuthenticated.value && selectedEntrepriseId.value && messageInput.value) {
      messageInput.value?.focus();
    }
    
    // Start polling for new messages
    startMessagePolling();

    // Ensure we scroll to bottom after a short delay to allow content to render
    setTimeout(() => {
      scrollToBottom(true);
    }, 100);
  } catch (error) {
    console.error('Error opening chat:', error);
    // Handle the error gracefully
    toast.error('Failed to open chat. Please try again.');
  }
};

// Handle product specific messages
const handleProductSpecificMessages = () => {
  if (!props.productId || props.productId === 'general' || !selectedEntrepriseId.value) return;
  
  // Filter messages to show only those related to the current product
  const productMessages = chatStore.messages[selectedEntrepriseId.value]?.filter(
    msg => msg.productId === props.productId
  );
  
  if (productMessages && productMessages.length > 0) {
    chatStore.messages = {
      ...chatStore.messages,
      [selectedEntrepriseId.value]: productMessages
    };
    console.log(`✅ Filtered messages for product: ${props.productId}`);
  } else {
    console.log(`ℹ️ No messages found for product: ${props.productId}`);
  }
};

// Function to get the admin name from a message
const getAdminName = (message) => {
  // First try to use the senderName property that we added to the ChatMessage model
  if (message.senderName && message.senderName !== 'Unknown' && message.senderName !== message.senderId) {
    console.log(`👤 Using senderName from message:`, message.senderName);
    return message.senderName;
  }
  
  // If there's no valid senderName, try to get the admin name from the chatStore
  // Make sure adminUsers exists before trying to use it
  if (chatStore.adminUsers && chatStore.adminUsers.length > 0) {
    console.log(`🔍 Looking up admin in ${chatStore.adminUsers.length} admin users`);
    const adminInfo = chatStore.adminUsers.find(admin => admin.id === message.senderId);
    if (adminInfo?.fullName) {
      console.log(`✅ Found admin name from adminUsers:`, adminInfo.fullName);
      return adminInfo.fullName;
    }
  } else {
    console.log(`⚠️ No admin users available in chatStore`);
  }
  
  // Try to extract a name from the sender ID if it looks like an email
  if (message.senderId && message.senderId.includes('@')) {
    const emailName = message.senderId.split('@')[0];
    // Convert email name format (e.g., john.doe) to proper name format (e.g., John Doe)
    const formattedName = emailName
      .split(/[._-]/)
      .map(part => part.charAt(0).toUpperCase() + part.slice(1))
      .join(' ');
    
    console.log(`📧 Extracted name from email:`, formattedName);
    return formattedName;
  }
  
  // Check if it's a GUID and use a custom name instead of showing the GUID
  if (message.senderId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(message.senderId)) {
    console.log(`🆔 Sender ID is a GUID, using Support Agent name instead`);
    return 'Support Agent';
  }
  
  // Extract first portion of GUID if that's the format
  if (message.senderId && message.senderId.includes('-')) {
    console.log(`🆔 Using short ID format for better display`);
    return 'Support Agent';
  }
  
  // Last resort fallback
  console.log(`ℹ️ Using default fallback name: Support`);
  return 'Support Agent';
};

const closeChat = () => {
  isChatOpen.value = false;
  // Don't reset the chat state, just visually hide the chat
  // We keep the current chat and messages to maintain context when reopening
  
  // Stop active polling to save resources while chat is closed
  if (pollingInterval.value) {
    clearInterval(pollingInterval.value);
    pollingInterval.value = null;
  }
};

const initChat = async () => {
  isInitializing.value = true;
  try {
    await chatStore.initializeChat();
    
    // Explicitly load admin users for proper name display
    console.log('🔍 Chat component: Loading admin users...');
    await chatStore.loadAdminUsers();
    
    // Load enterprises for the dropdown
    if (!isAdmin && entrepriseStore.entreprises.length === 0) {
      console.log('🏢 Loading enterprises for chat dropdown...');
      await entrepriseStore.fetchEntreprises();
    }
    
    isInitializing.value = false;
    // If we have a chat in the URL, open it
    if (props.enterpriseId || props.recipientId) {
      openSpecificChat();
    }
    return true;
  } catch (err: any) {
    isInitializing.value = false;
    console.error('Failed to initialize chat:', err);
    toast.error(`Chat initialization failed: ${err.message}`);
    return false;
  }
};

const openSpecificChat = async () => {
  if (props.enterpriseId) {
    selectedEntrepriseId.value = props.enterpriseId;
    await onEntrepriseSelect();
    isChatOpen.value = true;
  } else if (props.recipientId) {
    // Wait for active chats to load if needed
    if (chatStore.activeChats.length === 0) {
      await chatStore.loadActiveChats();
    }
    
    // Get chat by recipient ID
    const chat = chatStore.activeChats.find(c => c.clientId === props.recipientId);
    if (chat) {
      console.log(`✅ Found chat for recipient: ${chat.clientName}`);
      selectedEntrepriseId.value = chat.clientId;
      await onEntrepriseSelect();
      isChatOpen.value = true; // Always open chat when recipient is specified
      
      // Improve UX by scrolling to bottom and focusing input
      await nextTick();
      scrollToBottom();
      messageInput.value?.focus();
    } else {
      console.warn(`⚠️ No chat found for recipient ID: ${props.recipientId}`);
    }
  }
};

// Track user activity
const updateActivityStatus = () => {
  lastActivityTime.value = Date.now();
  isActive.value = true;
};

// Start polling for new messages
const startMessagePolling = () => {
  if (pollingInterval.value) {
    clearInterval(pollingInterval.value);
  }
  
  // Add a timestamp to track the last history load
  let lastHistoryLoadTime = Date.now();
  // Define minimum time between loads (3 seconds)
  const minTimeBetweenLoads = 3000;
  
  pollingInterval.value = setInterval(async () => {
    if (selectedEntrepriseId.value && chatStore.isConnected) {
      try {
        // Check if enough time has passed since the last load
        const currentTime = Date.now();
        if (currentTime - lastHistoryLoadTime < minTimeBetweenLoads) {
          console.log('⏱️ Skipping load - too soon since last load');
          return; // Skip this interval if we loaded too recently
        }
        
        // Set loading flag only if not already loading
        if (isRefreshing.value) {
          console.log('⏱️ Skipping load - already refreshing');
          return;
        }
        
        isRefreshing.value = true;
        lastHistoryLoadTime = currentTime;
        
        // Reload chat history to get latest message states
        console.log('🔄 Polling: Loading chat history');
        await chatStore.loadChatHistory(selectedEntrepriseId.value);
        
        // Mark messages as seen if we're the receiver
        const messages = chatStore.getChatMessages(selectedEntrepriseId.value);
        for (const message of messages) {
          if (message.receiverId === authStore.user?.id && !message.isSeen) {
            await chatStore.markMessageAsSeen(message.id);
          }
        }
        
        // Force a UI update by triggering a reactive update
        if (messagesContainer.value) {
          const currentScroll = messagesContainer.value.scrollTop;
          messagesContainer.value.scrollTop = currentScroll;
        }
      } catch (error) {
        console.error('Error polling messages:', error);
      } finally {
        isRefreshing.value = false;
      }
    }
  }, 5000); // Increase poll interval to 5 seconds to reduce server load
};

// Stop polling for new messages
const stopMessagePolling = () => {
  if (pollingInterval.value) {
    clearInterval(pollingInterval.value);
    pollingInterval.value = null;
  }
};

// Safe version of enterprise select that prevents page reloads
const onEntrepriseSelectSafe = async (event) => {
  // Prevent default form submission behavior that might cause page reload
  event.preventDefault();
  
  console.log('👉 Enterprise selected safely:', selectedEntrepriseId.value);
  await onEntrepriseSelect();
};

const onEntrepriseSelect = async () => {
  if (!selectedEntrepriseId.value) return;
  
  // Prevent multiple simultaneous selections
  if (isLoadingMessages.value) {
    console.log('⏸️ Already loading messages, ignoring selection');
    return;
  }
  
  const chatId = selectedEntrepriseId.value;
  
  // Check if we've loaded this chat recently (within the last 3 seconds)
  const now = Date.now();
  const lastLoadTime = lastChatLoadTimes.value[chatId] || 0;
  if (now - lastLoadTime < 3000) {
    console.log(`⏱️ Chat ${chatId} was loaded recently, skipping duplicate load`);
    return;
  }
  
  // Track this load
  lastChatLoadTimes.value[chatId] = now;
  
  // Only set current chat if it's different from the current one
  if (chatStore.currentChat !== chatId) {
    console.log(`🔄 Changing current chat from ${chatStore.currentChat} to ${chatId}`);
    chatStore.setCurrentChat(chatId);
  } else {
    console.log(`ℹ️ Already on chat ${chatId}, skipping setCurrentChat`);
  }
  
  isLoadingMessages.value = true;
  error.value = null;
  
  try {
    console.log('💬 Loading chat history for enterprise:', chatId);
    await chatStore.loadChatHistory(chatId);
    // Mark messages as seen when selecting an enterprise
    await chatStore.markAllAsSeen(chatId);
    scrollToBottom();
    
    // Auto-focus the input field
    await nextTick();
    if (messageInput.value) {
      messageInput.value.focus();
    }
  } catch (err: any) {
    console.error('❌ Error loading chat history:', err);
    error.value = err.message;
  } finally {
    isLoadingMessages.value = false;
  }
};

// Create a memoized debounced function using useCallback to prevent re-creation
const debouncedSendMessageFn = computed(() => {
  return debounce(async (message, recipient, productId, isProductChat, productName, productSlug) => {
    await chatStore.sendMessage(
      message,
      recipient,
      productId,
      isProductChat,
      productName,
      productSlug
    );
  }, 500); // Increased delay to 500ms for extra safety
});

const getProductDetailsFromUrl = async () => {
  // Extract UUID from URL
  const urlPath = window.location.pathname;
  const uuidPattern = /([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i;
  const match = urlPath.match(uuidPattern);
  
  if (match && match[1]) {
    const productId = match[1];
    console.log(`📦 Extracted product ID directly: ${productId}`);
    
    try {
      // Use the fetchProductById function from api.ts
      const response = await fetchProductById(productId);
      if (response.data) {
        detectedProductId.value = productId;
        console.log(`📦 Successfully fetched product:`, response.data);
        return {
          id: productId,
          name: response.data.name,
          slug: response.data.slug
        };
      }
    } catch (err) {
      console.error('Failed to fetch product details:', err);
      // Log more details about the error
      if (err.response) {
        console.error('Error response:', {
          status: err.response.status,
          data: err.response.data
        });
      }
    }
  }
  
  return null;
};

const sendMessageWithContext = async () => {
  if (!newMessage.value.trim() || !chatStore.isConnected || isSending.value) return;
  
  console.log('Attempting to send message:', newMessage.value);
  
  try {
    isSending.value = true;
    error.value = '';
    
    // Determine the recipient ID based on the current selection
    let recipientId = selectedEntrepriseId.value || props.recipientId || props.enterpriseId;
    
    if (!recipientId) {
      throw new Error('No recipient selected');
    }
    
    // Check if we're in admin mode and have active chats
    const isAdminMode = authStore.user && 
      (authStore.user.role === 'Admin' || 
       authStore.user.role === 'EntrepriseAdmin' || 
       authStore.user.role === 'EntrepriseOwner');
    
    if (isAdminMode && chatStore.currentChat) {
      // For admins, prioritize the current chat ID from the chat store
      // This ensures we're using the exact ID that the backend recognizes
      console.log(`🔐 Admin mode detected, using current chat ID from store: ${chatStore.currentChat}`);
      recipientId = chatStore.currentChat;
    }
    
    // Normalize the recipient ID to remove any whitespace or formatting issues
    recipientId = recipientId.trim();
    
    // For admins, verify the recipient ID exists in active chats
    if (isAdminMode && chatStore.activeChats.length > 0) {
      // Check if the recipient ID is in our active chats - use exact matching instead of partial matching
      const matchingChat = chatStore.activeChats.find(chat => 
        chat.clientId === recipientId
      );
      
      if (matchingChat) {
        // Use the exact client ID from our active chats
        console.log(`✅ Found matching client in active chats: ${matchingChat.clientName}`);
        console.log(`🔐 Using exact client ID: ${matchingChat.clientId}`);
        recipientId = matchingChat.clientId;
      } else {
        console.log(`⚠️ Warning: No matching client found in active chats for ID: ${recipientId}`);
      }
    }
    
    console.log(`📧 Sending message to recipient: ${recipientId}`);
    
    // IMPORTANT: Get product directly from the URL if this is a product page
    let productDetails = null;
    const isOnProductPage = window.location.pathname.includes('/product/');
    
    if (isOnProductPage) {
      productDetails = await getProductDetailsFromUrl();
      console.log('📦 Product details from URL:', productDetails);
    } else {
      console.log('📦 Not on a product page, no product context will be included');
    }
    
    // Improved product ID detection - use direct product details first
    console.log(`📦 Current URL: ${window.location.href}`);
    if (productDetails) {
      console.log(`📦 Using directly fetched product: ${productDetails.name} (${productDetails.id})`);
    } else {
      console.log(`📦 Detected product ID from ref: ${detectedProductId.value}`);
      console.log(`📦 Window extracted product ID: ${window._extractedProductId}`);
      console.log(`📦 Props product ID: ${props.productId}`);
    }
    
    // Use productDetails as first priority, then fall back to other sources
    // BUT ONLY if we're actually on a product page
    let productId = isOnProductPage ? (productDetails?.id || detectedProductId.value || window._extractedProductId || props.productId || null) : null;
    let productName = isOnProductPage ? productDetails?.name || null : null;
    let productSlug = isOnProductPage ? productDetails?.slug || null : null;
    
    // Log for debugging
    console.log(`📦 Final product ID for sending: ${productId}`);
    
    // Ensure product ID is valid UUID format
    const isValidUuid = productId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(productId);
    
    if (productId && !isValidUuid) {
      console.warn(`⚠️ Product ID is not a valid UUID format: ${productId}`);
      // Try to extract just the UUID part if it's embedded in a string
      const embeddedUuid = productId.match(/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i);
      if (embeddedUuid && embeddedUuid[1]) {
        productId = embeddedUuid[1];
        console.log(`📦 Extracted valid UUID from malformed product ID: ${productId}`);
      }
    }
    
    // Determine if this is a product chat (if has productId and it's not 'general')
    const isProductChat = !!productId && productId !== 'general' && isValidUuid;
    
    console.log(`📦 Is product chat: ${isProductChat}`);
    
    // Direct check if user has any admin role
    const userRoles = authStore.user?.roleNames || [];
    const userIsAdmin = userRoles.includes('Admin') || 
                        userRoles.includes('EntrepriseAdmin') || 
                        userRoles.includes('EntrepriseOwner');
    
    console.log(`📦 User roles when sending:`, userRoles);
    console.log(`📦 Direct admin check:`, userIsAdmin);
    
    // Check if this is an admin chat from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const isAdminChat = urlParams.get('adminChat') === 'true';
    
    // Include product information if this is a product chat or if admin is in adminChat mode
    const shouldIncludeProductInfo = isProductChat || (userIsAdmin && isAdminChat && isOnProductPage);
    
    console.log(`📦 Should include product info: ${shouldIncludeProductInfo}`);
    console.log(`📦 Is admin chat from URL: ${isAdminChat}`);
    
    // For regular users on product pages, always include product info
    // even if the user isn't an admin
    const isProductPage = window.location.pathname.includes('/product/');
    const shouldAlwaysIncludeProductInfo = isProductPage && detectedProductId.value;
    
    const messageContext = {
      message: newMessage.value,
      recipientId,
      productId: (shouldIncludeProductInfo || shouldAlwaysIncludeProductInfo) ? productId : null,
      productName: (shouldIncludeProductInfo || shouldAlwaysIncludeProductInfo) ? productName : null,
      productSlug: (shouldIncludeProductInfo || shouldAlwaysIncludeProductInfo) ? productSlug : null,
      isProductChat: (shouldIncludeProductInfo || shouldAlwaysIncludeProductInfo),
      currentChat: chatStore.currentChat
    };
    
    console.log('Sending message with context:', messageContext);

    // Only fetch product details if we don't already have them and this is a product chat
    if (isProductChat && productId && (!productName || !productSlug)) {
      try {
        console.log(`📦 Fetching product details for ID: ${productId}`);
        const res = await api.get(`/products/${productId}`);
        if (res.data) {
          productName = res.data.name;
          productSlug = res.data.slug;
          console.log(`📦 Retrieved product details: ${productName} (${productSlug})`);
        }
      } catch (err) {
        console.warn('⚠️ Failed to fetch product info:', err);
      }
    }

    // Store message to clear input field immediately
    const messageText = newMessage.value;
    
    // Clear input right away to prevent double-sending
    newMessage.value = '';
    
    // Send the message using the debounced function
    await debouncedSendMessageFn.value(
      messageText,
      recipientId,
      isProductChat ? productId : null,
      isProductChat,
      productName,
      productSlug
    );
    
    // Show notification when a product-related message is sent
    if (isProductChat && productName) {
      toast.success(`Product inquiry for "${productName}" sent to support team`, { 
        position: 'bottom-right',
        autoClose: 5000,
        hideProgressBar: false,
        closeButton: true,
        pauseOnHover: true
      });
    }
    
    scrollToBottom();
  } catch (err: any) {
    console.error('Error sending message:', err);
    error.value = err.message;
  } finally {
    isSending.value = false;
  }
};

// Update the sendMessage function to use the context version
const sendMessage = sendMessageWithContext;

// Watch for new messages and mark them as seen if they're from the other user
watch(messages, (newMessages) => {
  if (!authStore.user?.id || !newMessages) return;
  
  newMessages.forEach(message => {
    // Only mark messages as seen if we're the receiver and the message isn't already seen
    if (message.receiverId === authStore.user?.id && !message.isSeen) {
      unreadMessages.value.add(message.id);
      debouncedMarkAsSeen(message.id);
    }
  });
}, { deep: true });

// Watch messages length for scrolling
watch(() => {
  // Safely access the messages array, ensuring it exists before checking length
  const currentMessages = chatStore.getCurrentChatMessages;
  return currentMessages ? currentMessages.length : 0;
}, () => {
  scrollToBottom();
});

// Add to messages watch to check if we need to show new message notification
watch(() => {
  // Safely access the messages array
  const currentMessages = chatStore.getCurrentChatMessages;
  return currentMessages ? currentMessages.length : 0;
}, (newLength, oldLength) => {
  if (newLength > oldLength) {
    // We have new messages
    if (messagesContainer.value) {
      const { scrollTop, scrollHeight, clientHeight } = messagesContainer.value;
      const isAtBottom = scrollTop + clientHeight >= scrollHeight - 100;
      
      if (isAtBottom) {
        // User is at the bottom of the chat, scroll to bottom
        scrollToBottom();
        hasNewMessages.value = false;
      } else {
        // User has scrolled up, show new message notification
        hasNewMessages.value = true;
      }
    }
  }
});

const switchToGeneralChat = () => {
  // Reset the selected enterprise
  selectedEntrepriseId.value = '';
  
  // Clear the current chat in the store
  chatStore.setCurrentChat(null);
  
  // Reset any product context
  detectedProductId.value = null;
  
  console.log('🔄 Switched to general chat mode');
};

// Compute total unread messages across all chats
const totalUnreadCount = computed(() => {
  if (!chatStore.unreadMessages) return 0;
  return Object.values(chatStore.unreadMessages).reduce((sum, count) => sum + count, 0);
});

const shouldShowChat = computed(() => {
  // Don't show chat on admin pages
  if (router.currentRoute.value.path.includes('/admin')) {
    return false;
  }
  
  // Don't show chat if user is restricted (Admin, EntrepriseAdmin, Owner)
  if (authStore.isAuthenticated && authStore.isRestrictedFromPurchasing) {
    return false;
  }
  
  return true; // Show chat for everyone, including unauthenticated users
});

// Check if user has scrolled up and show new message notification if they have
const checkScroll = () => {
  if (!messagesContainer.value) return;
  
  const { scrollTop, scrollHeight, clientHeight } = messagesContainer.value;
  const isAtBottom = scrollTop + clientHeight >= scrollHeight - 100;
  
  // Show scroll button if not at bottom
  showScrollButton.value = !isAtBottom;
  
  // Update scroll position
  scrollPosition.value = scrollTop;
  
  // Update hasNewMessages based on unread messages
  hasNewMessages.value = !isAtBottom && chatStore.hasUnreadMessages;
};

const handleEnterKey = (event: KeyboardEvent) => {
  if (!event.shiftKey && newMessage.value.trim()) {
    sendMessage();
  }
};

const handleSendClick = () => {
  if (newMessage.value.trim()) {
    sendMessage();
  }
};

// Update the isAdmin computed property to handle admin roles more specifically
const isAdmin = computed(() => {
  // Check if user has admin role
  if (!authStore.user) return false;
  
  // Check for admin role - the API returns 'role' not 'roleNames'
  return authStore.user.role === 'Admin';
});

// Add a new computed property for enterprise admin checks
const isEnterpriseAdmin = computed(() => {
  if (!authStore.user) return false;
  
  // Check for enterprise admin role or owner status
  return authStore.user.role === 'EntrepriseAdmin' || authStore.user.isOwner === true;
});

// Watch for admin redirects
watch(() => isAdmin.value, (isUserAdmin) => {
  if (isUserAdmin && isChatOpen.value) {
    // Only redirect admins to the admin chat
    console.log('Full admin user detected - redirecting to admin chat');
    isChatOpen.value = false;
    router.push('/admin-chat');
  }
}, { immediate: true });

// Watch for new messages to observe them
watch(() => chatStore.getCurrentChatMessages, (messages) => {
  nextTick(() => {
    const messageElements = messagesContainer.value?.querySelectorAll('[data-message-id]');
    messageElements?.forEach(element => {
      messageObserver.value?.observe(element);
    });
  });
}, { deep: true });

// Cleanup observer on unmount
onUnmounted(() => {
  messageObserver.value?.disconnect();
});

// Add message state tracking - with debounce to prevent excessive updates
const debouncedMessageUpdate = ref(null);
watch(messages, (newMessages) => {
  // Clear any existing timeout
  if (debouncedMessageUpdate.value) {
    clearTimeout(debouncedMessageUpdate.value);
  }
  
  // Set a new timeout to log message updates after a delay
  debouncedMessageUpdate.value = setTimeout(() => {
    console.log('📩 Messages updated:', newMessages?.map(m => ({
      id: m.id,
      senderId: m.senderId,
      receiverId: m.receiverId,
      isSeen: m.isSeen,
      seenAt: m.seenAt
    })));
  }, 1000); // 1 second debounce
}, { deep: true });

// Clean up the debounce timer on unmount
onUnmounted(() => {
  if (debouncedMessageUpdate.value) {
    clearTimeout(debouncedMessageUpdate.value);
  }
});

// Utility function to reset chat data
const resetChat = () => {
  try {
    console.log('🔧 Manually resetting chat data');
    chatStore.clearDeletedChatsData();
    localStorage.removeItem('nexus_chat_messages');
    
    // Clear any other chat-related storage keys
    const authStore = useAuthStore();
    if (authStore.isAuthenticated && authStore.user?.id) {
      const userId = authStore.user.id;
      localStorage.removeItem(`nexus_cleared_chats_${userId}`);
      localStorage.removeItem(`nexus_deleted_chats_${userId}`);
    }
    
    // Reset the chat store
    chatStore.$reset();
    
    // Notify the user
    toast.success('Chat data reset successfully. Reloading page...', {
      position: 'top-center',
      autoClose: 2000,
    });
    
    // Reload the page after a short delay
    setTimeout(() => {
      window.location.reload();
    }, 2000);
    
    return true;
  } catch (error) {
    console.error('❌ Error resetting chat data:', error);
    toast.error('Failed to reset chat data', {
      position: 'top-center',
    });
    return false;
  }
};

// Expose the reset function to the global scope for debugging
if (typeof window !== 'undefined') {
  // @ts-ignore
  window.resetNexusChat = resetChat;
}

const selectClient = async (clientId: string) => {
  selectedEntrepriseId.value = clientId;
  await onEntrepriseSelect();
};

const deleteChat = async (clientId: string) => {
  try {
    await chatStore.deleteChat(clientId);
    // Remove the deleted chat from the active chats list
    chatStore.activeChats = chatStore.activeChats.filter(chat => chat.clientId !== clientId);
    // If the deleted chat was the current chat, reset the current chat
    if (chatStore.currentChat === clientId) {
      chatStore.setCurrentChat(null);
    }
  } catch (error) {
    console.error('Error deleting chat:', error);
  }
};

// Enhanced scrollToBottom function with force option
const scrollToBottom = async (force = false) => {
  await nextTick();
  if (messagesContainer.value) {
    // Force immediate scroll without animation when opening chat
    const scrollOptions = {
      top: messagesContainer.value.scrollHeight,
      behavior: force ? 'auto' : 'smooth'
    };
    messagesContainer.value.scrollTo(scrollOptions);
    
    // Double-check scroll position after a short delay
    setTimeout(() => {
      if (messagesContainer.value) {
        messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
      }
    }, 100);
  }
};

// Add a watcher for chat open state to scroll when chat is opened
watch(isChatOpen, (isOpen) => {
  if (isOpen) {
    // Use setTimeout to ensure DOM is ready
    setTimeout(() => {
      scrollToBottom(true);
    }, 100);
  }
});

// Add a watcher for messages to scroll on new messages
watch(() => messages.value?.length, (newLength, oldLength) => {
  if (newLength > oldLength) {
    // Only scroll if we're already near the bottom or if it's the initial load
    if (messagesContainer.value) {
      const { scrollTop, scrollHeight, clientHeight } = messagesContainer.value;
      const isNearBottom = scrollHeight - scrollTop - clientHeight < 100;
      
      if (isNearBottom || oldLength === 0) {
        scrollToBottom();
      }
    }
  }
}, { immediate: true });

// Debounced function to mark messages as seen
const debouncedMarkAsSeen = debounce(async (messageId: string) => {
  try {
    await chatStore.markMessageAsSeen(messageId);
    unreadMessages.value.delete(messageId);
  } catch (error) {
    console.error('Failed to mark message as seen:', error);
  }
}, 1000);

// Add message seen handler
const onMessageSeen = async (messageId: string) => {
  try {
    await chatStore.markMessageAsSeen(messageId);
  } catch (error) {
    console.error('Error marking message as seen:', error);
  }
};

// Add helper function for formatting price
const formatPrice = (price) => {
  // Format price with currency symbol based on locale
  if (typeof price !== 'number') return '';
  return new Intl.NumberFormat(undefined, {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2
  }).format(price);
};

const initializeFromProps = async () => {
  if (props.enterpriseId) {
    console.log('🔄 Initializing from props with enterprise ID:', props.enterpriseId);
    selectedEntrepriseId.value = props.enterpriseId;
    await loadChatHistory(props.enterpriseId);
  }
};

// Watch for external chat open requests via chatStore
watch(() => chatStore.isConnected, (connected) => {
  if (connected) {
    // We need to check if we received external commands to open the chat
    // For now we'll log this, but in a full implementation we'd need to handle it
    console.log('🔄 Chat connection state changed:', connected);
  }
});

// Export methods that can be called externally
defineExpose({
  openChat,
  selectEnterprise: (id: string) => {
    selectedEntrepriseId.value = id;
    loadChatHistory(id);
  }
});

// Add these new refs near the other ref declarations
const showScrollButton = ref(false);

const filteredEnterprises = computed(() => {
  return entreprises.value.filter(entreprise => 
    entreprise.name.toLowerCase().includes(enterpriseSearch.value.toLowerCase())
  );
});

const toggleEnterpriseDropdown = () => {
  isEnterpriseDropdownOpen.value = !isEnterpriseDropdownOpen.value;
};

const selectEnterprise = (enterpriseId: string) => {
  selectedEntrepriseId.value = enterpriseId;
  isEnterpriseDropdownOpen.value = false;
  onEntrepriseSelect();
};

// Close dropdown when clicking outside
const closeEnterpriseDropdown = (event: MouseEvent) => {
  const target = event.target as HTMLElement;
  
  // Don't close if clicking in the search field
  if (target.id === 'enterprise-search') {
    return;
  }
  
  // Check if the click was outside the dropdown
  if (isEnterpriseDropdownOpen.value && !target.closest('.enterprise-dropdown-container')) {
    isEnterpriseDropdownOpen.value = false;
  }
};

// Add event listener for outside clicks
onMounted(() => {
  // ... existing code ...
  
  // Add document click listener for dropdown
  document.addEventListener('click', closeEnterpriseDropdown);
});

onUnmounted(() => {
  // ... existing code ...
  
  // Remove document click listener
  document.removeEventListener('click', closeEnterpriseDropdown);
});

// Keyboard navigation for dropdown
const handleDropdownKeydown = (event: KeyboardEvent) => {
  if (!isEnterpriseDropdownOpen.value) return;
  
  switch (event.key) {
    case 'Escape':
      isEnterpriseDropdownOpen.value = false;
      break;
    case 'ArrowDown':
      event.preventDefault();
      // Navigate to next item
      if (filteredEnterprises.value.length > 0) {
        const currentIndex = filteredEnterprises.value.findIndex(e => e.id === selectedEntrepriseId.value);
        const nextIndex = currentIndex === -1 || currentIndex === filteredEnterprises.value.length - 1 ? 0 : currentIndex + 1;
        selectedEntrepriseId.value = filteredEnterprises.value[nextIndex].id;
      }
      break;
    case 'ArrowUp':
      event.preventDefault();
      // Navigate to previous item
      if (filteredEnterprises.value.length > 0) {
        const currentIndex = filteredEnterprises.value.findIndex(e => e.id === selectedEntrepriseId.value);
        const prevIndex = currentIndex <= 0 ? filteredEnterprises.value.length - 1 : currentIndex - 1;
        selectedEntrepriseId.value = filteredEnterprises.value[prevIndex].id;
      }
      break;
    case 'Enter':
      event.preventDefault();
      if (selectedEntrepriseId.value) {
        isEnterpriseDropdownOpen.value = false;
        onEntrepriseSelect();
      }
      break;
  }
};

// Add a watcher for enterpriseSearch
watch(enterpriseSearch, (newValue) => {
  // Open dropdown automatically when user starts typing
  if (newValue.trim()) {
    isEnterpriseDropdownOpen.value = true;
  }
});

</script>

<style scoped>
/* Base styles */
.custom-scrollbar::-webkit-scrollbar {
  width: 5px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: rgba(30, 41, 59, 0.5);
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: linear-gradient(to bottom, rgba(99, 102, 241, 0.7), rgba(30, 41, 59, 0.8));
  border-radius: 5px;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(to bottom, rgba(99, 102, 241, 0.9), rgba(59, 130, 246, 0.8));
}

/* For Firefox */
.custom-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: rgba(99, 102, 241, 0.7) rgba(30, 41, 59, 0.5);
}

/* Customize the enterprise-select dropdown */
#enterprise-select {
  background-color: rgba(30, 41, 59, 0.7);
  color: white;
  color-scheme: dark;
}

#enterprise-select option {
  background-color: rgb(30, 41, 59);
  color: white;
}

/* Enterprise dropdown fix */
.enterprise-dropdown-container {
  position: relative;
  z-index: 100;
}

/* When dropdown is open, increase container z-index */
.dropdown-open {
  z-index: 9999;
}

/* Mobile-specific styles */
@media (max-width: 640px) {
  /* Prevent text selection on mobile */
  * {
    -webkit-tap-highlight-color: transparent;
    -webkit-touch-callout: none;
    -webkit-user-select: none;
    user-select: none;
  }
  
  /* Allow text selection in input areas */
  textarea, input {
    -webkit-user-select: text;
    user-select: text;
  }
  
  /* Improve touch targets */
  button, 
  [role="button"],
  a {
    min-height: 44px;
    min-width: 44px;
  }
  
  /* Adjust spacing for mobile */
  .p-4 {
    padding: 0.75rem;
  }
  
  /* Improve scrolling on mobile */
  .custom-scrollbar {
    -webkit-overflow-scrolling: touch;
    scroll-behavior: smooth;
  }
  
  /* Prevent zoom on input focus */
  input[type="text"],
  input[type="email"],
  input[type="password"],
  textarea {
    font-size: 16px !important;
  }
}

/* Animations */
@keyframes slide-in {
  0% {
    transform: translateX(100%);
    opacity: 0;
  }
  100% {
    transform: translateX(0);
    opacity: 1;
  }
}

.slide-in {
  animation: slide-in 0.3s ease-out;
}

.chat-window {
  animation: slide-in 0.3s ease-out;
}

.animation-delay-200 {
  animation-delay: 0.2s;
}

.animation-delay-400 {
  animation-delay: 0.4s;
}

/* Pulse animation for the chat button */
@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(99, 102, 241, 0.5);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(99, 102, 241, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(99, 102, 241, 0);
  }
}

.pulse-animation {
  animation: pulse 2s infinite;
}

/* Message animations */
.mb-4 {
  animation: fade-in 0.3s ease-out;
}

@keyframes fade-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* Hover transitions for buttons */
button {
  transition: all 0.2s ease-in-out;
}

button:hover {
  transform: translateY(-1px);
}

button:active {
  transform: translateY(1px);
}

/* Mobile keyboard handling */
@media (max-width: 640px) {
  .chat-window {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    height: 100vh;
    width: 100vw;
    border-radius: 0;
  }
  
  /* Adjust input area for mobile keyboard */
  .input-area {
    position: sticky;
    bottom: 0;
    background: linear-gradient(to bottom, rgba(30, 41, 59, 0.95), rgba(30, 41, 59, 0.98));
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    z-index: 10;
  }
  
  /* Improve touch feedback */
  .touch-feedback {
    position: relative;
    overflow: hidden;
  }
  
  .touch-feedback::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 5px;
    height: 5px;
    background: rgba(255, 255, 255, 0.5);
    opacity: 0;
    border-radius: 100%;
    transform: scale(1, 1) translate(-50%);
    transform-origin: 50% 50%;
  }
  
  .touch-feedback:active::after {
    animation: ripple 0.6s ease-out;
  }
}

@keyframes ripple {
  0% {
    transform: scale(0, 0);
    opacity: 0.5;
  }
  100% {
    transform: scale(20, 20);
    opacity: 0;
  }
}

@keyframes pulse-slow {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.7; transform: scale(1.08); }
}
.animate-pulse-slow {
  animation: pulse-slow 2.5s infinite;
}
</style> 