import axios from "axios";

const API_BASE_URL = window.location.hostname === "localhost"
  ? "http://localhost:5055/api"
  : "http://localhost:5055/api";

console.log(`API_BASE_URL is set to: ${API_BASE_URL}`);

// Set the Cloudinary/image base URL
export const IMAGE_BASE_URL = "https://res.cloudinary.com/dhrm2ivon/";

// Helper function to format image URLs
export const formatImageUrl = (url: string | undefined) => {
  if (!url) return '/default-product.jpg';
  
  if (url.startsWith('http')) {
    return url; // Already a full URL
  } else if (url.includes('cloudinary')) {
    // Handle partial cloudinary URL
    return url.startsWith('/') ? url : `/${url}`;
  } else {
    // Handle local image path
    return `${IMAGE_BASE_URL}${url}`;
  }
};

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  method: 'get', // Default method
});

// Configure axios to properly handle request content types
api.interceptors.request.use((config) => {
  // Check if the request data is FormData
  if (config.data instanceof FormData) {
    // Remove Content-Type header so browser can set it with correct boundary
    delete config.headers["Content-Type"];
  } 
  // Ensure DELETE requests have the correct headers
  else if (config.method === 'delete') {
    config.headers['Content-Type'] = 'application/json';
  }
  
  return config;
});

// Log request configuration
api.interceptors.request.use((config) => {
  console.log(`Making ${config.method?.toUpperCase()} request to: ${config.baseURL}${config.url}`);
  console.log("Request headers:", config.headers);
  console.log("Request data:", config.data);
  return config;
});

// ✅ Function to set the API key dynamically
export const setApiKey = (apiKey: string | null) => {
  if (apiKey) {
    api.defaults.headers.common["X-API-Key"] = apiKey;
  } else {
    delete api.defaults.headers.common["X-API-Key"];
  }
};
// ✅ Load API key from localStorage on app start
const storedApiKey = localStorage.getItem("apiKey");
if (storedApiKey) {
  setApiKey(storedApiKey);
}


// ✅ Automatically attach API key from localStorage to every request
api.interceptors.request.use((config) => {
  const apiKey = localStorage.getItem("apiKey");
  if (apiKey) {
    config.headers["X-API-Key"] = apiKey;
  }
  return config;
});

// Add response interceptor to handle authentication errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Log detailed error information for debugging
    console.error('API Error:', {
      status: error.response?.status,
      url: error.config?.url,
      method: error.config?.method,
      data: error.response?.data
    });

    // Handle authentication errors (401 Unauthorized)
    if (error.response && error.response.status === 401) {
      console.warn('Authentication required for this request:', error.config.url);
      
      // Check and log if it's a pending approval error
      if (error.response.data && 
          typeof error.response.data === 'string' && 
          error.response.data.includes('pending approval')) {
        console.warn('Account pending approval:', error.response.data);
      }
      
      // For public endpoints that should work without authentication,
      // retry without the API key
      if (error.config.url.includes('/review/product/')) {
        console.log('Retrying public review request without authentication...');
        const retryConfig = { ...error.config };
        delete retryConfig.headers["X-API-Key"];
        return axios(retryConfig); // Use axios directly to avoid interceptors loop
      }
    }
    return Promise.reject(error);
  }
);

// ✅ Define API Response Interfaces
export interface LoginResponse {
  apiKey: string;
  userId: string;
  role: string; 
}


export interface SignupResponse {
  message: string;
}

// ✅ Auth API Endpoints
export const authApi = {
  login: (credentials: { email: string; password: string }) =>
    api.post<LoginResponse>("/auth/login", credentials),

  signup: (userData: { fullName: string; email: string; password: string; role: string; entrepriseId?: string, taxId?: string }) =>
    api.post<SignupResponse>("/auth/signup", userData),
  
  // Admin only - create another admin
  createAdmin: (adminData: { fullName: string; email: string; password: string }) =>
    api.post<SignupResponse>("/auth/create-admin", adminData),
};

