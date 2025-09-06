import { api } from './api';

// Interface for payment info requests
interface PaymentInfoDto {
  paymentMethod: string;
  transactionId?: string;
  updatePaymentMethod?: boolean;
  previousPaymentMethod?: string;
  regeneratePdf?: boolean;
}

interface BankTransfer {
  id: string;
  factureId: string;
  factureCode: string;
  clientId: string;
  clientName: string;
  clientEmail: string;
  amount: number;
  reference: string;
  date: string;
  status: 'pending' | 'approved' | 'rejected' | 'none';
  entrepriseId: string;
  entrepriseName: string;
  notes?: string;
  hasTransferData: boolean;
}

/**
 * Payment Service
 * Handles payment-related operations including bank transfers
 */
export const paymentService = {
  /**
   * Fetch all bank transfers for the current enterprise admin
   */
  getBankTransfers: async (): Promise<BankTransfer[]> => {
    const response = await api.get('/payment/bank-transfers');
    return response.data.$values || response.data;
  },

  /**
   * Fetch bank transfers for the current client
   */
  getClientBankTransfers: async (): Promise<BankTransfer[]> => {
    try {
      // Try using the dedicated client-transfers endpoint which now includes hasBankTransferData
      try {
        const response = await api.get('/payment/client-transfers');
        console.log('Client bank transfers from API:', response.data);
        return response.data.$values || response.data;
      } catch (err) {
        console.error('Error fetching client bank transfers:', err);
        
        // Fallback to the old method
        const invoicesResponse = await api.get('/facture/client');
        const bankInvoices = (invoicesResponse.data.$values || invoicesResponse.data)
          .filter((invoice: any) => invoice.paymentMethod === 'bank');

        if (bankInvoices.length === 0) return [];

        const transfers: BankTransfer[] = [];

        for (const invoice of bankInvoices) {
          let status = 'none';
          let hasTransferData = false;

          try {
            // Use the updated checkTransferStatus which now handles hasBankTransferData
            const statusResult = await paymentService.checkTransferStatus(invoice.factureId);
            if (statusResult) {
              status = statusResult;
              hasTransferData = true;
            }
          } catch (err) {
            console.log(`Could not get status for facture ${invoice.factureId}:`, err);
          }

          transfers.push({
            id: invoice.factureId,
            factureId: invoice.factureId,
            factureCode: invoice.factureCode,
            clientId: '',
            clientName: '',
            clientEmail: '',
            amount: invoice.totalAmount,
            reference: invoice.factureCode,
            date: invoice.generatedAt,
            status: invoice.isPaid ? 'approved' : (['pending', 'approved', 'rejected', 'none'].includes(status) ? status : 'none'),
            entrepriseId: '',
            entrepriseName: '',
            hasTransferData: hasTransferData || invoice.hasTransferData
          });
        }

        return transfers;
      }
    } catch (err) {
      console.error('Error in getClientBankTransfers:', err);
      return [];
    }
  },

  /**
   * Record a bank transfer
   */
  recordBankTransfer: async (factureId: string, transferData: any): Promise<any> => {
    // Prepare data according to BankTransferDto expected by the backend
    // Create the inner transferInfo object with the properties expected by the backend
    const transferInfo = {
      paymentMethod: 'bank',
      clientName: transferData.clientName || '',
      clientEmail: transferData.clientEmail || '',
      clientId: transferData.clientId || '',
      reference: transferData.reference || '',
      amount: transferData.amount || 0,
      // Convert empty string to null for GUID fields to prevent type conversion errors
      entrepriseId: transferData.entrepriseId && transferData.entrepriseId.trim() !== '' ? transferData.entrepriseId : null,
      entrepriseName: transferData.entrepriseName || '',
      regeneratePdf: true // Include flag to regenerate PDF with pending status
    };
    
    // Create the request data with both a top-level PaymentMethod and transferInfo object
    const bankTransferData = { 
      PaymentMethod: 'bank',  // This is the top-level PaymentMethod field required by the backend
      transferInfo 
    };
    
    try {
      console.log(`Recording bank transfer for ${factureId}`, transferData);
      console.log(`Sending bank transfer data to endpoint: /payment/mark-pending/${factureId}`, bankTransferData);
      
      // Use the mark-pending endpoint for handling pending payments
      const response = await api.put(`/payment/mark-pending/${factureId}`, bankTransferData);
      
      // Return success response with data from the server
      return {
        success: true,
        message: 'Votre virement bancaire a bien été enregistré et est en attente de validation',
        factureId: factureId,
        ...response.data
      };
      
    } catch (error: any) {
      console.error('Error in recordBankTransfer:', error);
      
      // Enhanced error logging
      if (error.response) {
        const { status, statusText, data, config } = error.response;
        console.error('Server response:', {
          status,
          statusText,
          data,
          url: config?.url || 'unknown URL'
        });
        
        // Log detailed error response for debugging
        console.error('Detailed error response:', JSON.stringify(data, null, 2));
        console.error('Request data sent:', JSON.stringify(bankTransferData, null, 2));
        
        if (status === 404) {
          console.error('404 Not Found Error: The API endpoint does not exist or is not accessible', {
            requestedUrl: config?.url,
            method: config?.method
          });
        }
      } else if (error.request) {
        // Request was made but no response received
        console.error('No response received from server:', {
          request: error.request
        });
      } else {
        // Error in setting up the request
        console.error('Error setting up the request:', error.message);
      }
      
      throw error;
    }
  },

  /**
   * Approve a bank transfer
   * @returns Promise with data including allTransfersApproved flag
   */
  approveTransfer: async (transferId: string): Promise<any> => {
    try {
      const response = await api.put(`/payment/approve-transfer/${transferId}`);
      console.log('Transfer approval response:', response.data);
      
      // The response now includes:
      // - message: success message
      // - transfersAffected: number of transfers affected (should be 1)
      // - allTransfersApproved: boolean flag indicating if all transfers for the order are now approved
      // - factureId: ID of the approved facture
      
      return response.data;
    } catch (error) {
      console.error('Error approving transfer:', error);
      throw error;
    }
  },

  /**
   * Reject a bank transfer
   * @returns Promise with data including orderCanceled flag
   */
  rejectTransfer: async (transferId: string): Promise<any> => {
    try {
      const response = await api.put(`/payment/reject-transfer/${transferId}`);
      console.log('Transfer rejection response:', response.data);
      
      // The response now includes:
      // - message: success message
      // - factureId: ID of the rejected facture
      // - clientId: ID of the client to notify
      // - status: "rejected"
      // - transferId: ID of the rejected transfer
      // - orderCanceled: boolean flag indicating if the order was canceled

      if (response.data && response.data.factureId) {
        try {
          const clientId = response.data.clientId;
          await api.post('/notification/send', {
            userId: clientId,
            type: 'payment_rejected',
            message: 'Votre virement bancaire a été rejeté par le vendeur.',
            link: `/factures?paymentMethod=bank&status=rejected&factureId=${response.data.factureId}`
          });
        } catch (err) {
          console.error('Failed to send rejection notification:', err);
        }
      }

      return response.data;
    } catch (error) {
      console.error('Error rejecting transfer:', error);
      throw error;
    }
  },

  /**
   * Explicitly regenerate the invoice PDF file to reflect the current payment status
   * @param factureId The ID of the invoice to regenerate PDF for
   * @returns Promise with the regeneration result
   */
  regenerateInvoicePdf: async (factureId: string): Promise<any> => {
    try {
      console.log(`Explicitly regenerating PDF for invoice ${factureId}`);
      const response = await api.post(`/facture/regenerate-pdf/${factureId}`);
      
      console.log('PDF regeneration response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error regenerating invoice PDF:', error);
      // Don't throw - we want to continue even if PDF regeneration fails
      return { success: false, error };
    }
  },

  /**
   * Mark a payment as pending
   * @param factureId The ID of the invoice to mark as pending
   * @param paymentData Payment information
   * @returns Promise with the API response
   */
  markAsPending: async (factureId: string, paymentData: any): Promise<any> => {
    try {
      // Ensure the regeneratePdf flag is set
      const requestData = {
        ...paymentData,
        regeneratePdf: true  // This flag tells the backend to regenerate the PDF with pending status
      };
      
      console.log(`Marking invoice ${factureId} as pending with data:`, requestData);
      
      const response = await api.put(`/payment/mark-pending/${factureId}`, requestData);
      
      // Force regeneration of the PDF if it exists
      if (response.data && response.data.pdfPath) {
        console.log(`PDF path detected (${response.data.pdfPath}), requesting explicit regeneration for pending status`);
        try {
          // Make an explicit call to regenerate the PDF to ensure it shows the pending status
          await paymentService.regenerateInvoicePdf(factureId);
        } catch (pdfError) {
          console.warn('PDF regeneration error:', pdfError);
          // Continue even if PDF regeneration fails
        }
      }
      
      return response.data;
    } catch (error) {
      console.error('Error marking invoice as pending:', error);
      throw error;
    }
  },

  /**
   * Check the status of a bank transfer for a given invoice
   */
  checkTransferStatus: async (factureId: string): Promise<string | null> => {
    try {
      console.log(`Checking transfer status for ${factureId}`);
      // First try the dedicated endpoint
      try {
        const response = await api.get(`/payment/transfer-status/${factureId}`);
        console.log('Transfer status response:', response.data);
        
        // If we got a response with hasBankTransferData flag
        if (response.data && response.data.hasBankTransferData !== undefined) {
          // If the invoice has bank transfer data, return the status
          if (response.data.hasBankTransferData) {
            return response.data.status || 'pending';
          } else {
            // If no transfer data exists, return null or 'none' to indicate no transfer initiated yet
            return null;
          }
        }
        
        // Fallback to the old behavior
        return response.data?.status || null;
      } catch (primaryError) {
        console.log('Primary status check failed for ' + factureId + ':', primaryError);
        
        // If the primary check fails, try getting the facture directly
        const factureResponse = await api.get(`/facture/${factureId}`);
        if (factureResponse.data) {
          // If HasBankTransferData is false, return null to indicate no transfer exists
          if (factureResponse.data.hasBankTransferData === false) {
            return null;
          }
          // Otherwise return pending as a safe default
          return 'pending';
        }
        return null;
      }
    } catch (error) {
      console.error('Error checking transfer status:', error);
      return null;
    }
  }
};
