<script setup lang="ts">
import AdminLayout from '@/layouts/AdminLayout.vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
const router = useRouter()
const { t } = useI18n()

import { ref, onMounted, computed } from 'vue';
import { useAuthStore } from '@/stores/authStore';
import { api } from "@/services/api";

const authStore = useAuthStore();
const pendingAdmins = ref<{ id: string; name: string; email: string }[]>([]);
const entrepriseAdmins = ref<{ id: string; name: string; email: string; canManageProducts: boolean }[]>([]);

const isOwner = computed(() => authStore.user?.isOwner === true);

// ✅ Fetch Pending Admin Approvals
const fetchPendingAdmins = async () => {
  try {
    const response = await api.get(`/entreprise-admin/pending-approvals`);
    console.log("📡 Raw API Response:", response.data);  // ✅ Debugging log

    // ✅ Extract only the actual array
    pendingAdmins.value = response.data?.$values || response.data;
    
    console.log("✅ Parsed Pending Admins:", pendingAdmins.value);
  } catch (error) {
    console.error("❌ Failed to fetch pending admins:", error);
  }
};


// ✅ Fetch Existing EntrepriseAdmins
const fetchEntrepriseAdmins = async () => {
  try {
    const response = await api.get('/entreprise-admin/accepted-admins'); // ✅ Corrected API route
    console.log("📡 Raw API Response (Accepted Admins):", response.data);  // ✅ Debugging log

    // ✅ Extract only the actual array if wrapped in `$values`
    entrepriseAdmins.value = response.data?.$values || response.data;

    console.log("✅ Parsed Entreprise Admins:", entrepriseAdmins.value);
  } catch (error) {
    console.error("❌ Failed to fetch entreprise admins:", error);
  }
};


// ✅ Approve Admin
const approveAdmin = async (adminId: string) => {
  try {
    await api.post(`/entreprise-admin/approve-admin/${adminId}`); // ✅ Corrected API route

    // ✅ Remove from pending list
    pendingAdmins.value = pendingAdmins.value.filter(admin => admin.id !== adminId);
    
    console.log(`✅ Approved Admin: ${adminId}`);

    // ✅ Refresh the list of approved admins
    await fetchEntrepriseAdmins();
  } catch (error) {
    console.error(`❌ Failed to approve admin ${adminId}:`, error);
  }
};

const rejectAdmin = async (adminId: string) => {
  try {
    await api.delete(`/entreprise-admin/reject-admin/${adminId}`); // ✅ Corrected API route
    pendingAdmins.value = pendingAdmins.value.filter(admin => admin.id !== adminId);
    console.log(`❌ Rejected Admin: ${adminId}`);
  } catch (error) {
    console.error(`❌ Failed to reject admin ${adminId}:`, error);
  }
};

const contactOwner = () => {
  alert(t('adminPanel.products.restrictedMessage'));
};


// ✅ Toggle Product Management Access
const toggleAdminProductAccess = async (adminId: string, status: boolean) => {
  try {
    console.log(`📡 Sending request to update admin ${adminId}`);

    await api.post(`/entreprise-admin/toggle-product-access/${adminId}`, {
      canManageProducts: status
    });

    const admin = entrepriseAdmins.value.find(admin => admin.id === adminId);
    if (admin) admin.canManageProducts = status;

    console.log(`✅ Successfully updated admin: ${adminId}`);
  } catch (error) {
    console.error(`❌ Failed to update admin ${adminId}:`, error);
  }
};



onMounted(() => {
  if (!authStore.user || !authStore.user.isOwner) {
    router.push('/login')
    return
  }

  fetchPendingAdmins()
  fetchEntrepriseAdmins()
})


</script>

<template>
  <AdminLayout>
    <div class="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 p-6 flex flex-col items-center">
      <div class="bg-gray-800 shadow-md border border-gray-700 rounded-lg p-6 w-full max-w-4xl">
        <h2 class="text-3xl font-bold text-center bg-gradient-to-r from-purple-500 to-indigo-500 bg-clip-text text-transparent mb-6">{{ $t('adminPanel.ownerDashboard.title') }}</h2>

        <!-- ✅ Pending Admin Approvals -->
        <div v-if="pendingAdmins.length" class="mb-6">
          <h3 class="text-xl font-semibold mb-3 text-indigo-300">{{ $t('adminPanel.ownerDashboard.addNewAdmin') }}</h3>
          <div class="bg-gray-800 rounded-lg border border-gray-700 shadow-md overflow-hidden">
            <ul class="divide-y divide-gray-700">
              <li v-for="admin in pendingAdmins" :key="admin.id" 
                  class="flex flex-col sm:flex-row justify-between items-center p-4 hover:bg-gray-700 transition-colors">
                <span class="text-gray-200 mb-2 sm:mb-0">{{ admin.email }}</span>
                <div class="flex space-x-2">
                  <button @click="approveAdmin(admin.id)" 
                          class="bg-green-600 text-white px-3 py-1.5 rounded hover:bg-green-700 transition-colors">
                    {{ $t('adminPanel.ownerDashboard.addAdmin') }}
                  </button>
                  <button @click="rejectAdmin(admin.id)" 
                          class="bg-red-600 text-white px-3 py-1.5 rounded hover:bg-red-700 transition-colors">
                    {{ $t('adminPanel.ownerDashboard.deleteAdmin') }}
                  </button>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <!-- ✅ Manage Entreprise Admins -->
        <div class="mb-6">
          <h3 class="text-xl font-semibold mb-3 text-indigo-300">{{ $t('adminPanel.ownerDashboard.manageAdmins') }}</h3>
          
          <div v-if="entrepriseAdmins.length" class="bg-gray-800 rounded-lg border border-gray-700 shadow-md overflow-hidden">
            <table class="min-w-full divide-y divide-gray-700">
              <thead class="bg-gray-900">
                <tr>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">{{ $t('adminPanel.ownerDashboard.email') }}</th>
                  <th scope="col" class="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">{{ $t('adminPanel.ownerDashboard.role') }}</th>
                </tr>
              </thead>
              <tbody class="bg-gray-800 divide-y divide-gray-700">
                <tr v-for="admin in entrepriseAdmins" :key="admin.id" class="hover:bg-gray-700 transition-colors">
                  <td class="px-6 py-4 whitespace-nowrap">
                    <span class="text-sm text-gray-200">{{ admin.email }}</span>
                  </td>
                  <td class="px-6 py-4 whitespace-nowrap">
                    <label class="inline-flex items-center">
                      <input type="checkbox" v-model="admin.canManageProducts" 
                             @change="toggleAdminProductAccess(admin.id, admin.canManageProducts)" 
                             class="form-checkbox h-5 w-5 text-indigo-600 rounded border-gray-500 bg-gray-700 focus:ring-indigo-500">
                      <span class="ml-2 text-sm text-gray-200">
                        {{ admin.canManageProducts ? $t('adminPanel.ownerDashboard.adminRole') : $t('adminPanel.ownerDashboard.userRole') }}
                      </span>
                    </label>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <div v-else class="bg-gray-700 p-6 rounded-lg border border-gray-600 text-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 mx-auto text-gray-500 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <p class="text-gray-300 text-base font-semibold">{{ $t('adminPanel.ownerDashboard.noAdmins') }}</p>
            <p class="text-gray-400 mt-1">{{ $t('adminPanel.ownerDashboard.inviteAdmin') }}</p>
          </div>
        </div>
      </div>
    </div>
  </AdminLayout>
</template>

<style scoped>
/* Custom styling for form elements to match the dark theme */
.form-checkbox {
  color-scheme: dark;
}
</style>
