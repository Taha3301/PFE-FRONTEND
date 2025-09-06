import { api } from"@/services/api"; // Adjust import path

import { defineStore } from "pinia";

interface ProductFilters {
  domainId?: string;
  categoryId?: string;
  searchQuery?: string;
  discountedOnly?: boolean;
  inStockOnly?: boolean;
  minRating?: number;
  newestOnly?: boolean;
  sort?: string;
}

export const useProductStore = defineStore("product", {
  state: () => ({
    products: [] as Product[],
    loading: false,
    error: null as string | null,
  }),

  actions: {
    async fetchProducts(filters?: ProductFilters) {
      this.loading = true;
      this.error = null;
      try {
        console.log("🟡 Fetching Products with filters:", filters);
        
        // Build query parameters
        const queryParams = new URLSearchParams();
        if (filters?.domainId) {
          // Ensure domainId is a string
          queryParams.append('domainId', filters.domainId.toString());
          console.log(`Added domainId parameter: ${filters.domainId}`);
        }
        
        if (filters?.categoryId) {
          // Ensure categoryId is a string
          queryParams.append('categoryId', filters.categoryId.toString());
          console.log(`Added categoryId parameter: ${filters.categoryId}`);
        }
        
        if (filters?.searchQuery) {
          // Make sure to use 'search' as the parameter name to match backend
          queryParams.append('search', filters.searchQuery);
          console.log(`Added search parameter: ${filters.searchQuery}`);
        }
        
        // Add new dynamic filter parameters
        if (filters?.discountedOnly) {
          queryParams.append('discountedOnly', 'true');
          console.log('Added discountedOnly parameter: true');
        }
        
        if (filters?.inStockOnly) {
          queryParams.append('inStockOnly', 'true');
          console.log('Added inStockOnly parameter: true');
        }
        
        if (filters?.minRating) {
          queryParams.append('minRating', filters.minRating.toString());
          console.log(`Added minRating parameter: ${filters.minRating}`);
        }
        
        if (filters?.newestOnly) {
          queryParams.append('newestOnly', 'true');
          console.log('Added newestOnly parameter: true');
        }
        
        // Add sort parameter for server-side sorting
        if (filters?.sort) {
          queryParams.append('sort', filters.sort);
          console.log(`Added sort parameter: ${filters.sort}`);
        }

        // Add query parameters to URL if they exist
        const url = `/product${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
        console.log("🔍 Fetching products with URL:", url);
        
        const response = await api.get(url);
        console.log("🔍 Response status:", response.status);
        
        // Proper error handling for response data structure
        if (!response.data) {
          console.warn("⚠️ Empty response from API");
          this.products = [];
          return;
        }
        
        console.log("🔍 Response data type:", typeof response.data, Array.isArray(response.data) ? "is array" : "is not array");
        
        // Handle different response formats
        if (Array.isArray(response.data)) {
          this.products = response.data;
          console.log("✅ Found products in direct array response:", this.products.length);
        } else if (response.data.products && Array.isArray(response.data.products)) {
          this.products = response.data.products;
          console.log("✅ Found products in nested array:", this.products.length);
        } else if (response.data.products && response.data.products.$values) {
          this.products = response.data.products.$values;
          console.log("✅ Found products in $values array:", this.products.length);
        } else if (response.data.$values && Array.isArray(response.data.$values)) {
          // Handle .NET serialization format with $values at the top level
          this.products = response.data.$values;
          console.log("✅ Found products in top-level $values:", this.products.length);
        } else {
          console.warn("⚠️ Unexpected response structure:", response.data);
          // Try to detect products in the response anyway
          const possibleProducts = Object.values(response.data).find(
            (val: any) => Array.isArray(val) && val.length > 0 && val[0] && (val[0].id || val[0].Id)
          ) as any[];
          
          if (possibleProducts && possibleProducts.length > 0) {
            console.log("✅ Found possible products array:", possibleProducts.length);
            this.products = possibleProducts;
          } else {
            console.warn("❌ No valid products found in response");
            this.products = [];
          }
        }
        
        console.log("✅ Products API Response processed, found:", this.products.length);
      } catch (error) {
        console.error("❌ Error fetching products:", error);
        this.error = "Failed to load products.";
        this.products = [];
      } finally {
        this.loading = false;
      }
    },

    // ✅ Fetch products with advanced filtering
    async fetchFilteredProducts(filterRequest: any) {
      this.loading = true;
      this.error = null;
      try {
        console.log("Sending filter request:", filterRequest);
        
        // Extract filters object if it exists to flatten the parameters
        const params: Record<string, any> = { ...filterRequest };
        
        // Flag to track if we need to do client-side discount filtering
        let needsDiscountClientFilter = false;
        let discountValue: number | undefined = undefined;
        
        if (filterRequest.filters) {
          // If we have a filters object, spread its properties into the main params
          Object.entries(filterRequest.filters).forEach(([key, value]) => {
            params[key] = value;
          });
          // Remove the nested filters object as the backend doesn't expect it
          delete params.filters;
        }
        
        // Handle the discount parameter properly
        if (params.discount !== undefined) {
          console.log(`Processing discount filter parameter: ${params.discount}`);
          
          // Ensure it's a number
          discountValue = parseInt(params.discount.toString());
          if (!isNaN(discountValue)) {
            // Instead of sending the exact discount value, flag that we need discounted products
            params.discountedOnly = true;
            
            // Save the discount value for client-side filtering
            needsDiscountClientFilter = true;
            
            console.log(`Will filter for products with discount value: ${discountValue} on client side`);
            
            // Remove the discount parameter since we're using discountedOnly instead
            delete params.discount;
            delete params.discountValue;
          }
        }
        
        // Ensure search parameter is properly set for the backend
        if (params.searchQuery) {
          // Backend expects 'search' parameter, not 'searchQuery'
          params.search = params.searchQuery;
          delete params.searchQuery;
          console.log("Converting searchQuery to search parameter:", params.search);
        }
        
        // Store the price range filters to use for client-side filtering if needed
        const minPrice = params.minPrice ? parseFloat(params.minPrice) : undefined;
        const maxPrice = params.maxPrice ? parseFloat(params.maxPrice) : undefined;
        
        console.log("Sending API request with params:", params);
        
        // Use GET request with query parameters instead of POST with JSON body
        const response = await api.get('/products/filter', { params });
        console.log("Filter response:", response.data);
        
        // Ensure products is always an array
        let products = [];
        if (Array.isArray(response.data.products)) {
          products = response.data.products;
        } else if (response.data.products && response.data.products.$values) {
          products = response.data.products.$values;
        } else if (Array.isArray(response.data)) {
          products = response.data;
        } else {
          console.warn("No valid products array in response:", response.data);
          products = [];
        }
        
        // Client-side filtering for discount value if needed
        if (needsDiscountClientFilter && discountValue !== undefined) {
          console.log(`Applying client-side discount filtering for value=${discountValue}`);
          console.log(`Before filtering: ${products.length} products`);
          
          products = products.filter((product: Product) => {
            // Check if the product has the discount value we're looking for
            return product.discount === discountValue;
          });
          
          console.log(`After discount filtering: ${products.length} products remaining`);
          
          // If no products match the exact discount value, try an alternative approach
          if (products.length === 0) {
            console.log("No products with exact discount value found, trying another approach");
            
            // Alternative: if we don't have exact match products, get all discounted products
            const fallbackResponse = await api.get('/product?discountedOnly=true');
            
            // Process the response to get products
            let fallbackProducts = [];
            if (Array.isArray(fallbackResponse.data)) {
              fallbackProducts = fallbackResponse.data;
            } else if (fallbackResponse.data.$values) {
              fallbackProducts = fallbackResponse.data.$values;
            } else if (fallbackResponse.data.products && fallbackResponse.data.products.$values) {
              fallbackProducts = fallbackResponse.data.products.$values;
            }
            
            console.log(`Fetched ${fallbackProducts.length} discounted products as fallback`);
            
            // Filter for products with the specified discount value
            fallbackProducts = fallbackProducts.filter((product: Product) => {
              return product.discount === discountValue;
            });
            
            console.log(`Found ${fallbackProducts.length} products with discount=${discountValue}`);
            
            // Use these products if we found any
            if (fallbackProducts.length > 0) {
              products = fallbackProducts;
            }
          }
        }
        
        // Apply client-side price filtering for search results if needed
        if ((minPrice !== undefined || maxPrice !== undefined) && params.search) {
          console.log(`Applying client-side price filtering: min=${minPrice}, max=${maxPrice}`);
          products = products.filter((product: Product) => {
            const price = product.discount ? 
              product.price * (1 - product.discount / 100) : product.price;
            
            if (minPrice !== undefined && maxPrice !== undefined) {
              return price >= minPrice && price <= maxPrice;
            } else if (minPrice !== undefined) {
              return price >= minPrice;
            } else if (maxPrice !== undefined) {
              return price <= maxPrice;
            }
            return true;
          });
          console.log(`After price filtering: ${products.length} products remaining`);
        }
        
        this.products = products;
        return response.data;
      } catch (error) {
        console.error('Failed to fetch filtered products:', error);
        this.error = "Failed to load filtered products.";
        this.products = [];
      } finally {
        this.loading = false;
      }
    },

    // Fetch discounted products
    async fetchDiscountedProducts() {
      this.loading = true;
      this.error = null;
      try {
        console.log("🔥 Fetching Discounted Products");
        
        // Create URL for discounted products - use main endpoint with a filter
        const url = '/product?discountedOnly=true';
        
        const response = await api.get(url);
        
        // Proper error handling for response data structure
        if (!response.data) {
          console.warn("⚠️ Empty response from API");
          this.products = [];
          return;
        }
        
        // Handle different response formats
        if (Array.isArray(response.data)) {
          this.products = response.data;
        } else if (response.data.products && Array.isArray(response.data.products)) {
          this.products = response.data.products;
        } else if (response.data.products && response.data.products.$values) {
          this.products = response.data.products.$values;
        } else {
          console.warn("⚠️ Unexpected response structure:", response.data);
          this.products = [];
        }
        
        // Filter locally to ensure all products have a discount > 0
        this.products = this.products.filter(product => product.discount && product.discount > 0);
        
        console.log("✅ Discounted Products fetched:", this.products.length);
      } catch (error) {
        console.error("❌ Error fetching discounted products:", error);
        this.error = "Failed to load discounted products.";
        this.products = [];
      } finally {
        this.loading = false;
      }
    },
  },
});

// ✅ Define Product Type
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stockQuantity: number;
  imageUrls: string[];
  slug: string;
  entreprise: { 
    id: string; 
    name: string 
  };
  entrepriseId?: string;
  discount?: number;
  sku?: string;
  marque?: string;
  taille?: string;
  poids?: number;
  reference?: string;
  category?: {
    id: number;
    name: string;
  };
  characteristics?: Array<{
    key: string;
    value: string;
  }>;
}
