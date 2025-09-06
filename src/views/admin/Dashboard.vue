<template>
  <div class="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 p-6 flex">
    <!-- Sidebar -->
    <AdminSidebar :is-open="isSidebarOpen" />

    <!-- Main Content -->
    <div :class="{'ml-0': !isSidebarOpen, 'ml-64': isSidebarOpen}" class="flex-1 transition-all duration-300">
      <!-- Header -->
      <header class="flex justify-between items-center mb-6">
        <div class="flex items-center space-x-4">
          <button @click="toggleSidebar" class="text-gray-300 hover:text-white transition-all duration-200">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h1 class="text-2xl font-bold bg-gradient-to-r from-purple-500 to-indigo-500 bg-clip-text text-transparent">
            {{ $t('dashboard.title') }}
          </h1>
        </div>

      </header>

      <!-- Dashboard Cards -->
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <!-- Sales Card -->
        <div class="bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700 hover:shadow-lg hover:shadow-purple-900/20 transition-all duration-300 transform hover:-translate-y-1">
          <h2 class="text-lg font-semibold text-gray-200">{{ $t('dashboard.cards.sales') }}</h2>
          <div class="flex items-center justify-between mt-2">
            <p class="text-3xl font-bold bg-gradient-to-r from-purple-500 to-indigo-500 bg-clip-text text-transparent">{{ totalQuantitySold }}</p>
            <span class="text-green-400 font-semibold">{{ totalProductsSold }} Products ↑</span>
          </div>
          <div class="mt-4 h-20 relative">
            <svg class="w-full h-full">
              <path
                :d="generatePath(salesData, 300, 80)"
                class="stroke-purple-500"
                fill="none"
                stroke-width="2"
              />
              <!-- Gradient fill under the line -->
              <path
                :d="generatePath(salesData, 300, 80) + ` L 300,80 L 0,80 Z`"
                class="fill-purple-900 opacity-30"
                stroke="none"
              />
            </svg>
          </div>
        </div>

        <!-- Revenue Card -->
        <div class="bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700 hover:shadow-lg hover:shadow-purple-900/20 transition-all duration-300 transform hover:-translate-y-1">
          <h2 class="text-lg font-semibold text-gray-200">{{ $t('dashboard.cards.revenue') }}</h2>
          <div class="flex items-center justify-between mt-2">
            <p class="text-3xl font-bold bg-gradient-to-r from-purple-500 to-indigo-500 bg-clip-text text-transparent">{{ formatPrice(totalRevenue) }}</p>
            <span class="text-green-400 font-semibold">+20% ↑</span>
          </div>
          <div class="mt-4 h-20 relative">
            <svg class="w-full h-full">
              <path
                :d="generatePath(revenueData, 300, 80)"
                class="stroke-indigo-500"
                fill="none"
                stroke-width="2"
              />
              <!-- Gradient fill under the line -->
              <path
                :d="generatePath(revenueData, 300, 80) + ` L 300,80 L 0,80 Z`"
                class="fill-indigo-900 opacity-30"
                stroke="none"
              />
            </svg>
          </div>
        </div>

        <!-- Visitors Card -->
        <div class="bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700 hover:shadow-lg hover:shadow-purple-900/20 transition-all duration-300 transform hover:-translate-y-1">
          <h2 class="text-lg font-semibold text-gray-200">{{ $t('dashboard.cards.visitors') }}</h2>
          <div class="flex items-center justify-between mt-2">
            <p class="text-3xl font-bold bg-gradient-to-r from-purple-500 to-indigo-500 bg-clip-text text-transparent">{{ visitorCount }}</p>
            <span class="text-green-400 font-semibold">Unique Visitors</span>
          </div>
          <div class="mt-4 h-20 relative">
            <svg class="w-full h-full">
              <path
                :d="generatePath(visitorData, 300, 80)"
                class="stroke-purple-500"
                fill="none"
                stroke-width="2"
              />
              <!-- Gradient fill under the line -->
              <path
                :d="generatePath(visitorData, 300, 80) + ` L 300,80 L 0,80 Z`"
                class="fill-purple-900 opacity-30"
                stroke="none"
              />
            </svg>
          </div>
        </div>

        <!-- Stock Card -->
        <div class="bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700 hover:shadow-lg hover:shadow-purple-900/20 transition-all duration-300 transform hover:-translate-y-1">
          <h2 class="text-lg font-semibold text-gray-200">{{ $t('dashboard.cards.stockOverview') }}</h2>
          <div class="flex items-center justify-between mt-2">
            <div>
              <p class="text-3xl font-bold bg-gradient-to-r from-purple-500 to-indigo-500 bg-clip-text text-transparent">{{ stockSummary.totalStockQuantity }}</p>
              <p class="text-sm text-gray-400">{{ $t('dashboard.cards.totalStockItems') }}</p>
            </div>
            <div class="text-right">
              <p class="text-lg font-semibold text-gray-200">{{ stockSummary.totalProducts }}</p>
              <p class="text-sm text-gray-400">{{ $t('dashboard.cards.productTypes') }}</p>
            </div>
          </div>
          <div class="mt-4">
            <div class="flex justify-between items-center mb-2">
              <span class="text-sm text-gray-400">{{ $t('dashboard.cards.weeklyProgress') }}</span>
              <span 
                :class="{
                  'text-green-400': stockSummary.salesDifference > 0,
                  'text-red-400': stockSummary.salesDifference < 0,
                  'text-gray-400': stockSummary.salesDifference === 0
                }"
                class="font-semibold"
              >
                {{ stockSummary.salesDifference > 0 ? '+' : '' }}{{ stockSummary.salesDifference }} {{ $t('dashboard.cards.sales') }}
              </span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-3">
              <div
                class="h-3 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600 transition-all duration-500"
                :style="{
                  width: `${(stockSummary.currentWeekSales / (stockSummary.currentWeekSales + stockSummary.lastWeekSales || 1)) * 100}%`
                }"
              ></div>
            </div>
            <div class="flex justify-between mt-2">
              <p class="text-sm text-gray-400">
                {{ $t('dashboard.cards.currentWeek') }}: {{ stockSummary.currentWeekSales }} sales
              </p>
              <p class="text-sm text-gray-400">
                {{ getStockGrowth }}{{ $t('dashboard.cards.vsLastWeek') }}
              </p>
            </div>
          </div>
        </div>
      </div>

      <!-- Revenue Overview and Sales by Category -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <!-- Revenue Overview -->
        <div class="col-span-2 bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700 hover:shadow-lg hover:shadow-purple-900/20 transition-all duration-300">
          <div class="flex justify-between items-center mb-6">
            <h2 class="text-lg font-semibold bg-gradient-to-r from-purple-500 to-indigo-500 bg-clip-text text-transparent">{{ $t('dashboard.revenueOverview.title') }}</h2>
            <div class="flex items-center space-x-2">
              <div class="flex items-center">
                <span class="w-3 h-3 bg-purple-500 rounded-full mr-2"></span>
                <span class="text-sm text-gray-400">{{ $t('dashboard.revenueOverview.thisWeek') }}</span>
              </div>
              <div class="flex items-center ml-4">
                <span class="w-3 h-3 bg-indigo-200 rounded-full mr-2"></span>
                <span class="text-sm text-gray-400">{{ $t('dashboard.revenueOverview.lastWeek') }}</span>
              </div>
            </div>
          </div>
          
          <div class="mb-6">
            <div class="flex justify-between items-center mb-2">
              <div>
                <p class="text-gray-400">{{ $t('dashboard.revenueOverview.currentWeekRevenue') }}</p>
                <p class="text-2xl font-bold bg-gradient-to-r from-purple-500 to-indigo-500 bg-clip-text text-transparent">{{ revenueOverview.currentWeekRevenue }} TND</p>
              </div>
              <div class="text-right">
                <p class="text-gray-400">{{ $t('dashboard.revenueOverview.lastWeekRevenue') }}</p>
                <p class="text-2xl font-bold text-gray-200">{{ revenueOverview.lastWeekRevenue }} TND</p>
              </div>
            </div>
            
            <div class="bg-gray-200 h-4 rounded-full overflow-hidden">
              <div 
                class="h-full bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-500"
                :style="{ width: Math.min(100, Math.max(0, getRevenueGrowth)) + '%' }"
              ></div>
            </div>
            
            <div class="mt-2 flex justify-end">
              <span 
                :class="{
                  'text-green-400': getRevenueGrowth > 0,
                  'text-red-400': getRevenueGrowth < 0,
                  'text-gray-400': getRevenueGrowth === 0
                }"
                class="font-semibold"
              >
                {{ getRevenueGrowth > 0 ? '+' : '' }}{{ getRevenueGrowth }}% {{ $t('dashboard.revenueOverview.vsLastWeek') }}
              </span>
            </div>
          </div>
          
          <!-- Revenue Chart -->
          <div class="h-60">
            <Bar
              :data="revenueChartData"
              :options="revenueChartOptions"
            />
          </div>
        </div>

        <!-- Sales by Category -->
        <div class="bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700 hover:shadow-lg hover:shadow-purple-900/20 transition-all duration-300">
          <h2 class="text-lg font-semibold bg-gradient-to-r from-purple-500 to-indigo-500 bg-clip-text text-transparent mb-4">{{ $t('dashboard.salesByCategory.title') }}</h2>
          <div class="space-y-4">
            <div v-for="category in categorySales" :key="category.categoryId" class="mb-4">
              <div class="flex justify-between items-center mb-1">
                <span class="text-gray-400">{{ category.categoryName }}</span>
                <span class="text-gray-200 font-medium">{{ category.totalSales }} TND</span>
              </div>
              <div class="w-full bg-gray-200 rounded-full h-2">
                <div 
                  class="h-2 rounded-full bg-gradient-to-r"
                  :class="getCategoryColorClass(category.categoryName)"
                  :style="{ width: getCategoryPercentage(category.totalSales) + '%' }"
                ></div>
              </div>
            </div>
          </div>
          <div class="flex flex-wrap justify-center space-x-4 mt-6">
            <div v-for="category in categorySales" :key="category.categoryId" class="flex items-center">
              <span 
                :class="[getCategoryColorSpanClass(category.categoryName), 'w-4 h-4 rounded-full mr-2']"
              ></span>
              <p class="text-gray-200">{{ category.categoryName }}</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Sales and Top Products -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- Recent Sales -->
        <div class="col-span-2 bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700 hover:shadow-lg hover:shadow-purple-900/20 transition-all duration-300">
          <div class="flex justify-between items-center mb-4">
            <h2 class="text-lg font-semibold bg-gradient-to-r from-purple-500 to-indigo-500 bg-clip-text text-transparent">{{ $t('dashboard.recentSales.title') }}</h2>
            <div class="relative">
              <input
                type="text"
                :placeholder="$t('dashboard.recentSales.search')"
                class="pl-10 pr-4 py-2 rounded-lg bg-gray-700 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-gray-200 transition-all duration-200"
              />
              <span class="absolute left-3 top-2.5 text-gray-400">
                <svg
                  class="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  ></path>
                </svg>
              </span>
            </div>
          </div>
          <div class="overflow-x-auto max-h-[400px] overflow-y-auto">
            <table class="w-full text-left">
              <thead class="sticky top-0 bg-gray-800 z-10">
                <tr class="text-gray-400 border-b">
                  <th class="py-3 px-4 text-left">{{ $t('dashboard.recentSales.columns.product') }}</th>
                  <th class="py-3 px-4 text-left">{{ $t('dashboard.recentSales.columns.date') }}</th>
                  <th class="py-3 px-4 text-left">{{ $t('dashboard.recentSales.columns.customer') }}</th>
                  <th class="py-3 px-4 text-left">{{ $t('dashboard.recentSales.columns.amount') }}</th>
                  <th class="py-3 px-4 text-left">{{ $t('dashboard.recentSales.columns.status') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="recentSales.length === 0">
                  <td colspan="6" class="py-8 text-center text-gray-400">
                    <div class="flex flex-col items-center">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 text-gray-300 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                      <p class="text-lg font-semibold">{{ $t('dashboard.recentSales.noData') }}</p>
                      <p class="text-sm">{{ $t('dashboard.recentSales.actualSales') }}</p>
                      <p class="text-sm mt-2">{{ $t('dashboard.recentSales.needOrders') }}</p>
                    </div>
                  </td>
                </tr>
                <tr v-else v-for="(sale, index) in recentSales" :key="index" 
                    class="border-b border-gray-700 hover:bg-gray-700 transition-colors duration-150">
                  <td class="py-3 px-4">
                    <div @click="navigateToProduct(sale.id)" class="cursor-pointer text-indigo-400 hover:text-indigo-300 hover:underline">
                      {{ sale.name }}
                    </div>
                  </td>
                  <td class="py-3 px-4 text-gray-300">{{ sale.date }}</td>
                  <td class="py-3 px-4 text-gray-300">{{ sale.customer }}</td>
                  <td class="py-3 px-4 font-medium text-gray-300">{{ sale.price }}</td>
                  <td class="py-3 px-4">
                    <span
                      :class="{
                        'bg-green-900/30 text-green-300': sale.status === 'INSTOCK',
                        'bg-red-900/30 text-red-300': sale.status === 'OUTOFSTOCK'
                      }"
                      class="px-3 py-1 rounded-full text-sm font-medium"
                    >
                      {{ sale.status === 'INSTOCK' ? $t('products.inStock') : $t('products.outOfStock') }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <!-- Pagination -->
          <div v-if="recentSales.length > 0 && totalSalesPages > 1" class="flex justify-center items-center mt-4 space-x-2">
            <button @click="salesPage = 1" class="text-blue-500 hover:text-blue-700 transition-colors duration-200" :disabled="salesPage === 1">&lt;&lt;</button>
            <button @click="salesPage > 1 ? salesPage-- : null" class="text-blue-500 hover:text-blue-700 transition-colors duration-200" :disabled="salesPage === 1">&lt;</button>
            
            <div class="flex space-x-1">
              <template v-for="page in displaySalesPages" :key="page">
                <span v-if="page === '...'" class="px-2 py-1">...</span>
                <span 
                  v-else
                  @click="salesPage = page"
                  :class="[
                    salesPage === page ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-700',
                    'px-3 py-1 rounded-full cursor-pointer transition-all duration-200'
                  ]"
                >
                  {{ page }}
                </span>
              </template>
            </div>
            
            <button @click="salesPage < totalSalesPages ? salesPage++ : null" class="text-blue-500 hover:text-blue-700 transition-colors duration-200" :disabled="salesPage === totalSalesPages">&gt;</button>
            <button @click="salesPage = totalSalesPages" class="text-blue-500 hover:text-blue-700 transition-colors duration-200" :disabled="salesPage === totalSalesPages">&gt;&gt;</button>
          </div>
        </div>

        <!-- Top Products -->
        <div class="bg-gray-800 p-6 rounded-lg shadow-md border border-gray-700 hover:shadow-lg hover:shadow-purple-900/20 transition-all duration-300">
          <h2 class="text-lg font-semibold bg-gradient-to-r from-purple-500 to-indigo-500 bg-clip-text text-transparent mb-4">{{ $t('dashboard.topProducts.title') }}</h2>
          <div class="space-y-4 max-h-[400px] overflow-y-auto pr-2">
            <div v-if="topProducts.length === 0" class="text-center py-8 text-gray-400">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-16 w-16 mx-auto text-gray-300 mb-3" viewBox="0 0 20 20" fill="currentColor">
                <path fill-rule="evenodd" d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292z" clip-rule="evenodd" />
              </svg>
              <p class="text-lg font-semibold">{{ $t('dashboard.topProducts.noRatedProducts') }}</p>
              <p class="text-sm">{{ $t('dashboard.topProducts.ratedProductsAppear') }}</p>
              <p class="text-sm mt-2">{{ $t('dashboard.topProducts.addProducts') }}</p>
            </div>
            <div v-else v-for="product in topProducts" :key="product.productId" 
                class="flex items-center space-x-4 p-3 hover:bg-gray-700 rounded-lg transition-colors duration-200 cursor-pointer"
                @click="navigateToProduct(product.productId)">
              <div class="w-16 h-16 rounded-lg overflow-hidden shadow-md">
                <img 
                  :src="product.imageUrl || '/default-product.jpg'" 
                  :alt="product.productName"
                  class="w-full h-full object-cover transform transition-transform duration-300 hover:scale-110"
                  @error="$event.target.src = '/default-product.jpg'"
                />
              </div>
              <div class="flex-1">
                <p class="text-gray-200 font-semibold">{{ product.productName }}</p>
                <div class="flex items-center">
                  <div class="flex">
                    <span v-for="star in 5" :key="star" 
                      :class="{'text-yellow-400': star <= Math.round(product.averageRating), 'text-gray-300': star > Math.round(product.averageRating)}"
                      class="transition-all duration-150 hover:scale-110">
                      ★
                    </span>
                  </div>
                  <span class="ml-2 text-sm text-gray-400">
                    <span class="font-medium">{{ product.averageRating.toFixed(1) }}</span>
                    ({{ product.reviewCount }} {{ $t('dashboard.topProducts.reviews') }})
                  </span>
                </div>
              </div>
              <div class="flex flex-col items-end">
                <p class="text-gray-200 font-semibold">{{ formatPrice(product.price) }}</p>
                <p class="text-xs text-gray-400">{{ $t('dashboard.topProducts.stock') }}: {{ product.stockQuantity }}</p>
              </div>
            </div>
          </div>
          
          <!-- Products Pagination -->
          <div v-if="topProducts.length > 0 && totalProductsPages > 1" class="flex justify-center items-center mt-4 space-x-2">
            <button @click="productsPage = 1" class="text-blue-500 hover:text-blue-700 transition-colors duration-200" :disabled="productsPage === 1">&lt;&lt;</button>
            <button @click="productsPage > 1 ? productsPage-- : null" class="text-blue-500 hover:text-blue-700 transition-colors duration-200" :disabled="productsPage === 1">&lt;</button>
            
            <div class="flex space-x-1">
              <template v-for="page in displayProductsPages" :key="page">
                <span v-if="page === '...'" class="px-2 py-1">...</span>
                <span 
                  v-else
                  @click="productsPage = page"
                  :class="[
                    productsPage === page ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white' : 'text-gray-400 hover:bg-gray-700',
                    'px-3 py-1 rounded-full cursor-pointer transition-all duration-200'
                  ]"
                >
                  {{ page }}
                </span>
              </template>
            </div>
            
            <button @click="productsPage < totalProductsPages ? productsPage++ : null" class="text-blue-500 hover:text-blue-700 transition-colors duration-200" :disabled="productsPage === totalProductsPages">&gt;</button>
            <button @click="productsPage = totalProductsPages" class="text-blue-500 hover:text-blue-700 transition-colors duration-200" :disabled="productsPage === totalProductsPages">&gt;&gt;</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from 'vue'
