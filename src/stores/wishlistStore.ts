import { defineStore } from "pinia";
import { api } from"@/services/api";
import { useAuthStore } from "@/stores/authStore";
import { useRouter } from "vue-router";
import type { WishlistItem } from "@/types";

export const useWishlistStore = defineStore("wishlist", {
  state: () => ({
    wishlist: [] as WishlistItem[],
    loading: false
  }),

  actions: {
    // ✅ Fetch Wishlist
    async fetchWishlist() {
      const authStore = useAuthStore();
  
      if (!authStore.apiKey) {
          console.warn("❌ No API Key found. User must log in!");
          return;
      }
  
      try {
          const response = await api.get("/wishlist", {
              headers: { "X-API-KEY": authStore.apiKey }, // ✅ Ensure API Key is sent
          });
  
          // ✅ Fix: Extract the array from `$values` if present
          const wishlistData = response.data?.$values ?? response.data;
  
          if (!Array.isArray(wishlistData)) {
              console.error("❌ Unexpected response format:", response.data);
              return;
          }
  
          this.wishlist = wishlistData.map((item: any) => ({
              id: item.id,
              name: item.name,
              description: item.description,
              price: item.price,
              imageUrls: item.imageUrls || [],
              entreprise: item.entreprise ?? { id: "unknown", name: "Non spécifié" },
          }));
      } catch (error) {
          console.error("❌ Error fetching wishlist:", error);
      }
  }
  
  ,

    // ✅ Add to Wishlist
    async addToWishlist(productId: string) {
      const authStore = useAuthStore();
      const router = useRouter();

      if (!authStore.apiKey) {
        console.warn("❌ User is not logged in!");
        router.push("/login");
        return;
      }

      try {
        await api.post(`/wishlist/${productId}`, null, {
          headers: { "X-API-KEY": authStore.apiKey }
        });

        await this.fetchWishlist();
      } catch (error) {
        console.error("❌ Error adding to wishlist:", error);
      }
    },

    // ✅ Remove from Wishlist
    async removeFromWishlist(productId: string) {
      const authStore = useAuthStore();
      if (!authStore.apiKey) {
        console.warn("❌ User is not logged in!");
        return;
      }

      try {
        await api.delete(`/wishlist/${productId}`, {
          headers: { "X-API-KEY": authStore.apiKey }
        });

        await this.fetchWishlist();
      } catch (error) {
        console.error("❌ Error removing from wishlist:", error);
      }
    },

    // ✅ Check if Product is in Wishlist
    isInWishlist(productId: string) {
      return this.wishlist.some((item) => item.id === productId);
    }
  }
});
