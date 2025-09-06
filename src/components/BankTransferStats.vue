<template>
  <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
    <!-- Pending Transfers -->
    <div class="bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg p-5 shadow-lg border border-gray-700 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-lg font-semibold text-gray-200">{{ $t('adminPanel.bankTransfers.pending') }}</h3>
          <p class="text-3xl font-bold mt-2 text-yellow-400">{{ pendingCount }}</p>
        </div>
        <div class="bg-yellow-900 bg-opacity-30 p-4 rounded-full border border-yellow-700">
          <font-awesome-icon :icon="['fas', 'clock']" class="text-yellow-400 text-2xl" />
        </div>
      </div>
      <p class="text-sm text-gray-400 mt-2">{{ $t('adminPanel.bankTransfers.transfersToVerify') }}</p>
    </div>
    
    <!-- Approved Transfers -->
    <div class="bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg p-5 shadow-lg border border-gray-700 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-lg font-semibold text-gray-200">{{ $t('adminPanel.bankTransfers.approved') }}</h3>
          <p class="text-3xl font-bold mt-2 text-green-400">{{ approvedCount }}</p>
        </div>
        <div class="bg-green-900 bg-opacity-30 p-4 rounded-full border border-green-700">
          <font-awesome-icon :icon="['fas', 'check-circle']" class="text-green-400 text-2xl" />
        </div>
      </div>
      <p class="text-sm text-gray-400 mt-2">{{ $t('adminPanel.bankTransfers.validatedTransfers') }}</p>
    </div>
    
    <!-- Total Amount Received -->
    <div class="bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg p-5 shadow-lg border border-gray-700 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1">
      <div class="flex items-center justify-between">
        <div>
          <h3 class="text-lg font-semibold text-gray-200">{{ $t('adminPanel.bankTransfers.totalAmount') }}</h3>
          <p class="text-3xl font-bold mt-2 text-indigo-400">{{ formatPrice(totalAmount) }}</p>
        </div>
        <div class="bg-indigo-900 bg-opacity-30 p-4 rounded-full border border-indigo-700">
          <font-awesome-icon :icon="['fas', 'money-bill-wave']" class="text-indigo-400 text-2xl" />
        </div>
      </div>
      <p class="text-sm text-gray-400 mt-2">{{ $t('adminPanel.bankTransfers.totalApprovedTransfers') }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';
import { library } from '@fortawesome/fontawesome-svg-core';
import { 
  faCheckCircle, 
  faClock, 
  faMoneyBillWave
} from '@fortawesome/free-solid-svg-icons';
import { useI18n } from 'vue-i18n';

// Register FontAwesome icons
library.add(
  faCheckCircle, 
  faClock, 
  faMoneyBillWave
);

const { locale } = useI18n();

// Props for bank transfers data
interface BankTransfer {
  id: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected';
}

const props = defineProps<{
  transfers: BankTransfer[];
}>();

// Computed statistics
const pendingCount = computed(() => 
  props.transfers.filter(transfer => transfer.status === 'pending').length
);

const approvedCount = computed(() => 
  props.transfers.filter(transfer => transfer.status === 'approved').length
);

const totalAmount = computed(() => 
  props.transfers
    .filter(transfer => transfer.status === 'approved')
    .reduce((sum, transfer) => sum + transfer.amount, 0)
);

// Format price
const formatPrice = (price: number): string => {
  return new Intl.NumberFormat(locale.value === 'fr' ? 'fr-FR' : 'en-US', {
    style: 'currency',
    currency: 'TND'
  }).format(price);
};
</script> 