import AdminSidebar from '@/components/AdminSidebar.vue'
import { api } from '@/services/api'
import { useAuthStore } from '@/stores/authStore'
import { Bar } from 'vue-chartjs'
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js'
import { useRouter } from 'vue-router'
import axios from 'axios'

// Register ChartJS components
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const authStore = useAuthStore()
const isSidebarOpen = ref(false)
const totalQuantitySold = ref(0)
const totalRevenue = ref(0)
const totalProductsSold = ref(0)
const visitorCount = ref(0)
const topProducts = ref([])
const recentSales = ref([])
const categorySales = ref([])
const revenueOverview = ref({
  currentWeekRevenue: 0,
  lastWeekRevenue: 0
})
const stockSummary = ref({
  totalProducts: 0,
  totalStockQuantity: 0,
  currentWeekSales: 0,
  lastWeekSales: 0,
  salesDifference: 0
})

const salesData = ref([30, 40, 35, 50, 49, 60, 70, 91, 125])
const revenueData = ref([1200, 1900, 1500, 2100, 2500, 2300, 2900, 3100, 3500])
const visitorData = ref([15, 30, 20, 45, 40, 35, 55, 60, 75])

const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value
}

const formatPrice = (price) => {
  return price + ' TND'
}

const fetchSalesData = async () => {
  try {
    // Try analytics endpoint first
    const analyticsResponse = await api.get('/admin/analytics/top-kpis');
    console.log('Analytics response:', analyticsResponse.data);
    
    // Make sure we have data before trying to access properties
    if (analyticsResponse.data) {
      totalQuantitySold.value = analyticsResponse.data.totalQuantitySold || 0;
      totalRevenue.value = analyticsResponse.data.totalRevenue || 0;
      totalProductsSold.value = analyticsResponse.data.totalProductsSold || 0;
      visitorCount.value = analyticsResponse.data.uniqueVisitors || 0;
      
      // Set up stock summary for the stock card
      stockSummary.value = {
        totalProducts: analyticsResponse.data.totalProducts || 0,
        totalStockQuantity: analyticsResponse.data.totalStockQuantity || 0,
        currentWeekSales: analyticsResponse.data.currentWeekSales || 0,
        lastWeekSales: analyticsResponse.data.lastWeekSales || 0,
        salesDifference: (analyticsResponse.data.currentWeekSales || 0) - (analyticsResponse.data.lastWeekSales || 0)
      };
    } else {
      throw new Error('Empty or invalid analytics response');
    }
  } catch (analyticsError) {
    console.error('Error fetching analytics data:', analyticsError);
    
    // Fall back to review endpoints if analytics fails
    try {
      // Use revenue overview from ReviewController to get some data
      const revenueResponse = await api.get('/review/revenue/overview');
      console.log('Revenue overview response:', revenueResponse.data);
      
      const revenueData = revenueResponse.data || {};
      
      // Set data based on available review controller data
      totalRevenue.value = revenueData.CurrentWeekRevenue || revenueData.currentWeekRevenue || 0;
      
      // Use default values for missing data
      totalQuantitySold.value = 62;
      totalProductsSold.value = 18;
      visitorCount.value = 360;
      stockSummary.value = {
        totalProducts: 45,
        totalStockQuantity: 894,
        currentWeekSales: revenueData.CurrentWeekRevenue ? Math.round(revenueData.CurrentWeekRevenue / 500) : 32,
        lastWeekSales: revenueData.LastWeekRevenue ? Math.round(revenueData.LastWeekRevenue / 500) : 25,
        salesDifference: revenueData.CurrentWeekRevenue && revenueData.LastWeekRevenue ? 
          Math.round((revenueData.CurrentWeekRevenue - revenueData.LastWeekRevenue) / 500) : 7
      };
    } catch (error) {
      console.error('Error fetching fallback data:', error);
      // Set default values if everything fails
      totalQuantitySold.value = 62;
      totalRevenue.value = 46407;
      totalProductsSold.value = 18;
      visitorCount.value = 360;
      stockSummary.value = {
        totalProducts: 45,
        totalStockQuantity: 894,
        currentWeekSales: 32,
        lastWeekSales: 25,
        salesDifference: 7
      };
    }
  }
}

