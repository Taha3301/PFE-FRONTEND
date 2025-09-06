<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useProductStore } from '@/stores/productStore';
import SmartFilter from '@/components/SmartFilter.vue';

const route = useRoute();
const productStore = useProductStore();

const products = ref([]);
const loading = ref(false);
const pagination = ref({
  currentPage: 1,
  pageSize: 10,
  totalCount: 0,
  totalPages: 0
});

// Get category and domain IDs from route
const categoryId = computed(() => {
  const id = route.query.category;
  return id ? parseInt(id.toString()) : undefined;
});

const domainId = computed(() => {
  const id = route.query.domain;
  return id ? parseInt(id.toString()) : undefined;
});

// Get page title from route
const pageTitle = computed(() => {
  if (route.query.search) {
    return `Results for "${route.query.search}"`;
  }
  if (route.query.categoryName) {
    return route.query.categoryName;
  }
  if (route.query.domainName) {
    return route.query.domainName;
  }
  return 'All Products';
});

// Handle filter event from SmartFilter component
const handleFilter = async (filterRequest) => {
  loading.value = true;
  try {
    const result = await productStore.fetchFilteredProducts(filterRequest);
    products.value = result.products;
    pagination.value = result.pagination;
  } catch (error) {
    console.error('Error applying filters:', error);
  } finally {
    loading.value = false;
  }
};

// Format price with currency
const formatPrice = (price) => {
  return new Intl.NumberFormat('fr-TN', {
    style: 'currency',
    currency: 'TND',
    minimumFractionDigits: 3,
    maximumFractionDigits: 3
  }).format(price);
};

// Calculate discounted price
const calculateDiscountedPrice = (product) => {
  if (!product.discount) return product.price;
  return product.price * (1 - product.discount / 100);
};

// Initial fetch on mount
onMounted(async () => {
  if (categoryId.value || domainId.value) {
    const filterRequest = {
      categoryId: categoryId.value,
      domainId: domainId.value,
      page: 1,
      pageSize: 10
    };
    await handleFilter(filterRequest);
  }
});

// Watch for route changes
watch([categoryId, domainId], async ([newCategoryId, newDomainId]) => {
  if (newCategoryId || newDomainId) {
    const filterRequest = {
      categoryId: newCategoryId,
      domainId: newDomainId,
      page: 1,
      pageSize: 10
    };
    await handleFilter(filterRequest);
  }
});
</script>

