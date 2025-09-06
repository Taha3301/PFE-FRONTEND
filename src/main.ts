console.log = console.warn = console.error = console.info = () => {};

import { createApp } from "vue";
import App from "./App.vue";
import router from "./router";
import { createPinia } from "pinia";
import './assets/tailwind.css';
import i18n from './i18n';

// Import AOS
import AOS from 'aos';
import 'aos/dist/aos.css';

// Import vue3-toastify (or your toast plugin)
import Vue3Toastify, { toast as toastify, type ToastContainerOptions } from "vue3-toastify";
import "vue3-toastify/dist/index.css";

// Import Font Awesome core
import { library } from '@fortawesome/fontawesome-svg-core';

// Import Font Awesome component
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome';

// Import all icons from solid, regular, and brands
import { fas } from '@fortawesome/free-solid-svg-icons';
import { far } from '@fortawesome/free-regular-svg-icons';
import { fab } from '@fortawesome/free-brands-svg-icons';

// Add all icons to the library
library.add(fas, far, fab);

const app = createApp(App);

// Register Font Awesome component globally
app.component('font-awesome-icon', FontAwesomeIcon);

// Define a custom CSS for toasts
const toastStyles = `
  :root {
    --toastify-color-success: #008B41;
    --toastify-color-error: #f1301b;
    --toastify-color-warning: #FF7F00;
    --toastify-color-info: #0446B8;
    --toastify-color-dark: #333333;
    --toastify-toast-background: #fffbeb;
    --toastify-font-family: system-ui, -apple-system, sans-serif;
  }
  
  .Toastify__toast {
    border-radius: 10px;
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
    transition: all 0.3s ease;
  }
  
  .Toastify__toast:hover {
    transform: translateY(-2px);
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
  }
  
  .Toastify__toast--default {
    background-image: linear-gradient(135deg, #eff6ff, #dbeafe);
  }
  
  .Toastify__toast--success {
    background-image: linear-gradient(135deg, #ecfdf5, #d1fae5);
  }
  
  .Toastify__toast--error {
    background-image: linear-gradient(135deg, #fee2e2, #fecaca);
  }
  
  .Toastify__toast--warning {
    background-image: linear-gradient(135deg, #fef3c7, #fde68a);
  }
  
  .Toastify__toast--info {
    background-image: linear-gradient(135deg, #dbeafe, #bfdbfe);
  }
  
  .Toastify__progress-bar {
    height: 4px;
    border-radius: 0 0 4px 4px;
  }
`;

// Create style element and append to head
const styleElement = document.createElement('style');
styleElement.innerHTML = toastStyles;
document.head.appendChild(styleElement);

// Configure global toast settings
const toastOptions: ToastContainerOptions = {
  autoClose: 3000, // 3 seconds for all toasts
  position: "top-center",
  hideProgressBar: false,
  closeOnClick: true,
  pauseOnHover: true,
  theme: "light", // Changed from "colored" to "light" for better customization
  transition: "bounce"
};

// Register your plugin with global options
app.use(Vue3Toastify, toastOptions);

// Enhance the toast function to support i18n
const enhancedToast = {
  success(message: string, options?: any) {
    if (i18n.global.te(`toast.${message}`)) {
      return toastify.success(i18n.global.t(`toast.${message}`), options);
    }
    return toastify.success(message, options);
  },
  error(message: string, options?: any) {
    if (i18n.global.te(`toast.${message}`)) {
      return toastify.error(i18n.global.t(`toast.${message}`), options);
    }
    return toastify.error(message, options);
  },
  info(message: string, options?: any) {
    if (i18n.global.te(`toast.${message}`)) {
      return toastify.info(i18n.global.t(`toast.${message}`), options);
    }
    return toastify.info(message, options);
  },
  warning(message: string, options?: any) {
    if (i18n.global.te(`toast.${message}`)) {
      return toastify.warning(i18n.global.t(`toast.${message}`), options);
    }
    return toastify.warning(message, options);
  },
  // Add warn as an alias for warning to satisfy interface
  warn(message: string, options?: any) {
    if (i18n.global.te(`toast.${message}`)) {
      return toastify.warning(i18n.global.t(`toast.${message}`), options);
    }
    return toastify.warning(message, options);
  },
  loading(message: string, options?: any) {
    if (i18n.global.te(`toast.${message}`)) {
      return toastify.loading(i18n.global.t(`toast.${message}`), options);
    }
    return toastify.loading(message, options);
  },
  // Preserve original methods
  update: toastify.update,
  remove: toastify.remove,
  clearAll: toastify.clearAll,
  isActive: toastify.isActive
};

// Manually attach the enhanced toast instance to global properties
app.config.globalProperties.$toast = enhancedToast;

// Also redefine the global toast for direct imports
(window as any).toast = enhancedToast;

// Initialize AOS
AOS.init({
  duration: 1000,
  easing: 'ease-in-out',
  once: false,
  mirror: true
});

app.use(createPinia());
app.use(router);
app.use(i18n);
app.mount("#app");