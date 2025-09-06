<template>
  <nav v-if="!isAuthRoute" class="bg-gradient-to-r from-orange-500 to-yellow-400 text-white shadow-lg">
    <!-- Rest of the template code remains unchanged -->
  </nav>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import ProductList from '@/components/ProductList.vue';

const router = useRouter();
</script>
