<!-- Menu.vue -->
<template>
  <Navbar />
  <Suspense>
    <template #default>
      <Chat />
    </template>
    <template #fallback>
      <div class="fixed bottom-4 right-4 z-[9999]">
        <button class="bg-blue-500 text-white p-4 rounded-full shadow-lg opacity-50 hover:opacity-100 transition-all duration-300 transform hover:scale-105">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
        </button>
      </div>
    </template>
  </Suspense>
</template>
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';
import { useCartStore } from '@/stores/cartStore';
import { useDomainStore } from "@/stores/domainStore";
import { toast } from 'vue3-toastify';
import 'vue3-toastify/dist/index.css';
import { formatImageUrl } from '@/services/api';
import { library } from '@fortawesome/fontawesome-svg-core';
import Navbar from '@/components/Navbar.vue'
import Chat from '@/components/Chat.vue'
import { 
  faUser, 
  faShoppingCart, 
  faBars, 
  faTimes, 
  faChevronDown, 
  faChevronUp,
  faTrash,
  faHeart,
  faBuilding,
  faSearch,
  faChevronRight,
  faFileInvoice,
  faArrowRight
} from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { useEntrepriseStore } from "@/stores/entrepriseStore";
import { storeToRefs } from "pinia";
import { useWishlistStore } from "@/stores/wishlistStore";
import { useChatStore } from '@/stores/chatStore';
import { api } from '@/services/api';

const domainStore = useDomainStore();
const { domains, loading, error } = storeToRefs(domainStore);
const authStore = useAuthStore();
const { isAuthenticated, user } = storeToRefs(authStore); // Ensure UI updates reactively

const cartStore = useCartStore(); // Add this line after other store declarations

library.add(
  faUser,
  faShoppingCart,
  faBars,
  faTimes,
  faChevronDown,
  faChevronUp,
  faTrash,
  faHeart,
  faBuilding,
  faSearch,
  faChevronRight,
  faFileInvoice,
  faArrowRight
);

const wishlistStore = useWishlistStore(); // Use Wishlist Store
const isCartOpen = ref(false); // Desktop cart dropdown state
const isMdScreen = ref(window.innerWidth >= 768);

const entrepriseStore = useEntrepriseStore();
const isLoginOpen = ref(false);
const isEnterpriseOpen = ref(false);

const menuItems = ref([
  "Rayons",
  "Promo",
  "Mobile",
  "Voyages",
  "Fidélité"
]);

const isSidebarOpen = ref(false);

const toggleSidebar = (index: number) => {
  if (index === 0) {
    isSidebarOpen.value = !isSidebarOpen.value;
  }
};

const closeSidebar = () => {
  isSidebarOpen.value = false;
};

// Fetch entreprises on component mount
onMounted(() => {
  entrepriseStore.fetchEntreprises();
  domainStore.fetchDomains();
  if (authStore.isAuthenticated) {
    authStore.fetchUserData();
    cartStore.fetchCartItems();
    // Initialize chat store
    const chatStore = useChatStore();
    chatStore.initializeChat().catch(error => {
      console.error('Failed to initialize chat:', error);
    });
  }
});

// Add this function
const updateQuantity = async (item: any, newQuantity: number) => {
  if (newQuantity < 1) return;
  try {
    await cartStore.updateCartItem(item.cartItemId, newQuantity);
  } catch (error) {
    toast.error('Erreur lors de la mise à jour de la quantité', {
      position: "top-right",
      autoClose: 2000,
    });
  }
};

const router = useRouter();

// Mobile menu state
const isMobileMenuOpen = ref(false);
const isMobileCartOpen = ref(false);

// Logout function
const logoutUser = () => {
  authStore.logout();
  isMobileMenuOpen.value = false;
  toast.success('Déconnexion réussie', {
    position: "top-right",
    autoClose: 2000,
  });
  router.push('/');
};

// Update cart quantity
const updateCartQuantity = async (item: any, newQuantity: number) => {
  if (newQuantity < 1) return;
  
  try {
    await cartStore.updateCartItem(item.cartItemId, newQuantity);
  } catch (error) {
    toast.error('Erreur lors de la mise à jour du panier', {
      position: "top-right",
      autoClose: 2000,
    });
  }
};

// Handle image loading errors
const handleImageError = (event: Event) => {
  const imgElement = event.target as HTMLImageElement;
  imgElement.src = '/default-product.jpg';
};

// Close dropdown when clicking outside
const closeDropdowns = (event: MouseEvent) => {
  const target = event.target as HTMLElement;
  if (!target.closest('.relative') && isCartOpen.value) {
    isCartOpen.value = false;
  }
};

