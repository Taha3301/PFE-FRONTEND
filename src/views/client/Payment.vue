<template>
  <div class="container mx-auto px-4 py-8">
    <div class="max-w-2xl mx-auto bg-white rounded-lg shadow-md overflow-hidden">
      <div class="p-6">
        <div class="flex justify-between items-center mb-6">
          <h1 class="text-3xl font-bold">{{ isQuotePayment ? 'Paiement du devis' : 'Paiement de Facture' }}</h1>
          <div class="flex gap-2">
            <button @click="goBackToInvoices" class="bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium py-2 px-4 rounded-lg flex items-center">
              <font-awesome-icon :icon="['fas', 'arrow-left']" class="mr-2" />
              {{ isQuotePayment ? 'Retour aux devis' : 'Retour aux factures' }}
            </button>
          </div>
        </div>
        
        <div v-if="loading" class="text-center py-8">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p class="text-gray-600 mt-4">{{ isQuotePayment ? 'Chargement des détails du devis...' : 'Chargement des détails de la facture...' }}</p>
        </div>
        
        <div v-else-if="error" class="bg-red-50 border border-red-200 text-red-800 rounded-lg p-4 mb-6">
          <p>{{ error }}</p>
          <button @click="goBackToInvoices" class="mt-4 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700">
            {{ isQuotePayment ? 'Retour aux devis' : 'Retour aux factures' }}
          </button>
        </div>
        
        <div v-else>
          <div class="mb-6 p-4 bg-gray-50 rounded-lg shadow-sm">
            <h2 class="text-xl font-semibold mb-3 text-gray-800 border-b pb-2">{{ isQuotePayment ? 'Détails du devis' : 'Détails de la facture' }}</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div class="bg-white p-3 rounded-lg shadow-sm">
                <p class="text-gray-600 text-sm">{{ isQuotePayment ? 'Numéro de devis' : 'Numéro de facture' }}</p>
                <p class="font-medium">{{ invoice.factureCode }}</p>
              </div>
              <div class="bg-white p-3 rounded-lg shadow-sm">
                <p class="text-gray-600 text-sm">Date</p>
                <p class="font-medium">{{ formatDate(invoice.generatedAt) }}</p>
              </div>
              <div class="bg-white p-3 rounded-lg shadow-sm">
                <p class="text-gray-600 text-sm">Montant</p>
                <p class="font-bold text-xl text-blue-600">{{ formatPrice(invoice.totalAmount) }}</p>
              </div>
              <div class="bg-white p-3 rounded-lg shadow-sm">
                <p class="text-gray-600 text-sm">{{ isQuotePayment ? 'Statut du devis' : 'Statut' }}</p>
                <p class="font-medium mt-1">
                  <span class="px-2 py-1 text-xs rounded-full" 
                        :class="isQuotePayment ? 'bg-green-100 text-green-800' : (invoice.isPaid ? 'bg-green-100 text-green-800' : 'bg-amber-100 text-amber-800')">
                    {{ isQuotePayment ? 'Accepté' : (invoice.isPaid ? 'Payée' : 'En attente') }}
                  </span>
                </p>
              </div>
            </div>
          </div>
          
          <div v-if="!invoice.isPaid" class="mb-8">
            <h2 class="text-xl font-semibold mb-4 text-gray-800">Méthode de paiement</h2>
            
            <div class="space-y-4 md:grid md:grid-cols-2 md:gap-4 md:space-y-0">
              <div class="border rounded-lg p-4 cursor-pointer hover:bg-gray-50 transition-colors duration-200"
                   :class="{'border-orange-500 bg-orange-50 shadow-md': selectedMethod === 'cod', 'hover:border-orange-300': selectedMethod !== 'cod'}"
                   @click="selectedMethod = 'cod'">
                <div class="flex items-center">
                  <div class="w-6 h-6 rounded-full border flex items-center justify-center mr-3 border-orange-500">
                    <div v-if="selectedMethod === 'cod'" class="w-4 h-4 rounded-full bg-orange-500"></div>
                  </div>
                  <div>
                    <p class="font-medium text-orange-700">Paiement à la livraison</p>
                    <p class="text-sm text-gray-600">Payez en espèces ou par carte lors de la réception</p>
                  </div>
                </div>
              </div>
              
              <div class="border rounded-lg p-4 cursor-pointer hover:bg-gray-50 transition-colors duration-200"
                   :class="{'border-green-500 bg-green-50 shadow-md': selectedMethod === 'bank', 'hover:border-green-300': selectedMethod !== 'bank'}"
                   @click="selectedMethod = 'bank'">
                <div class="flex items-center">
                  <div class="w-6 h-6 rounded-full border flex items-center justify-center mr-3 border-green-500">
                    <div v-if="selectedMethod === 'bank'" class="w-4 h-4 rounded-full bg-green-500"></div>
                  </div>
                  <div>
                    <p class="font-medium text-green-700">Virement bancaire</p>
                    <p class="text-sm text-gray-600">Payer par transfert bancaire</p>
                  </div>
                </div>
              </div>
            </div>
            
            <!-- Cash on Delivery Details -->
            <div v-if="selectedMethod === 'cod'" class="mt-6 bg-gray-50 p-4 rounded-lg" id="cod-section">
              <div class="flex items-start mb-4">
                <div class="rounded-full bg-orange-100 p-2 mr-3 flex-shrink-0">
                  <font-awesome-icon :icon="['fas', 'money-bill-wave']" class="text-orange-500" />
                </div>
                <div>
                  <p class="text-gray-700 font-medium">Vous paierez à la livraison.</p>
                  <p class="text-sm text-gray-600 mt-1">Les modes de paiement acceptés à la livraison sont les espèces et la carte bancaire.</p>
                </div>
              </div>
              <div class="bg-orange-50 p-3 rounded border border-orange-100 mb-4 text-sm">
                <p class="text-orange-800"><span class="font-semibold">Note:</span> Votre commande sera préparée immédiatement et vous pourrez la payer lors de la livraison.</p>
              </div>
              <div class="text-center">
                <button @click="processCOD" class="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition flex items-center justify-center gap-2 mx-auto">
                  <font-awesome-icon v-if="processing" icon="circle-notch" class="animate-spin" />
                  <font-awesome-icon v-else :icon="['fas', 'money-bill-wave']" />
                  <span>Confirmer le paiement à la livraison</span>
                </button>
              </div>
            </div>
            
            <!-- Bank Transfer Details -->
            <div v-if="selectedMethod === 'bank'" class="mt-6 bg-gray-50 p-4 rounded-lg" id="bank-section">
              <p class="text-gray-700 mb-4">Veuillez effectuer un virement bancaire avec les informations suivantes :</p>
              <div class="mb-4 p-4 bg-white rounded border shadow-sm overflow-auto max-h-60">
                <div class="space-y-2">
                  <p class="mb-2 flex flex-wrap"><span class="font-semibold min-w-28 inline-block">Bénéficiaire:</span> {{ invoice.entrepriseName || "Entreprise" }}</p>
                  <p class="mb-2 flex flex-wrap"><span class="font-semibold min-w-28 inline-block">RIB:</span> <span class="font-mono">{{ invoice.entrepriseRib || "Information non disponible" }}</span></p>
                  <p class="mb-2 flex flex-wrap"><span class="font-semibold min-w-28 inline-block">Référence:</span> <span class="font-mono">{{ invoice.factureCode }}</span></p>
                  <p class="mb-2 text-red-600 font-semibold flex flex-wrap"><span class="font-semibold min-w-28 inline-block">Montant:</span> {{ formatPrice(invoice.totalAmount) }}</p>
                </div>
              </div>
              <p class="text-sm text-gray-600 mb-4 bg-yellow-50 p-3 rounded border border-yellow-100">
                <span class="font-semibold block mb-1">Important:</span> 
                Veuillez indiquer le numéro de facture dans le libellé du virement pour faciliter l'identification de votre paiement.
              </p>
              <div class="text-center">
                <button @click="processBankTransfer" class="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center justify-center gap-2 mx-auto">
                  <font-awesome-icon v-if="processing" icon="circle-notch" class="animate-spin" />
                  <font-awesome-icon v-else :icon="['fas', 'university']" />
                  <span>J'ai effectué le virement</span>
                </button>
              </div>
            </div>
            
            <div v-if="!selectedMethod" class="mt-6 text-center text-gray-500">
              <p>Veuillez sélectionner une méthode de paiement pour continuer.</p>
            </div>
          </div>
          
          <div v-else class="text-center py-8">
            <font-awesome-icon :icon="['fas', 'check-circle']" class="text-5xl text-green-500 mb-4" />
            <h2 class="text-2xl font-semibold text-gray-700 mb-2">Cette facture est déjà payée</h2>
            <p class="text-gray-600 mb-6">Vous pouvez télécharger votre facture depuis la page des factures.</p>
            <button @click="goBackToInvoices" class="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
              Retour aux factures
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch, onUnmounted, onBeforeUnmount } from 'vue';
import { useRoute, useRouter, onBeforeRouteUpdate, onBeforeRouteLeave } from 'vue-router';
import { api } from '@/services/api';
import { paymentService } from '@/services/paymentService';
import { toast } from 'vue3-toastify';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { library } from '@fortawesome/fontawesome-svg-core';
import { useAuthStore } from '@/stores/authStore';
import { devisService } from '@/services/devisService';
import { 
  faCheckCircle, 
  faCircleNotch, 
  faMoneyBillWave,
  faUniversity,
  faArrowLeft,
  faLock
} from '@fortawesome/free-solid-svg-icons';

