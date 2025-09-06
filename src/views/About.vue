<!-- About.vue -->
<template>
  <div class="about-container">
    <div class="hero-section">
      <div class="animated-bg"></div>
      <div class="overlay">
        <h1 class="text-4xl md:text-5xl font-bold hero-title">{{ t('pages.about.title') }}</h1>
        <p class="mt-4 text-xl max-w-2xl mx-auto hero-subtitle">{{ t('pages.about.subtitle') }}</p>
      </div>
    </div>
    
    <div class="content-container">
      <div class="about-card" data-aos="fade-up" data-aos-delay="100">
        <div class="card-icon">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" class="w-12 h-12">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path>
          </svg>
        </div>
        <h2 class="card-title">{{ t('pages.about.mission.title') }}</h2>
        <p class="card-description">{{ t('pages.about.mission.description') }}</p>
      </div>
      
      <div class="about-card" data-aos="fade-up" data-aos-delay="200">
        <div class="card-icon">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" class="w-12 h-12">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path>
          </svg>
        </div>
        <h2 class="card-title">{{ t('pages.about.values.title') }}</h2>
        <p class="card-description">{{ t('pages.about.values.description') }}</p>
      </div>
      
      <div class="about-card" data-aos="fade-up" data-aos-delay="300">
        <div class="card-icon">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" class="w-12 h-12">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
          </svg>
        </div>
        <h2 class="card-title">{{ t('pages.about.team.title') }}</h2>
        <p class="card-description">{{ t('pages.about.team.description') }}</p>
      </div>
    </div>
    
    <div class="platform-features" data-aos="fade-up">
      <h2 class="section-title">{{ t('pages.about.features.title') }}</h2>
      <div class="features-grid">
        <div class="feature-item" v-for="(feature, index) in 4" :key="index" :data-aos="index % 2 === 0 ? 'fade-right' : 'fade-left'" :data-aos-delay="index * 100 + 100">
          <div class="feature-icon">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" class="w-8 h-8">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
            </svg>
          </div>
          <h3 class="feature-title">{{ t(`pages.about.features.feature${index + 1}.title`) }}</h3>
          <p class="feature-description">{{ t(`pages.about.features.feature${index + 1}.description`) }}</p>
        </div>
      </div>
    </div>
    
    <div class="owners-section" data-aos="zoom-in">
      <h2 class="section-title">{{ t('pages.about.owners.title') }}</h2>
      <div class="owners-container">
        <div class="owner-card" data-aos="flip-left" data-aos-delay="100">
          <div class="owner-img">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-20 h-20">
              <path fill-rule="evenodd" d="M18.685 19.097A9.723 9.723 0 0021.75 12c0-5.385-4.365-9.75-9.75-9.75S2.25 6.615 2.25 12a9.723 9.723 0 003.065 7.097A9.716 9.716 0 0012 21.75a9.716 9.716 0 006.685-2.653zm-12.54-1.285A7.486 7.486 0 0112 15a7.486 7.486 0 015.855 2.812A8.224 8.224 0 0112 20.25a8.224 8.224 0 01-5.855-2.438zM15.75 9a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" clip-rule="evenodd" />
            </svg>
          </div>
          <div class="owner-info">
            <h3 class="owner-name">Harrabisouhaib</h3>
            <a href="mailto:harrabisouhaib@gmail.com" class="owner-email">harrabisouhaib@gmail.com</a>
            <p class="owner-role">{{ t('pages.about.owners.role') }}</p>
          </div>
        </div>
        
        <div class="owner-card" data-aos="flip-right" data-aos-delay="200">
          <div class="owner-img">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-20 h-20">
              <path fill-rule="evenodd" d="M18.685 19.097A9.723 9.723 0 0021.75 12c0-5.385-4.365-9.75-9.75-9.75S2.25 6.615 2.25 12a9.723 9.723 0 003.065 7.097A9.716 9.716 0 0012 21.75a9.716 9.716 0 006.685-2.653zm-12.54-1.285A7.486 7.486 0 0112 15a7.486 7.486 0 015.855 2.812A8.224 8.224 0 0112 20.25a8.224 8.224 0 01-5.855-2.438zM15.75 9a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" clip-rule="evenodd" />
            </svg>
          </div>
          <div class="owner-info">
            <h3 class="owner-name">Tahadaoud</h3>
            <a href="mailto:tahadaoud00@gmail.com" class="owner-email">tahadaoud00@gmail.com</a>
            <p class="owner-role">{{ t('pages.about.owners.role') }}</p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useLanguage } from '@/composables/useLanguage';
import { onMounted } from 'vue';

const { t } = useLanguage();

onMounted(() => {
  if (typeof window !== 'undefined' && window.AOS) {
    window.AOS.init({
      duration: 1000,
      once: false,
      mirror: true
    });
  }
});
</script>

<style scoped>
.about-container {
  @apply min-h-screen w-full overflow-hidden;
}

.hero-section {
  @apply relative h-96 w-full bg-cover bg-center overflow-hidden;
  position: relative;
}

.animated-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(-45deg, #ee7752, #e73c7e, #23a6d5, #23d5ab);
  background-size: 400% 400%;
  animation: gradient 15s ease infinite;
  z-index: 0;
}

@keyframes gradient {
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
}

.overlay {
  @apply absolute inset-0 flex flex-col items-center justify-center text-white px-4 text-center;
  background-color: rgba(0, 0, 0, 0.3);
  z-index: 1;
}

.hero-title {
  position: relative;
  animation: fadeInDown 1s both;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.hero-subtitle {
  position: relative;
  animation: fadeInUp 1s both 0.5s;
  text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.3);
}