<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Header with Title -->
    <div class="py-8 px-4 mb-8">
      <div class="container mx-auto">
        <div class="flex items-center justify-between relative">
          <div class="flex items-center gap-2 text-sm text-gray-600">
            <router-link to="/" class="hover:text-blue-600 transition-colors">Home</router-link>
            <span class="text-gray-400">/</span>
            <template v-if="route.query.domainName">
              <span class="text-blue-600">{{ route.query.domainName }}</span>
              <template v-if="route.query.categoryName">
                <span class="text-gray-400">/</span>
                <span class="text-blue-600">{{ route.query.categoryName }}</span>
              </template>
            </template>
          </div>

          <h1 class="absolute left-1/2 transform -translate-x-1/2 text-2xl font-bold text-blue-600">
            {{ pageTitle }}
          </h1>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="container mx-auto px-4">
      <div class="flex gap-8">
        <!-- Filter Sidebar -->
        <div class="w-64 flex-shrink-0">
          <SmartFilter 
            :category-id="categoryId" 
            :domain-id="domainId" 
            @filter="handleFilter"
          />
        </div>

        <!-- Products Grid -->
        <div class="flex-1">
          <div v-if="productStore.loading || loading" class="flex justify-center items-center h-64">
            <div class="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          </div>

          <div v-else-if="products.length === 0" class="text-center py-12">
            <svg xmlns="http://www.w3.org/2000/svg" class="mx-auto h-16 w-16 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
            <p class="text-gray-600 text-lg mt-4">
              No products found with these filters.
            </p>
            <button 
              @click="handleFilter({ categoryId, domainId, page: 1, pageSize: 10 })" 
              class="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Reset Filters
            </button>
          </div>

          <div v-else>
            <!-- Products List -->
            <div class="grid grid-cols-1 gap-8 w-full max-w-7xl mx-auto">
              <div v-for="product in products" :key="product.id" 
                  class="bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden transform hover:-translate-y-1 flex flex-col md:flex-row">
                <!-- Product Image -->
                <div class="relative w-full md:w-[350px] flex-shrink-0">
                  <img 
                    :src="product.imageUrls[0] || '/default-product.jpg'" 
                    :alt="product.name"
                    class="w-full h-72 object-cover md:object-contain p-6"
                  />
                  <!-- Discount Badge -->
                  <div v-if="product.discount" 
                      class="absolute top-6 right-6 bg-red-600 text-white px-4 py-2 rounded-full text-lg font-bold">
                    -{{ product.discount }}%
                  </div>
                </div>

                <!-- Product Info -->
                <div class="p-8 flex-grow flex flex-col justify-between relative">
                  <!-- Price Section -->
                  <div class="absolute top-0 right-0 text-right p-6">
                    <div class="flex items-center gap-2 justify-end">
                      <span class="text-red-600 font-bold text-4xl">
                        {{ formatPrice(calculateDiscountedPrice(product)) }}
                      </span>
                      <span v-if="product.discount" class="text-gray-400 line-through text-2xl">
                        {{ formatPrice(product.price) }}
                      </span>
                    </div>
                  </div>

                  <!-- Product Title and Reference -->
                  <div class="mb-4">
                    <h3 class="text-2xl font-semibold text-blue-600 mb-1">
                      {{ product.name }}
                    </h3>
                    <p class="text-gray-500 text-lg mb-2">Ref: {{ product.reference }}</p>
                  </div>

                  <!-- Product Description -->
                  <div class="space-y-3 text-lg text-gray-600 mb-4">
                    <p>{{ product.description }}</p>
                  </div>

                  <!-- Static Product Specifications -->
                  <div class="mt-4 space-y-2 text-base text-gray-600">
                    <div v-if="product.marque">
                      <span class="font-semibold">Brand:</span> {{ product.marque }}
                    </div>
                    <div v-if="product.taille">
                      <span class="font-semibold">Size:</span> {{ product.taille }}
                    </div>
                    <div v-if="product.poids">
                      <span class="font-semibold">Weight:</span> {{ product.poids }}
                    </div>
                    <div>
                      <span class="font-semibold">Vendor:</span> {{ product.entreprise?.name }}
                    </div>
                  </div>

                  <!-- Dynamic Product Characteristics -->
                  <div v-if="product.characteristics && product.characteristics.length > 0" class="mt-4 space-y-2 text-base text-gray-600">
                    <h4 class="font-medium text-gray-700">Additional Characteristics:</h4>
                    <div class="grid grid-cols-2 gap-2">
                      <div v-for="(char, index) in product.characteristics" :key="index">
                        <span class="font-semibold">{{ char.key }}:</span> {{ char.value }}
                      </div>
                    </div>
                  </div>

                  <!-- Stock Status -->
                  <div class="mt-4 text-lg">
                    <span :class="product.stockQuantity > 0 ? 'text-green-600' : 'text-red-600'">
                      {{ product.stockQuantity > 0 ? 'In Stock' : 'Out of Stock' }}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Pagination Controls -->
            <div v-if="pagination.totalPages > 1" class="flex justify-center items-center gap-2 mt-8 pb-8">
              <button 
                @click="handleFilter({ ...filterRequest, page: 1 })"
                :disabled="pagination.currentPage === 1"
                class="px-3 py-1 rounded-md bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                &lt;&lt;
              </button>
              <button 
                @click="handleFilter({ ...filterRequest, page: pagination.currentPage - 1 })"
                :disabled="pagination.currentPage === 1"
                class="px-3 py-1 rounded-md bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                &lt;
              </button>
              
              <template v-for="page in pagination.totalPages" :key="page">
                <button 
                  v-if="Math.abs(page - pagination.currentPage) < 3 || page === 1 || page === pagination.totalPages"
                  @click="handleFilter({ ...filterRequest, page })"
                  :class="[
                    'px-3 py-1 rounded-md',
                    pagination.currentPage === page 
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-100 hover:bg-gray-200'
                  ]"
                >
                  {{ page }}
                </button>
                <span v-else-if="page === 2 || page === pagination.totalPages - 1" class="px-2">...</span>
              </template>

              <button 
                @click="handleFilter({ ...filterRequest, page: pagination.currentPage + 1 })"
                :disabled="pagination.currentPage === pagination.totalPages"
                class="px-3 py-1 rounded-md bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                &gt;
              </button>
              <button 
                @click="handleFilter({ ...filterRequest, page: pagination.totalPages })"
                :disabled="pagination.currentPage === pagination.totalPages"
                class="px-3 py-1 rounded-md bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                &gt;&gt;
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template> 