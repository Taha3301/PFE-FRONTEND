<template>
  <AdminLayout>

  <div class="h-screen bg-gradient-to-b from-gray-900 to-gray-800 flex flex-col overflow-hidden">
    <!-- Header -->
    <header class="bg-gray-800 shadow-md border-b border-gray-700">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <h1 class="text-2xl font-semibold bg-gradient-to-r from-purple-500 to-indigo-500 bg-clip-text text-transparent">{{ $t('adminPanel.pages.messages') }}</h1>
      </div>
    </header>

    <!-- Main Content - Takes remaining height with no scroll -->
    <div class="flex flex-grow flex-col md:flex-row gap-4 p-4 max-w-7xl mx-auto w-full overflow-hidden">
      <!-- Active Chats Sidebar -->
      <div class="w-full md:w-80 bg-gray-800 rounded-lg shadow-md border border-gray-700 flex flex-col overflow-hidden">
        <div class="p-4 border-b border-gray-700 flex-shrink-0">
          <h2 class="text-lg font-medium text-gray-200">{{ $t('adminPanel.chat.activeChats') }}</h2>
        </div>
        <!-- Sidebar scrolls independently -->
        <div class="overflow-y-auto flex-grow custom-scrollbar">
          <div v-if="!chatStore.activeChats.length" class="p-4 text-center text-gray-500">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 mx-auto mb-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <p>No active chats</p>
          </div>
          <div v-else-if="chatStore.activeChats.length > 100" class="divide-y">
            <!-- Use virtual scrolling for large lists -->
            <RecycleScroller
              class="scroller"
              :items="chatStore.activeChats"
              :item-size="72"
              key-field="clientId"
              v-slot="{ item: chat }"
            >
              <div
                :key="chat.clientId"
                @click="selectChat(chat)"
                :class="[
                  'w-full p-4 text-left hover:bg-gray-700 transition-colors duration-200 relative group cursor-pointer',
                  selectedChat?.clientId === chat.clientId ? 'bg-blue-500 text-white' : ''
                ]"
              >
                <div class="flex justify-between items-start">
                  <div>
                    <p class="font-medium text-gray-200">{{ chat.clientName }}</p>
                    <p class="text-sm text-gray-500 truncate">{{ chat.lastMessage || $t('adminPanel.chat.noMessagesShort') }}</p>
                  </div>
                  <div class="flex flex-col items-end">
                    <span class="text-xs text-gray-400">
                      {{ chat.lastMessageTime ? formatTime(chat.lastMessageTime) : '' }}
                    </span>
                    <span v-if="chat.unreadCount > 0" 
                      class="bg-blue-500 text-white text-xs rounded-full px-2 py-1 mt-1">
                      {{ chat.unreadCount }}
                    </span>
                  </div>
                </div>
              </div>
            </RecycleScroller>
          </div>
          <div v-else class="divide-y">
            <div
              v-for="chat in chatStore.activeChats"
              :key="chat.clientId"
              @click="selectChat(chat)"
              role="button"
              tabindex="0"
              :class="[ 
                'w-full p-4 text-left hover:bg-gray-700 transition-colors duration-200 relative group cursor-pointer',
                selectedChat?.clientId === chat.clientId ? 'bg-blue-500 text-white' : ''
              ]"
            >
              <div class="flex justify-between items-start">
                <div>
                  <p class="font-medium text-gray-200">{{ chat.clientName }}</p>
                  <p class="text-sm text-gray-500 truncate">{{ chat.lastMessage || $t('adminPanel.chat.noMessagesShort') }}</p>
                </div>
                <div class="flex flex-col items-end">
                  <span class="text-xs text-gray-400">
                    {{ chat.lastMessageTime ? formatTime(chat.lastMessageTime) : '' }}
                  </span>
                  <span v-if="chat.unreadCount > 0" 
                    class="bg-blue-500 text-white text-xs rounded-full px-2 py-1 mt-1">
                    {{ chat.unreadCount }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Chat Area -->
      <div class="flex-grow bg-gray-800 rounded-lg shadow-md border border-gray-700 flex flex-col overflow-hidden">
        <div v-if="!selectedChat" class="flex-grow flex items-center justify-center text-center p-8">
          <div class="max-w-sm">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 mx-auto mb-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <h3 class="text-lg font-medium text-gray-200 mb-2">{{ $t('adminPanel.chat.noChatSelected') }}</h3>
            <p class="text-gray-500">{{ $t('adminPanel.chat.selectChat') }}</p>
          </div>
        </div>

        <template v-else>
          <!-- Chat Header - Fixed height -->
          <div class="p-4 border-b border-gray-700 flex-shrink-0">
            <ChatConnectionStatus :showStatus="false" errorMessage="Chat connection error. Please refresh." />
            <div class="flex justify-between items-center">
              <div>
                <h2 class="text-lg font-medium text-gray-200">{{ selectedChat.clientName }}</h2>
                <p class="text-sm text-gray-500">
                  {{ chatStore.isConnected ? $t('adminPanel.chat.connected') : $t('adminPanel.chat.connecting') }}
                </p>
              </div>
              <div class="flex items-center gap-2">
                <!-- Close chat button -->
                <button 
                  @click="closeChat"
                  class="text-gray-400 hover:text-gray-500 transition-colors"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
          </div>

          <!-- Messages Container - Scrollable, takes remaining height -->
          <div 
            class="flex-grow overflow-y-auto p-4 space-y-4 bg-gray-900 messages-container" 
            ref="messagesContainer" 
            id="admin-chat-messages"
          >
            <template v-if="messages.length">
              <div 
                v-for="message in messages" 
                :key="message.id"
                :class="['flex', 
                  // Always show admin messages on the right side, client messages on the left
                  message.senderRole === 'EntrepriseAdmin' || message.senderRole === 'Admin' || message.senderRole === 'SuperAdmin' || 
                  message.senderId === authStore.user?.id || 
                  message.senderName?.toLowerCase().includes('admin') ? 'justify-end' : 'justify-start'
                ]"
                :data-message-id="message.id"
              >
                <div :class="['max-w-[70%] rounded-lg p-3', 
                  // Current admin's messages are blue
                  message.senderId === authStore.user?.id ? 'bg-blue-500 text-white' : 
                  // Other admin messages are purple
                  (message.senderRole === 'EntrepriseAdmin' || message.senderRole === 'Admin' || message.senderRole === 'SuperAdmin' || 
                   message.senderName?.toLowerCase().includes('admin')) ? 'bg-purple-700 text-gray-200' : 
                  // Client messages are gray
                  'bg-gray-700 text-gray-200'
                ]">
                  <!-- Admin badge for current admin's messages -->
                  <div v-if="message.senderId === authStore.user?.id" 
                      class="text-xs font-semibold text-blue-200 mb-2 flex items-center gap-1 border-b border-blue-400 pb-1">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                    {{ $t('adminPanel.chat.you') }}: {{ authStore.user?.fullName || 'Admin' }}
                  </div>
                  
                  <!-- Badge for messages from other admins -->
                  <div v-if="message.senderId !== authStore.user?.id && (message.senderRole === 'EntrepriseAdmin' || message.senderRole === 'Admin' || message.senderRole === 'SuperAdmin' || message.senderName?.toLowerCase().includes('admin'))" 
                      class="text-xs font-bold text-white mb-2 flex items-center gap-1 border-b border-purple-400 pb-1">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-3.44-2.04l.054-.09A13.916 13.916 0 008 11a4 4 0 118 0c0 1.017-.07 2.019-.203 3m-2.118 6.844A21.88 21.88 0 0015.171 17m3.839 1.132c.645-2.266.99-4.659.99-7.132A8 8 0 008 4.07M3 15.364c.64-1.319 1-2.8 1-4.364 0-1.457.39-2.823 1.07-4" />
                    </svg>
                    Admin: {{ message.senderName }}
                  </div>
                  
                  <!-- Badge for client messages -->
                  <div v-if="message.senderId !== authStore.user?.id && !(message.senderRole === 'EntrepriseAdmin' || message.senderRole === 'Admin' || message.senderRole === 'SuperAdmin' || message.senderName?.toLowerCase().includes('admin'))" 
                      class="text-xs font-bold text-gray-300 mb-2 flex items-center gap-1 border-b border-gray-500 pb-1">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    {{ selectedChat?.clientName || message.senderName || 'Client' }}
                  </div>
                  <div v-if="message.productId" 
                    :class="[
                      'rounded p-2 mb-2 text-sm',
                      message.senderId === authStore.user?.id ? 'bg-blue-400 text-white' : 
                      message.senderRole === 'Admin' || message.senderRole === 'SuperAdmin' ? 'bg-purple-600 text-gray-200' : 'bg-gray-600 text-gray-300'
                    ]">
                    <div class="flex items-center gap-2">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                      <span class="font-medium">Product:</span>
                      <router-link 
                        :to="{
                          path: `/product/${message.productSlug}-${message.productId}`,
                          query: { 
                            adminChat: true, 
                            clientId: selectedChat?.clientId,
                            clientName: selectedChat?.clientName
                          }
                        }"
                        :class="[
                          'hover:underline',
                          message.senderId === authStore.user?.id ? 'text-white' : 'text-blue-400'
                        ]"
                      >
                        {{ message.productName }}
                      </router-link>
                    </div>
                  </div>
                  <div>{{ message.message }}</div>
                  <span class="text-xs opacity-75 mt-1 block">{{ formatTime(message.timestamp) }}</span>
                </div>
              </div>
            </template>
            <div v-else class="flex flex-col items-center justify-center h-full text-gray-500">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 text-gray-400 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              <p class="text-center">{{ $t('adminPanel.chat.noMessages') }}</p>
              <p class="text-sm text-gray-400 mt-1">{{ $t('adminPanel.chat.startConversation') }}</p>
            </div>
          </div>

          <!-- Input - Fixed at Bottom -->
          <div class="p-4 border-t border-gray-700 bg-gray-800 flex-shrink-0">
            <form @submit.prevent="sendMessage" class="flex space-x-2">
              <textarea
                ref="messageInput"
                v-model="newMessage"
                @keydown.enter.exact.prevent="sendMessage"
                @keydown.enter.shift.exact
                rows="1"
                placeholder="Type your message... (Enter to send, Shift+Enter for new line)"
                class="flex-1 border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-gray-700 min-h-[42px] max-h-32 resize-y"
                :class="{'opacity-70': !chatStore.isConnected}"
                :disabled="!chatStore.isConnected"
              ></textarea>
              <button
                type="submit"
                class="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                :disabled="!newMessage.trim() || !chatStore.isConnected"
              >
                <span class="flex items-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                  {{ $t('adminPanel.chat.sendButton') }}
                </span>
              </button>
            </form>
          </div>
        </template>
      </div>
    </div>
  </div>
  </AdminLayout>

  <ConfirmDialog
    v-model="showClearDialog"
    :title="$t('common.confirmation')"
    :message="$t('confirm.deleteMessages')"
    :dangerous="true"
    @confirm="confirmClearConversation"
  />