// Register FontAwesome icons
library.add(
  faCheckCircle, 
  faCircleNotch, 
  faMoneyBillWave, 
  faUniversity,
  faArrowLeft,
  faLock
);

// Interface for invoice data
interface Invoice {
  factureId: string;
  factureCode: string;
  generatedAt: string;
  totalAmount: number;
  isPaid: boolean;
  pdfPath?: string;
  orderId?: string;
  entrepriseName?: string;
  entrepriseRib?: string;
  entrepriseId?: string;
  paymentMethod?: string;
  transferStatus?: string;
  paymentStatus?: string;
}

// Add interface for devis data
interface Devis {
  devisId: string;
  devisCode: string;
  generatedAt: string;
  totalAmount: number;
  status: string;
  clientId: string;
  entrepriseId?: string;
  entrepriseName?: string;
  entrepriseRib?: string;
}

const route = useRoute();
const router = useRouter();
const authStore = useAuthStore();

// State variables
const invoice = ref<Invoice>({
  factureId: '',
  factureCode: '',
  generatedAt: new Date().toISOString(),
  totalAmount: 0,
  isPaid: false
});
const loading = ref(true);
const error = ref('');
const processing = ref(false);
const selectedMethod = ref('');
const isQuotePayment = ref(false);

// Get identifiers from URL parameter
const factureId = computed(() => route.query.factureId as string);
const devisId = computed(() => route.query.devisId as string);
const paymentReference = computed(() => route.query.reference as string || invoice.value.factureCode);
const paymentAmount = computed(() => {
  const queryAmount = route.query.amount;
  return queryAmount ? Number(queryAmount) : invoice.value.totalAmount;
});

