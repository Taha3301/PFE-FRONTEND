import { defineStore } from "pinia";
import { authApi, setApiKey, api } from "@/services/api"; // ✅ Ensure correct imports

// Define Category Interface
export interface Category {
  id: number;
  name: string;
  iconName?: string; // New field for font awesome icon
}

// Define Domain Interface
export interface Domain {
  id: number;
  name: string;
  iconName?: string; // New field for font awesome icon
  categories: Category[];
}

// Define Store
export const useDomainStore = defineStore("domain", {
  state: () => ({
    domains: [] as Domain[],
    loading: false,
    error: null as string | null,
  }),

  actions: {
    async fetchDomains() {
      this.loading = true;
      this.error = null;
      try {
        console.log('Fetching domains...');
        const response = await api.get("/domains");
        console.log("Domain response:", response.data);
        
        // Handle the backend's reference-preserved response format
        if (response.data && response.data.$values) {
          this.domains = response.data.$values.map((domain: any) => ({
            id: domain.id,
            name: domain.name,
            iconName: domain.iconName || '',
            categories: domain.categories?.$values || []
          }));
        } else if (Array.isArray(response.data)) {
          // Handle direct array format
          this.domains = response.data.map((domain: any) => ({
            id: domain.id,
            name: domain.name,
            iconName: domain.iconName || '',
            categories: domain.categories?.$values || domain.categories || []
          }));
        } else {
          console.warn('Unexpected domains data format:', response.data);
          this.domains = [];
        }
        console.log('Domains processed:', this.domains);
      } catch (error) {
        console.error("Error fetching domains:", error);
        this.error = "Failed to fetch domains.";
        this.domains = [];
      } finally {
        this.loading = false;
      }
    },

    async createDomain(domainData: { name: string, iconName?: string }) {
      try {
        const response = await api.post("/domains", domainData);
        await this.fetchDomains(); // Refresh the domains list
        return response.data;
      } catch (error) {
        console.error("Error creating domain:", error);
        throw error;
      }
    },

    async updateDomain(id: number, domainData: { name: string, iconName?: string }) {
      try {
        const response = await api.put(`/domains/${id}`, domainData);
        await this.fetchDomains(); // Refresh the domains list
        return response.data;
      } catch (error) {
        console.error(`Error updating domain ${id}:`, error);
        throw error;
      }
    },

    async deleteDomain(id: number) {
      try {
        const response = await api.delete(`/domains/${id}`);
        await this.fetchDomains(); // Refresh the domains list
        return response.data;
      } catch (error) {
        console.error(`Error deleting domain ${id}:`, error);
        throw error;
      }
    },

    async createCategory(categoryData: { name: string, domainId: number, iconName?: string }) {
      try {
        const response = await api.post("/categories", categoryData);
        await this.fetchDomains(); // Refresh the domains list to get updated categories
        return response.data;
      } catch (error) {
        console.error("Error creating category:", error);
        throw error;
      }
    },

    async updateCategory(id: number, categoryData: { name: string, domainId: number, iconName?: string }) {
      try {
        const response = await api.put(`/categories/${id}`, categoryData);
        await this.fetchDomains(); // Refresh the domains list to get updated categories
        return response.data;
      } catch (error) {
        console.error(`Error updating category ${id}:`, error);
        throw error;
      }
    },

    async deleteCategory(id: number) {
      try {
        const response = await api.delete(`/categories/${id}`);
        await this.fetchDomains(); // Refresh the domains list to get updated categories
        return response.data;
      } catch (error) {
        console.error(`Error deleting category ${id}:`, error);
        throw error;
      }
    }
  },
});