</template>

<script setup lang="ts">
import AdminLayout from '@/layouts/AdminLayout.vue';

import { ref, computed, onMounted, onUnmounted, nextTick, watch } from 'vue';
import { useChatStore } from '@/stores/chatStore';
import { useAuthStore } from '@/stores/authStore';
import type { ActiveChat, ChatMessage } from '@/stores/chatStore';
import ChatConnectionStatus from '@/components/ChatConnectionStatus.vue';
import 'vue-virtual-scroller/dist/vue-virtual-scroller.css';
import ConfirmDialog from '@/components/ConfirmDialog.vue';

const chatStore = useChatStore();
const authStore = useAuthStore();
const selectedChat = ref<ActiveChat | null>(null);
const newMessage = ref('');
const messagesContainer = ref<HTMLElement | null>(null);
const messageInput = ref<HTMLTextAreaElement | null>(null);
const messages = ref<ChatMessage[]>([]);
const messageObserver = ref<IntersectionObserver | null>(null);
const showClearDialog = ref(false);

import { defineAsyncComponent } from 'vue';

// Simple function to check if a sender is an admin
const isAdmin = (senderId: string): boolean => {
  // Current user is always an admin in this context
  if (senderId === authStore.user?.id) {
    return true;
  }
  
  // Return true for any user with admin role
  // Since we don't have reliable role data, we'll use a simplified approach
  return false;
};