const fetchTopRatedProducts = async () => {
  try {
    console.log("Attempting to fetch top rated products from analytics endpoint...");
    const response = await api.get('/admin/analytics/top-rated-products', {
      params: {
        page: productsPage.value,
        pageSize: 5 // Or whatever page size you want
      }
    });
    console.log('Top rated products response:', response.data);

    const productsArray = Array.isArray(response.data?.data?.$values)
      ? response.data.data.$values
      : Array.isArray(response.data?.data)
      ? response.data.data
      : Array.isArray(response.data)
      ? response.data
      : [];

    if (productsArray.length > 0) {
  const filteredProducts = productsArray
    .filter(product => (product.averageRating || 0) >= 4)
    .sort((a, b) => b.averageRating - a.averageRating) // Best first
    .map(product => ({
      productId: product.productId || '',
      productName: product.productName || 'Unknown Product',
      price: product.price || 0,
      imageUrl: product.imageUrl || '/default-product.jpg',
      averageRating: product.averageRating || 0,
      reviewCount: product.reviewCount || 0,
      stockQuantity: product.stockQuantity || 0
    }));

  topProducts.value = filteredProducts;

  // ✨ FIX: If only 1 page needed, show 1 page only
  totalProductsPages.value = Math.max(1, Math.ceil(filteredProducts.length / 5));

  if (productsPage.value > totalProductsPages.value) {
    productsPage.value = 1;
  }
} else {
  throw new Error('No products found.');
}

  } catch (error) {
    console.error('Error fetching top rated products:', error);
    topProducts.value = [];
    totalProductsPages.value = 1;
  }
};

