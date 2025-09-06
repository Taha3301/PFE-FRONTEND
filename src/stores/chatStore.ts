import { defineStore } from 'pinia';
import { HubConnectionBuilder, HubConnection, HttpTransportType, JsonHubProtocol, HubConnectionState, LogLevel } from '@microsoft/signalr';
import { ref, computed } from 'vue';
import { api } from '@/services/api';
import { useAuthStore } from './authStore';
import { useToast } from 'vue-toastification';
import { useProductStore } from '@/stores/productStore';
import { useEntrepriseStore } from '@/stores/entrepriseStore';

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole?: string; // Added for admin/client role identification
  receiverId: string;
  message: string;
  timestamp: string;
  productId: string | null;
  productName: string | null;
  productSlug: string | null;
  isSeen: boolean;
  seenAt?: string | null;
  entrepriseId?: string;
}

export interface ActiveChat {
  clientId: string;
  clientName: string;
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount: number;
  productId?: string | null;
  productName?: string | null;
  productSlug?: string | null;
  uniqueKey?: string; // Added for better React rendering and deduplication
}

interface AdminUser {
  id: string;
  fullName?: string;
  username?: string;
  email?: string;
}

interface ChatState {
  connection: HubConnection | null;
  isConnected: boolean;
  isConnecting: boolean;
  activeChats: ActiveChat[];
  messages: Record<string, ChatMessage[]>;
  unreadMessages: Record<string, number>;
  currentChat: string | null;
  connectionRetryCount: number;
  maxRetries: number;
  isReconnecting: boolean;
  recentMessageIds: string[];
  adminUsers: AdminUser[];
  _keepAliveInterval: number | null;
  _lastHistoryLoadTime: number | null;
  _historyLoadDebounceTimers: Record<string, number>;
}

