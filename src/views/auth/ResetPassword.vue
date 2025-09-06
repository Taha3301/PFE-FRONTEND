<script setup lang="ts">
import { ref, computed, getCurrentInstance, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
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

// Password visibility toggle
const showPassword = ref(false);
const showConfirmPassword = ref(false);
const togglePasswordVisibility = () => {
  showPassword.value = !showPassword.value;
};
const toggleConfirmPasswordVisibility = () => {
  showConfirmPassword.value = !showConfirmPassword.value;
};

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

// ✅ Get route params and query
const router = useRouter();
const route = useRoute();
const token = ref(route.query.token as string || '');
const email = ref(route.query.email as string || '');
const newPassword = ref('');
const confirmPassword = ref('');
const loading = ref(false);
const resetCompleted = ref(false);

// Form validation
const passwordsMatch = computed(() => 
  newPassword.value && confirmPassword.value && newPassword.value === confirmPassword.value
);

const passwordValid = computed(() => 
  newPassword.value && newPassword.value.length >= 6
);

// Get toast notification system
const instance = getCurrentInstance();
if (!instance?.proxy?.$toast) {
  throw new Error('Toast plugin is not available');
}
const toast = instance.proxy.$toast;

const resetPassword = async () => {
  // Validate form
  if (!token.value || !email.value) {
    toast.error("Invalid password reset link. Please request a new one.");
    return;
  }

  if (!newPassword.value) {
    toast.warn("Please enter a new password.");
    return;
  }

  if (newPassword.value.length < 6) {
    toast.warn("Password must be at least 6 characters long.");
    return;
  }

  if (newPassword.value !== confirmPassword.value) {
    toast.error("Passwords don't match. Please check and try again.");
    return;
  }

  loading.value = true;
  
  try {
    await api.post('/auth/reset-password', {
      email: email.value,
      token: token.value,
      newPassword: newPassword.value
    });
    
    resetCompleted.value = true;
    toast.success("Password reset successful!");
    
    // Redirect to login after 3 seconds
    setTimeout(() => {
      router.push({ 
        path: '/login',
        query: { resetComplete: 'true' }
      });
    }, 3000);
  } catch (error: any) {
    const errorMessage = error.response?.data || "Failed to reset password. The link may have expired.";
    toast.error(errorMessage);
    console.error("❌ resetPassword error:", error);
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
            Set New Password
          </h1>
        </div>

        <!-- Form Body -->
        <div class="px-8 py-6 space-y-6" 
          :class="{ 'opacity-0': !inputsVisible, 'opacity-100': inputsVisible }"
          style="transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.3s;"
        >
          <div v-if="!resetCompleted" class="space-y-4">
            <p class="text-indigo-200">
              Create a new secure password for your account.
            </p>

            <div class="relative">
              <label class="block text-indigo-200 text-sm font-medium mb-2">New Password</label>
              <div class="relative">
                <input
                  v-model="newPassword"
                  :type="showPassword ? 'text' : 'password'"
                  placeholder="Enter new password"
                  class="w-full px-4 py-3 bg-gray-800/60 text-white border border-indigo-500/30 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all hover:border-indigo-500/70 placeholder-gray-500 outline-none pr-10"
                  :class="{'border-red-500/70': newPassword && !passwordValid, 'border-green-500/70': passwordValid}"
                />
                <button 
                  @click="togglePasswordVisibility" 
                  type="button" 
                  class="absolute inset-y-0 right-0 pr-3 flex items-center text-indigo-200 hover:text-white focus:outline-none"
                >
                  <svg v-if="showPassword" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                  <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </button>
              </div>
              <p class="text-xs text-indigo-300 mt-1">Password must be at least 6 characters long</p>
            </div>

            <div class="relative">
              <label class="block text-indigo-200 text-sm font-medium mb-2">Confirm New Password</label>
              <div class="relative">
                <input
                  v-model="confirmPassword"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  placeholder="Confirm new password"
                  class="w-full px-4 py-3 bg-gray-800/60 text-white border border-indigo-500/30 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all hover:border-indigo-500/70 placeholder-gray-500 outline-none pr-10"
                  :class="{'border-red-500/70': confirmPassword && !passwordsMatch, 'border-green-500/70': passwordsMatch}"
                />
                <button 
                  @click="toggleConfirmPasswordVisibility" 
                  type="button" 
                  class="absolute inset-y-0 right-0 pr-3 flex items-center text-indigo-200 hover:text-white focus:outline-none"
                >
                  <svg v-if="showConfirmPassword" xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                  <svg v-else xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </button>
              </div>
              <p v-if="confirmPassword" class="text-xs mt-1" :class="passwordsMatch ? 'text-green-400' : 'text-red-400'">
                {{ passwordsMatch ? 'Passwords match' : 'Passwords do not match' }}
              </p>
            </div>

            <button
              @click="resetPassword"
              :disabled="loading || !passwordsMatch || !passwordValid"
              class="mt-6 w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-800/40 disabled:text-indigo-400/50 transition-all duration-200 transform hover:translate-y-[-1px] font-semibold flex items-center justify-center space-x-2 shadow-lg shadow-indigo-900/20"
              :class="{ 'opacity-0 translate-y-4': !buttonsVisible, 'opacity-100 translate-y-0': buttonsVisible }"
              style="transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.4s;"
            >
              <span>{{ loading ? 'Resetting...' : 'Reset Password' }}</span>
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

            <h2 class="text-xl font-bold text-white mb-2">Password Reset Complete!</h2>
            <p class="text-indigo-200 mb-4">
              Your password has been reset successfully.
            </p>
            <p class="text-indigo-300 text-sm">
              Redirecting you to login...
            </p>
          </div>
        </div> <!-- End Form Body -->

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