const fetchRecentSales = async () => {
  try {
    console.log("Attempting to fetch recent sales from analytics endpoint...");
    const response = await api.get('/admin/analytics/recent-sales', {
      params: {
        page: salesPage.value,
        pageSize: 5 // Or whatever page size you want to use
      }
    });
    console.log('Recent sales response:', response.data);

    const salesArray = Array.isArray(response.data?.data?.$values)
      ? response.data.data.$values
      : Array.isArray(response.data?.data)
      ? response.data.data
      : Array.isArray(response.data)
      ? response.data
      : [];

    if (salesArray.length > 0) {
      recentSales.value = salesArray.map(sale => ({
        id: sale.productId || '',
        name: sale.productName || 'Product',
        quantity: sale.quantity || 0,
        price: `${sale.unitPrice || sale.price || 0} TND`,
        date: sale.saleDate ? new Date(sale.saleDate).toLocaleDateString() : new Date().toLocaleDateString(),
        status: sale.status || 'INSTOCK',
        customer: sale.customer || 'Customer'
      }));

      totalSalesPages.value = response.data?.pagination?.totalPages || 1;
    } else {
      throw new Error('No sales found.');
    }
  } catch (error) {
    console.error('Error fetching recent sales:', error);
    recentSales.value = [];
    totalSalesPages.value = 1;
  }
};

