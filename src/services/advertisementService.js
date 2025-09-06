import axios from 'axios';
import { api } from './api';

// API endpoints
const API_URL = '/Advertisement';

// Advertisement Service
export const advertisementService = {
  // Helper to ensure image URL is within acceptable length
  ensureValidImageUrl: (imageUrl) => {
    // If no image provided, return default
    if (!imageUrl) return '/default-product.jpg';
    
    // If it's not a data URL, simply return it (external URL)
    if (!imageUrl.startsWith('data:')) return imageUrl;
    
    // If it's already a relative path to our server
    if (imageUrl.startsWith('/')) return imageUrl;
    
    // If it's a data URL and too long, try to optimize it further or use default
    if (imageUrl.startsWith('data:') && imageUrl.length > 10000) {
      console.warn(`Image URL too long: ${imageUrl.length} chars, using default image`);
      return '/default-product.jpg';
    }
    
    return imageUrl;
  },

  // Format date to ISO format with time component for backend 
  // Also validates that dates are not in the past
  formatDate: (dateString) => {
    if (!dateString) return null;
    
    try {
      console.log(`Formatting date: ${dateString}`);
      
      // Parse the date and ensure it has a time component
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        console.warn(`Invalid date: ${dateString}, returning null`);
        return null;
      }
      
      // Ensure date is not in the past
      const now = new Date();
      now.setHours(0, 0, 0, 0); // Reset time to start of today for fair comparison
      
      if (date < now) {
        console.warn(`Date ${dateString} is in the past. Only future dates are allowed.`);
        // Return today's date as the minimum allowed date
        return now.toISOString();
      }
      
      // Format as ISO string for backend consumption
      const isoString = date.toISOString();
      console.log(`Formatted date: ${dateString} → ${isoString}`);
      return isoString;
    } catch (error) {
      console.warn(`Error formatting date ${dateString}:`, error);
      return null;
    }
  },

  // Convert data URL to File object (better for form submissions)
  dataURLtoFile: (dataUrl, filename = 'image.jpg') => {
    if (!dataUrl || !dataUrl.startsWith('data:')) {
      return null;
    }
    
    // Extract the content type and base64 data
    const arr = dataUrl.split(',');
    const mime = arr[0].match(/:(.*?);/)[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    
    return new File([u8arr], filename, { type: mime });
  },

  // Get all active advertisements
  getActiveAdvertisements: async () => {
    try {
      // Get from the API
      const response = await api.get(API_URL);
      
      console.log('Advertisement API response:', response.status, response.statusText);
      
      let adsArray = [];
      
      // Handle different response formats:
      // 1. Direct array of advertisements
      // 2. Object with $values array (ASP.NET serialization format)
      // 3. Other formats
      if (response.data) {
        if (Array.isArray(response.data)) {
          // Direct array response
          adsArray = response.data;
        } else if (response.data.$values && Array.isArray(response.data.$values)) {
          // Object with $values array (ASP.NET serialization format)
          adsArray = response.data.$values;
        } else if (typeof response.data === 'object' && response.data !== null) {
          // Check if we have an object with numerical keys containing advertisement objects
          const possibleArrayData = Object.values(response.data).find(val => 
            Array.isArray(val) && val.length > 0 && val[0] && 
            (val[0].imageUrl || val[0].ImageUrl || val[0].id || val[0].Id)
          );
          
          if (possibleArrayData) {
            adsArray = possibleArrayData;
          }
        }
      }
      
      console.log(`API response processed, found ${adsArray.length} total advertisements`);
      
      // Filter for active advertisements only
      const now = new Date();
      const activeAds = adsArray.filter(ad => {
        // Check if active flag is true
        const isActive = ad.active !== undefined ? ad.active : (ad.Active !== undefined ? ad.Active : true);
        if (!isActive) return false;
        
        // Check start date if it exists
        const startDate = ad.startDate || ad.StartDate;
        if (startDate && new Date(startDate) > now) return false;
        
        // Check end date if it exists
        const endDate = ad.endDate || ad.EndDate;
        if (endDate && new Date(endDate) < now) return false;
        
        return true;
      });
      
      console.log(`After filtering, found ${activeAds.length} active advertisements within date range`);
      
      // If we have advertisements, process them
      if (activeAds && activeAds.length > 0) {
        // Standardize format for frontend use (lowercase properties)
        const standardizedAds = activeAds.map(ad => ({
          id: ad.id,
          title: ad.title || ad.Title || '',
          description: ad.description || ad.Description || '',
          buttonText: ad.buttonText || ad.ButtonText || '',
          linkUrl: ad.linkUrl || ad.LinkUrl || '#',
          imageUrl: ad.imageUrl || ad.ImageUrl || '/default-product.jpg',
          displayOrder: ad.displayOrder !== undefined ? ad.displayOrder : (ad.DisplayOrder !== undefined ? ad.DisplayOrder : 0),
          active: true, // We've already filtered, so these are all active
          startDate: ad.startDate || ad.StartDate || null,
          endDate: ad.endDate || ad.EndDate || null,
          createdAt: ad.createdAt || ad.CreatedAt || new Date().toISOString(),
          backgroundColor: ad.backgroundColor || ad.BackgroundColor || '',
          buttonColorHex: ad.buttonColorHex || ad.ButtonColorHex || '#ec4899'
        }))
        // Sort by display order
        .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
        
        console.log(`API response standardized, returned ${standardizedAds.length} advertisements`);
        
        return standardizedAds;
      }
      
      console.warn('No active advertisements found. Returning empty array.');
      return []; // Return empty array if no active ads
    } catch (error) {
      console.error('Error fetching advertisements from API:', error);
      return []; // Return empty array on error
    }
  },

  // Get all advertisements (including inactive ones) for admin management
  getAllAdvertisements: async () => {
    try {
      // Try to get from API
      const response = await api.get(`${API_URL}/all`);
      
      console.log('GetAllAdvertisements API response:', response.status);
      
      let adsArray = [];
      
      // Handle different response formats
      if (response.data) {
        if (Array.isArray(response.data)) {
          // Direct array response
          adsArray = response.data;
        } else if (response.data.$values && Array.isArray(response.data.$values)) {
          // Object with $values array (ASP.NET serialization format)
          adsArray = response.data.$values;
        } else if (typeof response.data === 'object' && response.data !== null) {
          // Check if we have an object with numerical keys containing advertisement objects
          const possibleArrayData = Object.values(response.data).find(val => 
            Array.isArray(val) && val.length > 0 && val[0] && 
            (val[0].imageUrl || val[0].ImageUrl || val[0].id || val[0].Id)
          );
          
          if (possibleArrayData) {
            adsArray = possibleArrayData;
          }
        }
      }
      
      console.log(`Admin API response processed, found ${adsArray.length} advertisements`);
      
      if (adsArray && adsArray.length > 0) {
        // Standardize format for frontend use
        return adsArray.map(ad => ({
          id: ad.id,
          title: ad.title || ad.Title || '',
          description: ad.description || ad.Description || '',
          buttonText: ad.buttonText || ad.ButtonText || '',
          linkUrl: ad.linkUrl || ad.LinkUrl || '#',
          imageUrl: ad.imageUrl || ad.ImageUrl || '/default-product.jpg',
          displayOrder: ad.displayOrder !== undefined ? ad.displayOrder : (ad.DisplayOrder !== undefined ? ad.DisplayOrder : 0),
          active: ad.active !== undefined ? ad.active : (ad.Active !== undefined ? ad.Active : true),
          startDate: ad.startDate || ad.StartDate || null,
          endDate: ad.endDate || ad.EndDate || null,
          backgroundColor: ad.backgroundColor || ad.BackgroundColor || '',
          buttonColorHex: ad.buttonColorHex || ad.ButtonColorHex || '#ec4899',
          createdAt: ad.createdAt || ad.CreatedAt || new Date().toISOString()
        }));
      }
      
      return [];
    } catch (error) {
      console.error('Error fetching all advertisements from API:', error);
      return [];
    }
  },

  // Get advertisement by ID
  getAdvertisement: async (id) => {
    try {
      const response = await api.get(`${API_URL}/${id}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching advertisement ${id}:`, error);
      return null;
    }
  },

  // Create a new advertisement
  createAdvertisement: async (adData) => {
    try {
      const response = await api.post(API_URL, adData);
      return response.data;
    } catch (error) {
      console.error('Error creating advertisement:', error);
      throw error;
    }
  },

  // Update an existing advertisement
  updateAdvertisement: async (id, adData) => {
    try {
      const response = await api.put(`${API_URL}/${id}`, adData);
      return response.data;
    } catch (error) {
      console.error(`Error updating advertisement ${id}:`, error);
      throw error;
    }
  },

  // Delete an advertisement
  deleteAdvertisement: async (id) => {
    try {
      const response = await api.delete(`${API_URL}/${id}`);
      return response.status === 200 || response.status === 204;
    } catch (error) {
      console.error(`Error deleting advertisement ${id}:`, error);
      throw error;
    }
  },

  // Toggle advertisement active status
  toggleActive: async (id) => {
    try {
      const response = await api.put(`${API_URL}/${id}/toggle-active`);
      return response.data;
    } catch (error) {
      console.error(`Error toggling advertisement active state ${id}:`, error);
      throw error;
    }
  },

  // Upload an image to Cloudinary
  uploadToCloudinary: async (file, uploadPreset = 'pfe_nexus') => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', uploadPreset);
      
      const response = await axios.post(
        'https://api.cloudinary.com/v1_1/dhrm2ivon/image/upload',
        formData
      );
      
      return response.data.secure_url;
    } catch (error) {
      console.error('Error uploading to Cloudinary:', error);
      throw error;
    }
  }
}; 