export const useChatStore = defineStore('chat', {
  state: (): ChatState => ({
    connection: null,
    isConnected: false,
    isConnecting: false,
    activeChats: [],
    messages: {},
    unreadMessages: {},
    currentChat: null,
    connectionRetryCount: 0,
    maxRetries: 5,
    isReconnecting: false,
    recentMessageIds: [],
    adminUsers: [],
    _keepAliveInterval: null,
    _lastHistoryLoadTime: null,
    _historyLoadDebounceTimers: {} as Record<string, number>,
  }),

  getters: {
    getChatMessages: (state) => (chatId: string) => {
      return state.messages[chatId] || [];
    },
    
    getCurrentChatMessages: (state) => {
      if (!state.currentChat) return [];
      return state.messages[state.currentChat] || [];
    },
    
    hasUnreadMessages: (state) => {
      if (!state.currentChat) return false;
      
      const authStore = useAuthStore();
      const currentUserId = authStore.user?.id;
      
      const currentChatMessages = state.messages[state.currentChat] || [];
      return currentChatMessages.some(msg => 
        msg.senderId !== currentUserId && !msg.isSeen
      );
    }
  },

  actions: {
    async loadAdminUsers() {
      try {
        const authStore = useAuthStore();
        
        if (!authStore.isAuthenticated) {
          console.log('⚠️ Cannot load admin users: Not authenticated');
          return;
        }
        
        // Only admins can see other admins
        if (authStore.user?.role === 'Admin' || authStore.user?.role === 'SuperAdmin') {
          console.log('🔍 Loading admin users...');
          
          try {
            // Use the admin controller endpoint
            const response = await api.get('/admin/users');
            
            if (response.data && Array.isArray(response.data)) {
              this.adminUsers = response.data.map((admin: any) => ({
                id: admin.id,
                fullName: admin.fullName || admin.username || admin.email,
                username: admin.username,
                email: admin.email
              }));
              console.log(`✅ Loaded ${this.adminUsers.length} admin users`);
            } else if (response.data && response.data.$values) {
              // Handle the case where data is wrapped in $values
              this.adminUsers = response.data.$values.map((admin: any) => ({
                id: admin.id,
                fullName: admin.fullName || admin.username || admin.email,
                username: admin.username,
                email: admin.email
              }));
              console.log(`✅ Loaded ${this.adminUsers.length} admin users from $values`);
            } else {
              console.warn('⚠️ Unexpected response format for admin users');
              this.adminUsers = [];
            }
          } catch (err) {
            console.error('❌ Error fetching admin users:', err);
            this.adminUsers = []; // Ensure we have an empty array if the request fails
          }
        }
      } catch (error) {
        console.error('❌ Error loading admin users:', error);
        // Continue without admin users - not critical
      }
    },
    
    async startConnection(): Promise<void> {
      const authStore = useAuthStore();
      
      if (!authStore.isAuthenticated || !authStore.apiKey) {
        console.error('❌ Cannot start connection: User not authenticated or no API key');
        throw new Error('Authentication required to start chat connection');
      }

      try {
        // Check connection state before proceeding
        if (this.connection && this.connection.state === HubConnectionState.Connecting) {
          console.warn('⚠️ Already connecting, skipping...');
          return;
        }

        if (this.connection && this.connection.state === HubConnectionState.Connected) {
          console.log('✅ Already connected, skipping...');
          return;
        }

        // Only stop connection if it's in a state that needs stopping
        if (this.connection && this.connection.state !== HubConnectionState.Disconnected) {
          await this.stopConnection();
          // Add a small delay after stopping to ensure cleanup is complete
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
        this.isConnecting = true;
        console.log('🔄 Starting SignalR connection...');
        
        // Attempt to refresh the user's API key before connecting
        try {
          console.log('🔄 Attempting to refresh API key before connecting...');
          await authStore.fetchUserData();
          console.log('✅ User data refreshed successfully');
        } catch (refreshError) {
          console.warn('⚠️ Could not refresh user data:', refreshError);
          // Continue with existing API key
        }
        
        // Get the most current API key
        const currentApiKey = authStore.apiKey;
        console.log('🔑 Using API key for connection:', currentApiKey ? '(API key present)' : '(No API key)');
        
        // Create connection with API key in headers
        this.connection = new HubConnectionBuilder()
          .withUrl(`${api.defaults.baseURL?.replace('/api', '') || 'http://localhost:5055'}/chatHub`, {
            accessTokenFactory: () => currentApiKey || '',
            skipNegotiation: false,
            transport: HttpTransportType.WebSockets,
            headers: {
              'X-API-KEY': currentApiKey || ''
            }
          })
          .withAutomaticReconnect([0, 2000, 5000, 10000, 15000, 30000])
          .configureLogging(LogLevel.Information)
          .build();

        // Set up connection handlers
        this.connection.onclose((error) => {
          console.error('❌ SignalR connection closed:', error);
          this.isConnected = false;
          
          // Try to reconnect if not deliberately stopped
          if (!error) {
            console.log('🔄 Connection closed without error, attempting to reconnect...');
            this.startConnection();
          }
        });

        this.connection.onreconnecting((error) => {
          console.log('🔄 Reconnecting to SignalR...', error);
          this.isConnected = false;
          this.isReconnecting = true;
        });

        this.connection.onreconnected(async (connectionId) => {
          console.log('✅ Reconnected to SignalR. Connection ID:', connectionId);
          this.isConnected = true;
          this.isReconnecting = false;
          this.connectionRetryCount = 0;
          
          // Reload active chats and current chat history
          await this.loadActiveChats();
          if (this.currentChat) {
            await this.loadChatHistory(this.currentChat);
          }
        });

        // Start the connection
        await this.connection.start();
        console.log('✅ SignalR connection established successfully');
        this.isConnected = true;
        this.isConnecting = false;
        this.connectionRetryCount = 0;
        
        // Load admin users for proper name display
        await this.loadAdminUsers();

        // Load messages from storage
        this.loadMessagesFromStorage();

        // Delay message listening setup to minimize risk of overlap on cold startup
        setTimeout(() => {
          console.log('🔄 Setting up message handlers after delay');
          
          // Register event handlers
          this.connection?.on('ReceiveMessage', (message) => {
            this.handleReceiveMessage(message);
          });

          this.connection?.on('MessageDelivered', (messageId, deliveredAt) => {
            this.handleMessageDelivered(messageId, deliveredAt);
          });

          this.connection?.on('MessageSeen', (messageId: string, seenAt: string) => {
            console.log('📨 Received MessageSeen event:', { messageId, seenAt });
            this.handleMessageSeen(messageId, seenAt);
          });

          this.connection?.on('ReceiveError', (error: string) => {
            console.error('❌ Error from server:', error);
            
            // If receiving an API key error during operation, attempt to refresh and reconnect
            if (error.includes('Invalid API key')) {
              console.log('🔄 Authentication error detected, attempting to refresh session...');
              setTimeout(() => {
                authStore.fetchUserData().then(() => {
                  // Disconnect and reconnect with new API key
                  this.stopConnection().then(() => {
                    this.startConnection();
                  });
                }).catch(err => {
                  console.error('❌ Failed to refresh authentication:', err);
                });
              }, 1000);
            }
          });
          
          // Set up event listeners
          this.connection?.on('ChatDeleted', (chatId) => this.handleChatDeleted(chatId));
          this.connection?.on('ConversationMarkedAsDeleted', (userId) => this.handleConversationMarkedAsDeleted(userId));
          this.connection?.on('ConversationDeletionStatus', (chatId, success, count, message) => this.handleConversationDeletionStatus(chatId, success, count, message));
        }, 100);
        
        // Start keep-alive ping
        this.startKeepAlivePing();

      } catch (err: any) {
        console.error('❌ Error starting SignalR connection:', err);
        this.isConnected = false;
        this.isConnecting = false;
        
        // Check if the error is related to authentication
        if (err.message && err.message.includes('Invalid API key')) {
          console.log('🔑 Authentication error detected. Attempting to refresh user session...');
          
          try {
            // Try to refresh user data to get a new API key
            await authStore.fetchUserData();
            
            // If we're retrying but still failing with auth issues, we should stop to prevent infinite loops
            if (this.connectionRetryCount > 2) {
              console.error('❌ Multiple authentication failures, stopping retry attempts');
              return;
            }
            
            // Try to reconnect with the refreshed token
            this.connectionRetryCount++;
            console.log(`🔄 Retrying connection with refreshed token (attempt ${this.connectionRetryCount}/${this.maxRetries})`);
            
            // Add a small delay before retrying
            await new Promise(resolve => setTimeout(resolve, 2000));
            return this.startConnection();
          } catch (refreshError) {
            console.error('❌ Failed to refresh user session:', refreshError);
            throw new Error('Session expired. Please log in again.');
          }
        }
        
        // For other types of errors, use exponential backoff
        if (this.connectionRetryCount < this.maxRetries) {
          const delay = Math.min(1000 * (2 ** this.connectionRetryCount), 30000);
          this.connectionRetryCount++;
          console.log(`🔄 Retrying connection in ${delay}ms (attempt ${this.connectionRetryCount}/${this.maxRetries})`);
          
          setTimeout(() => {
            this.startConnection();
          }, delay);
        }
        
        throw err;
      }
    },

    startKeepAlivePing() {
      // Clear any existing interval
      if (this._keepAliveInterval) {
        clearInterval(this._keepAliveInterval);
      }
      
      // Set up a new ping every 30 seconds to keep the connection alive
      this._keepAliveInterval = setInterval(() => {
        if (this.connection && this.isConnected) {
          this.connection.invoke('KeepAlive').catch(err => {
            console.error('❌ Error sending keep-alive ping:', err);
            // If ping fails, attempt to reconnect
            if (!this.isReconnecting) {
              this.startConnection();
            }
          });
        }
      }, 30000);
    },

    async stopConnection() {
      if (!this.connection) {
        console.log('ℹ️ No active connection to stop');
        return;
      }

      try {
        // Clear keep-alive interval
        if (this._keepAliveInterval) {
          clearInterval(this._keepAliveInterval);
          this._keepAliveInterval = null;
        }
        
        this.isConnecting = false;
        this.isReconnecting = false;
        
        // Remove all event handlers to prevent memory leaks
        this.connection.off('ReceiveMessage');
        this.connection.off('ReceiveError');
        
        // Stop the connection and wait for it to complete
        await this.connection.stop();
        console.log('✅ SignalR connection stopped');
      } catch (err) {
        console.error('❌ Error stopping SignalR connection:', err);
      } finally {
        // Always clean up state
        this.connection = null;
        this.isConnected = false;
        this.isConnecting = false;
        this.connectionRetryCount = 0;
      }
    },

    async loadActiveChats() {
      try {
        if (!this.isConnected || !this.connection) {
          await this.startConnection();
        }

        // Enhanced connection retry logic
        let retryCount = 0;
        const maxRetries = 3;
        const retryDelay = 2000; // 2 seconds
        
        while (retryCount < maxRetries) {
          // Check if connection is ready
          if (this.connection && this.connection.state === HubConnectionState.Connected) {
            console.log('✅ Connection established, loading active chats...');
            break; // Connection is good, exit the loop
          }
          
          console.log(`🔄 Connection not ready, waiting... (attempt ${retryCount + 1}/${maxRetries})`);
          await new Promise(resolve => setTimeout(resolve, retryDelay));
          retryCount++;
          
          // Try to reconnect if needed
          if (retryCount < maxRetries && (!this.connection || this.connection.state !== HubConnectionState.Connected)) {
            console.log('🔄 Attempting to reconnect...');
            await this.startConnection();
          }
        }
        
        // Final check after retries
        if (!this.connection || this.connection.state !== HubConnectionState.Connected) {
          console.error('❌ Failed to establish connection after multiple attempts');
          throw new Error('Connection not established after multiple attempts');
        }

        const chats = await this.connection.invoke('GetActiveChats');
        if (chats) {
          // Get deleted chat IDs from local storage
          const deletedChatIds = this.getDeletedChatIds();
          
          // Process and ensure each chat has product information if available
          // Filter out deleted chats and deduplicate by clientId
          const clientIdMap = new Map();
          
          console.log(`🔍 Original chats count: ${chats.length}`);
          console.log(`🗑️ Found ${deletedChatIds.length} deleted chat IDs to filter out`);
          
          // First pass: normalize client IDs to handle potential format variations
          // and collect the most recent chat for each unique clientId
          chats
            .filter((chat: ActiveChat) => {
              // Skip deleted chats - DISABLED: Always load all chats from server
              // if (deletedChatIds.includes(chat.clientId)) {
              //   console.log(`❌ Filtering out deleted chat: ${chat.clientName} (${chat.clientId})`);
              //   return false;
              // }
              
              // Skip chats with invalid client IDs
              if (!chat.clientId) {
                console.log(`⚠️ Skipping chat with missing clientId`);
                return false;
              }
              
              return true;
            })
            .forEach((chat: ActiveChat) => {
              // Normalize client ID by trimming and converting to lowercase
              // This helps with case-insensitive matching
              const normalizedClientId = chat.clientId.trim();
              
              // Ensure client name is set
              if (!chat.clientName || chat.clientName === chat.clientId) {
                // If client name is missing or just the ID, try to extract a better name from the ID
                // Check if the ID looks like an email
                if (chat.clientId && chat.clientId.includes('@')) {
                  const emailName = chat.clientId.split('@')[0];
                  chat.clientName = emailName
                    .split(/[._-]/)
                    .map((part: string) => part.charAt(0).toUpperCase() + part.slice(1))
                    .join(' ');
                  console.log(`📧 Extracted name from client ID: ${chat.clientName}`);
                } else {
                  chat.clientName = 'Client';
                }
              }
              
              const existingChat = clientIdMap.get(normalizedClientId);
              
              // If we don't have this client yet, or this chat is newer, use it
              if (!existingChat || 
                  (chat.lastMessageTime && existingChat.lastMessageTime && 
                   new Date(chat.lastMessageTime).getTime() > new Date(existingChat.lastMessageTime).getTime())) {
                console.log(`✅ Using chat for client: ${chat.clientName} (${normalizedClientId})`);
                clientIdMap.set(normalizedClientId, chat);
              }
            });
          
          // Second pass: create the processed chats array with normalized properties
          const processedChats = Array.from(clientIdMap.values()).map((chat: ActiveChat) => {
            // Make sure product properties are defined even if null
            return {
              ...chat,
              clientId: chat.clientId.trim(), // Ensure consistent client ID format
              clientName: chat.clientName || 'Client', // Ensure client name is never empty
              productId: chat.productId || null,
              productName: chat.productName || null,
              productSlug: chat.productSlug || null,
              // Add a unique key for React rendering to prevent UI issues
              uniqueKey: `${chat.clientId}-${Date.now()}`
            };
          });
          
          console.log(`🔍 Deduplicated chats: ${chats.length} → ${processedChats.length}`);
          
          // Detect and log any potential duplicates that might have slipped through
          const clientNames = new Map();
          processedChats.forEach(chat => {
            if (clientNames.has(chat.clientId)) {
              console.warn(`⚠️ Potential duplicate client still exists: ${chat.clientName} (${chat.clientId})`);
            } else {
              clientNames.set(chat.clientId, chat.clientName);
            }
          });
          
          // Sort chats by last message time and unread status
          this.activeChats = processedChats.sort((a: ActiveChat, b: ActiveChat) => {
            // Prioritize unread messages
            if (a.unreadCount > 0 && b.unreadCount === 0) return -1;
            if (a.unreadCount === 0 && b.unreadCount > 0) return 1;
            
            // Then sort by last message time
            if (a.lastMessageTime && b.lastMessageTime) {
              return new Date(b.lastMessageTime).getTime() - new Date(a.lastMessageTime).getTime();
            }
            return 0;
          });

          console.log('✅ Active chats loaded:', processedChats);

          // Load chat histories in parallel with retry logic
          await Promise.all(processedChats.map((chat: ActiveChat) => this.loadChatHistory(chat.clientId)));
        }
      } catch (err) {
        console.error('❌ Error loading active chats:', err);
        throw err;
      }
    },

    async loadChatHistory(chatId: string) {
      const authStore = useAuthStore();
      
      if (!authStore.isAuthenticated) {
        console.log('⚠️ Cannot load chat history: Not authenticated');
        throw new Error('Authentication required');
      }

      // Clear any existing debounce timer for this chat
      if (this._historyLoadDebounceTimers[chatId]) {
        clearTimeout(this._historyLoadDebounceTimers[chatId]);
      }

      // Return a promise that resolves when the debounced load completes
      return new Promise((resolve, reject) => {
        this._historyLoadDebounceTimers[chatId] = setTimeout(async () => {
          try {
            // Check if this chat has been cleared by the user
            if (this.isChatCleared(chatId)) {
              console.log(`⚠️ Skipping message load for cleared chat: ${chatId}`);
              resolve(false);
              return;
            }
            
            // Use cached messages if we're offline or have connection issues
            const useCachedMessages = !this.isConnected || !this.connection;
            
            if (useCachedMessages) {
              console.log('⚠️ Using cached messages - not connected to server');
              resolve(false);
              return;
            }

            // Add a timestamp to track when the load started
            const loadStartTime = Date.now();
            this._lastHistoryLoadTime = loadStartTime;

            console.log('🔄 Loading chat history for:', chatId);
            
            // First check the most recent message timestamp to optimize the request
            let latestTimestamp = null;
            if (this.messages[chatId] && this.messages[chatId].length > 0) {
              const sortedMessages = [...this.messages[chatId]].sort((a, b) => 
                new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
              );
              
              if (sortedMessages.length > 0 && !sortedMessages[0].id.startsWith('temp-')) {
                latestTimestamp = sortedMessages[0].timestamp;
              }
            }
            
            // Get chat history from server
            const history = await this.connection?.invoke('GetChatHistory', chatId);
            
            // Check if this is still the most recent history load
            if (this._lastHistoryLoadTime !== loadStartTime) {
              console.log('⚠️ Skipping stale chat history results');
              resolve(false);
              return;
            }
            
            if (history && Array.isArray(history)) {
              // Process new messages with improved admin name handling
              // Ensure we have admin users loaded
              if (this.adminUsers.length === 0) {
                await this.loadAdminUsers();
              }

              const formattedHistory = history.map(msg => {
                let senderName = msg.sender?.fullName || msg.senderName;
                
                // Proper client vs admin name resolution
                if (msg.senderRole === 'Client' || (!msg.senderRole && !msg.sender?.role && msg.senderId !== authStore.user?.id)) {
                  // For clients, use their name or default to 'Client'
                  senderName = senderName || 'Client';
                  console.log(`👤 Using client name: ${senderName}`);
                } else if (msg.senderRole === 'Admin' || msg.senderRole === 'SuperAdmin' || 
                          msg.sender?.role === 'Admin' || msg.sender?.role === 'SuperAdmin') {
                  // For admin messages, use enhanced fallback chain
                  if (!senderName || senderName === 'Unknown') {
                    // Try to find admin in our admin users list
                    const adminInfo = this.adminUsers.find(admin => admin.id === msg.senderId);
                    if (adminInfo) {
                      // Use any available admin identifier in order of preference
                      senderName = adminInfo.fullName || adminInfo.username || adminInfo.email || 'Admin';
                      console.log(`👤 Found admin name for message: ${senderName}`);
                    } else {
                      // Last resort: try to extract from ID
                      if (msg.senderId && msg.senderId.includes('@')) {
                        const emailName = msg.senderId.split('@')[0];
                        // Convert email name format (e.g., john.doe) to proper name format (e.g., John Doe)
                        senderName = emailName
                          .split(/[._-]/)
                          .map((part: string) => part.charAt(0).toUpperCase() + part.slice(1))
                          .join(' ');
                        console.log(`📧 Extracted name from email: ${senderName}`);
                      } else {
                        // If we know it's an admin but can't get name, use a default
                        senderName = 'Admin';
                      }
                    }
                  }
                }
                
                return {
                  id: msg.id,
                  senderId: msg.senderId,
                  senderName: senderName || 'Support', // Use 'Support' as last resort
                  senderRole: msg.senderRole || null, // Preserve sender role from server
                  receiverId: msg.receiverId,
                  message: msg.message,
                  timestamp: msg.timestamp,
                  productId: msg.productId || null,
                  productName: msg.productName || null,
                  productSlug: msg.productSlug || null,
                  isSeen: msg.isSeen
                };
              });
              
              // Sort messages by timestamp
              const sortedHistory = [...formattedHistory].sort((a, b) => 
                new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
              );
              
              // Check if we have new messages compared to cached version
              const hasNewMessages = this._hasNewMessages(chatId, sortedHistory);
              
              // Merge new messages with existing, ensuring we don't duplicate
              if (this.messages[chatId] && this.messages[chatId].length > 0) {
                // Combine existing messages with new messages from server
                const combined = [...(this.messages[chatId] || []), ...sortedHistory];

                // Deduplicate by: senderId + message + timestamp (within 5 seconds)
                const dedupedMap = new Map<string, ChatMessage>();
                
                combined.forEach(msg => {
                  // Create a timestamp bucket rounded to nearest 5 seconds to group similar timestamps
                  const timestampMs = new Date(msg.timestamp).getTime();
                  const timestampBucket = Math.floor(timestampMs / 5000) * 5000;
                  
                  const key = `${msg.senderId}-${msg.message}-${timestampBucket}`;
                  
                  // If we already have a message with this key, prefer server message over temp message
                  if (!dedupedMap.has(key) || msg.id.startsWith('temp-') === false) {
                    dedupedMap.set(key, msg);
                  }
                });
                
                const dedupedMessages = Array.from(dedupedMap.values());
                const sortedMessages = dedupedMessages.sort((a, b) =>
                  new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
                );
                
                console.log(`📊 Deduplication: ${combined.length} messages → ${dedupedMessages.length} unique messages`);
                
                this.messages = {
                  ...this.messages,
                  [chatId]: sortedMessages
                };
              } else {
                // No existing messages, just set the new ones
                this.messages = {
                  ...this.messages,
                  [chatId]: sortedHistory
                };
              }
              
              // Store in localStorage for persistence
              this.saveMessagesToStorage();
              
              resolve(hasNewMessages);
            } else {
              resolve(false);
            }
          } catch (err) {
            console.error('❌ Error loading chat history:', err);
            reject(err);
          } finally {
            // Clear the debounce timer
            delete this._historyLoadDebounceTimers[chatId];
          }
        }, 300); // 300ms debounce delay
      });
    },

    // Helper method to check if new messages exist
    _hasNewMessages(chatId: string, newMessages: ChatMessage[]) {
      const existingMessages = this.messages[chatId] || [];
      const authStore = useAuthStore();
      const currentUserId = authStore.user?.id;
    
      return newMessages.some(newMsg => {
        return newMsg.senderId !== currentUserId &&
          !existingMessages.some(existingMsg =>
            existingMsg.message === newMsg.message &&
            existingMsg.senderId === newMsg.senderId &&
            Math.abs(new Date(existingMsg.timestamp).getTime() - new Date(newMsg.timestamp).getTime()) < 5000
          );
      });
    },

    async sendMessage(message: string, receiverId: string, productId: string | null = null, isProductChat: boolean = false, productName: string | null = null, productSlug: string | null = null) {
      // Generate a temporary ID for optimistic UI updates
      const tempId = `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      
      try {
        const authStore = useAuthStore();
        
        // Ensure we're connected
        if (!this.connection || this.connection.state !== HubConnectionState.Connected) {
          throw new Error('Chat connection not established');
        }
        
        if (!authStore.isAuthenticated) {
          throw new Error('You must be logged in to send messages');
        }
        
        const currentUser = authStore.user as any;
        
        if (!currentUser || !currentUser.id) {
          throw new Error('User information not available');
        }

        // Normalize the receiverId to remove any extra whitespace or formatting issues
        receiverId = receiverId.trim();
        
        // Create the message object with product information
        const messageObj = {
          Message: message,
          ReceiverId: receiverId,
          ProductId: productId,
          ProductName: productName,
          ProductSlug: productSlug,
          IsProductChat: isProductChat
        };
        
        // Add detailed logging of the message payload
        console.log('📨 SENDING MESSAGE WITH PAYLOAD:', {
          senderId: currentUser.id,
          receiverId: receiverId, // Confirm receiverId is not null or empty
          message: message,
          entrepriseId: currentUser.entrepriseId, // This may be undefined for non-enterprise users
          productId: productId,
          productName: productName,
          productSlug: productSlug,
          isProductChat: isProductChat
        });
        
        // Verify receiverId is valid
        if (!receiverId) {
          console.error('❌ ERROR: receiverId is empty or invalid:', receiverId);
          throw new Error('Receiver ID is required');
        }

        // Check for recent similar messages before adding (to prevent multiple sends)
        const chatId = receiverId; // Always use receiverId as chatId for consistency
        if (this.messages[chatId]) {
          const recentMessages = this.messages[chatId].filter(m => 
            m.senderId === currentUser.id &&
            m.message === message &&
            m.productId === productId && // Include product context in duplicate check
            Math.abs(new Date().getTime() - new Date(m.timestamp).getTime()) < 5000
          );
          
          if (recentMessages.length > 0) {
            console.log('⚠️ Similar message already sent recently. Skipping to prevent duplication.');
            return recentMessages[0].id;
          }
        }

        // Initialize messages array for this chat if it doesn't exist
        if (!this.messages[chatId]) {
          this.messages = {
            ...this.messages,
            [chatId]: []
          };
        }

        // If this chat was previously cleared, remove the cleared flag
        // This allows new messages to be loaded from the server again
        if (this.isChatCleared(chatId)) {
          this.removeClearedChatFlag(chatId);
          console.log(`🔄 Restored chat ${chatId} after sending new message`);
        }

        // Create temporary message for optimistic UI update
        const tempMessage: ChatMessage = {
          id: tempId,
          senderId: currentUser.id,
          senderName: currentUser.fullName || currentUser.username || 'You',
          receiverId,
          message,
          timestamp: new Date().toISOString(),
          productId,
          productName,
          productSlug,
          isSeen: false
        };

        // Add the message to our local store
        this.messages = {
          ...this.messages,
          [chatId]: [...this.messages[chatId], tempMessage]
        };

        // Send the message via SignalR
        await this.connection.invoke('SendMessageWithProduct', messageObj);
        
        console.log('✅ Message sent successfully with product context');
        return tempId;

      } catch (error) {
        console.error('❌ Error sending message:', error);
        
        // Remove the optimistically added message on error
        if (receiverId) {
          this.messages = {
            ...this.messages,
            [receiverId]: this.messages[receiverId]?.filter(m => m.id !== tempId) || []
          };
          this.saveMessagesToStorage();
        }
        
        throw error;
      }
    },

    setCurrentChat(chatId: string | null) {
      // Prevent reloading the same chat multiple times
      if (this.currentChat === chatId) {
        return;
      }

      this.currentChat = chatId;
      
      if (chatId) {
        this.loadChatHistory(chatId).catch(console.error);
      }
    },

    // Save messages to local storage for persistence across page reloads
    saveMessagesToStorage() {
      try {
        const authStore = useAuthStore();
        if (!authStore.isAuthenticated || !authStore.user?.id) {
          console.log('⚠️ Cannot save messages to storage: Not authenticated');
          return;
        }

        const userId = authStore.user.id;
        const messagesKey = `nexus_messages_${userId}`;
        const activeChatsKey = `nexus_activeChats_${userId}`;
        const unreadKey = `nexus_unreadMessages_${userId}`;
        
        // Save messages
        localStorage.setItem(messagesKey, JSON.stringify(this.messages));
        
        // Save active chats
        localStorage.setItem(activeChatsKey, JSON.stringify(this.activeChats));
        
        // Save unread message counts
        localStorage.setItem(unreadKey, JSON.stringify(this.unreadMessages));
        
        console.log('✅ Saved chat data to localStorage');
      } catch (error) {
        console.error('❌ Error saving messages to storage:', error);
      }
    },

    // Load messages from local storage on app initialization
    loadMessagesFromStorage() {
      try {
        const authStore = useAuthStore();
        if (!authStore.isAuthenticated || !authStore.user?.id) {
          console.log('⚠️ Cannot load messages from storage: Not authenticated');
          return;
        }
        
        // Get deleted chat IDs to filter them out - no longer needed
        const deletedChatIds = this.getDeletedChatIds();
        console.log(`🗑️ Found ${deletedChatIds.length} deleted chat IDs (no longer filtering them out)`);
        
        const userId = authStore.user.id;
        const messagesKey = `nexus_messages_${userId}`;
        const activeChatsKey = `nexus_activeChats_${userId}`;
        const unreadKey = `nexus_unreadMessages_${userId}`;
        
        // Load messages
        const savedMessages = localStorage.getItem(messagesKey);
        if (savedMessages) {
          try {
            const parsed = JSON.parse(savedMessages);
            
            // No longer filtering out messages for deleted chats
            this.messages = parsed;
            console.log('✅ Loaded messages from localStorage');
          } catch (err) {
            console.error('❌ Error parsing saved messages:', err);
            this.messages = {};
          }
        }
        
        // Load active chats
        const savedChats = localStorage.getItem(activeChatsKey);
        if (savedChats) {
          try {
            const parsed = JSON.parse(savedChats);
            
            // No longer filtering out deleted chats
            this.activeChats = parsed;
            console.log('✅ Loaded active chats from localStorage');
          } catch (err) {
            console.error('❌ Error parsing saved active chats:', err);
            this.activeChats = [];
          }
        }
        
        // Load unread messages count
        const savedUnread = localStorage.getItem(unreadKey);
        if (savedUnread) {
          try {
            const parsed = JSON.parse(savedUnread);
            
            // No longer filtering out unread counts for deleted chats
            this.unreadMessages = parsed;
            console.log('✅ Loaded unread message counts from localStorage');
          } catch (err) {
            console.error('❌ Error parsing saved unread message counts:', err);
            this.unreadMessages = {};
          }
        }
      } catch (error) {
        console.error('❌ Error loading messages from storage:', error);
        // Continue with empty state
        this.messages = {};
        this.activeChats = [];
        this.unreadMessages = {};
      }
    },

    // Initialize chat when user logs in or app loads
    async initializeChat(): Promise<boolean | undefined> {
      try {
        if (this.isConnecting) {
          console.log('🔄 Chat already initializing, waiting...');
          return;
        }
        
        // First check if we need to repair any corrupted localStorage data
        this.repairLocalStorage();
        
        if (!this.connection) {
          this.isConnecting = true;
          console.log('🔄 Initializing chat...');
          
          try {
            await this.startConnection();
            
            // Load messages from localStorage first for quick display
            this.loadMessagesFromStorage();
            
            // Then load latest from server
            if (this.isConnected) {
              await this.loadActiveChats();
            }
            
            console.log('✅ Chat initialized successfully');
            return this.isConnected;
          } catch (error) {
            console.error('❌ Error initializing chat:', error);
            throw error;
          } finally {
            this.isConnecting = false;
          }
        } else if (this.isConnected) {
          console.log('✅ Chat already initialized');
          return true;
        } else {
          console.log('🔄 Connection exists but not connected, restarting...');
          await this.stopConnection();
          return this.initializeChat();
        }
      } catch (error) {
        console.error('❌ Error in initializeChat:', error);
        this.isConnecting = false;
        throw error;
      }
    },
    
    // New function to repair localStorage
    repairLocalStorage() {
      try {
        const authStore = useAuthStore();
        if (!authStore.isAuthenticated || !authStore.user?.id) {
          return;
        }
        
        const userId = authStore.user.id;
        
        // Check and repair deleted chats
        const deletedChatsKey = `nexus_deleted_chats_${userId}`;
        try {
          const rawDeletedChats = localStorage.getItem(deletedChatsKey);
          if (rawDeletedChats) {
            const deletedChats = JSON.parse(rawDeletedChats);
            if (!Array.isArray(deletedChats)) {
              console.log('🔧 Repairing corrupted deleted chats data');
              localStorage.setItem(deletedChatsKey, JSON.stringify([]));
            }
          }
        } catch (e) {
          console.error('❌ Error parsing deleted chats, resetting:', e);
          localStorage.setItem(deletedChatsKey, JSON.stringify([]));
        }
        
        // Check and repair cleared chats
        const clearedChatsKey = `nexus_cleared_chats_${userId}`;
        try {
          const rawClearedChats = localStorage.getItem(clearedChatsKey);
          if (rawClearedChats) {
            const clearedChats = JSON.parse(rawClearedChats);
            if (!Array.isArray(clearedChats)) {
              console.log('🔧 Repairing corrupted cleared chats data');
              localStorage.setItem(clearedChatsKey, JSON.stringify([]));
            }
          }
        } catch (e) {
          console.error('❌ Error parsing cleared chats, resetting:', e);
          localStorage.setItem(clearedChatsKey, JSON.stringify([]));
        }
        
        // TEMPORARY FIX: Remove the problematic chat ID from deleted chats
        try {
          const problematicId = 'b85dfd74-ed2f-4a0b-838c-a56685316064';
          const rawDeletedChats = localStorage.getItem(deletedChatsKey);
          if (rawDeletedChats) {
            const deletedChats = JSON.parse(rawDeletedChats);
            if (Array.isArray(deletedChats) && deletedChats.includes(problematicId)) {
              console.log(`🔧 Removing problematic chat ID from deleted chats: ${problematicId}`);
              const updatedChats = deletedChats.filter(id => id !== problematicId);
              localStorage.setItem(deletedChatsKey, JSON.stringify(updatedChats));
            }
          }
        } catch (e) {
          console.error('❌ Error removing problematic chat ID:', e);
        }
      } catch (error) {
        console.error('❌ Error repairing localStorage:', error);
      }
    },
    
    // Function to clear all deleted chats data and reset
    clearDeletedChatsData() {
      try {
        const authStore = useAuthStore();
        if (!authStore.isAuthenticated || !authStore.user?.id) {
          console.log('⚠️ Cannot clear deleted chats: user not authenticated');
          return false;
        }
        
        const userId = authStore.user.id;
        const deletedChatsKey = `nexus_deleted_chats_${userId}`;
        const clearedChatsKey = `nexus_cleared_chats_${userId}`;
        
        // Clear both localStorage keys
        localStorage.setItem(deletedChatsKey, JSON.stringify([]));
        localStorage.setItem(clearedChatsKey, JSON.stringify([]));
        
        console.log('🧹 Cleared all deleted and cleared chats data from localStorage');
        return true;
      } catch (error) {
        console.error('❌ Error clearing deleted chats data:', error);
        return false;
      }
    },

    // Helper method to detect duplicate messages
    _isDuplicateMessage(message: ChatMessage): boolean {
      // Check fingerprint list for exact duplicates
      const messageFingerprint = `${message.id}-${message.senderId}-${message.timestamp}-${message.productId || ''}`;
      if (this.recentMessageIds.includes(messageFingerprint)) {
        console.log('🔍 Detected duplicate by fingerprint:', messageFingerprint);
        return true;
      }
      
      // Add to fingerprint list
      this.recentMessageIds.push(messageFingerprint);
      
      // Keep fingerprint list from growing too large
      if (this.recentMessageIds.length > 100) {
        this.recentMessageIds = this.recentMessageIds.slice(-100);
      }
      
      // If message has a chat in our storage, check if it already exists there
      const chatId = this._getChatIdForMessage(message);
      if (this.messages[chatId]) {
        // Check by ID (exact duplicate)
        if (this.messages[chatId].some(m => m.id === message.id)) {
          console.log('🔍 Detected duplicate by ID in existing messages array:', message.id);
          return true;
        }
        
        // For any messages (not just from current user), check for timing/content similarity
        // This helps prevent server echoes from appearing as duplicate messages
        const authStore = useAuthStore();
        
        // Check for similar content within a short time window (200ms), regardless of sender
        // This catches the echo effect when server sends back confirmation of our message
        const similarMessages = this.messages[chatId].filter(m => 
          m.message === message.message && 
          (
            // Check if it's an echo of a message we just sent
            (m.senderId === authStore.user?.id && message.senderId === authStore.user?.id) ||
            // Check if it's a very recent message with identical content (regardless of sender)
            Math.abs(new Date(m.timestamp).getTime() - new Date(message.timestamp).getTime()) < 3000
          ) &&
          m.productId === message.productId // Consider product context
        );
        
        if (similarMessages.length > 0) {
          console.log('🔍 Detected duplicate by content and timing similarity:', {
            message: message.message,
            similarMessages: similarMessages.length
          });
          return true;
        }
      }
      
      return false;
    },

    // Helper to determine which chat ID a message belongs to using consistent rules
    _getChatIdForMessage(message: ChatMessage): string {
      const authStore = useAuthStore();
      const currentUserId = authStore.user?.id;
      
      const isCurrentUserSender = message.senderId === currentUserId;
      const isCurrentUserReceiver = message.receiverId === currentUserId;
      
      // Use the same chat ID resolution logic as handleReceiveMessage
      if (isCurrentUserSender) {
        // If current user sent this message, use the receiver (client) ID
        return message.receiverId;
      } else if (isCurrentUserReceiver) {
        // If current user received this message, use the sender ID
        return message.senderId;
      } else {
        // This case means another admin is observing - force chatId to receiverId (client)
        return message.receiverId;
      }
    },

    async handleReceiveMessage(message: any) {
      try {
        const authStore = useAuthStore();
        const currentUserId = authStore.user?.id;
        const toast = useToast();
        
        // Define UUID pattern for consistent matching
        const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
        
        console.log('📨 Processing message:', message);
        
        if (!message || !message.id || !message.senderId || !message.receiverId) {
          console.error('❌ Invalid message format received:', message);
          return;
        }

        // Validate message ID format
        if (!uuidPattern.test(message.id)) {
          console.error('❌ Invalid message ID format:', message.id);
          return;
        }

        if (!authStore.user) {
          console.error('❌ No authenticated user found while processing message');
          return;
        }

        // Enhanced chat ID resolution logic to handle all admin scenarios
        const isCurrentUserSender = message.senderId === currentUserId;
        const isCurrentUserReceiver = message.receiverId === currentUserId;
        
        let chatId = '';
        if (isCurrentUserSender) {
          chatId = message.receiverId;
        } else if (isCurrentUserReceiver) {
          chatId = message.senderId;
        } else {
          // This is the key fix:
          chatId = message.senderRole === 'Client' ? message.senderId : message.receiverId;
        }
        

        // Normalize the chat ID
        const normalizedChatId = chatId.trim();

        // Initialize messages array if needed
        if (!this.messages[normalizedChatId]) {
          this.messages = {
            ...this.messages,
            [normalizedChatId]: []
          };
        }

        // Enhanced duplicate detection with stronger checks
        if (this.messages[normalizedChatId]) {
          const duplicate = this.messages[normalizedChatId].some((m) =>
            m.id === message.id ||
            (
              m.message === message.message &&
              m.senderId === message.senderId &&
              Math.abs(new Date(m.timestamp).getTime() - new Date(message.timestamp).getTime()) < 3000
            )
          );
          if (duplicate) {
            console.log(`⚠️ Skipping duplicate message on reconnect: ${message.id}`);
            return;
          }
        }

        // Make sure admin users are loaded for proper name resolution
        if (this.adminUsers.length === 0) {
          await this.loadAdminUsers();
        }
        
        // Resolve sender name with enhanced fallback chain
        let enhancedMessage = { ...message };
        let senderName = message.senderName || message.sender?.fullName || 'Unknown';
        
        // Use the same client/admin distinction as loadChatHistory
        if (message.senderRole === 'Client' || (!message.senderRole && !message.sender?.role && message.senderId !== authStore.user?.id)) {
          // For clients, use their name or default to 'Client'
          senderName = senderName || 'Client';
          console.log(`👤 Using client name in real-time message: ${senderName}`);
        } else if (message.senderRole === 'Admin' || message.senderRole === 'SuperAdmin' || 
                  message.sender?.role === 'Admin' || message.sender?.role === 'SuperAdmin') {
          // For admin messages, use enhanced fallback chain
          if (!senderName || senderName === 'Unknown') {
            // Try to find the admin in our admins list
            const adminInfo = this.adminUsers.find(admin => admin.id === message.senderId);
            if (adminInfo) {
              // Use any available admin identifier in order of preference
              senderName = adminInfo.fullName || adminInfo.username || adminInfo.email || 'Admin';
              console.log(`👤 Using admin name for real-time message: ${senderName}`);
            } else if (message.senderId && message.senderId.includes('@')) {
              // If admin not found but ID is an email, extract a name from it
              const emailName = message.senderId.split('@')[0];
              senderName = emailName
                .split(/[._-]/)
                .map((part: string) => part.charAt(0).toUpperCase() + part.slice(1))
                .join(' ');
              console.log(`📧 Extracted name from email for real-time message: ${senderName}`);
            } else {
              // Last resort
              senderName = 'Admin';
            }
          }
        }
        
        enhancedMessage.senderName = senderName;
        
        // Add message to chat
        this.messages = {
          ...this.messages,
          [normalizedChatId]: [
            ...this.messages[normalizedChatId],
            {
              ...enhancedMessage,
              isDelivered: enhancedMessage.receiverId === currentUserId ? true : enhancedMessage.isDelivered,
              isSeen: enhancedMessage.receiverId === currentUserId && this.currentChat === normalizedChatId
            }
          ].sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
        };

        // Update unread count
        if (message.senderId !== currentUserId && !message.isSeen) {
          this.unreadMessages = {
            ...this.unreadMessages,
            [normalizedChatId]: (this.unreadMessages[normalizedChatId] || 0) + 1
          };
        }

        // Immediately mark message as delivered if we're the receiver
        if (message.receiverId === currentUserId && !message.isDelivered) {
          try {
            console.log(`📤 Marking message ${message.id} as delivered`);
            await this.connection?.invoke('MarkMessageAsDelivered', message.id);
            console.log(`✅ Message ${message.id} marked as delivered`);
            
            // Update local message state
            this.handleMessageDelivered(message.id, new Date().toISOString());
          } catch (error) {
            console.error(`❌ Failed to mark message as delivered:`, error);
          }
        }
        
        // Mark as seen if it's the current chat and we're looking at it
        if (this.currentChat && 
            (this.currentChat === message.senderId || this.currentChat === message.receiverId) &&
            message.receiverId === currentUserId && 
            !message.isSeen) {
          try {
            console.log(`📤 Marking message ${message.id} as seen`);
            await this.connection?.invoke('MarkMessageAsSeen', message.id);
            console.log(`✅ Message ${message.id} marked as seen`);
            
            // Update local message state
            this.handleMessageSeen(message.id, new Date().toISOString());
          } catch (error) {
            console.error(`❌ Failed to mark message as seen:`, error);
          }
        }

        // Enhanced chat matching logic
        let activeChatIndex = -1;
        let bestMatchScore = 0;
        
        // First, try to find an exact match
        activeChatIndex = this.activeChats.findIndex(chat => 
          chat.clientId === normalizedChatId ||
          chat.clientId.trim() === normalizedChatId
        );
        
        // If no exact match, try advanced matching
        if (activeChatIndex < 0) {
          console.log(`🔍 No exact match for chat ID: ${normalizedChatId}, trying advanced matching...`);
          
          this.activeChats.forEach((chat, index) => {
            let score = 0;
            const normalizedExistingId = chat.clientId.trim();
            
            // Check for UUID format
            const existingUuid = normalizedExistingId.match(uuidPattern)?.[0];
            const newUuid = normalizedChatId.match(uuidPattern)?.[0];
            
            // If both IDs contain UUIDs and they match
            if (existingUuid && newUuid && existingUuid === newUuid) {
              score += 10;
            }
            
            // If one ID contains the other
            if (normalizedExistingId.includes(normalizedChatId) || normalizedChatId.includes(normalizedExistingId)) {
              score += 5;
            }
            
            // If the score is better than the current best match
            if (score > bestMatchScore) {
              bestMatchScore = score;
              activeChatIndex = index;
            }
          });
        }
        
        // If we found a match, update the active chat
        if (activeChatIndex >= 0) {
          console.log(`✅ Found matching active chat: ${this.activeChats[activeChatIndex].clientName}`);
          
          // Update the last message and time
          this.activeChats[activeChatIndex] = {
            ...this.activeChats[activeChatIndex],
            lastMessage: message.message,
            lastMessageTime: message.timestamp,
            unreadCount: message.senderId !== currentUserId && !message.isSeen ? 
              (this.activeChats[activeChatIndex].unreadCount || 0) + 1 : 
              this.activeChats[activeChatIndex].unreadCount || 0
          };
          
          // Move this chat to the top of the list
          const chat = this.activeChats.splice(activeChatIndex, 1)[0];
          this.activeChats.unshift(chat);
        } else {
          // If no match found, create a new active chat
          console.log(`🆕 Creating new active chat for: ${normalizedChatId}`);
          
          // Get the other user's name
          let otherUserName = "Unknown User";
          
          // If we're the sender, use the receiver's name
          if (message.senderId === currentUserId) {
            // Try to get the receiver's name from the message
            if (message.receiverName) {
              otherUserName = message.receiverName;
            } else {
              // Try to find the enterprise name
              const entrepriseStore = useEntrepriseStore();
              const entreprise = entrepriseStore.entreprises.find(e => e.id === message.receiverId);
              if (entreprise) {
                otherUserName = entreprise.name;
              }
            }
          } 
          // If we're the receiver, use the sender's name
          else {
            // Try to get the sender's name from the message
            if (message.senderName) {
              otherUserName = message.senderName;
            } else {
              // Try to find the admin name
              const adminUser = this.adminUsers.find(a => a.id === message.senderId);
              if (adminUser && adminUser.fullName) {
                otherUserName = adminUser.fullName;
              }
            }
          }
          
          // Add the new chat to the active chats list
          this.activeChats.unshift({
            clientId: normalizedChatId,
            clientName: otherUserName,
            lastMessage: message.message,
            lastMessageTime: message.timestamp,
            unreadCount: message.senderId !== currentUserId && !message.isSeen ? 1 : 0,
            productId: message.productId,
            productName: message.productName,
            productSlug: message.productSlug
          });
        }
        
        // Save messages to storage
        this.saveMessagesToStorage();
        
        // Scroll to bottom if this is the current chat
        if (this.currentChat === normalizedChatId) {
          this.scrollToBottom();
        }
      } catch (error) {
        console.error('❌ Error handling received message:', error);
      }
    },

    // Handle message delivered event from server
    handleMessageDelivered(messageId: string, deliveredAt: string) {
      console.log('🔍 handleMessageDelivered called for message:', messageId, 'at time:', deliveredAt);
      
      let messageUpdated = false;
      
      Object.keys(this.messages).forEach(chatId => {
        const messages = this.messages[chatId];
        const messageIndex = messages.findIndex(m => m.id === messageId);
        
        if (messageIndex !== -1) {
          console.log('✅ Found message to update:', messages[messageIndex]);
          
          // Create a new message object with updated delivered status
          const updatedMessage = { 
            ...messages[messageIndex], 
            isDelivered: true, 
            deliveredAt: deliveredAt || new Date().toISOString()
          };
          
          console.log('📝 Updated message object:', updatedMessage);
          
          // Create a new array with the updated message
          this.messages[chatId] = [
            ...messages.slice(0, messageIndex),
            updatedMessage,
            ...messages.slice(messageIndex + 1)
          ];
          
          messageUpdated = true;
        }
      });
      
      // Force reactivity update by creating a new object reference
      if (messageUpdated) {
        // Create a completely new messages object to ensure Vue reactivity
        const newMessages = { ...this.messages };
        Object.keys(newMessages).forEach(chatId => {
          newMessages[chatId] = [...newMessages[chatId]];
        });
        this.messages = newMessages;
        console.log('🔄 Message state updated successfully with forced reactivity');
      } else {
        console.warn('⚠️ Message not found in any chat for delivered update:', messageId);
      }
      
      this.saveMessagesToStorage();
    },

    // Handle message seen event from server
    handleMessageSeen(messageId: string, seenAt: string) {
      console.log('🔍 handleMessageSeen called for message:', messageId, 'at time:', seenAt);
      
      let messageUpdated = false;
      
      Object.keys(this.messages).forEach(chatId => {
        const messages = this.messages[chatId];
        const messageIndex = messages.findIndex(m => m.id === messageId);
        
        if (messageIndex !== -1) {
          console.log('✅ Found message to update:', messages[messageIndex]);
          
          // Create a new message object with updated seen status
          const updatedMessage = { 
            ...messages[messageIndex], 
            isSeen: true,
            isDelivered: true, // Ensure delivered is also set when seen
            seenAt: seenAt || new Date().toISOString()
          };
     
          console.log('📝 Updated message object:', updatedMessage);
          
          // Create a new array with the updated message
          this.messages[chatId] = [
            ...messages.slice(0, messageIndex),
            updatedMessage,
            ...messages.slice(messageIndex + 1)
          ];
          
          messageUpdated = true;
        }
      });
      
      // Force reactivity update by creating a new object reference
      if (messageUpdated) {
        // Create a completely new messages object to ensure Vue reactivity
        const newMessages = { ...this.messages };
        Object.keys(newMessages).forEach(chatId => {
          newMessages[chatId] = [...newMessages[chatId]];
        });
        this.messages = newMessages;
        console.log('🔄 Message state updated successfully with forced reactivity');
      } else {
        console.warn('⚠️ Message not found in any chat for seen update:', messageId);
      }
      
      this.saveMessagesToStorage();
    },

    // Mark all messages in a conversation as seen
    async markAllAsSeen(chatId: string) {
      // Reset unread count for this chat
      if (this.unreadMessages[chatId]) {
        this.unreadMessages = {
          ...this.unreadMessages,
          [chatId]: 0
        };
      }
      if (!this.messages[chatId]) return;
      
      const authStore = useAuthStore();
      const currentUserId = authStore.user?.id;
      
      if (!currentUserId) {
        console.warn('⚠️ Cannot mark messages as seen: User not authenticated');
        return;
      }
      
      // Get all unread messages in the conversation that were sent to the current user
      const unreadMessages = this.messages[chatId].filter(
        m => !m.isSeen && m.receiverId === currentUserId
      );
      
      if (unreadMessages.length === 0) {
        console.log(`ℹ️ No unread messages to mark as seen for chat ${chatId}`);
        return;
      }
      
      console.log(`📝 Marking ${unreadMessages.length} messages as seen for chat ${chatId}`);
      
      // Mark each message as seen
      for (const message of unreadMessages) {
        try {
          await this.markMessageAsSeen(message.id);
        } catch (error) {
          console.error(`❌ Error marking message ${message.id} as seen:`, error);
        }
      }
      
      // Reset unread count for this chat
      this.unreadMessages[chatId] = 0;
      
      // Update active chat unread count
      const activeChatIndex = this.activeChats.findIndex(chat => chat.clientId === chatId);
      if (activeChatIndex >= 0) {
        this.activeChats[activeChatIndex].unreadCount = 0;
      }
      
      this.saveMessagesToStorage();
    },

    // Delete a chat conversation
    async deleteChat(chatId: string) {
      try {
        if (!this.isConnected || !chatId) {
          console.log('⚠️ Cannot delete chat: Not connected or no chat ID provided');
          return;
        }
        
        console.log('🗑️ Attempting to delete chat:', chatId);
        
        // Reset current chat if we're deleting the active chat
        if (this.currentChat === chatId) {
          this.setCurrentChat(null);
        }
        
        // Remove from active chats
        this.activeChats = this.activeChats.filter(chat => chat.clientId !== chatId);
        
        // Clear messages
        delete this.messages[chatId];
        delete this.unreadMessages[chatId];
        
        // Save updated state to persistent storage
        this.saveMessagesToStorage();
        
        // Store the deleted chat ID to avoid loading it again
        this.storeDeletedChatId(chatId);
        
        // Try to notify the server with multiple attempts
        let notificationSuccessful = false;
        const maxAttempts = 3;
        
        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
          try {
            if (this.connection?.state === HubConnectionState.Connected) {
              await this.connection.invoke('DeleteChat', chatId);
              console.log(`✅ Chat deleted notification sent to server (attempt ${attempt})`);
              notificationSuccessful = true;
              break;
            } else {
              console.log(`⚠️ Connection not available for server notification (attempt ${attempt})`);
              
              // Try to reconnect for subsequent attempts
              if (attempt < maxAttempts) {
                console.log('🔄 Attempting to reconnect before retry...');
                await this.startConnection();
                await new Promise(resolve => setTimeout(resolve, 1000)); // Wait before retry
              }
            }
          } catch (notifyError) {
            console.error(`❌ Error notifying server about chat deletion (attempt ${attempt}):`, notifyError);
            if (attempt < maxAttempts) {
              await new Promise(resolve => setTimeout(resolve, 1000)); // Wait before retry
            }
          }
        }
        
        if (!notificationSuccessful) {
          console.warn('⚠️ Failed to notify server about chat deletion after multiple attempts');
          console.log('⚠️ Chat was deleted locally but server might not be updated');
        }
        
        return true;
      } catch (error) {
        console.error('❌ Error deleting chat:', error);
        throw error;
      }
    },
    
    // Clear all messages in a conversation but keep the chat
    async clearConversation(chatId: string) {
      try {
        if (!chatId) {
          console.log('⚠️ Cannot clear conversation: No chat ID provided');
          return false;
        }
        
        console.log('🗑️ Clearing all messages for chat:', chatId);
        
        // Clear messages but keep the chat active
        const messageCount = this.messages[chatId]?.length || 0;
        if (this.messages[chatId]) {
          console.log(`📊 Found ${messageCount} messages to clear in this conversation`);
          this.messages[chatId] = [];
        }
        
        // Reset unread count
        if (this.unreadMessages[chatId]) {
          this.unreadMessages[chatId] = 0;
        }
        
        // Update last message in active chats
        const chatIndex = this.activeChats.findIndex(chat => chat.clientId === chatId);
        if (chatIndex >= 0) {
          this.activeChats[chatIndex] = {
            ...this.activeChats[chatIndex],
            lastMessage: 'No messages',
            unreadCount: 0
          };
        }
        
        // Store the cleared chat ID in localStorage to prevent reloading
        this.storeClearedChatId(chatId);
        
        // Save updated state to persistent storage
        this.saveMessagesToStorage();
        
        // Attempt to mark messages as deleted on the server
        try {
          if (this.connection?.state === HubConnectionState.Connected) {
            console.log('🔄 Marking messages as deleted on server for chat:', chatId);
            await this.connection.invoke('MarkConversationAsDeleted', chatId);
            // Success message will be shown by the handleConversationDeletionStatus handler
            // when the server responds with the actual result
          } else {
            console.log('⚠️ Not connected to server, messages will be marked as deleted on next connection');
          }
        } catch (error) {
          console.error('❌ Error marking messages as deleted on server:', error);
          console.log('⚠️ Messages were cleared locally but NOT marked as deleted on server');
          console.log('⚠️ They may reappear on refresh if the server connection is restored');
          // Continue anyway - we've already cleared messages locally
        }
        
        return true;
      } catch (error) {
        console.error('❌ Error clearing conversation:', error);
        return false;
      }
    },

    // Store cleared chat ID in localStorage to prevent reloading messages
    storeClearedChatId(chatId: string) {
      try {
        // Get current user
        const authStore = useAuthStore();
        if (!authStore.isAuthenticated || !authStore.user?.id) {
          return;
        }
        
        const userId = authStore.user.id;
        const storageKey = `nexus_cleared_chats_${userId}`;
        
        // Get cleared chats from localStorage
        const clearedChats = JSON.parse(localStorage.getItem(storageKey) || '[]');
        
        // Add the chat ID if not already in the list
        if (!clearedChats.includes(chatId)) {
          clearedChats.push(chatId);
          localStorage.setItem(storageKey, JSON.stringify(clearedChats));
          console.log(`🗑️ Added ${chatId} to cleared chats list in localStorage`);
        }
        
        // Also store the timestamp of when the chat was cleared
        const timestampKey = `nexus_cleared_timestamp_${userId}_${chatId}`;
        localStorage.setItem(timestampKey, new Date().toISOString());
      } catch (error) {
        console.error('❌ Error storing cleared chat ID:', error);
      }
    },
    
    // Check if a chat has been cleared by the user
    isChatCleared(chatId: string): boolean {
      try {
        const authStore = useAuthStore();
        if (!authStore.isAuthenticated || !authStore.user?.id) {
          return false;
        }
        
        const userId = authStore.user.id;
        const storageKey = `nexus_cleared_chats_${userId}`;
        
        // Get cleared chats from localStorage
        const clearedChats = JSON.parse(localStorage.getItem(storageKey) || '[]');
        
        return clearedChats.includes(chatId);
      } catch (error) {
        console.error('❌ Error checking if chat is cleared:', error);
        return false;
      }
    },

    storeDeletedChatId(chatId: string) {
      try {
        // Get current user
        const authStore = useAuthStore();
        if (!authStore.isAuthenticated || !authStore.user?.id) {
          return;
        }
        
        // Get existing deleted chats from local storage
        const userId = authStore.user.id;
        const storageKey = `nexus_deleted_chats_${userId}`;
        const existingDeletedChats = JSON.parse(localStorage.getItem(storageKey) || '[]');
        
        // Add the new chat ID if it's not already in the list
        if (!existingDeletedChats.includes(chatId)) {
          existingDeletedChats.push(chatId);
          localStorage.setItem(storageKey, JSON.stringify(existingDeletedChats));
          console.log(`🗑️ Added ${chatId} to deleted chats list in local storage`);
        }
      } catch (error) {
        console.error('❌ Error storing deleted chat ID:', error);
      }
    },
    
    // Get deleted chat IDs from local storage
    getDeletedChatIds(): string[] {
      try {
        // Get current user
        const authStore = useAuthStore();
        if (!authStore.isAuthenticated || !authStore.user?.id) {
          console.log('⚠️ User not authenticated, no deleted chats to filter');
          return [];
        }
        
        // Remove this special case for admin users to ensure deleted chats stay deleted
        // const userRole = authStore.user?.role || '';
        // const isAdmin = userRole.includes('Admin') || 
        //                userRole.includes('SuperAdmin') || 
        //                userRole.includes('EntrepriseAdmin');
        
        // if (isAdmin) {
        //   console.log('👑 Admin user detected - not filtering out deleted chats');
        //   return []; // Return empty array so no chats are filtered out
        // }
        
        // Add a temporary fix for users who might have corrupted localStorage data
        // Clear any potential issues with the localStorage key
        const userId = authStore.user.id;
        const storageKey = `nexus_deleted_chats_${userId}`;
        let deletedChats: string[] = [];
        
        try {
          const rawData = localStorage.getItem(storageKey);
          console.log(`🔍 Raw deleted chats data: ${rawData}`);
          
          if (rawData) {
            deletedChats = JSON.parse(rawData);
            
            // Validate data structure
            if (!Array.isArray(deletedChats)) {
              console.error('❌ Deleted chats is not an array, resetting');
              deletedChats = [];
              localStorage.setItem(storageKey, JSON.stringify([]));
            }
          }
        } catch (parseError) {
          console.error('❌ Error parsing deleted chats, resetting data:', parseError);
          localStorage.setItem(storageKey, JSON.stringify([]));
          deletedChats = [];
        }
        
        // DEBUG: Log each deleted chat ID to make debugging easier
        console.log(`💾 Retrieved ${deletedChats.length} deleted chat IDs for user ${userId}:`);
        deletedChats.forEach((id, index) => {
          console.log(`   ${index + 1}. ${id}`);
        });
        
        // TEMPORARY FIX: Check for the specific problematic ID mentioned in the error logs
        const problematicId = 'b85dfd74-ed2f-4a0b-838c-a56685316064';
        if (deletedChats.includes(problematicId)) {
          console.log(`🚨 Found problematic ID in deleted chats: ${problematicId}, removing it`);
          deletedChats = deletedChats.filter(id => id !== problematicId);
          localStorage.setItem(storageKey, JSON.stringify(deletedChats));
        }
        
        return deletedChats;
      } catch (error) {
        console.error('❌ Error getting deleted chat IDs:', error);
        return [];
      }
    },
    
    scrollToBottom() {
      setTimeout(() => {
        // Try to find the chat container - check multiple possible IDs
        const chatContainers = [
          document.getElementById('chat-messages'),
          document.getElementById('admin-chat-messages'),
          document.querySelector('.messages-container')
        ].filter(Boolean);
        
        // Scroll each found container to the bottom
        chatContainers.forEach(container => {
          if (container) {
            container.scrollTop = container.scrollHeight;
            console.log(`📜 Scrolled container ${container.id || 'unknown'} to bottom`);
          }
        });
        
        // If no containers found by ID, try to find by class or data attribute
        if (chatContainers.length === 0) {
          console.log('⚠️ No chat containers found by ID, trying alternative selectors');
          const alternativeContainers = document.querySelectorAll('.overflow-y-auto');
          alternativeContainers.forEach(container => {
            if (container instanceof HTMLElement) {
              container.scrollTop = container.scrollHeight;
            }
          });
        }
      }, 100);
    },

    // Update markMessageAsSeen to include better logging
    async markMessageAsSeen(messageId: string) {
      try {
        const authStore = useAuthStore();
        if (!authStore.user?.id) {
          console.warn('⚠️ Cannot mark message as seen: User not authenticated');
          return;
        }
        
        // Check if we've already marked this message as seen recently
        if (this.recentMessageIds.includes(messageId)) {
          console.log(`ℹ️ Message ${messageId} was recently marked as seen, skipping`);
          return;
        }
        
        // Find the message in our local state
        let messageFound = false;
        let message: ChatMessage | null = null;
        let messageReceiverId = '';
        
        // Check all chat messages
        for (const chatMessages of Object.values(this.messages)) {
          const foundMessage = chatMessages.find(m => m.id === messageId);
          if (foundMessage) {
            messageFound = true;
            message = foundMessage;
            messageReceiverId = foundMessage.receiverId;
            break;
          }
        }

        if (!messageFound || !message) {
          console.warn(`⚠️ Message ${messageId} not found in local state`);
          return;
        }

        // Log the current user ID and message receiver ID for debugging
        console.log(`🔍 Current user ID: ${authStore.user.id}, Message receiver ID: ${messageReceiverId}`);
        
        // Check if the current user is the receiver of the message
        if (messageReceiverId !== authStore.user.id) {
          console.warn(`⚠️ Not authorized to mark message as seen. Current user: ${authStore.user.id}, Receiver: ${messageReceiverId}`);
          return;
        }

        // Only invoke if we have a connection
        if (!this.connection) {
          console.warn('⚠️ No connection available to mark message as seen');
          return;
        }

        console.log('📤 Invoking MarkMessageAsSeen on server:', messageId);
        await this.connection.invoke('MarkMessageAsSeen', messageId);
        console.log('✅ Successfully invoked MarkMessageAsSeen');
        
        // Add to recent message IDs to prevent duplicate calls
        this.recentMessageIds.push(messageId);
        
        // Limit the size of recentMessageIds to prevent memory issues
        if (this.recentMessageIds.length > 100) {
          this.recentMessageIds = this.recentMessageIds.slice(-100);
        }
        
        // Update local message state immediately for better UX
        // This will be confirmed by the server event later
        this.handleMessageSeen(messageId, new Date().toISOString());
        
        // Note: The server will send a MessageSeen event that will update the state again
      } catch (error) {
        console.error('❌ Error marking message as seen:', error);
      }
    },

    // Remove cleared chat flag
    removeClearedChatFlag(chatId: string) {
      try {
        // Get current user
        const authStore = useAuthStore();
        if (!authStore.isAuthenticated || !authStore.user?.id) {
          return;
        }
        
        const userId = authStore.user.id;
        const storageKey = `nexus_cleared_chats_${userId}`;
        
        // Get cleared chats from localStorage
        const clearedChats = JSON.parse(localStorage.getItem(storageKey) || '[]');
        
        // Remove the chat ID from the list
        const updatedClearedChats = clearedChats.filter((id: string) => id !== chatId);
        
        localStorage.setItem(storageKey, JSON.stringify(updatedClearedChats));
        console.log(`🗑️ Removed ${chatId} from cleared chats list in localStorage`);
      } catch (error) {
        console.error('❌ Error removing cleared chat flag:', error);
      }
    },

    // Handle chat deleted event from server
    handleChatDeleted(chatId: string) {
      console.log('🗑️ handleChatDeleted called for chat:', chatId);
      
      // Remove from active chats
      this.activeChats = this.activeChats.filter(chat => chat.clientId !== chatId);
      
      // Clear messages
      delete this.messages[chatId];
      delete this.unreadMessages[chatId];
      
      // Save updated state to persistent storage
      this.saveMessagesToStorage();
    },

    // Handle conversation marked as deleted event from server
    handleConversationMarkedAsDeleted(userId: string) {
      console.log(`ℹ️ User ${userId} has marked your conversation as deleted`);
      // The actual clearing of messages will happen upon next page load
      // since the messages are now marked as IsDeleted=true on the server
    },

    // Handle conversation deletion status event from server
    handleConversationDeletionStatus(chatId: string, success: boolean, count: number, message: string) {
      console.log(`📊 Server response for deleting chat ${chatId}: success=${success}, count=${count}, message="${message}"`);
      
      if (success) {
        if (count > 0) {
          console.log(`✅ Successfully marked ${count} messages as deleted (isDeleted=true) in chat ${chatId}`);
          console.log(`ℹ️ Next time chat history is loaded, these messages will be filtered out`);
        } else {
          console.log(`ℹ️ No messages needed to be deleted in chat ${chatId} (${message})`);
          if (message.includes("already marked")) {
            console.log(`ℹ️ All messages in this conversation were already marked as deleted`);
          }
        }
      } else {
        console.warn(`⚠️ Server could not process deletion: ${message}`);
        console.warn(`⚠️ Messages are still cleared locally but may reappear on refresh`);
      }
    },

    async refreshConnection(): Promise<void> {
      try {
        console.log('🔄 Manually refreshing chat connection...');
        
        // First, try to update auth information
        const authStore = useAuthStore();
        await authStore.fetchUserData();
        
        // Then restart the connection
        if (this.connection) {
          await this.stopConnection();
          // Small delay to ensure clean disconnect
          await new Promise(resolve => setTimeout(resolve, 1000));
        }
        
        await this.startConnection();
        console.log('✅ Chat connection refreshed successfully');
        
        return;
      } catch (error) {
        console.error('❌ Failed to refresh chat connection:', error);
        throw error;
      }
    },

    // Method to manually set the selected enterprise for the chat
    setSelectedEnterprise(enterpriseId: string) {
      // Check if we have a valid connection
      if (this.connection && this.isConnected) {
        console.log('🔄 Setting selected enterprise:', enterpriseId);
        
        // Update the current chat ID
        this.currentChat = enterpriseId;
        
        // Load messages for this enterprise if needed
        this.loadChatHistory(enterpriseId);
      } else {
        console.warn('⚠️ Cannot set selected enterprise - chat not connected');
      }
    },
    
    // Method to manually open or close the chat
    setChatOpen(open: boolean) {
      // This action will be handled by components that use this store
      // We just log the action for debugging
      console.log(`🔄 Chat open state set to: ${open}`);
    }
  }
}); 