// Process Cash on Delivery payment
const processCOD = async () => {
  processing.value = true;
  try {
    // Determine which ID to use for payment
    const paymentId = isQuotePayment.value ? devisId.value : factureId.value;
    
    if (!paymentId) {
      throw new Error(`No valid ID found for ${isQuotePayment.value ? 'quote' : 'invoice'} payment`);
    }
    
    console.log(`Processing COD payment for ${isQuotePayment.value ? 'quote' : 'invoice'} ${paymentId}`);
    
    // Update the invoice status
    const response = await api.put(`/payment/mark-pending/${paymentId}`, {
      paymentMethod: 'cod'
    });
    
    if (response.data && response.status === 200) {
      // Update the order status if we have an order ID
      if (invoice.value.orderId) {
        try {
          // Update the order status to Processing or Pending
          await api.put(`/order/${invoice.value.orderId}`, { 
            status: 'Processing',
            paymentMethod: 'cod'
          });
          console.log(`Updated order ${invoice.value.orderId} status for COD`);
        } catch (orderErr) {
          console.error('Error updating order status:', orderErr);
        }
      }
      
      toast.success('Paiement à la livraison confirmé', {
        position: "top-right",
        autoClose: 3000
      });
      
      // Redirect back to appropriate page after a short delay
      setTimeout(() => {
        if (isQuotePayment.value) {
          window.location.href = '/quotes';
        } else {
          window.location.href = '/factures';
        }
      }, 2000);
    } else {
      throw new Error('Le paiement n\'a pas pu être traité');
    }
  } catch (error) {
    console.error('Error processing COD payment:', error);
    
    // Detailed error logging
    if (error.response) {
      console.error('API Error during COD processing:', error);
      console.error('Server response error:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data,
        url: error.response.config?.url
      });
    }
    
    toast.error('Erreur lors de la confirmation du paiement à la livraison', {
      position: "top-right",
      autoClose: 3000
    });
  } finally {
    processing.value = false;
  }
};