const fetchCategorySales = async () => {
  try {
    console.log("Attempting to fetch category sales from analytics endpoint...");
    const response = await api.get('/admin/analytics/sales-by-category');
    console.log('Category sales response:', response.data);

    const categoriesArray = Array.isArray(response.data?.$values)
      ? response.data.$values
      : Array.isArray(response.data)
      ? response.data
      : [];

    if (categoriesArray.length > 0) {
      categorySales.value = categoriesArray.map(cat => ({
        categoryId: cat.categoryId || cat.id || cat.Id || 0,
        categoryName: cat.categoryName || cat.name || cat.Name || 'Unknown',
        totalSales: cat.totalSales || cat.TotalSales || 0
      }));
    } else {
      throw new Error('No category sales found.');
    }
  } catch (error) {
    console.error('Error fetching category sales:', error);
    categorySales.value = [];
  }
};

const fetchRevenueOverview = async () => {
  try {
    // Get revenue overview from ReviewController
    const response = await api.get('/review/revenue/overview');
    console.log('Revenue overview raw response:', response.data);
    
    // Handle both camelCase and PascalCase property names
    revenueOverview.value = {
      currentWeekRevenue: response.data.CurrentWeekRevenue || response.data.currentWeekRevenue || 0,
      lastWeekRevenue: response.data.LastWeekRevenue || response.data.lastWeekRevenue || 0
    };
    
    console.log('Processed revenue overview:', revenueOverview.value);
  } catch (error) {
    console.error('Error fetching revenue overview:', error);
    // Fallback data
    revenueOverview.value = {
      currentWeekRevenue: 12500,
      lastWeekRevenue: 10800
    };
  }
}