// ✅ Fetch all users (Admin Only)
export const fetchUsers = () => api.get("/auth/users");

// ✅ Fetch user details by ID
export const fetchUserById = (userId: string) => api.get(`/auth/users/${userId}`);

// ✅ Fetch all enterprises (Admin Only)
export const fetchEntreprises = () => api.get("/entreprises");

// ✅ Create enterprise with owner (Admin Only)
export const createEnterpriseWithOwner = (data: {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  taxId: string;
  rib: string;
  logoUrl?: string;
  ownerFullName: string;
  ownerEmail: string;
  ownerPassword: string;
}) => api.post("/entreprises/with-owner", data);

// ✅ Update an existing enterprise (Admin Only)
export const updateEnterprise = (enterpriseId: string, data: {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  taxId: string;
  rib: string;
  logoUrl?: string;
}) => api.put(`/entreprises/${enterpriseId}`, data);

// ✅ Fetch products for a specific enterprise
export const fetchProductsByEnterprise = (enterpriseId: string) =>
  api.get(`/Product/enterprise/${enterpriseId}`);

// ✅ Fetch a specific product by ID
export const fetchProductById = (productId: string) => api.get(`/Product/${productId}`);

// ✅ Create a new product
export const createProduct = (productData: { name: string; description: string; price: number; sku: string; stockQuantity: number; categoryId: number }) =>
  api.post("/Product", productData);

// ✅ Update an existing product
export const updateProduct = (productId: string, updatedData: any) =>
  api.put(`/Product/${productId}`, updatedData);

// ✅ Delete a product
export const deleteProduct = (productId: string) => api.delete(`/Product/${productId}`);

// Add a function for deleting reviews that tries multiple approaches
export const deleteReview = async (reviewId: string) => {
  try {
    console.log(`Making DELETE request to: ${API_BASE_URL}/review/${reviewId}`);
    // Use the correct DELETE endpoint format
    return await api.delete(`/review/${reviewId}`);
  } catch (error) {
    console.error('Error deleting review:', error);
    throw error;
  }
};

import type { WishlistItem } from "@/types";

// ✅ Wishlist API Functions
export const wishlistApi = {
  fetchWishlist: () => api.get<WishlistItem[]>("/wishlist"),
  addToWishlist: (item: WishlistItem) => api.post("/wishlist", item),
  removeFromWishlist: (productId: string) => api.delete(`/wishlist/${productId}`),
};

// ✅ Contact Form API Functions
export const contactApi = {
  // Submit contact form with optional file attachments
  submitContactForm: (formData: FormData) => {
    return api.post('/contact/submit', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};

// ✅ Filter API Functions
export const filterApi = {
  // Get available filters for domain/category
  getFilters: (params: { domainId?: number; categoryId?: number; search?: string }) => {
    // Clean parameters to ensure no undefined values are sent
    const cleanParams: Record<string, any> = {};
    
    if (params.domainId !== undefined && params.domainId !== null) {
      cleanParams.domainId = params.domainId;
    }
    
    if (params.categoryId !== undefined && params.categoryId !== null) {
      cleanParams.categoryId = params.categoryId;
    }
    
    if (params.search) {
      cleanParams.search = params.search;
    }
    
    console.log('Sending cleaned filter params to API:', cleanParams);
    return api.get('/filters', { params: cleanParams });
  },
  
  
  // Apply filters to product search
  applyFilters: (filterParams: {
    domainId?: number;
    categoryId?: number;
    filters?: Record<string, string>;
    minPrice?: number;
    maxPrice?: number;
    page?: number;
    pageSize?: number;
  }) => api.get('/products/filter', { params: filterParams }),
  
  // Get live search suggestions
  getSearchSuggestions: (search: string, limit: number = 5) => 
    api.get('/products/filter/suggestions', { params: { search, limit } })
};