// Validate bank transfer fields
const validateBankTransferFields = () => {
  // Check if this is a wire transfer or virement bancaire payment
  if (selectedMethod.value !== 'bank') {
    toast.error('Veuillez sélectionner le mode de paiement par virement bancaire', {
      position: "top-right",
      autoClose: 3000
    });
    return false;
  }
  
  // This method doesn't need intense validation as it's just indicating the user
  // has made a bank transfer, which will be verified by the admin
  return true;
};

// Process Bank Transfer payment
const processBankTransfer = async () => {
  if (!validateBankTransferFields()) {
    return;
  }
  
  processing.value = true;
  error.value = null;
  
  try {
    // Determine which ID to use for payment
    const paymentId = isQuotePayment.value ? devisId.value : factureId.value;
    
    if (!paymentId) {
      throw new Error(`No valid ID found for ${isQuotePayment.value ? 'quote' : 'invoice'} payment`);
    }
    
    console.log(`Processing bank transfer for ${isQuotePayment.value ? 'quote' : 'invoice'} ${paymentId}`, {
      isQuotePayment: isQuotePayment.value,
      devisId: devisId.value,
      factureId: factureId.value
    });
    
    // Ensure we have the complete invoice details before proceeding
    let invoiceDetails;
    try {
      console.log(`Fetching complete invoice details for ${paymentId}`);
      const invoiceResponse = await api.get(`/facture/${paymentId}`);
      invoiceDetails = invoiceResponse.data;
      console.log('Fetched invoice details:', invoiceDetails);
    } catch (fetchError) {
      console.error('Error fetching invoice details:', fetchError);
      // Continue with what we have, but log the error
    }
    
    // Prepare bank transfer data
    const transferData = {
      paymentMethod: 'bank',
      
      // Client information
      clientName: authStore.user?.fullName || '',
      clientEmail: authStore.user?.email || '',
      clientId: authStore.user?.id || '',
      
      // Payment details
      reference: paymentReference.value || (invoiceDetails?.factureCode) || invoice.value.factureCode || '',
      amount: paymentAmount.value || (invoiceDetails?.totalAmount) || invoice.value.totalAmount || 0,
      
      // Enterprise details - crucial for the backend validation
      entrepriseId: (invoiceDetails?.entrepriseId) || invoice.value.entrepriseId || '',
      entrepriseName: (invoiceDetails?.entrepriseName) || invoice.value.entrepriseName || ''
    };
    
    console.log(`Sending bank transfer data to paymentService.recordBankTransfer:`, transferData);
    
    // Process the payment
    const response = await paymentService.recordBankTransfer(paymentId, transferData);
    
    if (response) {
      // Update local invoice object
      invoice.value.paymentMethod = 'bank';
      
      toast.success('Virement bancaire enregistré', {
        position: "top-right",
        autoClose: 3000
      });
      
      toast.info('Nous traiterons votre commande dès réception du paiement', {
        position: "top-right",
        autoClose: 4000
      });
      
      // Instead of completely removing the bank transfer info, check if we need to keep it
      try {
        const storedInfo = localStorage.getItem('bankTransferInfo');
        if (storedInfo) {
          // Get the current order ID from the URL or stored info
          const orderId = route.query.orderId || JSON.parse(storedInfo).orderId;
          
          // Check if there are still unpaid invoices for this order
          const response = await api.get(`/facture/by-order/${orderId}`);
          const invoices = response.data.$values || response.data;
          
          // Filter for unpaid bank transfer invoices
          const unpaidBankInvoices = invoices.filter(inv => 
            inv.paymentMethod === 'bank' && 
            !inv.isPaid && 
            inv.factureId !== paymentId // Exclude the one we just paid
          );
          
          console.log(`Found ${unpaidBankInvoices.length} remaining unpaid bank invoices`);
          
          if (unpaidBankInvoices.length > 0) {
            // We still have invoices to pay, keep the info but update it
            console.log('Still have invoices to pay, keeping bank transfer info in localStorage');
            // No need to update anything in localStorage, just keep it as is
          } else {
            // All invoices are paid, remove the info
            console.log('All invoices are paid, removing bank transfer info from localStorage');
            localStorage.removeItem('bankTransferInfo');
          }
        }
      } catch (e) {
        console.error('Error handling bank transfer info in localStorage:', e);
        // If there's an error, don't remove the info to be safe
      }
      
      // Redirect back to invoices page after a short delay
      setTimeout(() => {
        if (isQuotePayment.value) {
          window.location.href = '/quotes';
        } else {
          // Add returnFromPayment=true parameter to the URL and the specific invoice ID that was paid
          window.location.href = `/factures?returnFromPayment=true&paidInvoice=${paymentId}`;
        }
      }, 2000);
    } else {
      throw new Error('Le paiement n\'a pas pu être traité');
    }
  } catch (error) {
    console.error('Error processing bank transfer:', error);
    
    // Detailed error logging
    if (error.response) {
      console.error('API Error during bank transfer processing:', error);
      console.error('Server response error:', {
        status: error.response.status,
        statusText: error.response.statusText,
        data: error.response.data,
        url: error.response.config?.url
      });
    }
    
    // Show more specific error messages based on the error
    if (error.response?.status === 404) {
      toast.error('Erreur: L\'API demandée n\'existe pas (404)', {
        position: "top-right",
        autoClose: 5000
      });
    } else {
      toast.error('Erreur lors de l\'enregistrement du virement bancaire', {
        position: "top-right",
        autoClose: 3000
      });
    }
  } finally {
    processing.value = false;
  }
};