onMounted(() => {
  document.addEventListener('click', closeDropdowns);
});

onUnmounted(() => {
  document.removeEventListener('click', closeDropdowns);
});

const isMobile = ref(window.innerWidth < 768);

const handleResize = () => {
  isMdScreen.value = window.innerWidth >= 768;
  isMobile.value = window.innerWidth < 768;
  // Reset hovered state when switching to mobile
  if (isMobile.value) {
    hoveredDomainId.value = null;
  }
};

onMounted(() => {
  window.addEventListener('resize', handleResize);
  handleResize(); // Initial check
});

onUnmounted(() => {
  window.removeEventListener('resize', handleResize);
});

// Add these functions after other declarations
const navigateToDomain = (domainId: number, domainName: string) => {
  router.push({
    path: '/products',
    query: { 
      domain: domainId.toString(),
      domainName: domainName
    }
  });
  closeSidebar();
};

const navigateToCategory = (domainId: number, domainName: string, categoryId: number, categoryName: string) => {
  router.push({
    path: '/products',
    query: { 
      domain: domainId.toString(),
      domainName: domainName,
      category: categoryId.toString(),
      categoryName: categoryName
    }
  });
  closeSidebar();
};

const searchQuery = ref('');

// Add search handling function
const handleSearch = () => {
  if (searchQuery.value.trim()) {
    router.push({
      path: '/products',
      query: { search: searchQuery.value.trim() }
    });
    searchQuery.value = ''; // Clear the search input after searching
  }
};

// Add wishlist fetching on mount
onMounted(async () => {
  if (authStore.apiKey) {
    await wishlistStore.fetchWishlist();
  }
  // ... rest of existing onMounted code ...
});

// Add hoveredDomainId state
const hoveredDomainId = ref<number | null>(null);

menuItems.value.push('Users');

const chatStore = useChatStore();
const isChatDropdownOpen = ref(false);
const entreprises = ref([]);
const unreadCount = ref(0);

const toggleChatDropdown = () => {
  isChatDropdownOpen.value = !isChatDropdownOpen.value;
  if (isChatDropdownOpen.value) {
    fetchEntreprises();
  }
};

const fetchEntreprises = async () => {
  try {
    const response = await api.get('/entreprises');
    entreprises.value = response.data;
  } catch (error) {
    console.error('Error fetching entreprises:', error);
  }
};

const startChat = (entrepriseId: string) => {
  chatStore.setCurrentChat(entrepriseId);
  isChatDropdownOpen.value = false;
};

const hasUnreadMessages = (entrepriseId: string) => {
  // Implement logic to check for unread messages from this entreprise
  return false; // Placeholder
};

const getUnreadCount = (entrepriseId: string) => {
  // Implement logic to get unread message count for this entreprise
  return 0; // Placeholder
};

onMounted(async () => {
  if (authStore.isAuthenticated) {
    try {
      await chatStore.startConnection();
    } catch (error) {
      console.error('Error starting chat connection:', error);
    }
  }
});

</script>

<style>
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer utilities {
  .backdrop-blur-md {
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
  }
}

/* Smooth transitions */
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.3s ease-in-out;
}

.fade-slide-enter-from,
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

/* Slide animations */
.slide-enter-active,
.slide-leave-active {
  transition: transform 0.3s ease-in-out;
}

.slide-enter-from,
.slide-leave-to {
  transform: translateX(-100%);
}

/* Hover animations */
.group:hover .transform {
  --tw-translate-x: 0;
  opacity: 1;
  transition: all 0.3s ease-in-out;
}

/* Hide horizontal scrollbar */
nav::-webkit-scrollbar {
  display: none;
}

nav {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

/* Custom animations */
@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fadeIn {
  animation: fadeIn 0.5s ease-in-out;
}

@keyframes scaleIn {
  from {
    transform: scale(0.95);
    opacity: 0;
  }
  to {
    transform: scale(1);
    opacity: 1;
  }
}

.animate-scaleIn {
  animation: scaleIn 0.3s ease-in-out;
}

/* Smooth hover transitions */
.hover-lift {
  transition: transform 0.3s ease;
}

.hover-lift:hover {
  transform: translateY(-2px);
}

/* Pulse animation */
@keyframes pulse {
  0% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4);
  }
  70% {
    box-shadow: 0 0 0 10px rgba(59, 130, 246, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(59, 130, 246, 0);
  }
}

.animate-pulse-blue {
  animation: pulse 2s infinite;
}
</style>
