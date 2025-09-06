<script setup lang="ts">
import { ref, getCurrentInstance, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { api } from '@/services/api';

// Define refs for responsiveness
const screenWidth = ref(window.innerWidth);
const imageSizeClass = ref("");
const formContainerClass = ref("");

// Define animation refs
const formVisible = ref(false);
const logoVisible = ref(false);
const titleVisible = ref(false);
const inputsVisible = ref(false);
const buttonsVisible = ref(false);

// Adjust layout based on screen size
const updateLayout = () => {
  screenWidth.value = window.innerWidth;

  if (screenWidth.value <= 375) {
    imageSizeClass.value = "h-44";
    formContainerClass.value = "max-h-[60vh]";
  } else if (screenWidth.value <= 480) {
    imageSizeClass.value = "h-52";
    formContainerClass.value = "max-h-[65vh]";
  } else if (screenWidth.value <= 768) {
    imageSizeClass.value = "h-64";
    formContainerClass.value = "max-h-[70vh]";
  } else {
    imageSizeClass.value = "h-96";
    formContainerClass.value = "max-h-[75vh]";
  }
};

// ✅ Handle screen resizing dynamically
onMounted(() => {
  updateLayout();
  window.addEventListener("resize", updateLayout);
  
  // Trigger staggered animations
  setTimeout(() => { formVisible.value = true; }, 100);
  setTimeout(() => { logoVisible.value = true; }, 400);
  setTimeout(() => { titleVisible.value = true; }, 600);
  setTimeout(() => { inputsVisible.value = true; }, 800);
  setTimeout(() => { buttonsVisible.value = true; }, 1000);
});

// ✅ Form Logic
const router = useRouter();
const email = ref('');
const loading = ref(false);
const emailSent = ref(false);

// Get toast notification system
const instance = getCurrentInstance();
if (!instance?.proxy?.$toast) {
  throw new Error('Toast plugin is not available');
}
const toast = instance.proxy.$toast;

const sendResetLink = async () => {
  if (!email.value) {
    toast.warn("Please enter your email address.");
    return;
  }

  loading.value = true;
  
  try {
    const response = await api.post('/auth/forgot-password', { email: email.value });
    emailSent.value = true;
    toast.success("Reset link sent! Check your email inbox.");
  } catch (error: any) {
    toast.error(error.response?.data || "Failed to send reset link.");
    console.error("❌ sendResetLink error:", error);
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="min-h-screen w-full overflow-hidden bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800 relative">
    <!-- Dynamic background -->
    <div class="absolute inset-0 bg-animation overflow-hidden"></div>
    
    <!-- Animated wave background -->
    <div class="absolute bottom-0 left-0 w-full overflow-hidden pointer-events-none">
      <!-- First wave (deepest) -->
      <div class="waves-container">
        <svg class="waves" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 24 150 28" preserveAspectRatio="none" shape-rendering="auto">
          <defs>
            <path id="gentle-wave" d="M-160 44c30 0 58-18 88-18s 58 18 88 18 58-18 88-18 58 18 88 18 v44h-352z" />
          </defs>
          <g class="parallax">
            <use xlink:href="#gentle-wave" x="48" y="0" fill="rgba(167, 139, 250, 0.3)" />
            <use xlink:href="#gentle-wave" x="48" y="3" fill="rgba(139, 92, 246, 0.25)" />
            <use xlink:href="#gentle-wave" x="48" y="5" fill="rgba(124, 58, 237, 0.2)" />
            <use xlink:href="#gentle-wave" x="48" y="7" fill="rgba(109, 40, 217, 0.15)" />
          </g>
        </svg>
      </div>
    </div>
    
    <!-- Animated floating particles -->
    <div class="absolute top-0 left-0 w-full h-full overflow-hidden opacity-10 pointer-events-none">
      <!-- Larger gradients -->
      <div class="absolute w-96 h-96 bg-purple-400 rounded-full -top-20 -left-20 blur-3xl animate-float-slow"></div>
      <div class="absolute w-96 h-96 bg-indigo-400 rounded-full top-1/3 right-0 blur-3xl animate-float-slower"></div>
      <div class="absolute w-80 h-80 bg-purple-300 rounded-full bottom-0 left-1/4 blur-3xl animate-float"></div>
      
      <!-- Highly visible star particles with enhanced glow effects -->
      <div class="star absolute w-[5px] h-[5px] bg-blue-200 top-[15%] left-[22%] opacity-100 star-twinkle-fast strong-glow"></div>
      <div class="star absolute w-[4px] h-[4px] bg-white top-[25%] left-[80%] opacity-100 star-twinkle-slow strong-glow"></div>
      <div class="star absolute w-[6px] h-[6px] bg-indigo-100 top-[55%] left-[90%] opacity-100 star-twinkle-medium strong-glow"></div>
      <div class="star absolute w-[4px] h-[4px] bg-blue-100 top-[85%] left-[7%] opacity-100 star-twinkle-fast strong-glow"></div>
      <div class="star absolute w-[5px] h-[5px] bg-white top-[35%] left-[33%] opacity-100 star-twinkle-slow strong-glow"></div>
      <div class="star absolute w-[4px] h-[4px] bg-indigo-100 top-[75%] left-[55%] opacity-100 star-twinkle-medium strong-glow"></div>
      
      <!-- Additional larger stars with extreme glow -->
      <div class="star absolute w-[8px] h-[8px] bg-white top-[38%] left-[72%] opacity-100 star-twinkle-slow strong-glow-xl"></div>
      <div class="star absolute w-[7px] h-[7px] bg-indigo-100 top-[65%] left-[28%] opacity-100 star-twinkle-medium strong-glow-xl"></div>
    </div>
    
    <!-- Glowing grid lines with animation -->
    <div class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIHN0cm9rZT0iIzgwODBmZiIgc3Ryb2tlLXdpZHRoPSIwLjIiPjxwYXRoIGQ9Ik0wIDEwMGgxMDBNMCAwaDEwME0xMDAgMHYxMDBNMCAwdjEwMCIvPjwvZz48L2c+PC9zdmc+')] opacity-20 grid-animation"></div>

    <!-- Main content container -->
    <div class="relative z-10 flex items-center justify-center w-full min-h-screen px-6 py-12 overflow-hidden">
      <!-- Form container with animation -->
      <div 
        class="w-full max-w-md backdrop-blur-xl bg-opacity-20 bg-gray-900 rounded-2xl overflow-hidden shadow-2xl border border-indigo-500/20"
        :class="{ 'opacity-0 translate-y-8': !formVisible, 'opacity-100 translate-y-0': formVisible }"
        style="transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1);"
      >
        <!-- Header with staggered animation -->
        <div class="px-8 pt-8 pb-6 border-b border-indigo-500/20">
          <h2 
            class="text-indigo-400 text-lg font-bold tracking-wide text-center"
            :class="{ 'opacity-0 -translate-y-4': !logoVisible, 'opacity-100 translate-y-0': logoVisible }"
            style="transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.1s;"
          >
            NEXUS
          </h2>
          <h1 
            class="text-2xl md:text-3xl font-bold text-white mt-2 text-center"
            :class="{ 'opacity-0 -translate-y-4': !titleVisible, 'opacity-100 translate-y-0': titleVisible }"
            style="transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.2s;"
          >
            Reset Password
          </h1>
        </div>
        <!-- Form Body -->
        <div class="px-8 py-6 space-y-6" 
          :class="{ 'opacity-0': !inputsVisible, 'opacity-100': inputsVisible }"
          style="transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.3s;"
        >
          <div v-if="!emailSent" class="space-y-4">
            <p class="text-indigo-200">
              Enter your email address and we'll send you a link to reset your password.
            </p>

            <div class="relative">
              <label class="block text-indigo-200 text-sm font-medium mb-1">Email</label>
              <input
                v-model="email"
                type="email"
                placeholder="Enter your email"
                class="w-full px-4 py-3 bg-gray-800/60 text-white border border-indigo-500/30 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all hover:border-indigo-500/70 placeholder-gray-500 outline-none"
              />
            </div>

            <button
              @click="sendResetLink"
              :disabled="loading"
              class="mt-6 w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-800/40 disabled:text-indigo-400/50 transition-all duration-200 transform hover:translate-y-[-1px] font-semibold flex items-center justify-center space-x-2 shadow-lg shadow-indigo-900/20"
              :class="{ 'opacity-0 translate-y-4': !buttonsVisible, 'opacity-100 translate-y-0': buttonsVisible }"
              style="transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.4s;"
            >
              <span>{{ loading ? 'Sending...' : 'Send Reset Link' }}</span>
              <div v-if="loading" class="animate-spin h-5 w-5">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
            </button>
          </div>

          <div v-else class="text-center space-y-4">
            <div class="w-20 h-20 mx-auto bg-indigo-900/50 rounded-full flex items-center justify-center mb-4 border border-indigo-400/30 shadow-lg shadow-indigo-900/30">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-10 w-10 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>

            <h2 class="text-xl font-bold text-white mb-2">Check Your Email</h2>
            <p class="text-indigo-200 mb-4">
              We've sent a password reset link to <span class="font-medium text-white">{{ email }}</span>.
              Please check your inbox and follow the instructions.
            </p>
            <p class="text-indigo-300 text-sm">
              Didn't receive the email? Check your spam folder or 
              <button 
                @click="emailSent = false" 
                class="text-indigo-400 hover:text-indigo-300 underline focus:outline-none transition-colors"
              >
                try another email
              </button>
            </p>
          </div>
        </div> <!-- End form body -->

        <div class="px-8 py-4 border-t border-indigo-500/20 bg-gray-900/30">
          <p class="text-indigo-200 text-sm text-center">
            <router-link to="/login" class="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
              Back to Login
            </router-link>
          </p>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Floating animation keyframes */
@keyframes float {
  0% { transform: translateY(0px); }
  50% { transform: translateY(-20px); }
  100% { transform: translateY(0px); }
}

@keyframes float-slow {
  0% { transform: translateY(0px); }
  50% { transform: translateY(-10px); }
  100% { transform: translateY(0px); }
}

@keyframes float-slower {
  0% { transform: translateY(0px); }
  50% { transform: translateY(-5px); }
  100% { transform: translateY(0px); }
}

/* Apply animations */
.animate-float {
  animation: float 6s ease-in-out infinite;
}

.animate-float-slow {
  animation: float-slow 8s ease-in-out infinite;
}

.animate-float-slower {
  animation: float-slower 10s ease-in-out infinite;
}

/* Star twinkling animations */
@keyframes twinkle-fast {
  0%, 100% { opacity: 0.2; }
  50% { opacity: 1; }
}

@keyframes twinkle-slow {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 0.8; }
}

@keyframes twinkle-medium {
  0%, 100% { opacity: 0.4; }
  50% { opacity: 0.9; }
}

.star-twinkle-fast {
  animation: twinkle-fast 2s ease-in-out infinite;
}

.star-twinkle-medium {
  animation: twinkle-medium 3s ease-in-out infinite;
}

.star-twinkle-slow {
  animation: twinkle-slow 4s ease-in-out infinite;
}

/* Enhanced glow effects */
.strong-glow {
  box-shadow: 0 0 10px 2px rgba(255, 255, 255, 0.7);
}

.strong-glow-xl {
  box-shadow: 0 0 15px 5px rgba(255, 255, 255, 0.8);
}

/* Background grid animation */
@keyframes grid-movement {
  0% { background-position: 0px 0px; }
  100% { background-position: 100px 100px; }
}

.grid-animation {
  animation: grid-movement 20s linear infinite;
}

/* Wave animations */
.waves {
  width: 100%;
  height: 100px;
  position: relative;
  bottom: 0;
  left: 0;
}

.parallax > use {
  animation: move-forever 25s cubic-bezier(.55,.5,.45,.5) infinite;
}
.parallax > use:nth-child(1) {
  animation-delay: -2s;
  animation-duration: 7s;
}
.parallax > use:nth-child(2) {
  animation-delay: -3s;
  animation-duration: 10s;
}
.parallax > use:nth-child(3) {
  animation-delay: -4s;
  animation-duration: 13s;
}
.parallax > use:nth-child(4) {
  animation-delay: -5s;
  animation-duration: 20s;
}

@keyframes move-forever {
  0% { transform: translate3d(-90px,0,0); }
  100% { transform: translate3d(85px,0,0); }
}

/* Background animation */
.bg-animation {
  background: linear-gradient(-45deg, #4c1d95, #5b21b6, #312e81, #1e3a8a);
  background-size: 400% 400%;
  animation: gradient 15s ease infinite;
}

@keyframes gradient {
  0% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
  100% { background-position: 0% 50%; }
}
</style>