// Fetch invoice details
const fetchInvoiceDetails = async () => {
  // Check if this is a quote payment
  if (devisId.value) {
    isQuotePayment.value = true;
    try {
      loading.value = true;
      console.log(`Fetching quote details for ID: ${devisId.value}`);
      
      // Get quote details from devisService
      const response = await api.get(`/devis/${devisId.value}`);
      console.log('Quote details response:', response);
      
      if (response.data) {
        // Map quote data to invoice format for payment processing
        invoice.value = {
          factureId: response.data.devisId,
          factureCode: response.data.devisCode || paymentReference.value,
          generatedAt: response.data.generatedAt,
          totalAmount: response.data.totalAmount || paymentAmount.value,
          isPaid: false,
          entrepriseName: response.data.entrepriseName,
          entrepriseRib: response.data.entrepriseRib,
          entrepriseId: response.data.entrepriseId
        };
        
        // Log key data for debugging
        console.log('Quote payment data mapped to invoice format:', {
          devisId: response.data.devisId,
          devisCode: response.data.devisCode,
          entrepriseName: response.data.entrepriseName,
          entrepriseRib: response.data.entrepriseRib,
          entrepriseId: response.data.entrepriseId
        });
        
        // Check if RIB is missing and log a warning
        if (!response.data.entrepriseRib) {
          console.warn('WARNING: No RIB information found in quote data!');
        }
      } else {
        error.value = 'Impossible de récupérer les détails du devis';
      }
    } catch (err) {
      console.error("Error fetching quote details:", err);
      error.value = 'Erreur lors du chargement du devis';
    } finally {
      loading.value = false;
    }
    return;
  }
  
  // Original invoice handling code
  if (!factureId.value) {
    error.value = 'Identifiant de facture manquant';
    loading.value = false;
    return;
  }
  
  try {
    loading.value = true;
    console.log(`Fetching invoice details for ID: ${factureId.value}`);
    
    const response = await api.get(`/facture/${factureId.value}`);
    console.log('Invoice details response:', response);
    console.log('Response data structure:', JSON.stringify(response.data, null, 2));
    console.log('Response data entrepriseRib:', response.data.entrepriseRib);
    
    if (response.data) {
      invoice.value = response.data;
      
      // Check for orderId in URL query parameters 
      const orderId = route.query.orderId as string;
      if (orderId && !invoice.value.orderId) {
        invoice.value.orderId = orderId;
        console.log(`Added orderId ${orderId} to invoice data`);
      }
      
      // If invoice is already paid, show notification
      if (invoice.value.isPaid) {
        toast.info('Cette facture est déjà payée', {
          position: "top-right",
          autoClose: 3000
        });
        
        // Redirect to invoices page after a delay
        setTimeout(() => {
          router.push('/factures');
        }, 2000);
        return;
      }
      
      // Check if a bank transfer is already pending for this invoice
      // BUT skip this check if we're coming from the multiple transfers page
      const fromMultipleTransfers = route.query.from === 'multipleTransfers';
      if (invoice.value.paymentMethod === 'bank' && 
          (invoice.value.transferStatus === 'pending' || invoice.value.paymentStatus === 'Pending') &&
          !fromMultipleTransfers) {
        toast.info('Un paiement par virement est déjà en attente d\'approbation pour cette facture', {
          position: "top-right",
          autoClose: 5000
        });
        
        // Redirect to invoices page after a delay
        setTimeout(() => {
          router.push('/factures');
        }, 2000);
        return;
      }
      
      // Set enterprise details from the response
      invoice.value.entrepriseName = response.data.entrepriseName || "Entreprise";
      invoice.value.entrepriseRib = response.data.entrepriseRib || "Information non disponible";
      console.log('Using RIB from response:', invoice.value.entrepriseRib);
    } else {
      error.value = 'Impossible de récupérer les détails de la facture';
    }
  } catch (err) {
    if (typeof err === 'object' && err !== null && 'response' in err) {
      const e = err as { response: { status: number } };

      switch (e.response.status) {
        case 401:
          error.value = 'Session expirée. Veuillez vous reconnecter.';
          break;
        case 403:
          error.value = 'Vous n\'avez pas accès à cette facture.';
          break;
        case 404:
          error.value = 'Facture introuvable.';
          break;
        default:
          error.value = `Erreur lors du chargement de la facture (${e.response.status})`;
      }
    } else {
      error.value = 'Erreur de connexion au serveur';
    }
  } finally {
    loading.value = false;
  }
};

