import axios from 'axios';
import { api } from './api';

// Define Advertisement type interface
export interface Advertisement {
  id: string;
  imageUrl: string;
  title: string;
  description: string;
  buttonText: string;
  linkUrl: string;
  backgroundColor?: string;
  buttonColorHex?: string;
  displayOrder?: number;
  active: boolean;
  startDate?: Date | string | null;
  endDate?: Date | string | null;
  createdAt: string;
}

// Local storage key for advertisements
const STORAGE_KEY = 'homeAdvertisements';

// Advertisement Service
export const advertisementService = {
  // Get all active advertisements
  getActiveAdvertisements: async (): Promise<Advertisement[]> => {
    try {
      // Try to fetch from the API first
      try {
        const response = await api.get('/Advertisement');
        if (response.data && Array.isArray(response.data)) {
          return response.data;
        }
      } catch (apiError) {
        console.warn('Could not fetch advertisements from API, falling back to localStorage:', apiError);
      }

      // Fallback to localStorage if API fails
      const savedAds = localStorage.getItem(STORAGE_KEY);
      if (savedAds) {
        const ads = JSON.parse(savedAds) as Advertisement[];
        return ads.filter(ad => ad.active);
      }
      return [];
    } catch (error) {
      console.error('Error fetching advertisements:', error);
      return [];
    }
  },

  // Get all advertisements (including inactive ones) for admin management
  getAllAdvertisements: async (): Promise<Advertisement[]> => {
    try {
      // Try to fetch from the API first
      try {
        const response = await api.get('/Advertisement/all');
        if (response.data && Array.isArray(response.data)) {
          return response.data;
        }
      } catch (apiError) {
        console.warn('Could not fetch all advertisements from API, falling back to localStorage:', apiError);
      }

      // Fallback to localStorage if API fails
      const savedAds = localStorage.getItem(STORAGE_KEY);
      if (savedAds) {
        return JSON.parse(savedAds) as Advertisement[];
      }
      return [];
    } catch (error) {
      console.error('Error fetching all advertisements:', error);
      return [];
    }
  },

  // Save advertisements
  saveAdvertisements: async (advertisements: Advertisement[]): Promise<boolean> => {
    try {
      // Save to localStorage as a fallback
      localStorage.setItem(STORAGE_KEY, JSON.stringify(advertisements));
      
      // Note: Individual updates to API are now handled by updateAdvertisement and createAdvertisement methods
      return true;
    } catch (error) {
      console.error('Error saving advertisements:', error);
      return false;
    }
  },

  // Create a new advertisement on the API
  createAdvertisement: async (advertisementData: any): Promise<Advertisement | null> => {
    try {
      console.log('Creating advertisement with data:', advertisementData);
      const response = await api.post('/Advertisement', advertisementData);
      console.log('Created advertisement response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error creating advertisement:', error);
      throw error;
    }
  },

  // Update an existing advertisement on the API
  updateAdvertisement: async (id: string | number, advertisementData: any): Promise<Advertisement | null> => {
    try {
      console.log(`Updating advertisement ${id} with data:`, advertisementData);
      const response = await api.put(`/Advertisement/${id}`, advertisementData);
      console.log('Updated advertisement response:', response.data);
      return response.data;
    } catch (error) {
      console.error(`Error updating advertisement ${id}:`, error);
      throw error;
    }
  },

  // Delete an advertisement on the API
  deleteAdvertisement: async (id: string | number): Promise<boolean> => {
    try {
      await api.delete(`/Advertisement/${id}`);
      return true;
    } catch (error) {
      console.error(`Error deleting advertisement ${id}:`, error);
      throw error;
    }
  },

  // Upload image to Cloudinary
  uploadImage: async (file: File, uploadPreset = 'pfe_nexus'): Promise<string> => {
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
      console.error('Error uploading image to Cloudinary:', error);
      throw error;
    }
  }
};

export default advertisementService; 