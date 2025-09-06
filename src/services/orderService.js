import axios from 'axios';
import { api } from './api';

export const orderService = {
  /**
   * Fetch all orders for the authenticated user
   * @param {Object} params - Query parameters for filtering orders
   * @returns {Promise} Promise with order data
   */
  async getOrders(params = {}) {
    try {
      const response = await api.get('/order/history', { params });
      console.log('Order service response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching orders:', error);
      throw error;
    }
  },
  
  /**
   * Fetch a specific order by ID
   * @param {string} orderId - The ID of the order to fetch
   * @returns {Promise} Promise with order details
   */
  async getOrderById(orderId) {
    try {
      const response = await api.get(`/order/${orderId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching order ${orderId}:`, error);
      throw error;
    }
  },
  
  /**
   * Create a new order
   * @param {Object} orderData - Order data including shipping address and items
   * @returns {Promise} Promise with the created order
   */
  async createOrder(orderData) {
    try {
      console.log('Creating order with data:', orderData);
      const response = await api.post('/order', orderData);
      console.log('Order creation response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error creating order:', error);
      throw error;
    }
  },
  
  /**
   * Cancel an order
   * @param {string} orderId - The ID of the order to cancel
   * @returns {Promise} Promise with the cancellation result
   */
  async cancelOrder(orderId) {
    try {
      console.log(`Calling cancel endpoint for order: ${orderId}`);
      const response = await api.post(`/order/cancel/${orderId}`);
      console.log('Cancel order response:', response.data);
      return response.data;
    } catch (error) {
      console.error(`Error cancelling order ${orderId}:`, error);
      throw error;
    }
  },
  
  /**
   * Update order status
   * @param {string} orderId - The ID of the order to update
   * @param {string} status - New status for the order
   * @returns {Promise} Promise with the update result
   */
  async updateOrderStatus(orderId, status) {
    try {
      const response = await api.put(`/order/${orderId}`, { status });
      return response.data;
    } catch (error) {
      console.error(`Error updating order ${orderId}:`, error);
      throw error;
    }
  },
  
  /**
   * Generate or download an invoice for an order
   * @param {string} orderId - The ID of the order to get the invoice for
   * @returns {Promise} Promise with invoice data or download info
   */
  async getInvoice(orderId) {
    try {
      const response = await api.get(`/order/${orderId}/invoice`, {
        responseType: 'blob'
      });
      
      // Create a download link for the PDF
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `invoice-${orderId}.pdf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      return true;
    } catch (error) {
      console.error(`Error getting invoice for order ${orderId}:`, error);
      throw error;
    }
  },
  
  /**
   * Get invoice information for a specific order
   * @param {string} orderId - The order ID to fetch the invoice for
   * @returns {Promise} Promise with invoice data
   */
  async getOrderInvoice(orderId) {
    try {
      console.log(`Fetching invoice for order: ${orderId}`);
      const response = await api.get(`/facture/by-order/${orderId}`);
      return response.data;
    } catch (error) {
      console.error(`Error fetching invoice for order ${orderId}:`, error);
      throw error;
    }
  },
  
  /**
   * View or download invoice PDF for an order
   * @param {string} orderId - The order ID (optional)
   * @param {string} invoiceId - The invoice ID
   * @param {boolean} download - Whether to download or view the file
   * @param {string} invoiceCode - Optional invoice code to use for the filename
   * @returns {Promise} Promise with the result
   */
  async viewOrDownloadInvoice(orderId, invoiceId, download = false, invoiceCode = null) {
    try {
      console.log(`${download ? 'Downloading' : 'Viewing'} invoice ${invoiceId}`);
      
      const response = await api.get(`/facture/download/${invoiceId}`, {
        responseType: 'blob'
      });
      
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      
      if (download) {
        // Download file with invoice code as filename if provided
        const link = document.createElement('a');
        link.href = url;
        const filename = invoiceCode ? `${invoiceCode}.pdf` : `invoice-${invoiceId}.pdf`;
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
      console.error(`Error with invoice ${download ? 'download' : 'view'} for order ${orderId || 'unknown'}:`, error);
      throw error;
    }
  }
}; 