// Format price for display
const formatPrice = (price: number) => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'TND'
  }).format(price);
};

// Format date for display
const formatDate = (dateString: string) => {
  const options: Intl.DateTimeFormatOptions = {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  };
  return new Date(dateString).toLocaleDateString('fr-FR', options);
};

// Navigate back based on payment type
const goBackToInvoices = async () => {
  if (isQuotePayment.value) {
    try {
      // Reset the quote status to "Pending" if we have a devis ID
      if (devisId.value) {
        console.log(`Attempting to reset quote ${devisId.value} status to "Pending"...`);
        
        // First check the current status of the quote
        try {
          const currentDevis = await api.get(`/devis/${devisId.value}`);
          console.log(`Current quote status before update: ${currentDevis.data.status}`);
        } catch (checkErr) {
          console.error('Error checking current quote status:', checkErr);
        }
        
        // Call the devisService to reset the quote status using the new endpoint
        const updateResponse = await devisService.resetDevisStatus(devisId.value);
        
        console.log('Status reset response:', updateResponse);
        
        // Verify the status was updated
        try {
          const updatedDevis = await api.get(`/devis/${devisId.value}`);
          console.log(`Quote status after reset: ${updatedDevis.data.status}`);
          
          if (updatedDevis.data.status !== 'Pending') {
            console.error('Status was not updated to Pending! Current status:', updatedDevis.data.status);
          }
        } catch (verifyErr) {
          console.error('Error verifying quote status update:', verifyErr);
        }
        
        toast.info('Devis remis en attente', {
          position: "top-right",
          autoClose: 3000
        });
      }
    } catch (error) {
      console.error('Error resetting quote status:', error);
      
      // Log more details about the error
      if (error.response) {
        console.error('Server response error:', {
          status: error.response.status,
          statusText: error.response.statusText,
          data: error.response.data,
          headers: error.response.headers
        });
        
        // Show error message to user
        toast.error(`Erreur: ${error.response.status} - ${error.response.statusText || 'Erreur serveur'}`, {
          position: "top-right",
          autoClose: 5000
        });
      }
    }
    
    // Force a complete page refresh when navigating to quotes page
    // This ensures the browser doesn't use cached data
    window.location.href = '/quotes?refresh=' + new Date().getTime();
  } else {
    // Get the orderId from the invoice or route query
    const orderId = invoice.value.orderId || route.query.orderId;
    
    // Use window.location.href to force a full page reload when navigating back
    if (orderId) {
      window.location.href = `/factures?orderId=${orderId}`;
    } else {
      window.location.href = '/factures';
    }
  }
};

