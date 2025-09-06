<template>
  <div class="bg-gradient-to-b from-white via-indigo-100 to-indigo-200">

<br>
    <!-- Hero Banner -->
    <div class="px-4 pb-8">
      <ProductList />
    </div>
  </div>
</template>


<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import ProductList from '@/components/ProductList.vue';
import { useDomainStore } from '@/stores/domainStore';

const router = useRouter();
const domainStore = useDomainStore();

// Get domain slug from domain ID
const getDomainSlug = (domainId, domainName) => {
  return domainName?.toLowerCase().replace(/\s+/g, '-').normalize('NFD').replace(/[\u0300-\u036f]/g, '') || '';
};

// Get category slug from category ID
const getCategorySlug = (categoryId, categoryName) => {
  return categoryName?.toLowerCase().replace(/\s+/g, '-').normalize('NFD').replace(/[\u0300-\u036f]/g, '') || '';
};

// Navigate to domain products page
const navigateToDomain = (domain) => {
  // Use query params instead of path params for consistent approach
  router.push({
    path: '/products',
    query: { 
      domain: domain.id, 
      domainName: domain.name
    }
  });
};

// Navigate to category products page
const navigateToCategory = (domain, category) => {
  // Use query params instead of path params for consistent approach
  router.push({
    path: '/products',
    query: { 
      domain: domain.id, 
      domainName: domain.name,
      category: category.id,
      categoryName: category.name
    }
  });
};

// Get gradient color class based on domain ID
const getDomainGradient = (domainId) => {
  const gradientMap = {
    1: 'from-blue-600 to-indigo-600',     // Electronics
    2: 'from-pink-500 to-purple-500',     // Fashion/Beauty
    3: 'from-emerald-500 to-teal-600',    // Home/Garden
    4: 'from-orange-500 to-amber-600',    // Sports
    5: 'from-red-500 to-pink-600',        // Food
    6: 'from-purple-500 to-indigo-600',   // Health/Beauty
    7: 'from-blue-500 to-cyan-600',       // Auto
    8: 'from-indigo-600 to-blue-700'      // Culture
  };
  
  return gradientMap[domainId] || 'from-gray-600 to-gray-700';
};

onMounted(async () => {
  if (domainStore.domains.length === 0) {
    await domainStore.fetchDomains();
  }
});
</script>

<style scoped>
/* You can add specific styles for this component here */
</style> 