const fetchStockSummary = async () => {
  try {
    // Try to get stock summary data from analytics endpoint
    const analyticsResponse = await api.get('/admin/analytics/top-kpis');
    
    stockSummary.value = {
      totalProducts: analyticsResponse.data.totalProducts || 0,
      totalStockQuantity: analyticsResponse.data.totalStockQuantity || 0,
      currentWeekSales: analyticsResponse.data.currentWeekSales || 0,
      lastWeekSales: analyticsResponse.data.lastWeekSales || 0,
      salesDifference: (analyticsResponse.data.currentWeekSales || 0) - (analyticsResponse.data.lastWeekSales || 0)
    };
  } catch (error) {
    console.error('Error fetching stock summary:', error);
    // Fallback data
    stockSummary.value = {
      totalProducts: 45,
      totalStockQuantity: 894,
      currentWeekSales: 32,
      lastWeekSales: 25,
      salesDifference: 7
    };
  }
}

const getRevenueGrowth = computed(() => {
  if (revenueOverview.value.lastWeekRevenue === 0) return 100
  const growth = ((revenueOverview.value.currentWeekRevenue - revenueOverview.value.lastWeekRevenue) / revenueOverview.value.lastWeekRevenue) * 100
  return Math.round(growth)
})

const getStockGrowth = computed(() => {
  if (stockSummary.value.lastWeekSales === 0 && stockSummary.value.currentWeekSales === 0) return 0;
  if (stockSummary.value.lastWeekSales === 0) return 100;
  const growth = ((stockSummary.value.currentWeekSales - stockSummary.value.lastWeekSales) / stockSummary.value.lastWeekSales) * 100;
  return Math.round(growth);
})