// Watch for route changes that might indicate a different invoice
watch(() => route.query.factureId, (newFactureId, oldFactureId) => {
  if (newFactureId && newFactureId !== oldFactureId) {
    console.log('Route factureId changed, detected invoice change');
    
    // Otherwise, just fetch the new invoice details
    fetchInvoiceDetails();
  }
});

// Watch for payment method changes
watch(selectedMethod, (newMethod, oldMethod) => {
  // Smooth scroll to the payment details section after a short delay
  setTimeout(() => {
    const section = document.getElementById(newMethod + '-section');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, 100);
});

// Simplified onMounted
onMounted(async () => {
  console.log('Payment component mounted');
  
  // Fetch invoice details
  await fetchInvoiceDetails();
  
  // Default to no payment method selection
  selectedMethod.value = '';

  // Check if user is restricted from purchasing
  if (authStore.isRestrictedFromPurchasing) {
    toast.error('Admins, Enterprise Admins, and Owners cannot make purchases', {
      position: 'top-right',
      autoClose: 5000,
    });
    router.push('/');
  }
});

// Ensure complete cleanup before component is unmounted
onBeforeUnmount(() => {
  console.log('Payment component unmounting - performing complete cleanup');
});
</script> 

<style scoped>
/* PayPal button container styling */
#paypal-button-container {
  min-height: 200px;
  overflow: visible;
  position: relative;
  z-index: 10;
  margin: 0 auto;
}

/* Fix for container position on scroll */
.sticky {
  position: relative;
  z-index: 1;
  scroll-margin-top: 2rem;
}

/* Better touch targets on mobile */
@media (max-width: 640px) {
  #paypal-button-container {
    max-width: 100%;
    margin: 0 auto;
  }
  
  /* Larger touch targets on mobile */
  .border.rounded-lg.p-4.cursor-pointer {
    padding: 1rem;
    margin-bottom: 0.75rem;
  }
  
  /* Fix for button text overflow */
  button {
    white-space: normal;
    hyphens: auto;
  }
}

/* Ensure proper spacing in grid layouts on smaller screens */
@media (max-width: 768px) {
  .md\:grid {
    display: block;
  }
  
  .space-y-4 > * + * {
    margin-top: 1rem;
  }
}
</style> 