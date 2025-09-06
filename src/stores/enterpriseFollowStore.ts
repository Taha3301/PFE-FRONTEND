import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { toast } from 'vue3-toastify';
import { api } from '@/services/api';
import { useI18n } from 'vue-i18n';

// Define interface locally since it's causing import issues
interface EntrepriseWithFollowInfo {
  id: string;
  name: string;
  email: string;
  phone?: string;
  address?: string;
  taxId: string;
  rib?: string;
  createdAt: string;
  followerCount: number;
  isFollowedByCurrentUser: boolean;
}

export const useEnterpriseFollowStore = defineStore('enterpriseFollow', () => {
  const i18n = useI18n();
  
  // State
  const followedEnterprises = ref<EntrepriseWithFollowInfo[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);
  
  // Getters
  const isFollowingEnterprise = computed(() => (enterpriseId: string) => {
    return followedEnterprises.value.some((e: EntrepriseWithFollowInfo) => e.id === enterpriseId);
  });
  
  // Actions
  const fetchFollowedEnterprises = async () => {
    loading.value = true;
    error.value = null;
    
    try {
      console.log('Fetching followed enterprises from API...');
      const response = await api.get('/follow/following');
      console.log('API response:', response.data);
      
      // Handle API response format that includes $values property
      let enterprises = [];
      
      if (response.data && response.data.$values) {
        // Handle ASP.NET response format with $values
        enterprises = response.data.$values;
        console.log('Enterprises extracted from $values:', enterprises);
      } else if (Array.isArray(response.data)) {
        // Handle direct array response
        enterprises = response.data;
      } else {
        console.warn('Unexpected API response format:', response.data);
        enterprises = [];
      }
      
      // Clear previous data and set new data from API
      followedEnterprises.value = enterprises;
      
      console.log('Followed enterprises stored:', followedEnterprises.value);
    } catch (err: any) {
      console.error('Error fetching followed enterprises:', err);
      error.value = err.response?.data?.message || i18n.t('errors.somethingWentWrong');
      // Initialize as empty array on error
      followedEnterprises.value = [];
    } finally {
      loading.value = false;
    }
  };
  
  const followEnterprise = async (enterpriseId: string) => {
    loading.value = true;
    error.value = null;
    
    try {
      const response = await api.post(`/follow/${enterpriseId}`);
      
      // Add the enterprise to the followed list if it's not already there
      if (!isFollowingEnterprise.value(enterpriseId)) {
        // Fetch updated list to get all details
        await fetchFollowedEnterprises();
      }
      
      toast.success(i18n.t('enterprise.followSuccess'));
      return response.data;
    } catch (err: any) {
      console.error('Error following enterprise:', err);
      error.value = err.response?.data?.message || i18n.t('errors.somethingWentWrong');
      
      if (err.response?.status === 409) {
        toast.info(i18n.t('enterprise.alreadyFollowing'));
      } else {
        toast.error(i18n.t('enterprise.followError'));
      }
      
      throw err;
    } finally {
      loading.value = false;
    }
  };
  
  const unfollowEnterprise = async (enterpriseId: string) => {
    loading.value = true;
    error.value = null;
    
    try {
      const response = await api.delete(`/follow/${enterpriseId}`);
      
      // Remove the enterprise from the followed list
      followedEnterprises.value = followedEnterprises.value.filter((e: EntrepriseWithFollowInfo) => e.id !== enterpriseId);
      
      toast.success(i18n.t('enterprise.unfollowSuccess'));
      return response.data;
    } catch (err: any) {
      console.error('Error unfollowing enterprise:', err);
      error.value = err.response?.data?.message || i18n.t('errors.somethingWentWrong');
      toast.error(i18n.t('enterprise.unfollowError'));
      throw err;
    } finally {
      loading.value = false;
    }
  };

  // Toggle follow status
  const toggleFollowStatus = async (enterpriseId: string, isCurrentlyFollowing: boolean) => {
    if (isCurrentlyFollowing) {
      return unfollowEnterprise(enterpriseId);
    } else {
      return followEnterprise(enterpriseId);
    }
  };
  
  return {
    followedEnterprises,
    loading,
    error,
    isFollowingEnterprise,
    fetchFollowedEnterprises,
    followEnterprise,
    unfollowEnterprise,
    toggleFollowStatus
  };
}); 