// Is the message from an admin user (based on multiple criteria)
const isAdminMessage = (message: ChatMessage): boolean => {
  // If the sender ID matches current user, it's an admin message
  if (message.senderId === authStore.user?.id) {
    return true;
  }
  
  // Check name patterns that indicate admin status
  if (message.senderName && 
      (message.senderName.toLowerCase().includes('admin') || 
       /admin\s*\d+/.test(message.senderName))) {
    return true;
  }
  
  // Check role if available
  if (message.senderRole === 'Admin' || message.senderRole === 'SuperAdmin') {
    return true;
  }
  
  return false;
};

const RecycleScroller = defineAsyncComponent(() =>
  import('vue-virtual-scroller').then(mod => mod.RecycleScroller)
);

const selectChat = async (chat: ActiveChat) => {
  try {
    console.log(`📋 Selecting chat with ${chat.clientName} (${chat.clientId})`);
    selectedChat.value = chat;
    chatStore.setCurrentChat(chat.clientId);
    
    // Log if this is a product chat
    if (chat.productId) {
      console.log(`📦 Selected product chat: ${chat.productName} (${chat.productId})`);
    }
    
    // Clear messages first
    messages.value = [];
    
    // Load chat history directly from server
    console.log(`📋 Loading chat history from server for ${chat.clientId}...`);
    try {
      await chatStore.loadChatHistory(chat.clientId);
      
      // Set messages directly from the store
      messages.value = chatStore.getChatMessages(chat.clientId);
      console.log(`📋 Loaded ${messages.value.length} messages from server`);
      
      // Mark all messages as seen
      if (messages.value.length > 0) {
        await chatStore.markAllAsSeen(chat.clientId);
      }
    } catch (historyError) {
      console.error('Error loading chat history from server:', historyError);
    }
    
    await scrollToBottom();
    
    // Auto-focus the input field when switching chats
    await nextTick();
    messageInput.value?.focus();
  } catch (error) {
    console.error('Error selecting chat:', error);
  }
};