@keyframes fadeInDown {
  from {
    opacity: 0;
    transform: translateY(-30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.content-container {
  @apply max-w-7xl mx-auto p-8 flex flex-wrap justify-center gap-8 -mt-20;
  position: relative;
  z-index: 10;
}

.about-card {
  @apply bg-white rounded-xl shadow-lg p-8 flex flex-col items-center text-center w-full md:w-80;
  transition: transform 0.5s ease, box-shadow 0.5s ease;
  position: relative;
  overflow: hidden;
  border-top: 4px solid transparent;
  border-image: linear-gradient(to right, #4f46e5, #7c3aed, #c026d3);
  border-image-slice: 1;
}

.about-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(120deg, rgba(255,255,255,0) 30%, rgba(255,255,255,0.8) 38%, rgba(255,255,255,0) 48%);
  background-size: 200% 100%;
  background-position: 100% 0;
  opacity: 0;
  transition: opacity 0.3s ease, transform 0.9s ease;
  transform: skewX(-20deg) translateX(-100%);
}

.about-card:hover::before {
  opacity: 1;
  transform: skewX(-20deg) translateX(100%);
}

.about-card:hover {
  @apply shadow-2xl;
  transform: translateY(-10px);
  box-shadow: 0 15px 30px rgba(0, 0, 0, 0.1), 0 8px 15px rgba(79, 70, 229, 0.1);
}

.card-icon {
  @apply text-indigo-600 mb-4;
  transform: scale(1);
  transition: transform 0.3s ease;
}

.about-card:hover .card-icon {
  transform: scale(1.15);
  color: #7c3aed;
}

.card-title {
  @apply text-2xl font-bold mb-4 text-gray-800;
  transition: color 0.3s ease;
}

.about-card:hover .card-title {
  background: linear-gradient(to right, #4f46e5, #7c3aed, #c026d3);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.card-description {
  @apply text-gray-600;
  line-height: 1.6;
}

.platform-features {
  @apply max-w-7xl mx-auto px-8 py-16;
  position: relative;
}

.section-title {
  @apply text-3xl font-bold text-center mb-12 text-gray-800;
  position: relative;
}

.section-title::after {
  content: '';
  @apply h-1 w-24 absolute left-1/2;
  transform: translateX(-50%);
  bottom: -10px;
  background: linear-gradient(to right, #4f46e5, #7c3aed, #c026d3);
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0% {
    transform: translateX(-50%) scaleX(1);
    opacity: 1;
  }
  50% {
    transform: translateX(-50%) scaleX(1.5);
    opacity: 0.7;
  }
  100% {
    transform: translateX(-50%) scaleX(1);
    opacity: 1;
  }
}

.features-grid {
  @apply grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8;
}

.feature-item {
  @apply p-6 rounded-lg shadow-md flex flex-col items-center text-center;
  transition: transform 0.4s ease, box-shadow 0.4s ease;
  background: linear-gradient(135deg, rgba(255,255,255,1) 0%, rgba(249,250,251,1) 100%);
  border-bottom: 3px solid transparent;
}

.feature-item:hover {
  transform: translateY(-8px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  border-bottom: 3px solid;
  border-image: linear-gradient(to right, #4f46e5, #7c3aed);
  border-image-slice: 1;
}

.feature-icon {
  @apply text-purple-600 mb-4 p-3 rounded-full;
  background: linear-gradient(135deg, rgba(243,244,246,1) 0%, rgba(237,233,254,1) 100%);
  transition: transform 0.3s ease, background 0.3s ease;
}

.feature-item:hover .feature-icon {
  transform: rotateY(180deg);
  background: linear-gradient(135deg, rgba(237,233,254,1) 0%, rgba(221,214,254,1) 100%);
}

.feature-title {
  @apply text-xl font-semibold mb-2 text-gray-800;
  transition: color 0.3s ease;
}

.feature-item:hover .feature-title {
  background: linear-gradient(to right, #4f46e5, #7c3aed);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.feature-description {
  @apply text-gray-600;
  line-height: 1.6;
}

.owners-section {
  @apply max-w-7xl mx-auto px-8 py-12 mb-16;
  position: relative;
}

.owners-container {
  @apply flex flex-wrap justify-center gap-8 mt-12;
}

.owner-card {
  @apply bg-white rounded-xl shadow-lg p-8 flex flex-col items-center text-center w-full md:w-96;
  transition: transform 0.5s ease, box-shadow 0.5s ease;
  position: relative;
  overflow: hidden;
  border-top: 4px solid transparent;
  border-image: linear-gradient(to right, #4f46e5, #7c3aed, #c026d3);
  border-image-slice: 1;
}

.owner-card:hover {
  @apply shadow-2xl;
  transform: translateY(-10px);
  box-shadow: 0 15px 30px rgba(0, 0, 0, 0.1), 0 8px 15px rgba(79, 70, 229, 0.1);
}

.owner-img {
  @apply text-indigo-600 mb-4 p-4 rounded-full;
  background: linear-gradient(135deg, rgba(243,244,246,1) 0%, rgba(237,233,254,1) 100%);
  transition: transform 0.3s ease;
}

.owner-card:hover .owner-img {
  transform: scale(1.1);
}

.owner-info {
  @apply flex flex-col items-center;
}

.owner-name {
  @apply text-2xl font-bold mb-1 text-gray-800;
  transition: color 0.3s ease;
}

.owner-card:hover .owner-name {
  background: linear-gradient(to right, #4f46e5, #7c3aed, #c026d3);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.owner-email {
  @apply text-indigo-600 mb-2;
  transition: all 0.3s ease;
}

.owner-email:hover {
  @apply text-purple-700 underline;
}

.owner-role {
  @apply text-gray-600 font-medium;
}
</style> 