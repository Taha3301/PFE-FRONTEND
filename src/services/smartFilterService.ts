import { api } from './api';

export const smartFilterService = {
  /**
   * Get client-side filters with values for a specific category or entreprise
   * Only returns filters with more than one distinct value
   */
  getClientFilters: async (params: { categoryId?: number; entrepriseId?: string }) => {
    try {
      const response = await api.get('/SmartFilter/client-filters', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching client filters:', error);
      throw error;
    }
  },

  /**
   * Get all characteristic keys used in a category
   * Used for suggesting keys to EntrepriseAdmins during product creation/edit
   */
  getCategoryKeys: async (categoryId: number) => {
    try {
      console.log(`📣 Fetching category keys for categoryId: ${categoryId}`);
      const response = await api.get(`/SmartFilter/category-keys?categoryId=${categoryId}`);
      console.log(`✅ Category keys received:`, response.data);
      // Handle both direct array or { $id, $values } format
      const keys = response.data?.$values || response.data;
      return Array.isArray(keys) ? keys : [];
    } catch (error) {
      console.error('❌ Error fetching category keys:', error);
      throw error;
    }
  },
  
  /**
   * Get all values for a specific key in a category
   * Used for suggesting values to EntrepriseAdmins during product creation/edit
   */
  getKeyValues: async (categoryId: number, key: string) => {
    try {
      console.log(`📣 Fetching values for key "${key}" in categoryId: ${categoryId}`);
      const response = await api.get('/SmartFilter/key-values', { 
        params: { categoryId, key } 
      });
      console.log(`✅ Key values received for "${key}":`, response.data);
      // Handle both direct array or { $id, $values } format
      const values = response.data?.$values || response.data;
      return Array.isArray(values) ? values : [];
    } catch (error) {
      console.error(`❌ Error fetching values for key "${key}":`, error);
      throw error;
    }
  }
}; 