const closeChat = () => {
  selectedChat.value = null;
  chatStore.setCurrentChat(null);
};

const sendMessage = async () => {
  if (!newMessage.value.trim() || !selectedChat.value || !chatStore.isConnected) return;
  
  try {
    // Admin shouldn't send product context messages - only clients can initiate product chats
    // Send message without product context
    await chatStore.sendMessage(
      newMessage.value, 
      selectedChat.value.clientId,
      null,  // No product ID
      false, // Not a product chat
      null,  // No product name
      null   // No product slug
    );
    
    newMessage.value = '';
    
    // Explicitly save messages to localStorage to ensure they persist on refresh
    chatStore.saveMessagesToStorage();
    
    await scrollToBottom();
    
    // Focus back on input after sending
    if (messageInput.value) {
      messageInput.value.focus();
    }
  } catch (err) {
    console.error('Error sending message:', err);
  }
};

const deleteChat = async (clientId: string) => {
  try {
    await chatStore.deleteChat(clientId);
  } catch (err) {
    console.error('Error deleting chat:', err);
  }
};

const clearConversation = async () => {
  if (!selectedChat.value) return;
  
  showClearDialog.value = true;
};

const refreshChats = async () => {
  try {
    console.log('🔄 Forcing reload of chats from server');
    
    // Ensure we have a connection
    if (!chatStore.isConnected) {
      await chatStore.startConnection();
    }
    
    // Reload chats from server
    await chatStore.loadActiveChats();
    
    // If we have an active chat, reload its messages from server
    if (selectedChat.value) {
      console.log(`🔄 Reloading messages for current chat: ${selectedChat.value.clientId}`);
      
      // Clear current messages
      messages.value = [];
      
      // Load fresh from server
      await chatStore.loadChatHistory(selectedChat.value.clientId);
      messages.value = chatStore.getChatMessages(selectedChat.value.clientId);
      
      await scrollToBottom();
    } 
    // Otherwise select the first chat if available
    else if (chatStore.activeChats.length > 0) {
      await selectChat(chatStore.activeChats[0]);
    }
    
    console.log('✅ Chats refreshed from server successfully');
  } catch (error) {
    console.error('❌ Error refreshing chats:', error);
  }
};

const confirmClearConversation = async () => {
  try {
    console.log(`🗑️ Clearing all messages for chat: ${selectedChat.value.clientId}`);
    const result = await chatStore.clearConversation(selectedChat.value.clientId);
    
    if (result) {
      // Clear local messages with the flag to prevent watcher duplication
      messages.value = [];
      console.log('✅ All messages cleared successfully');
    } else {
      console.error('Failed to clear conversation');
    }
  } catch (err) {
    console.error('Error clearing conversation:', err);
  }
};

