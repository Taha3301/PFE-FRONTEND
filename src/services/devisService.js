import { api } from './api';

export const devisService = {
  /**
   * Get all quotes for an enterprise admin
   * @returns {Promise} Promise with quotes data
   */
  async getEntrepriseDevis() {
    try {
      const response = await api.get('/devis/entreprise');
      return response.data;
    } catch (error) {
      console.error('Error fetching enterprise quotes:', error);
      throw error;
    }
  },

  /**
   * Get all quotes for a client
   * @returns {Promise} Promise with quotes data
   */
  async getClientDevis() {
    try {
      console.log('Calling API: GET /devis/client');
      const response = await api.get('/devis/client');
      const data = response.data;
  
      let quotes = [];
  
      if (data?.quotes?.$values && Array.isArray(data.quotes.$values)) {
        quotes = data.quotes.$values;
      } else if (Array.isArray(data.quotes)) {
        quotes = data.quotes;
      } else {
        console.warn('⚠️ Unexpected quote format:', data.quotes);
      }
  
      // Optionally clean up each quote if needed
      quotes = quotes.map(q => ({
        ...q,
        totalAmount: Number(q.totalAmount || 0),
        items: Array.isArray(q.items?.$values) ? q.items.$values : []
      }));
  
      return quotes;
    } catch (error) {
      console.error('❌ Error fetching client quotes:', error);
      if (error.response) {
        console.error('Server responded with:', {
          status: error.response.status,
          statusText: error.response.statusText,
          data: error.response.data
        });
      }
      throw error;
    }
  }
  
  ,

  /**
   * Get a specific quote by ID
   * @param {string} devisId - The quote ID
   * @returns {Promise} Promise with quote data
   */
  async getDevisById(devisId) {
    try {
      const response = await api.get(`/devis/${devisId}`);
      console.log('Raw response from API:', response);
      
      // Validate and transform data
      let data = response.data;
      
      // Check if data is valid
      if (!data) {
        console.error('API returned null or undefined data');
        return null;
      }

      // Log the raw data structure to help debug
      console.log('Raw data structure:', {
        type: typeof data,
        hasValues: data.$values !== undefined,
        clientName: data.clientName,
        clientEmail: data.clientEmail
      });
      
      // Handle case where the response might be wrapped in a $values array
      if (data.$values && Array.isArray(data.$values)) {
        // Find the quote with matching ID in the array
        const foundDevis = data.$values.find(d => d.devisId === devisId);
        if (foundDevis) {
          data = foundDevis;
          console.log('Found quote in $values array:', data.devisCode);
        } else {
          console.error('Could not find quote with ID', devisId, 'in $values array');
        }
      }
      
      // Validate items and fix price formats
      if (data.items) {
        // Handle case where items is not an array (common in .NET responses)
        if (!Array.isArray(data.items)) {
          console.warn('Items is not an array, attempting to convert');
          
          // Try to handle $values convention from .NET
          if (data.items.$values && Array.isArray(data.items.$values)) {
            data.items = data.items.$values;
          } 
          // If it's an object but not an array, try to extract values
          else if (typeof data.items === 'object') {
            const itemsArray = Object.values(data.items).filter(val => val && typeof val === 'object');
            if (itemsArray.length > 0) {
              data.items = itemsArray;
            } else {
              data.items = [];
            }
          } else {
            // If all else fails, set to empty array
            data.items = [];
          }
        }
        
        // Now we can safely map the array
        if (Array.isArray(data.items)) {
          data.items = data.items.map(item => ({
            ...item,
            unitPrice: item.unitPrice != null ? Number(item.unitPrice) : 0,
            totalPrice: item.totalPrice != null ? Number(item.totalPrice) : 0,
            quantity: item.quantity != null ? Number(item.quantity) : 0
          }));
        }
      } else {
        // Initialize items as empty array if missing
        data.items = [];
      }
      
      // Fix totalAmount if needed
      data.totalAmount = data.totalAmount != null ? Number(data.totalAmount) : 0;
      
      console.log('Final processed quote data:', {
        devisCode: data.devisCode,
        clientName: data.clientName,
        clientEmail: data.clientEmail
      });
      
      return data;
    } catch (error) {
      console.error(`Error fetching quote ${devisId}:`, error);
      throw error;
    }
  },

  /**
   * Create a new quote
   * @param {Object} devis - The quote data
   * @returns {Promise} Promise with the created quote
   */
  async createDevis(devis) {
    try {
      const response = await api.post('/devis', devis);
      return response.data;
    } catch (error) {
      console.error('Error creating quote:', error);
      throw error;
    }
  },

  /**
   * Update a quote's status (accept/reject)
   * @param {string} devisId - The quote ID
   * @param {Object} statusUpdate - The status update data
   * @returns {Promise} Promise with result
   */
  async updateDevisStatus(devisId, { status, rejectReason = '' }) {
    try {
      const response = await api.put(`/devis/${devisId}/status`, {
        status,
        rejectReason // ✅ always send this even if empty
      });
      return response.data;
    } catch (error) {
      console.error(`Error updating quote ${devisId} status:`, error);
      if (error.response) {
        console.error('❌ Server Error:', {
          status: error.response.status,
          data: error.response.data
        });
      }
      throw error;
    }
  },

  /**
   * Download a quote PDF
   * @param {string} devisId - The quote ID to download
   * @param {boolean} download - Whether to download or view
   * @param {string} devisCode - Optional code to use in the filename
   * @returns {Promise} Promise with result
   */
  async downloadDevis(devisId, download = true, devisCode = null) {
    try {
      // If no devisCode was provided, try to fetch it first
      let filename = 'quote.pdf';
      if (!devisCode) {
        try {
          // Try to fetch the quote details to get the code
          const devisDetails = await this.getDevisById(devisId);
          if (devisDetails && devisDetails.devisCode) {
            devisCode = devisDetails.devisCode;
          }
        } catch (err) {
          console.warn('Could not fetch devis code for filename:', err);
          // Continue with default name if unable to fetch
        }
      }
      
      // Set filename based on devisCode if available
      if (devisCode) {
        filename = `${devisCode}.pdf`;
      } else {
        filename = `quote-${devisId}.pdf`;
      }
      
      const response = await api.get(`/devis/download/${devisId}`, {
        responseType: 'blob'
      });
      
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      
      if (download) {
        // Download file
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        // Open in new window
        window.open(url, '_blank');
      }
      
      // Clean up
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 100);
      
      return true;
    } catch (error) {
      console.error(`Error with quote ${devisId} download:`, error);
      throw error;
    }
  },

  /**
   * Delete a quote
   * @param {string} devisId - The quote ID to delete
   * @returns {Promise} Promise with result
   */
  async deleteDevis(devisId) {
    try {
      const response = await api.delete(`/devis/${devisId}`);
      return response.data;
    } catch (error) {
      console.error(`Error deleting quote ${devisId}:`, error);
      throw error;
    }
  },

  /**
   * Reset a quote's status back to Pending
   * @param {string} devisId - The quote ID
   * @returns {Promise} Promise with result
   */
  async resetDevisStatus(devisId) {
    try {
      console.log(`Resetting quote ${devisId} status back to Pending`);
      const response = await api.put(`/devis/${devisId}/reset`);
      return response.data;
    } catch (error) {
      console.error(`Error resetting quote ${devisId} status:`, error);
      if (error.response) {
        console.error('❌ Server Error:', {
          status: error.response.status,
          data: error.response.data
        });
      }
      throw error;
    }
  }
}; 