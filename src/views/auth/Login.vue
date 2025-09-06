<script setup lang="ts">
import { ref, getCurrentInstance, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';
import { useI18n } from 'vue-i18n';
import LanguageSelector from '@/components/LanguageSelector.vue';

// Get i18n composable
const { t } = useI18n();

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
const togglePasswordVisibility = () => {
  showPassword.value = !showPassword.value;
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

// ✅ Authentication Logic
const router = useRouter();
const authStore = useAuthStore();
const email = ref('');
const password = ref('');
const loading = ref(false);

// Get returnUrl from route query, if available
const route = router.currentRoute.value;
const returnUrl = route.query.returnUrl as string || null;

const instance = getCurrentInstance();
if (!instance?.proxy?.$toast) {
  throw new Error('Toast plugin is not available');
}
const toast = instance.proxy.$toast;

const login = async () => {
  if (!email.value || !password.value) {
    toast.info(t('auth.enterCredentials'));
    return;
  }

  loading.value = true;

  try {
    const result = await authStore.login({ email: email.value, password: password.value });
    
    if (result.success) {
      toast.success(t('auth.loginSuccess'));

      // ✅ Fetch user data to ensure UI updates
      await authStore.fetchUserData(); 

      // ✅ Redirect user based on role or returnUrl
      if (returnUrl) {
        // If returnUrl exists, navigate there after successful login
        router.push(returnUrl);
      } else if (authStore.user?.role === "EntrepriseAdmin") {
        router.push("/entreprise-admin-products");
      } else if (authStore.user?.role === "Admin") {
        router.push("/dashboard");
      } else {
        router.push("/");
      }
    } else {
      // Check for specific pending approval error
      if (result.message === "pending_approval") {
        toast.warning(t('auth.accountPending'));
      } else {
        // Handle general authentication failure
        toast.error(t('auth.incorrectCredentials'));
      }
    }
  } catch (error: any) {
    console.error('Login error:', error);
    
    // Log the full error response for debugging
    console.error('Error response:', error.response?.data);
    
    const status = error.response?.status;
    const errorMessage = error.response?.data;
    
    // Check for pending approval message directly from the backend
    if (typeof errorMessage === 'string' && errorMessage.includes('pending approval')) {
      // This is the specific case for pending EntrepriseAdmin accounts
      console.log("Detected pending approval message - showing accountPending toast");
      toast.warning(t('auth.accountPending'));
      return; // Stop execution to prevent showing other error messages
    }
    // Show user-friendly error messages based on status codes
    else if (status === 401) {
      // For 401 errors, let's show the actual error message if available
      if (typeof errorMessage === 'string' && errorMessage.trim()) {
        toast.error(errorMessage);
      } else {
        toast.error(t('auth.incorrectCredentials'));
      }
    } else if (status === 404) {
      toast.error(t('auth.accountNotFound'));
    } else if (status === 403) {
      toast.error(t('auth.accountLocked'));
    } else if (status >= 500) {
      toast.error(t('auth.serviceUnavailable'));
    } else if (error.message?.includes('Network Error')) {
      toast.error(t('auth.networkError'));
    } else {
      toast.error(t('auth.genericError'));
    }
  } finally {
    loading.value = false;
  }
};

// Add bounce animation ref
const isBouncing = ref(false);

// Add bounce animation function
const bounceLogo = () => {
  if (isBouncing.value) return;
  isBouncing.value = true;
  setTimeout(() => {
    isBouncing.value = false;
  }, 1000);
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
      
      <!-- Smaller floating elements -->
      <div class="particle absolute w-4 h-4 bg-purple-300 rounded-full top-[20%] left-[15%] opacity-30"></div>
      <div class="particle absolute w-6 h-6 bg-indigo-400 rounded-full top-[70%] left-[85%] opacity-20"></div>
      <div class="particle absolute w-3 h-3 bg-purple-200 rounded-full top-[40%] left-[75%] opacity-30"></div>
      <div class="particle absolute w-5 h-5 bg-indigo-300 rounded-full top-[65%] left-[35%] opacity-30"></div>
      <div class="particle absolute w-8 h-8 bg-purple-400 rounded-full top-[85%] left-[15%] opacity-20"></div>
      <div class="particle absolute w-4 h-4 bg-indigo-200 rounded-full top-[30%] left-[60%] opacity-30"></div>
      <div class="particle absolute w-6 h-6 bg-purple-300 rounded-full top-[10%] left-[40%] opacity-20"></div>
      <div class="particle absolute w-3 h-3 bg-indigo-300 rounded-full top-[50%] left-[25%] opacity-30"></div>
      
      <!-- Highly visible star particles with enhanced glow effects -->
      <div class="star absolute w-[5px] h-[5px] bg-blue-200 top-[15%] left-[22%] opacity-100 star-twinkle-fast strong-glow"></div>
      <div class="star absolute w-[4px] h-[4px] bg-white top-[25%] left-[80%] opacity-100 star-twinkle-slow strong-glow"></div>
      <div class="star absolute w-[6px] h-[6px] bg-indigo-100 top-[55%] left-[90%] opacity-100 star-twinkle-medium strong-glow"></div>
      <div class="star absolute w-[4px] h-[4px] bg-blue-100 top-[85%] left-[7%] opacity-100 star-twinkle-fast strong-glow"></div>
      <div class="star absolute w-[5px] h-[5px] bg-white top-[35%] left-[33%] opacity-100 star-twinkle-slow strong-glow"></div>
      <div class="star absolute w-[4px] h-[4px] bg-indigo-100 top-[75%] left-[55%] opacity-100 star-twinkle-medium strong-glow"></div>
      <div class="star absolute w-[5px] h-[5px] bg-blue-100 top-[5%] left-[70%] opacity-100 star-twinkle-fast strong-glow"></div>
      <div class="star absolute w-[4px] h-[4px] bg-white top-[60%] left-[18%] opacity-100 star-twinkle-slow strong-glow"></div>
      <div class="star absolute w-[7px] h-[7px] bg-blue-100 top-[45%] left-[88%] opacity-100 star-twinkle-medium strong-glow-xl"></div>
      <div class="star absolute w-[5px] h-[5px] bg-indigo-100 top-[28%] left-[45%] opacity-100 star-twinkle-fast strong-glow"></div>
      <div class="star absolute w-[4px] h-[4px] bg-white top-[92%] left-[62%] opacity-100 star-twinkle-slow strong-glow"></div>
      <div class="star absolute w-[6px] h-[6px] bg-blue-100 top-[12%] left-[95%] opacity-100 star-twinkle-medium strong-glow-xl"></div>
      
      <!-- Additional larger stars with extreme glow -->
      <div class="star absolute w-[8px] h-[8px] bg-white top-[38%] left-[72%] opacity-100 star-twinkle-slow strong-glow-xl"></div>
      <div class="star absolute w-[7px] h-[7px] bg-indigo-100 top-[65%] left-[28%] opacity-100 star-twinkle-medium strong-glow-xl"></div>
      <div class="star absolute w-[9px] h-[9px] bg-blue-100 top-[18%] left-[58%] opacity-100 star-twinkle-fast strong-glow-xl"></div>
    </div>
    
    <!-- Glowing grid lines with animation -->
    <div class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIHN0cm9rZT0iIzgwODBmZiIgc3Ryb2tlLXdpZHRoPSIwLjIiPjxwYXRoIGQ9Ik0wIDEwMGgxMDBNMCAwaDEwME0xMDAgMHYxMDBNMCAwdjEwMCIvPjwvZz48L2c+PC9zdmc+')] opacity-20 grid-animation"></div>
    
    <!-- Main container -->
    <div class="flex justify-center items-center min-h-screen px-4 sm:px-6 relative z-10">
      <!-- Login card -->
      <div 
        :class="[formVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8', 'w-full max-w-md transition-all duration-700 ease-out']" 
        class="bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl overflow-hidden border border-white/20 relative"
      >
        <!-- Language Selector -->
        <div class="absolute top-4 right-4 z-50">
          <LanguageSelector />
        </div>

        <!-- Card header with logo -->
        <div class="px-8 pt-8 pb-2">
          <div 
            :class="[logoVisible ? 'opacity-100 scale-100' : 'opacity-0 scale-90', 'transition-all duration-500 ease-out']" 
            class="flex justify-center mb-3"
          >
            <div 
              @click="bounceLogo" 
              :class="[
                'h-20 w-20 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-700 flex items-center justify-center shadow-lg relative group cursor-pointer',
                { 'bounce': isBouncing }
              ]"
            >
              <div class="absolute inset-0 rounded-xl bg-gradient-to-tr from-purple-500/50 to-indigo-600/50 blur-md group-hover:blur-lg transition-all duration-300"></div>
              <img src="@/assets/images/logo.png" alt="Platform Logo" class="h-16 w-auto filter brightness-0 invert relative z-10" />
            </div>
          </div>
          <h1 
            :class="[titleVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4', 'transition-all duration-500 ease-out delay-100']" 
            class="text-2xl md:text-3xl font-bold text-white text-center mb-2"
          >
            {{ t('auth.welcomeBack') }}
          </h1>
          <p 
            :class="[titleVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4', 'transition-all duration-500 ease-out delay-200']" 
            class="text-white/70 text-center text-sm mb-1"
          >
            {{ t('auth.tagline') }}
          </p>
        </div>
        
        <!-- Card body -->
        <div class="px-4 sm:px-8 pb-6 sm:pb-8">
          <!-- Input fields -->
          <div 
            :class="[inputsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4', 'transition-all duration-500 ease-out delay-300']" 
            class="space-y-4 sm:space-y-5"
          >
            <div>
              <label class="block text-white/80 text-sm font-medium mb-2">{{ t('auth.email') }}</label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none transition duration-300">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-indigo-400 filter drop-shadow-lg" viewBox="0 0 20 20" fill="currentColor">
                    <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                    <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                  </svg>
                </div>
                  <input
                    v-model="email"
                    type="email"
                    :placeholder="t('auth.enterEmail')"
                    class="w-full pl-12 pr-4 py-3 bg-white/10 border border-white/20 text-white rounded-xl focus:ring-2 focus:ring-purple-400 focus:border-purple-500 focus:shadow-[0_0_15px_rgba(167,139,250,0.35)] hover:border-glow transition-all duration-300 placeholder-white/50 outline-none"
                  />
                </div>
            </div>
            
            <div>
              <label class="block text-white/80 text-sm font-medium mb-2">{{ t('auth.password') }}</label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none transition duration-300">
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-indigo-400 filter drop-shadow-lg" viewBox="0 0 20 20" fill="currentColor">
                    <path fill-rule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clip-rule="evenodd" />
                  </svg>
                </div>
                <input
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  :placeholder="t('auth.enterPassword')"
                  class="w-full pl-12 pr-12 py-3 bg-white/10 border border-white/20 text-white rounded-xl focus:ring-2 focus:ring-purple-400 focus:border-purple-500 focus:shadow-[0_0_15px_rgba(167,139,250,0.35)] hover:border-glow transition-all duration-300 placeholder-white/50 outline-none"
                />
                <div 
                  @click="togglePasswordVisibility" 
                  class="absolute inset-y-0 right-0 pr-3 flex items-center cursor-pointer transition-all duration-300 group"
                >
                  <div class="relative w-6 h-6 overflow-hidden">
                    <svg 
                      xmlns="http://www.w3.org/2000/svg" 
                      :class="[showPassword ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8', 'absolute h-6 w-6 transition-all duration-300 text-purple-400 group-hover:text-indigo-300 filter drop-shadow-md']" 
                      viewBox="0 0 24 24" 
                      fill="none" 
                      stroke="currentColor" 
                      stroke-width="2" 
                      stroke-linecap="round" 
                      stroke-linejoin="round"
                    >
                      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                      <line x1="1" y1="1" x2="23" y2="23" />
                    </svg>
                    <svg 
                      xmlns="http://www.w3.org/2000/svg" 
                      :class="[!showPassword ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8', 'absolute h-6 w-6 transition-all duration-300 text-purple-400 group-hover:text-indigo-300 filter drop-shadow-md']" 
                      viewBox="0 0 24 24" 
                      fill="none" 
                      stroke="currentColor" 
                      stroke-width="2" 
                      stroke-linecap="round" 
                      stroke-linejoin="round"
                    >
                      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </div>
                  <span class="absolute bg-purple-500/10 rounded-full inset-0 transform scale-0 group-hover:scale-100 transition-transform duration-300"></span>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Forgot password -->
          <div 
            :class="[inputsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4', 'transition-all duration-500 ease-out delay-400']" 
            class="mt-2 text-right"
          >
            <router-link 
              to="/forgot-password" 
              class="text-sm text-indigo-300 hover:text-white hover:underline transition-colors"
            >
              {{ t('auth.forgotPassword') }}
            </router-link>
          </div>
          
          <!-- Buttons -->
          <div 
            :class="[buttonsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4', 'transition-all duration-500 ease-out delay-500']" 
            class="mt-6 space-y-4 sm:space-y-5"
          >
            <button
              @click="login"
              :disabled="loading"
              class="w-full py-3 px-4 bg-gradient-to-r from-purple-600 to-indigo-700 text-white font-semibold rounded-xl hover:from-purple-700 hover:to-indigo-800 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2 focus:ring-offset-gray-900 shadow-lg shadow-purple-600/30 hover:shadow-xl hover:shadow-purple-600/40 hover:scale-[1.02] disabled:opacity-70 transition-all duration-200 relative overflow-hidden group"
            >
              <span class="absolute w-0 h-0 transition-all duration-300 ease-out bg-white rounded-full group-hover:w-32 group-hover:h-32 opacity-10"></span>
              <span class="relative flex items-center justify-center">
                <template v-if="loading">
                  <div class="flex items-center justify-center">
                    <svg class="animate-spin mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span class="text-white login-text-animation">{{ t('auth.loggingIn') }}</span>
                  </div>
                </template>
                <template v-else>
                  {{ t('auth.signIn') }}
                </template>
              </span>
            </button>
          </div>
          
          <!-- Sign up link -->
          <div 
            :class="[buttonsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4', 'transition-all duration-500 ease-out delay-600']" 
            class="mt-8 text-center"
          >
            <p class="text-white/70 text-sm">
              {{ t('auth.noAccount') }}
              <router-link 
                :to="returnUrl ? { path: '/signup', query: { returnUrl } } : '/signup'" 
                class="text-indigo-300 hover:text-white hover:underline font-medium transition-colors"
              >
                {{ t('auth.register') }}
              </router-link>
            </p>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style>
/* Star twinkling animations */
@keyframes twinkle-fast {
  0%, 100% { opacity: 0.7; transform: scale(0.8); filter: blur(0.7px); }
  50% { opacity: 1; transform: scale(1.3); filter: blur(1.2px); }
}

@keyframes twinkle-medium {
  0%, 100% { opacity: 0.8; transform: scale(0.85); filter: blur(0.7px); }
  50% { opacity: 1; transform: scale(1.2); filter: blur(1.3px); }
}

@keyframes twinkle-slow {
  0%, 100% { opacity: 0.8; transform: scale(0.9); filter: blur(0.7px); }
  50% { opacity: 1; transform: scale(1.15); filter: blur(1.5px); }
}

.shadow-glow {
  box-shadow: 0 0 5px 1px rgba(255, 255, 255, 0.7);
  filter: blur(0.5px);
}

.strong-glow {
  box-shadow: 0 0 8px 2px rgba(255, 255, 255, 0.9), 0 0 12px 4px rgba(191, 219, 254, 0.6);
  filter: blur(0.7px);
}

.strong-glow-xl {
  box-shadow: 0 0 10px 4px rgba(255, 255, 255, 0.95), 0 0 15px 8px rgba(191, 219, 254, 0.7);
  filter: blur(1px);
}

.star-twinkle-fast {
  animation: twinkle-fast 1.5s ease-in-out infinite;
}

.star-twinkle-medium {
  animation: twinkle-medium 2.5s ease-in-out infinite;
}

.star-twinkle-slow {
  animation: twinkle-slow 3.5s ease-in-out infinite;
}

/* Background animations */
@keyframes float {
  0%, 100% { transform: translateY(0) translateX(0); }
  25% { transform: translateY(-10px) translateX(10px); }
  50% { transform: translateY(-15px) translateX(-5px); }
  75% { transform: translateY(-5px) translateX(-10px); }
}

@keyframes float-slow {
  0%, 100% { transform: translateY(0) translateX(0) scale(1); opacity: 0.6; }
  33% { transform: translateY(-15px) translateX(15px) scale(1.03); opacity: 0.8; }
  66% { transform: translateY(-20px) translateX(-10px) scale(1.02); opacity: 0.7; }
}

@keyframes float-slower {
  0%, 100% { transform: translateY(0) translateX(0) scale(1); opacity: 0.7; }
  33% { transform: translateY(-20px) translateX(-20px) scale(1.05); opacity: 0.9; }
  66% { transform: translateY(-25px) translateX(15px) scale(1.03); opacity: 0.8; }
}

@keyframes particle-float {
  0%, 100% { transform: translateY(0) translateX(0); }
  25% { transform: translateY(-30px) translateX(15px); }
  50% { transform: translateY(-40px) translateX(-20px); }
  75% { transform: translateY(-20px) translateX(-25px); }
}

@keyframes background-shift {
  0% { background-position: 0% 0%; }
  50% { background-position: 100% 100%; }
  100% { background-position: 0% 0%; }
}

@keyframes grid-move {
  0% { transform: translateY(0) translateX(0); }
  50% { transform: translateY(-5px) translateX(5px); }
  100% { transform: translateY(0) translateX(0); }
}

/* Apply animations */
.animate-float {
  animation: float 12s ease-in-out infinite;
}

.animate-float-slow {
  animation: float-slow 20s ease-in-out infinite;
}

.animate-float-slower {
  animation: float-slower 30s ease-in-out infinite;
}

.particle {
  animation: particle-float 15s ease-in-out infinite;
}

.particle:nth-child(odd) {
  animation-duration: 20s;
}

.particle:nth-child(3n) {
  animation-duration: 25s;
  animation-delay: 2s;
}

.particle:nth-child(3n+1) {
  animation-duration: 30s;
  animation-delay: 4s;
}

.bg-animation {
  background: linear-gradient(125deg, rgba(79, 70, 229, 0.4) 0%, rgba(109, 40, 217, 0.4) 25%, rgba(124, 58, 237, 0.4) 50%, rgba(79, 70, 229, 0.4) 75%, rgba(99, 102, 241, 0.4) 100%);
  background-size: 400% 400%;
  animation: background-shift 20s ease infinite;
  opacity: 0.5;
}

.grid-animation {
  animation: grid-move 8s ease-in-out infinite;
}

/* Glowing border animation */
@keyframes border-glow {
  0%, 100% { border-color: rgba(147, 51, 234, 0.5); box-shadow: 0 0 10px rgba(139, 92, 246, 0.3), 0 0 20px rgba(139, 92, 246, 0.2), inset 0 0 15px rgba(139, 92, 246, 0.1); }
  33% { border-color: rgba(79, 70, 229, 0.6); box-shadow: 0 0 15px rgba(99, 102, 241, 0.4), 0 0 30px rgba(99, 102, 241, 0.2), inset 0 0 20px rgba(99, 102, 241, 0.1); }
  66% { border-color: rgba(124, 58, 237, 0.7); box-shadow: 0 0 12px rgba(167, 139, 250, 0.5), 0 0 25px rgba(167, 139, 250, 0.2), inset 0 0 18px rgba(167, 139, 250, 0.1); }
}

.border-glow {
  border-color: rgba(139, 92, 246, 0.5);
  box-shadow: 0 0 10px rgba(139, 92, 246, 0.3), 0 0 20px rgba(139, 92, 246, 0.1), inset 0 0 10px rgba(139, 92, 246, 0.05);
  animation: border-glow 3s ease-in-out infinite;
}

/* Login text animation */
@keyframes login-text-fade {
  0%, 100% { opacity: 0.8; }
  50% { opacity: 1; }
}

.login-text-animation {
  animation: login-text-fade 1.5s ease-in-out infinite;
}

/* Wave animation styles */
.waves-container {
  width: 100%;
  height: 15vh;
  min-height: 100px;
  max-height: 150px;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}

.waves {
  width: 100%;
  height: 100%;
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
}

.parallax > use {
  animation: wave-move-parallax 25s cubic-bezier(0.55, 0.5, 0.45, 0.5) infinite;
}

.parallax > use:nth-child(1) {
  animation-delay: -2s;
  animation-duration: 7s;
  opacity: 0.5;
}

.parallax > use:nth-child(2) {
  animation-delay: -3s;
  animation-duration: 10s;
  opacity: 0.6;
}

.parallax > use:nth-child(3) {
  animation-delay: -4s;
  animation-duration: 13s;
  opacity: 0.7;
}

.parallax > use:nth-child(4) {
  animation-delay: -5s;
  animation-duration: 16s;
  opacity: 0.8;
}

@keyframes wave-move-parallax {
  0% {
    transform: translate3d(-90px, 0, 0);
  }
  100% {
    transform: translate3d(85px, 0, 0);
  }
}

/* Button hover animation */
@keyframes button-bounce {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(0.98); }
}

button:active {
  animation: button-bounce 0.2s ease-in-out;
}

/* Loading spinner animation */
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.animate-spin {
  animation: spin 1s linear infinite;
}

/* Enhanced hover effects */
.hover\:bg-white\/10:hover {
  background-color: rgba(255, 255, 255, 0.1);
  transition: background-color 0.3s ease;
}

/* Group hover animations */
.group:hover .group-hover\:scale-110 {
  transform: scale(1.1);
}

.group:hover .group-hover\:translate-x-1 {
  transform: translateX(0.25rem);
}

/* Add bounce animation */
@keyframes logo-bounce {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.1); }
}

.bounce {
  animation: logo-bounce 0.5s ease-in-out;
}
</style>