const scrollToBottom = async () => {
  await nextTick();
  
  // First try the local container reference
  if (messagesContainer.value) {
    // Use a more aggressive approach with multiple attempts
    const scrollToBottomAttempt = () => {
      if (messagesContainer.value) {
        messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
        console.log('📜 Admin Chat: Scrolled to bottom (local)');
      }
    };
    
    // Immediate attempt
    scrollToBottomAttempt();
    
    // Follow-up attempts with increasing delays to ensure it works
    setTimeout(scrollToBottomAttempt, 50);
    setTimeout(scrollToBottomAttempt, 200);
    setTimeout(scrollToBottomAttempt, 500);
  }
  
  // Also use the store method as a backup
  chatStore.scrollToBottom();
};

const formatTime = (timestamp: string) => {
  return new Date(timestamp).toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: true 
  });
};

// Watch for new messages and scroll to bottom
watch(() => messages.value.length, scrollToBottom);

// Also watch for chat selection changes to scroll to bottom
watch(() => selectedChat.value?.clientId, scrollToBottom);

// Watch for changes in the chat store's current chat messages
watch(() => {
  if (selectedChat.value) {
    return chatStore.getChatMessages(selectedChat.value.clientId).length;
  }
  return 0;
}, () => {
  // When message count changes in the store, update our local messages
  if (selectedChat.value) {
    messages.value = chatStore.getChatMessages(selectedChat.value.clientId);
    scrollToBottom();
  }
});

// Watch for changes to active chats
watch(() => chatStore.activeChats, () => {
  console.log('Active chats changed, saving to localStorage');
  chatStore.saveMessagesToStorage();
}, { deep: true });

onMounted(async () => {
  try {
    // Clear any deleted chat IDs to ensure all chats are loaded
    chatStore.clearDeletedChatsData();
    console.log('🧹 Cleared all deleted chat data to ensure all chats are loaded');
    
    // Reset the messages array
    messages.value = [];
    
    // Establish connection to server first
    if (!chatStore.isConnected) {
      await chatStore.startConnection();
    }
    
    // Load chats directly from server
    await chatStore.loadActiveChats();
    console.log('📥 Loaded chats directly from server');
    
    // Initialize intersection observer for message visibility
    messageObserver.value = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const messageId = entry.target.getAttribute('data-message-id');
          if (messageId) {
            chatStore.markMessageAsSeen(messageId);
          }
        }
      });
    }, {
      root: messagesContainer.value,
      threshold: 0.5
    });

    // Check if we're returning from a product page with client context
    const savedClientId = localStorage.getItem('adminChatClientId');
    const savedClientName = localStorage.getItem('adminChatClientName');
    
    if (savedClientId) {
      console.log(`Found saved client context in localStorage: ${savedClientName} (${savedClientId})`);
      
      // Find the chat with this client ID
      const clientChat = chatStore.activeChats.find(chat => chat.clientId === savedClientId);
      if (clientChat) {
        // Select this chat
        await selectChat(clientChat);
        console.log(`✅ Automatically selected chat with client: ${clientChat.clientName}`);
        
        // Ensure messages are loaded and scroll to bottom
        await nextTick();
        scrollToBottom();
      } else {
        console.warn(`⚠️ Could not find client chat with ID: ${savedClientId}`);
      }
      
      // Clear the localStorage items after use
      localStorage.removeItem('adminChatClientId');
      localStorage.removeItem('adminChatClientName');
    } 
    // If no saved client ID, select the first active chat (default behavior)
    else if (chatStore.activeChats.length > 0) {
      await selectChat(chatStore.activeChats[0]);
    }
  } catch (err) {
    console.error('Error initializing chat:', err);
  }
});

watch(() => messages.value, () => {
  nextTick(() => {
    const messageElements = messagesContainer.value?.querySelectorAll('[data-message-id]');
    messageElements?.forEach(element => {
      messageObserver.value?.observe(element);
    });
  });
}, { deep: true });

onUnmounted(() => {
  messageObserver.value?.disconnect();
  chatStore.stopConnection();
});
</script>

<style scoped>
.loader {
  border: 3px solid #f3f3f3;
  border-top: 3px solid #3498db;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.messages-container::-webkit-scrollbar {
  width: 6px;
}

.messages-container::-webkit-scrollbar-track {
  background: transparent;
}

.messages-container::-webkit-scrollbar-thumb {
  background-color: rgba(156, 163, 175, 0.5);
  border-radius: 3px;
}

.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: rgba(156, 163, 175, 0.5);
  border-radius: 3px;
}
</style>