// Revenue chart data setup
const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const dailyRevenue = ref({
  currentWeek: [0, 0, 0, 0, 0, 0, 0],
  lastWeek: [0, 0, 0, 0, 0, 0, 0]
})

// Chart configuration
const revenueChartData = computed(() => ({
  labels: weekdays,
  datasets: [
    {
      label: 'Current Week',
      backgroundColor: 'rgba(59, 130, 246, 0.8)',
      borderColor: 'rgb(59, 130, 246)',
      borderWidth: 1,
      borderRadius: 5,
      data: dailyRevenue.value.currentWeek
    },
    {
      label: 'Last Week',
      backgroundColor: 'rgba(59, 130, 246, 0.3)',
      borderColor: 'rgb(59, 130, 246)',
      borderWidth: 1,
      borderRadius: 5,
      data: dailyRevenue.value.lastWeek
    }
  ]
}))

const revenueChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false
    },
    tooltip: {
      callbacks: {
        label: function(context) {
          return context.dataset.label + ': ' + context.raw + ' TND'
        }
      }
    }
  },
  scales: {
    y: {
      beginAtZero: true,
      grid: {
        display: true,
        color: 'rgba(0, 0, 0, 0.05)'
      }
    },
    x: {
      grid: {
        display: false
      }
    }
  }
}

// Fetch daily revenue data
const fetchDailyRevenue = async () => {
  try {
    // First, make a simulated daily revenue (will be replaced by API data)
    const now = new Date()
    const dayOfWeek = now.getDay() === 0 ? 6 : now.getDay() - 1 // Convert to 0-6 (Mon-Sun)
    
    // Create some simulated daily revenue data for demonstration
    const simulatedCurrentWeek = [500, 700, 600, 900, 750, 0, 0].map((val, i) => 
      i <= dayOfWeek ? val : 0
    )
    
    // Last week (with a slight variation)
    const simulatedLastWeek = [450, 680, 750, 1100, 920, 850, 800]
    
    // Set the revenue data
    dailyRevenue.value = {
      currentWeek: simulatedCurrentWeek,
      lastWeek: simulatedLastWeek
    }
    
    // In a real implementation, you would fetch this from the API:
    // const response = await api.get('/admin/analytics/daily-revenue')
    // dailyRevenue.value = response.data
  } catch (error) {
    console.error('Error fetching daily revenue:', error)
  }
}

onMounted(() => {
  fetchSalesData()
  fetchTopRatedProducts()
  fetchRecentSales()
  fetchCategorySales()
  fetchRevenueOverview()
  fetchStockSummary()
  fetchDailyRevenue()
})

const getMaxCategorySales = computed(() => {
  if (!categorySales.value || !Array.isArray(categorySales.value) || categorySales.value.length === 0) return 0;
  return Math.max(...categorySales.value.map(cat => cat.totalSales || 0));
})

const getCategoryPercentage = (sales) => {
  const maxSales = getMaxCategorySales.value;
  if (!maxSales) return 0;
  return maxSales > 0 ? Math.round(((sales || 0) / maxSales) * 100) : 0;
}

const normalizeData = (data, height) => {
  const max = Math.max(...data)
  const min = Math.min(...data)
  return data.map(value => height - ((value - min) / (max - min)) * height)
}

const generatePath = (data, width, height) => {
  const normalizedData = normalizeData(data, height)
  const points = normalizedData.map((value, index) => 
    `${(index * (width / (data.length - 1))).toFixed(1)},${value.toFixed(1)}`
  )
  return `M ${points.join(' L ')}`
}

