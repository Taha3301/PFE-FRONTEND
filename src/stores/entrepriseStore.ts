import { defineStore } from "pinia";
import { authApi, setApiKey, api } from "@/services/api"; // ✅ Ensure correct imports

export interface Entreprise {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  taxId: string;
  createdAt: string;
}

export const useEntrepriseStore = defineStore("entreprise", {
  state: () => ({
    entreprises: [] as Entreprise[],
    loading: false,
    error: null as string | null,
  }),

  actions: {
    async fetchEntreprises() {
      this.loading = true;
      this.error = null;
      try {
        const response = await api.get("/entreprises");
        this.entreprises = response.data.$values;
      } catch (error) {
        console.error("Error fetching entreprises:", error);
        this.error = "Failed to fetch entreprises.";
      } finally {
        this.loading = false;
      }
    },
  },
});
