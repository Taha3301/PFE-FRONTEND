<template>
  <div class="fixed bottom-4 right-4 z-[1000]">
    <!-- Chat Button -->
    <button
      v-if="!isChatOpen"
      @click="openChat"
      class="bg-blue-500 text-white p-4 rounded-full shadow-lg hover:bg-blue-600 transition-colors relative"
    >
      <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
      </svg>
      <span v-if="unreadCount > 0" class="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
        {{ unreadCount }}
      </span>
    </button>

    <!-- Chat Window -->
    <div v-else class="bg-white rounded-lg shadow-xl w-96 h-[600px] flex flex-col">
      <!-- Header -->
      <div class="bg-blue-500 text-white p-4 rounded-t-lg flex justify-between items-center">
        <h3 class="font-semibold">Client Messages</h3>
        <button @click="closeChat" class="text-white hover:text-gray-200">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
          </svg>
        </button>
      </div>

      <!-- Chat List -->
      <div class="flex-1 overflow-y-auto p-4">
        <div v-for="chat in activeChats" :key="chat.clientId" 
          @click="selectChat(chat.clientId)"
          class="p-3 border-b hover:bg-gray-50 cursor-pointer">
          <div class="flex justify-between items-center">
            <div>
              <p class="font-medium">{{ chat.clientName }}</p>
              <p class="text-sm text-gray-500">{{ chat.lastMessage }}</p>
            </div>
            <span v-if="chat.unreadCount > 0" class="bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
              {{ chat.unreadCount }}
            </span>
          </div>
        </div>
      </div>

      <!-- Message Area -->
      <div v-if="selectedChat" class="flex-1 overflow-y-auto p-4 border-t">
        <div v-for="message in messages" :key="message.id" 
          :class="['flex mb-2', message.senderId === authStore.user?.id ? 'justify-end' : 'justify-start']">
          <div :class="['max-w-[70%] rounded-lg p-3', 
            message.senderId === authStore.user?.id ? 'bg-blue-500 text-white' : 'bg-gray-100']">
            <p class="text-sm">{{ message.message }}</p>
            <span class="text-xs opacity-75">{{ formatTime(message.timestamp) }}</span>
          </div>
        </div>
      </div>

      <!-- Input -->
      <div v-if="selectedChat" class="p-4 border-t">
        <form @submit.prevent="sendMessage" class="flex space-x-2">
          <input
            v-model="newMessage"
            type="text"
            placeholder="Type your message..."
            class="flex-1 border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            class="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors"
          >
            Send
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useChatStore } from '@/stores/chatStore';
import { useAuthStore } from '@/stores/authStore';

const chatStore = useChatStore();
const authStore = useAuthStore();
const isChatOpen = ref(false);
const newMessage = ref('');
const selectedChat = ref<string | null>(null);
const activeChats = ref([]);

const unreadCount = computed(() => chatStore.unreadCount);
const messages = computed(() => chatStore.messages);

const openChat = async () => {
  isChatOpen.value = true;
  try {
    await chatStore.startConnection();
    console.log('✅ Chat connection started');
    fetchActiveChats();
  } catch (error) {
    console.error('❌ Error starting chat:', error);
  }
};

const closeChat = async () => {
  isChatOpen.value = false;
  await chatStore.stopConnection();
};

const selectChat = (clientId: string) => {
  selectedChat.value = clientId;
  chatStore.setCurrentChat(clientId);
};

const sendMessage = async () => {
  if (!newMessage.value.trim() || !selectedChat.value) return;
  
  try {
    await chatStore.sendMessage(newMessage.value);
    newMessage.value = '';
  } catch (error) {
    console.error('❌ Error sending message:', error);
  }
};

const formatTime = (timestamp: string) => {
  return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const fetchActiveChats = async () => {
  // For now, we'll just set a dummy chat for testing
  activeChats.value = [{
    clientId: 'test-client',
    clientName: 'Test Client',
    lastMessage: 'Hello!',
    unreadCount: 0
  }];
};

onMounted(async () => {
  console.log('🔄 EntrepriseChat mounted');
  if (authStore.isAuthenticated) {
    try {
      await chatStore.startConnection();
      console.log('✅ Chat connection started on mount');
    } catch (error) {
      console.error('❌ Error starting chat on mount:', error);
    }
  }
});

onUnmounted(async () => {
  await chatStore.stopConnection();
});
</script>

<style scoped>
.chat-window {
  z-index: 1000;
}
</style> 