// Pagination variables
const salesPage = ref(1);
const totalSalesPages = ref(1);
const productsPage = ref(1);
const totalProductsPages = ref(1);

// Navigation to product details
const router = useRouter();
const navigateToProduct = (productId) => {
  // Format the URL to match the pattern used in the site:
  // /product/slug-id where slug is a placeholder and id is the actual product ID
  router.push(`/product/product-${productId}`);
};

// Helper function to calculate pages to display
const getPageNumbers = (currentPage, totalPages) => {
  if (totalPages <= 0) return [];
  if (totalPages === 1) return [1];
  
  const result = [];
  
  // Always show page 1
  result.push(1);
  
  // Calculate range around current page
  for (let i = Math.max(2, currentPage - 1); i <= Math.min(totalPages - 1, currentPage + 1); i++) {
    result.push(i);
  }
  
  // Always show last page if more than 1 page
  if (totalPages > 1) {
    result.push(totalPages);
  }
  
  // Sort and deduplicate
  return [...new Set(result)].sort((a, b) => a - b);
};

// Function to get color class for category bar
const getCategoryColorClass = (categoryName) => {
  const categoryColors = {
    'Smartphones': 'from-blue-500 to-indigo-600',
    'Laptops': 'from-indigo-500 to-purple-600',
    'Tablets': 'from-purple-500 to-pink-600',
    'pc': 'from-blue-500 to-indigo-600',
    'telfsza': 'from-indigo-500 to-purple-600',
    'default': 'from-blue-400 to-blue-600'
  };
  
  return categoryColors[categoryName] || categoryColors.default;
};

// Function to get color class for category span
const getCategoryColorSpanClass = (categoryName) => {
  const categoryColors = {
    'Smartphones': 'bg-blue-500',
    'Laptops': 'bg-indigo-500',
    'Tablets': 'bg-purple-500',
    'pc': 'bg-blue-500',
    'telfsza': 'bg-indigo-500',
    'default': 'bg-blue-400'
  };
  
  return categoryColors[categoryName] || categoryColors.default;
};

// Add in the script section where the other computed properties are
const displaySalesPages = computed(() => {
  if (totalSalesPages.value <= 5) {
    return Array.from({ length: totalSalesPages.value }, (_, i) => i + 1);
  }
  
  if (salesPage.value <= 3) {
    return [1, 2, 3, 4, '...', totalSalesPages.value];
  }
  
  if (salesPage.value >= totalSalesPages.value - 2) {
    return [1, '...', totalSalesPages.value - 3, totalSalesPages.value - 2, totalSalesPages.value - 1, totalSalesPages.value];
  }
  
  return [1, '...', salesPage.value - 1, salesPage.value, salesPage.value + 1, '...', totalSalesPages.value];
});

const displayProductsPages = computed(() => {
  if (totalProductsPages.value <= 1) return [1];
  
  if (totalProductsPages.value <= 5) {
    return Array.from({ length: totalProductsPages.value }, (_, i) => i + 1);
  }
  
  if (productsPage.value <= 3) {
    return [1, 2, 3, 4, '...', totalProductsPages.value];
  }
  
  if (productsPage.value >= totalProductsPages.value - 2) {
    return [1, '...', totalProductsPages.value - 3, totalProductsPages.value - 2, totalProductsPages.value - 1, totalProductsPages.value];
  }
  
  return [1, '...', productsPage.value - 1, productsPage.value, productsPage.value + 1, '...', totalProductsPages.value];
});


// Add these watch handlers right after your other functions
// Add watch for page changes to fetch new data
watch(salesPage, () => {
  fetchRecentSales();
});

watch(productsPage, () => {
  fetchTopRatedProducts();
});
</script>

<style>
/* Define animation keyframes */
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes pulse {
  0% { box-shadow: 0 0 0 0 rgba(139, 92, 246, 0.5); }
  70% { box-shadow: 0 0 0 10px rgba(139, 92, 246, 0); }
  100% { box-shadow: 0 0 0 0 rgba(139, 92, 246, 0); }
}

/* Apply animations to elements */
.bg-gray-800 {
  animation: fadeIn 0.5s ease-out;
}

.bg-gradient-to-r {
  background-size: 200% 200%;
  animation: gradientShift 3s ease infinite;
}

@keyframes gradientShift {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}

/* Custom scrollbar */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: #1f2937;
  border-radius: 8px;
}

::-webkit-scrollbar-thumb {
  background: #4f46e5;
  border-radius: 8px;
}

::-webkit-scrollbar-thumb:hover {
  background: #6366f1;
}

/* Card hover effects */
.hover\:shadow-purple-900\/20:hover {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
</style>