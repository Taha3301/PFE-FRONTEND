<script setup lang="ts">
import { api } from"@/services/api"; 
import { ref, getCurrentInstance, onMounted, watch, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/stores/authStore';
import { useI18n } from 'vue-i18n';
import LanguageSelector from '@/components/LanguageSelector.vue';

const { t } = useI18n();

interface Entreprise {
  id: string;
  name: string;
}

// Layout & state refs
const screenWidth = ref(window.innerWidth);
const imageSizeClass = ref("");
const formContainerClass = ref("");

// Define animation refs
const formVisible = ref(false);
const logoVisible = ref(false);
const titleVisible = ref(false);
const inputsVisible = ref(false);
const buttonsVisible = ref(false);
const isBouncing = ref(false);

// Logo bounce animation
const bounceLogo = () => {
  isBouncing.value = true;
  setTimeout(() => {
    isBouncing.value = false;
  }, 1000);
};

// Password visibility toggle
const showPassword = ref(false);
const showConfirmPassword = ref(false);
const togglePasswordVisibility = () => {
  showPassword.value = !showPassword.value;
};
const toggleConfirmPasswordVisibility = () => {
  showConfirmPassword.value = !showConfirmPassword.value;
};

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

const authStore = useAuthStore();
const router = useRouter();

// Basic user fields
const fullName = ref('');
const email = ref('');
const password = ref('');
const confirmPassword = ref('');
const role = ref('Client'); 
const entrepriseId = ref('');

// Watch for role changes to auto-scroll when Enterprise Admin is selected
watch(role, (newRole) => {
  if (newRole === 'EntrepriseAdmin') {
    // Wait for the DOM to update before scrolling
    setTimeout(() => {
      // Smooth scroll to make the additional fields visible
      window.scrollBy({
        top: 200,
        behavior: 'smooth'
      });
    }, 100);
  }
});
const taxId = ref('');
const loading = ref(false);

// ✅ Verification flow states
const emailSent = ref(false);           // Controls visibility: false = show "Send code" step, true = show full form
const verificationCode = ref('');       // User's input code

// Entreprise list
const entreprises = ref<{ id: string; name: string }[]>([]);
// Add search functionality for enterprises
const searchEnterprise = ref('');
const filteredEnterprises = computed(() => {
  if (!searchEnterprise.value) return entreprises.value;
  const searchTerm = searchEnterprise.value.toLowerCase();
  return entreprises.value.filter(e => 
    e.name.toLowerCase().includes(searchTerm)
  );
});

// Dropdown state
const showEnterpriseDropdown = ref(false);
const selectedEnterprise = ref<Entreprise | null>(null);

// Select enterprise and close dropdown
const selectEnterprise = (enterprise: Entreprise) => {
  entrepriseId.value = enterprise.id;
  selectedEnterprise.value = enterprise;
  showEnterpriseDropdown.value = false;
};

// Close dropdown when clicking outside
const dropdownRef = ref<HTMLElement | null>(null);
const searchInputRef = ref<HTMLElement | null>(null);

// On component mount, fetch entreprises & set up layout
onMounted(async () => {
  try {
    updateLayout();
    window.addEventListener("resize", updateLayout);
    
    // Add click outside listener for dropdown
    document.addEventListener('click', (e) => {
      if (dropdownRef.value && !dropdownRef.value.contains(e.target as Node) && 
          searchInputRef.value && !searchInputRef.value.contains(e.target as Node)) {
        showEnterpriseDropdown.value = false;
      }
    });

    const response = await api.get('/entreprises');
    entreprises.value = response.data?.$values || response.data;
    
    // Trigger staggered animations
    setTimeout(() => { formVisible.value = true; }, 100);
    setTimeout(() => { logoVisible.value = true; }, 400);
    setTimeout(() => { titleVisible.value = true; }, 600);
    setTimeout(() => { inputsVisible.value = true; }, 800);
    setTimeout(() => { buttonsVisible.value = true; }, 1000);
  } catch (error) {
    console.error('❌ Failed to fetch entreprises:', error);
  }
});

// Toast notifications
const instance = getCurrentInstance();
if (!instance?.proxy?.$toast) {
  throw new Error('Toast plugin is not available');
}
const toast = instance!.proxy.$toast;

// ------------------------------------------------------------------------------------------------
// ✅ Step 1: Send Verification Code
// ------------------------------------------------------------------------------------------------
const validateEmail = (email: string) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const sendVerificationCode = async () => {
  if (!email.value) {
    toast?.info(t('auth.signup.enterEmailFirst'));
    return;
  }
  
  // Validate email format before sending to server
  if (!validateEmail(email.value)) {
    toast?.error(t('auth.signup.invalidEmail'));
    return;
  }
  
  loading.value = true;
  
  try {
    const response = await api.post('/auth/send-verification-code', { email: email.value });
    toast?.success(t('auth.signup.codeSent'));
    emailSent.value = true;  // Now show the rest of the form
  } catch (error: any) {
    console.error("❌ sendVerificationCode error:", error);
    const status = error.response?.status;
    const errorMsg = error.response?.data;
    
    // Check for email already registered message in the error data first
    if (errorMsg?.includes('already registered') || errorMsg?.includes('already exists') || errorMsg?.includes('already in use')) {
      toast?.error(t('auth.accountNotFound'));
    } else if (status === 409) {
      toast?.error(t('auth.accountNotFound'));
    } else if (status === 429) {
      toast?.error(t('auth.serviceUnavailable'));
    } else if (status === 400 || (status === 500 && errorMsg?.includes('e-mail address'))) {
      toast?.error(t('auth.signup.invalidEmail'));
    } else if (status >= 500) {
      toast?.error(t('auth.serviceUnavailable'));
    } else if (error.message?.includes('Network Error')) {
      toast?.error(t('auth.networkError'));
    } else {
      toast?.error(t('auth.genericError'));
    }
  } finally {
    loading.value = false;
  }
};

// ------------------------------------------------------------------------------------------------
// ✅ Step 3: Final Signup (After Code Verification)
// ------------------------------------------------------------------------------------------------

// Get returnUrl from route query, if available
const route = router.currentRoute.value;
const returnUrl = route.query.returnUrl as string || null;

const signup = async () => {
  if (!emailSent.value) {
    toast?.info(t('auth.signup.enterEmailFirst'));
    return;
  }

  if (!verificationCode.value) {
    toast?.info(t('auth.signup.enterCode'));
    return;
  }

  if (!fullName.value) {
    toast?.info(t('auth.signup.enterFullName'));
    return;
  }

  if (!password.value) {
    toast?.info(t('auth.signup.enterPassword'));
    return;
  }

  if (password.value.length < 6) {
    toast?.info(t('auth.signup.passwordTooShort'));
    return;
  }

  if (password.value !== confirmPassword.value) {
    toast?.error(t('auth.signup.passwordsDontMatch'));
    return;
  }

  loading.value = true;

  try {
    // 1‼️⃣ Verify the code first
    try {
      await api.post('/auth/verify-code', {
        email: email.value,
        code: verificationCode.value
      });
    } catch (verifyError: any) {
      console.error("Verification code error:", verifyError);
      if (verifyError.response?.status === 401) {
        toast?.error(t('auth.signup.invalidCode'));
      } else if (verifyError.response?.status === 410) {
        toast?.error(t('auth.signup.codeExpired'));
      } else {
        toast?.error(t('auth.signup.verifyCodeError'));
      }
      loading.value = false;
      return;
    }

    // 2‼️⃣ Code verified successfully → proceed with actual signup
    const signupData = {
      fullName: fullName.value,
      email: email.value,
      password: password.value,
      role: role.value,
      entrepriseId: role.value === 'EntrepriseAdmin' ? entrepriseId.value : undefined,
      taxId: role.value === 'EntrepriseAdmin' && taxId.value ? taxId.value : undefined
    };

    console.log("🐦 Sending Signup Data:", signupData);

    const result = await authStore.signup(signupData);
    if (result && result.success) {
      if (role.value === 'EntrepriseAdmin') {
        toast?.success(t('auth.signup.enterpriseSignupSuccess'));
        
        // Add redirect after showing enterprise admin approval message
        setTimeout(() => {
          // Redirect to login page
          if (returnUrl) {
            router.push({ path: '/login', query: { returnUrl } });
          } else {
            router.push('/login');
          }
        }, 1500); // Short delay to allow the user to read the message
      } else {
        toast?.success(t('auth.signup.signupSuccess'));
        
        // Redirect immediately after successful signup
        if (returnUrl) {
          router.push({ path: '/login', query: { returnUrl } });
        } else {
          router.push('/login');
        }
      }
    } else {
      toast?.error(result?.message || t('auth.signup.signupFailed'));
    }
  } catch (error: any) {
    console.error("❌ Signup error:", error);
    const status = error.response?.status;
    
    if (status === 409) {
      toast?.error(t('auth.accountNotFound'));
    } else if (status === 400) {
      toast?.error(t('auth.genericError'));
    } else if (status >= 500) {
      toast?.error(t('auth.serviceUnavailable'));
    } else if (error.message?.includes('Network Error')) {
      toast?.error(t('auth.networkError'));
    } else {
      toast?.error(t('auth.genericError'));
    }
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <div class="min-h-screen w-full overflow-hidden bg-gradient-to-br from-indigo-900 via-purple-900 to-indigo-800 relative">
    <!-- Dynamic background -->
    <div class="absolute inset-0 bg-animation overflow-hidden"></div>
    
    <!-- Language Selector -->
    <div class="absolute top-4 right-4 z-50">
      <LanguageSelector />
    </div>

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
          <div 
            class="flex justify-center mb-3"
            :class="{ 'opacity-0 -translate-y-4': !logoVisible, 'opacity-100 translate-y-0': logoVisible }"
            style="transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.1s;"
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
            class="text-2xl md:text-3xl font-bold text-white mt-2 text-center"
            :class="{ 'opacity-0 -translate-y-4': !titleVisible, 'opacity-100 translate-y-0': titleVisible }"
            style="transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.2s;"
          >
            {{ t('auth.signup.title') }}
          </h1>
        </div>

        <!-- Form Body -->
        <div class="px-8 py-6 space-y-6" 
          :class="{ 'opacity-0': !inputsVisible, 'opacity-100': inputsVisible }"
          style="transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.3s;"
        >
          <!-- STEP 1: SEND VERIFICATION CODE -->
          <div v-if="!emailSent" class="space-y-4">
            <div class="relative">
              <label class="block text-indigo-200 text-sm font-medium mb-1">{{ t('auth.email') }}</label>
              <input
                v-model="email"
                type="email"
                :placeholder="t('auth.signup.emailPlaceholder')"
                class="w-full px-4 py-3 bg-gray-800/60 text-white border border-indigo-500/30 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all hover:border-indigo-500/70 placeholder-gray-500 outline-none"
              />
            </div>
            
            <button
              @click="sendVerificationCode"
              :disabled="loading"
              class="mt-6 w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-800/40 disabled:text-indigo-400/50 transition-all duration-200 transform hover:translate-y-[-1px] font-semibold flex items-center justify-center space-x-2 shadow-lg shadow-indigo-900/20"
              :class="{ 'opacity-0 translate-y-4': !buttonsVisible, 'opacity-100 translate-y-0': buttonsVisible }"
              style="transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.4s;"
            >
              <span>{{ loading ? t('auth.signup.sending') : t('auth.signup.sendCode') }}</span>
              <div v-if="loading" class="animate-spin h-5 w-5">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
            </button>
          </div>

          <!-- STEP 2: SHOW FULL FORM + CODE INPUT -->
          <div v-else class="space-y-4">
            <!-- Verification Code Input -->
            <div class="relative">
              <label class="block text-indigo-200 text-sm font-medium mb-1">{{ t('auth.signup.verificationCode') }}</label>
              <input
                v-model="verificationCode"
                type="text"
                :placeholder="t('auth.signup.verificationCodePlaceholder')"
                class="w-full px-4 py-3 bg-gray-800/60 text-white border border-indigo-500/30 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all hover:border-indigo-500/70 placeholder-gray-500 outline-none"
              />
            </div>

            <div class="relative">
              <label class="block text-indigo-200 text-sm font-medium mb-1">{{ t('auth.signup.fullName') }}</label>
              <input
                v-model="fullName"
                type="text"
                :placeholder="t('auth.signup.fullNamePlaceholder')"
                class="w-full px-4 py-3 bg-gray-800/60 text-white border border-indigo-500/30 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all hover:border-indigo-500/70 placeholder-gray-500 outline-none"
              />
            </div>

            <!-- Email Input is now read-only because user has already typed + verified code step -->
            <div class="relative">
              <label class="block text-indigo-200 text-sm font-medium mb-2">{{ t('auth.email') }}</label>
              <input
                v-model="email"
                type="email"
                disabled
                class="w-full px-4 py-3 bg-gray-800/60 text-indigo-300 border border-indigo-500/30 rounded-lg"
              />
              <p class="text-xs text-indigo-300 mt-1">{{ t('auth.signup.emailVerified') }}</p>
            </div>

            <div class="relative">
              <label class="block text-indigo-200 text-sm font-medium mb-2">{{ t('auth.password') }}</label>
              <div class="relative">
                <input
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  :placeholder="t('auth.signup.passwordPlaceholder')"
                  class="w-full px-4 py-3 bg-gray-800/60 text-white border border-indigo-500/30 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all hover:border-indigo-500/70 placeholder-gray-500 outline-none pr-10"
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
              <p class="text-xs text-indigo-300 mt-1">{{ t('auth.signup.passwordMinLength') }}</p>
            </div>

            <div class="relative">
              <label class="block text-indigo-200 text-sm font-medium mb-2">{{ t('auth.signup.confirmPasswordPlaceholder') }}</label>
              <div class="relative">
                <input
                  v-model="confirmPassword"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  :placeholder="t('auth.signup.confirmPasswordPlaceholder')"
                  class="w-full px-4 py-3 bg-gray-800/60 text-white border border-indigo-500/30 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all hover:border-indigo-500/70 placeholder-gray-500 outline-none pr-10"
                  :class="{'border-red-500/70': confirmPassword && password !== confirmPassword, 'border-green-500/70': confirmPassword && password === confirmPassword}"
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
              <p v-if="confirmPassword" class="text-xs mt-1" :class="password === confirmPassword ? 'text-green-400' : 'text-red-400'">
                {{ password === confirmPassword ? t('auth.signup.passwordsMatch') : t('auth.signup.passwordsDontMatch') }}
              </p>
            </div>

            <div class="relative">
              <label class="block text-indigo-200 text-sm font-medium mb-2">{{ t('auth.signup.registrationType') }}</label>
              <select 
                v-model="role" 
                class="w-full px-4 py-3 bg-gray-800/60 text-white border border-indigo-500/30 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all hover:border-indigo-500/70 outline-none"
              >
                <option value="Client">{{ t('auth.signup.client') }}</option>
                <option value="EntrepriseAdmin">{{ t('auth.signup.enterpriseAdmin') }}</option>
              </select>
            </div>
            
            <div v-if="role === 'EntrepriseAdmin'" class="relative">
              <label class="block text-indigo-200 text-sm font-medium mb-1">{{ t('auth.signup.enterprise') }}</label>
              
              <!-- Custom searchable dropdown -->
              <div class="relative" ref="dropdownRef">
                <!-- Selected enterprise display / dropdown trigger -->
                <div 
                  @click="showEnterpriseDropdown = !showEnterpriseDropdown"
                  class="w-full px-4 py-3 bg-gray-800/60 text-white border border-indigo-500/30 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all hover:border-indigo-500/70 outline-none flex justify-between items-center cursor-pointer"
                >
                  <span v-if="selectedEnterprise">{{ selectedEnterprise.name }}</span>
                  <span v-else class="text-gray-400">{{ t('auth.signup.selectEnterprise') }}</span>
                  <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"
                    :class="{ 'transform rotate-180': showEnterpriseDropdown }">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
                
                <!-- Dropdown with search -->
                <div 
                  v-if="showEnterpriseDropdown" 
                  class="absolute z-50 mt-1 w-full bg-gray-800 border border-indigo-500/30 rounded-lg shadow-xl"
                >
                  <!-- Search input -->
                  <div class="p-2 border-b border-indigo-500/20" ref="searchInputRef">
                    <input
                      v-model="searchEnterprise"
                      type="text"
                      :placeholder="t('auth.signup.searchEnterprise')"
                      class="w-full px-3 py-2 bg-gray-700/60 text-white border border-indigo-500/30 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 placeholder-gray-400 outline-none"
                      @click.stop
                    />
                  </div>
                  
                  <!-- Scrollable options list -->
                  <div class="max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-indigo-500 scrollbar-track-gray-700">
                    <div 
                      v-if="filteredEnterprises.length === 0" 
                      class="px-4 py-3 text-gray-400 text-center"
                    >
                      {{ t('auth.signup.noEnterpriseFound') }}
                    </div>
                    <div 
                      v-for="enterprise in filteredEnterprises" 
                      :key="enterprise.id"
                      @click="selectEnterprise(enterprise)"
                      class="px-4 py-2 hover:bg-indigo-600/30 cursor-pointer text-white transition-colors"
                    >
                      {{ enterprise.name }}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div v-if="role === 'EntrepriseAdmin'" class="relative">
              <label class="block text-indigo-200 text-sm font-medium mb-1">{{ t('auth.signup.taxId') }}</label>
              <input
                v-model="taxId"
                type="text"
                :placeholder="t('auth.signup.taxIdPlaceholder')"
                class="w-full px-4 py-3 bg-gray-800/60 text-white border border-indigo-500/30 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all hover:border-indigo-500/70 placeholder-gray-500 outline-none"
              />
            </div>

            <button
              @click="signup"
              :disabled="loading"
              class="mt-6 w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 disabled:bg-indigo-800/40 disabled:text-indigo-400/50 transition-all duration-200 transform hover:translate-y-[-1px] font-semibold flex items-center justify-center space-x-2 shadow-lg shadow-indigo-900/20"
              :class="{ 'opacity-0 translate-y-4': !buttonsVisible, 'opacity-100 translate-y-0': buttonsVisible }"
              style="transition: all 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.4s;"
            >
              <span>{{ loading ? t('auth.signup.processing') : t('auth.signup.completeSignup') }}</span>
              <div v-if="loading" class="animate-spin h-5 w-5">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              </div>
            </button>
          </div>
        </div>  <!-- End form body -->

        <div class="px-8 py-4 border-t border-indigo-500/20 bg-gray-900/30">
          <p class="text-indigo-200 text-sm text-center">
            {{ t('auth.signup.alreadyHaveAccount') }}
            <router-link 
              :to="returnUrl ? { path: '/login', query: { returnUrl } } : '/login'" 
              class="text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
            >
              {{ t('auth.signup.login') }}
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

/* Bounce animation */
@keyframes bounce {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.2); }
}

.bounce {
  animation: bounce 1s cubic-bezier(0.36, 0, 0.66, -0.56);
}

/* Scrollbar styling for the dropdown */
.scrollbar-thin::-webkit-scrollbar {
  width: 6px;
}

.scrollbar-thumb-indigo-500::-webkit-scrollbar-thumb {
  background-color: rgba(99, 102, 241, 0.5);
  border-radius: 3px;
}

.scrollbar-thumb-indigo-500::-webkit-scrollbar-thumb:hover {
  background-color: rgba(99, 102, 241, 0.8);
}

.scrollbar-track-gray-700::-webkit-scrollbar-track {
  background-color: rgba(55, 65, 81, 0.3);
  border-radius: 3px;
}
</style>
