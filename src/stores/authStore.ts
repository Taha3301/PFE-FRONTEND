import { defineStore } from "pinia";
import { authApi, setApiKey, api } from "@/services/api";

// ✅ Define User Type
interface User {
  id: string;
  fullName: string;
  email: string;
  role: string;
  entrepriseId?: string | null; // ✅ Ensure entrepriseId is nullable
  isApproved?: boolean;
  isOwner?: boolean;
  canManageProducts?: boolean; // ✅ Add this line
}

// ✅ Define AuthState Type
interface AuthState {
  user: User | null;
  apiKey: string | null;
}

// ✅ Safe JSON Parsing Function
function safeParseUser(): User | null {
  const storedUser = localStorage.getItem("user");
  if (!storedUser || storedUser.trim() === "" || storedUser === "undefined") {
    return null;
  }
  try {
    return JSON.parse(storedUser);
  } catch (error) {
    console.error("Error parsing user from localStorage:", error);
    return null;
  }
}

export const useAuthStore = defineStore("auth", {
  state: (): AuthState => ({
    user: safeParseUser(),
    apiKey: localStorage.getItem("apiKey") || null,
  }),
  getters: {
    // ✅ Ensure user is authenticated if API Key exists
    isAuthenticated: (state) => !!state.apiKey && !!state.user,
    
    // Check if the user is restricted from purchasing (Admin, EntrepriseAdmin, or Owner)
    isRestrictedFromPurchasing: (state) => {
      if (!state.user) return false;
      
      // Check if user is an Admin
      if (state.user.role === "Admin") return true;
      
      // Check if user is an EntrepriseAdmin
      if (state.user.role === "EntrepriseAdmin") return true;
      
      // Check if user is an Owner of an enterprise
      if (state.user.isOwner) return true;
      
      return false;
    }
  },
  actions: {
    // ✅ Fetch Full User Details
    async getUserDetails(userId: string): Promise<User | null> {
      try {
        const response = await api.get(`/auth/users/${userId}`); // ✅ Fixed incorrect endpoint
        if (!response.data) throw new Error("User details not found");

        return {
          id: response.data.id,
          fullName: response.data.fullName,
          email: response.data.email,
          role: response.data.role,
          entrepriseId: response.data.entrepriseId || null, // ✅ Ensure entrepriseId is nullable
        };
      } catch (error) {
        console.error("Error fetching user details:", error);
        return null;
      }
    },
    async fetchUserData() {
      try {
        if (!this.user?.id) return;
    
        let apiUrl = "";
        if (this.user.role === "Admin") {
          apiUrl = `/admin/users/${this.user.id}`;
        } else {
          apiUrl = `/auth/me`; // ✅ Use `/auth/me` for non-admins
        }
    
        console.log("📡 Fetching User Data from:", apiUrl);
    
        // Check if API key exists and try to get a fresh one if possible
        const storedApiKey = localStorage.getItem("apiKey");
        if (!storedApiKey) {
          console.error("❌ No API key found in localStorage");
          throw new Error("Missing API key. Please log in again.");
        }
        
        // Ensure API key is set in store and API headers
        this.apiKey = storedApiKey;
        setApiKey(storedApiKey);
        
        // Add API key to headers for this specific request
        const headers = { "X-API-Key": storedApiKey };
        let response;
        
        try {
          response = await api.get(apiUrl, { headers });
        } catch (apiError: any) {
          // If the error is related to authentication, try to refresh the token
          if (apiError.response && apiError.response.status === 401) {
            console.error("❌ Authentication failed with current API key. Need to re-login.");
            // Clear invalid API key
            localStorage.removeItem("apiKey");
            this.apiKey = null;
            throw new Error("Session expired. Please log in again.");
          }
          throw apiError;
        }
    
        console.log("✅ User Data Fetched:", response.data);
    
        if (!response.data) throw new Error("Failed to fetch user details");
    
        this.user = {
          id: response.data.id,
          fullName: response.data.fullName,
          email: response.data.email,
          role: response.data.role,
          entrepriseId: response.data.entrepriseId || null,
          isApproved: response.data.isApproved,
          isOwner: response.data.isOwner ?? false,
          canManageProducts: response.data.canManageProducts ?? false
        };
        
        // Store updated user data
        localStorage.setItem("user", JSON.stringify(this.user));
        
        // Verify that API key is properly set in axios defaults
        const currentApiHeaders = api.defaults.headers.common["X-API-Key"];
        if (currentApiHeaders !== storedApiKey) {
          console.warn("⚠️ API key mismatch in axios defaults. Fixing...");
          setApiKey(storedApiKey);
        }
        
        return response.data;
      } catch (error) {
        console.error("❌ Failed to fetch user data:", error);
        throw error;
      }
    },
    
    // ✅ Login Action
    async login(credentials: { email: string; password: string }) {
      try {
        const response = await authApi.login(credentials);
        if (!response.data) throw new Error("Invalid API response");
    
        const { apiKey, userId } = response.data;
        if (!userId || !apiKey) throw new Error("Missing userId or API key");
    
        // ✅ Save API Key in localStorage
        console.log("🔑 Storing API Key:", apiKey);
        localStorage.setItem("apiKey", apiKey);
        setApiKey(apiKey); // Ensure API Key is set globally
        
        // Verify the API key was stored correctly
        const storedApiKey = localStorage.getItem("apiKey");
        console.log("🔍 Verifying stored API key:", storedApiKey === apiKey);
        
        // Test the API key immediately
        try {
          const testResponse = await api.get('/auth/test-auth', {
            headers: { 'X-API-Key': apiKey }
          });
          console.log("✅ API key test successful:", testResponse.data);
        } catch (error) {
          console.error("❌ API key test failed:", error);
          throw new Error("API key validation failed");
        }
    
        // ✅ First, check authentication to get the user's role
        console.log("📡 Fetching user authentication data...");
        const headers = { "X-API-Key": apiKey };
        const authResponse = await api.get(`/auth/test-auth`, { headers });
    
        console.log("✅ Authentication Data:", authResponse.data);
    
        if (!authResponse.data || !authResponse.data.role) {
          throw new Error("Failed to retrieve user role.");
        }
    
        const userRole = authResponse.data.role;
        let userResponse;
    
        // ✅ If user is an Admin, fetch full details from the admin API
        if (userRole === "Admin") {
          console.log("🔍 Fetching admin user details...");
          userResponse = await api.get(`/admin/users/${userId}`, { headers });
        } else {
          // ✅ If the user is NOT an admin, fetch their profile from `/auth/me`
          console.log("🔍 Fetching user profile from /auth/me...");
          userResponse = await api.get(`/auth/me`, { headers });
        }
    
        if (!userResponse.data) throw new Error("Failed to fetch user details");
    
        // ✅ Correctly assign user and API key to trigger reactivity
        this.user = { ...userResponse.data };
        this.apiKey = apiKey;
        const { useChatStore } = await import('./chatStore'); // lazy import to avoid circular dependency
        const chatStore = useChatStore();
        await chatStore.initializeChat(); // 🟢 Enables real-time chat for this user
        localStorage.setItem("user", JSON.stringify(this.user));
        console.log("✅ API Key and User Data saved successfully!");
    
        return {
          success: true,
          role: this.user?.role ?? "",
          isApproved: this.user?.isApproved ?? false,
        };
    
      } catch (error: any) {
        console.error("❌ Login Error:", error);
        
        // Check for specific pending approval error
        if (error.response && 
            typeof error.response.data === 'string' && 
            error.response.data.includes('pending approval')) {
          return { 
            success: false, 
            message: "pending_approval", 
            error: error.response.data 
          };
        }
        
        return { success: false, message: error.message || "Login failed" };
      }
    },
    
    // ✅ Signup Action
    async signup(userData: { fullName: string; email: string; password: string; role: string; entrepriseId?: string, taxId?: string }) {
      try {
        const payload = {
          ...userData,
          taxId: userData.role === "EntrepriseAdmin" ? userData.taxId || "" : undefined, // ✅ Ensure `taxId` is sent
        };
    
        console.log("📡 Sending Signup Request:", payload); // ✅ Debugging output
    
        const response = await authApi.signup(payload);
        if (!response.data) throw new Error("Invalid API response");
    
        return { success: true, message: response.data.message };
      } catch (error: any) {
        console.error("Signup Error:", error.response?.data || error.message);
    
        let errorMessage = "Signup failed";
        if (error.response && error.response.data) {
          const data = error.response.data;
          if (data.errors && typeof data.errors === "object") {
            errorMessage = Object.entries(data.errors)
              .filter(([key]) => !key.startsWith("$"))
              .map(([key, value]) => Array.isArray(value) ? value.join(" ") : value)
              .join(" ");
          } else if (typeof data === "string") {
            errorMessage = data;
          } else {
            errorMessage = data.message || JSON.stringify(data);
          }
        } else {
          errorMessage = error.message;
        }
        return { success: false, message: errorMessage };
      }
    },

    // ✅ Logout Action
    // ✅ Combined Logout Action
    async logout() {
      try {
        // Stop any active chat connections
        try {
          console.log('🔄 Stopping chat connections during logout');
          const { useChatStore } = await import('./chatStore');
          const chatStore = useChatStore();

          if (chatStore.isConnected) {
            await chatStore.stopConnection();
            console.log('✅ Chat connection closed successfully');
          }
        } catch (chatError) {
          console.error('❌ Error stopping chat connection:', chatError);
          // Proceed with logout regardless
        }

        // Import cartStore dynamically to prevent circular dependency
        const { useCartStore } = await import('./cartStore');
        const cartStore = useCartStore();

        // Clear cart data from localStorage
        localStorage.removeItem('cart');
        localStorage.removeItem('cartId');

        // Clear auth data
        this.apiKey = null;
        this.user = null;
        localStorage.removeItem("apiKey");
        localStorage.removeItem("user");
        setApiKey(null);

        console.log('✅ Logout completed successfully');
        
        // Import router and redirect to home page
        const router = await import('@/router');
        router.default.push('/');
      } catch (error) {
        console.error('❌ Error during logout:', error);

        // Fallback cleanup
        this.apiKey = null;
        this.user = null;
        localStorage.removeItem("apiKey");
        localStorage.removeItem("user");
        setApiKey(null);
        
        // Redirect to home page even if there's an error
        try {
          const router = await import('@/router');
          router.default.push('/');
        } catch (routerError) {
          console.error('❌ Error redirecting after logout:', routerError);
          // As a last resort, use window.location
          window.location.href = '/';
        }
      }
    },
  },
});
