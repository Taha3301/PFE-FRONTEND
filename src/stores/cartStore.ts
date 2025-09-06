// 📦 Pinia Cart Store (Hybrid of File1 + File2)
import { defineStore } from 'pinia';
import { ref, watch } from 'vue';
import { useAuthStore } from './authStore';
import { api, fetchProductById } from '@/services/api';
import { toast } from 'vue3-toastify';
import i18n from '@/i18n';

interface CartItem {
  cartItemId: string;
  productId: string;
  productName: string;
  imageUrl: string;
  quantity: number;
  unitPrice: number;
  vatRate: number;
  shippingCost: number;
  freeShipping: boolean;
}

export const useCartStore = defineStore('cart', () => {
  const cartItems = ref<CartItem[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const cartId = ref<string | null>(null);
  const authStore = useAuthStore();

  const loadLocalCart = () => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        const parsedCart = JSON.parse(savedCart);
        cartItems.value = parsedCart.map((item: any) => ({
          ...item,
          quantity: Number(item.quantity) || 1,
          unitPrice: Number(item.unitPrice) || 0,
          imageUrl: item.imageUrl || '/default-product.jpg',
          vatRate: Number(item.vatRate) || 19,
          shippingCost: Number(item.shippingCost) || 7,
          freeShipping: Boolean(item.freeShipping)
        }));
      } catch (err) {
        console.error('Error parsing local cart:', err);
        cartItems.value = [];
      }
    }
    const savedCartId = localStorage.getItem('cartId');
    if (savedCartId) cartId.value = savedCartId;
  };

  const saveLocalCart = () => {
    localStorage.setItem('cart', JSON.stringify(cartItems.value));
    if (cartId.value) localStorage.setItem('cartId', cartId.value);
  };

  const clearLocalCart = () => {
    localStorage.removeItem('cart');
  };

  const ensureUserCart = async () => {
    if (!authStore.isAuthenticated || !authStore.user?.id) return;
    try {
      const res = await api.get(`/Cart/user/${authStore.user.id}`);
      if (res.data?.cartId) {
        cartId.value = res.data.cartId;
        return;
      }
    } catch {}
    try {
      const res = await api.post('/Cart', { userId: authStore.user.id });
      if (res.data?.cartId) cartId.value = res.data.cartId;
    } catch (err: any) {
      if (err.response?.status === 409) {
        const res = await api.get(`/Cart/user/${authStore.user.id}`);
        if (res.data?.cartId) cartId.value = res.data.cartId;
      } else {
        console.error('Cart creation failed:', err);
        throw err;
      }
    }
    saveLocalCart();
  };

  const fetchCartItems = async () => {
    try {
      loading.value = true;
      if (!cartId.value && authStore.isAuthenticated) await ensureUserCart();
      if (!cartId.value) return;

      const res = await api.get(`/CartItem/by-cart/${cartId.value}`);
      const items = res.data?.$values || res.data || [];
      cartItems.value = await Promise.all(items.map(async (item: any) => {
        try {
          const product = (await fetchProductById(item.productId)).data;
          
          // Calculate price with discount if applicable
          let unitPrice = parseFloat(product.price) || 0;
          if (product.discount && product.discount > 0) {
            unitPrice = unitPrice * (1 - product.discount / 100);
          }
          
          return {
            cartItemId: item.cartItemId,
            productId: item.productId,
            productName: product.name,
            imageUrl: product.imageUrls?.[0] || '/default-product.jpg',
            quantity: Number(item.quantity) || 1,
            unitPrice: unitPrice,
            vatRate: Number(product.vatRate ?? 19),
            shippingCost: Number(product.shippingCost) || 7,
            freeShipping: Boolean(product.freeShipping)
          };
        } catch {
          return { ...item, productName: 'Product', imageUrl: '/default-product.jpg', unitPrice: 0, vatRate: 19, shippingCost: 7, freeShipping: false };
        }
      }));
      saveLocalCart();
    } catch (err) {
      console.error('Fetch error:', err);
      error.value = 'Failed to fetch cart items';
    } finally {
      loading.value = false;
    }
  };

  const mergeCartsAfterLogin = async () => {
    if (!authStore.isAuthenticated) return;
    const localCart = [...cartItems.value];
    if (localCart.length === 0) return;

    try {
      loading.value = true;
      console.log('Starting cart merge after login with local items:', localCart.length);
      
      // Ensure we have a valid server-side cart
      await ensureUserCart();
      
      if (!cartId.value) {
        console.error('Failed to get or create a server cart');
        return;
      }
      
      console.log('Using cart ID:', cartId.value);
      
      // Get existing server items
      let serverItems = [];
      try {
        const res = await api.get(`/CartItem/by-cart/${cartId.value}`);
        serverItems = res.data?.$values || res.data || [];
      } catch (err) {
        console.log('No existing cart items found on server, starting fresh');
        // Continue with empty serverItems array
      }
      
      const serverItemMap: Record<string, any> = {};
      serverItems.forEach((i: any) => serverItemMap[i.productId] = i);

      // Keep track of successful migrations
      let migrationSuccess = false;
      const processedItems = new Set<string>();

      // Process each local item
      for (const item of localCart) {
        try {
          // Try to fetch the latest product data to ensure we have current price
          let productData;
          try {
            productData = (await fetchProductById(item.productId)).data;
          } catch (pdErr) {
            console.error('Could not fetch product data:', pdErr);
            productData = {
              name: item.productName,
              price: item.unitPrice,
              imageUrls: [item.imageUrl],
              vatRate: 19,
              shippingCost: 7,
              freeShipping: false
            };
          }
          
          // Calculate price with discount if applicable
          let unitPrice = parseFloat(productData.price) || item.unitPrice;
          if (productData.discount && productData.discount > 0) {
            unitPrice = unitPrice * (1 - productData.discount / 100);
          }

          const dto = {
            cartId: cartId.value,
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: unitPrice,
            productName: productData.name || item.productName,
            imageUrl: productData.imageUrls?.[0] || item.imageUrl || '',
            vatRate: Number(productData.vatRate ?? item.vatRate ?? 19),
            shippingCost: productData.shippingCost || item.shippingCost,
            freeShipping: productData.freeShipping || item.freeShipping
          };
          
          if (serverItemMap[item.productId]) {
            // Update existing item with max quantity
            const serverQuantity = serverItemMap[item.productId].quantity;
            const highestQuantity = Math.max(serverQuantity, item.quantity);
            
            await api.put(`/CartItem/${serverItemMap[item.productId].cartItemId}`, {
              ...dto,
              cartItemId: serverItemMap[item.productId].cartItemId,
              quantity: highestQuantity
            });
          } else {
            // Add new item to server cart
            await api.post('/CartItem', dto);
          }
          
          processedItems.add(item.productId);
          migrationSuccess = true;
        } catch (err) {
          console.error(`Failed to migrate item ${item.productId}:`, err);
        }
      }
      
      // Handle the result of the migration
      if (migrationSuccess) {
        // Get the updated cart from server
        await fetchCartItems();
        // Clear local storage cart only if server migration was successful
        clearLocalCart();
        console.log('Cart migration successful, fetched items:', cartItems.value.length);
      } else {
        // If everything failed, keep using local cart
        console.warn('Server migration completely failed, keeping local cart');
        cartItems.value = localCart;
        saveLocalCart();
      }
    } catch (err) {
      console.error('Cart merge error:', err);
      // Keep local cart as fallback
      cartItems.value = localCart;
      saveLocalCart();
    } finally {
      loading.value = false;
    }
  };

  const addToCart = async (productId: string, quantity: number) => {
    let success = false;
    try {
      loading.value = true;
      const product = (await fetchProductById(productId)).data;
      
      // Calculate price with discount if applicable
      let unitPrice = parseFloat(product.price) || 0;
      if (product.discount && product.discount > 0) {
        unitPrice = unitPrice * (1 - product.discount / 100);
      }
      
      const newItem: CartItem = {
        cartItemId: crypto.randomUUID(),
        productId,
        productName: product.name,
        imageUrl: product.imageUrls?.[0] || '/default-product.jpg',
        quantity,
        unitPrice: unitPrice,
        vatRate: Number(product.vatRate ?? 19),
        shippingCost: Number(product.shippingCost) || 7,
        freeShipping: Boolean(product.freeShipping)
      };

      const existing = cartItems.value.find(i => i.productId === productId);
      if (existing) {
        await updateCartItem(existing.cartItemId, existing.quantity + quantity);
        success = true;
        return;
      }

      if (authStore.isAuthenticated) {
        try {
          if (!cartId.value) await ensureUserCart();
          const res = await api.post('/CartItem', {
            ...newItem,
            cartId: cartId.value
          });
          if (res.data?.cartItemId) newItem.cartItemId = res.data.cartItemId;
        } catch (err) {
          console.error('Add to server failed:', err);
        }
      }

      cartItems.value.push(newItem);
      saveLocalCart();
      success = true;
    } catch (err) {
      error.value = 'Failed to add item';
      console.error(err);
      toast.error(i18n.global.t('products.addToCartError'), {
        position: "top-right",
        autoClose: 2000,
      });
      throw err;
    } finally {
      loading.value = false;
      // Show success toast outside try-catch to ensure it always runs when successful
      if (success) {
        toast.success(i18n.global.t('products.addToCartSuccess'), {
          position: "top-right",
          autoClose: 2000,
        });
      }
    }
  };

  const updateCartItem = async (cartItemId: string, quantity: number) => {
    const item = cartItems.value.find(i => i.cartItemId === cartItemId);
    if (!item) return;
    item.quantity = quantity;

    if (authStore.isAuthenticated) {
      try {
        if (!cartId.value) await ensureUserCart();
        await api.put(`/CartItem/${cartItemId}`, {
          ...item,
          cartItemId,
          cartId: cartId.value
        });
      } catch (err) {
        console.error('Update failed:', err);
      }
    }
    saveLocalCart();
  };

  const removeFromCart = async (cartItemId: string) => {
    cartItems.value = cartItems.value.filter(i => i.cartItemId !== cartItemId);
    
    if (authStore.isAuthenticated) {
      try {
        await api.delete(`/CartItem/${cartItemId}`);
        toast.success(i18n.global.t('cart.productRemoved'), {
          position: "bottom-right",
          autoClose: 2000,
        });
      } catch (err) {
        console.error('Delete from server failed:', err);
        toast.error(i18n.global.t('cart.productRemovalError'), {
          position: "bottom-right",
          autoClose: 2000,
        });
      }
    } else {
      toast.success(i18n.global.t('cart.productRemoved'), {
        position: "bottom-right",
        autoClose: 2000,
      });
    }
    saveLocalCart();
  };

  const clearCart = async (showToast = true) => {
    try {
      if (authStore.isAuthenticated && cartId.value) {
        try {
          await api.delete(`/CartItem/by-cart/${cartId.value}`);
          if (showToast) {
            toast.success(i18n.global.t('cart.clearedSuccess'), {
              position: "bottom-right",
              autoClose: 2000,
            });
          }
        } catch (error: any) {
          console.log('Status during cart clearing:', error?.response?.status);
          
          // If we get a 404, the cart is already empty which is what we want
          if (error?.response?.status === 404) {
            console.log('Cart was already empty, which is fine');
            if (showToast) {
              toast.success(i18n.global.t('cart.clearedSuccess'), {
                position: "bottom-right",
                autoClose: 2000,
              });
            }
          } else {
            console.error('Failed to clear cart by ID:', error);
            // Try individual deletion as fallback only for non-404 errors
            let anySuccessful = false;
            
            for (const item of cartItems.value) {
              try { 
                await api.delete(`/CartItem/${item.cartItemId}`);
                anySuccessful = true; 
              } catch (itemError: any) {
                // Ignore 404 errors for individual items too
                if (itemError?.response?.status !== 404) {
                  console.error(`Failed to delete item ${item.cartItemId}:`, itemError);
                }
              }
            }
            
            if (anySuccessful && showToast) {
              toast.success(i18n.global.t('cart.clearedSuccess'), {
                position: "bottom-right",
                autoClose: 2000,
              });
            }
          }
        }
      }
      
      // Always clear the local cart state regardless of API results
      cartItems.value = [];
      saveLocalCart();
      clearLocalCart();
      
    } catch (err) {
      console.error('Clear cart failed:', err);
      // Still consider the operation successful for the user since the local cart is cleared
      if (showToast) {
        toast.success(i18n.global.t('cart.cleared'), {
          position: "bottom-right",
          autoClose: 2000,
        });
      }
    }
  };

  const getTotalItems = () => cartItems.value.reduce((t, i) => t + i.quantity, 0);
  const getTotalPrice = () => cartItems.value.reduce((t, i) => t + i.quantity * i.unitPrice, 0);
  const formatPrice = (price: number) => price.toFixed(0) + ' TND';

  // Calculate total VAT for all items
  const getTotalVAT = () => {
    return cartItems.value.reduce((total, item) => {
      const itemVAT = (item.unitPrice * item.quantity * (item.vatRate ?? 19)) / 100;
      return total + itemVAT;
    }, 0);
  };

  // Calculate total shipping cost
  const getTotalShipping = () => {
    return cartItems.value.reduce((total, item) => {
      if (item.freeShipping) return total;
      return total + (item.shippingCost || 7);
    }, 0);
  };

  // Calculate total with VAT and shipping
  const getTotalWithVATAndShipping = () => {
    const subtotal = cartItems.value.reduce((total, item) => total + (item.unitPrice * item.quantity), 0);
    const vat = cartItems.value.reduce((total, item) => {
      const itemVAT = (item.unitPrice * item.quantity * (item.vatRate ?? 19)) / 100;
      return total + itemVAT;
    }, 0);
    const shipping = cartItems.value.reduce((total, item) => {
      if (item.freeShipping) return total;
      return total + (item.shippingCost || 7);
    }, 0);
    return subtotal + vat + shipping;
  };

  watch(() => authStore.isAuthenticated, async (loggedIn) => {
    if (loggedIn) await mergeCartsAfterLogin();
    else loadLocalCart();
  });

  loadLocalCart();
  if (authStore.isAuthenticated) fetchCartItems();

  return {
    cartItems,
    loading,
    error,
    cartId,
    addToCart,
    removeFromCart,
    updateCartItem,
    clearCart,
    fetchCartItems,
    ensureUserCart,
    mergeCartsAfterLogin,
    getTotalItems,
    getTotalPrice,
    formatPrice,
    loadLocalCart,
    saveLocalCart,
    getTotalVAT,
    getTotalShipping,
    getTotalWithVATAndShipping
  };
});
