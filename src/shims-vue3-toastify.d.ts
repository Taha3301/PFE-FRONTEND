import { ComponentCustomProperties } from "vue";
import { Id, ToastOptions } from "vue3-toastify";

declare module "@vue/runtime-core" {
  interface ComponentCustomProperties {
    $toast: {
      success(message: string, options?: ToastOptions): Id;
      error(message: string, options?: ToastOptions): Id;
      info(message: string, options?: ToastOptions): Id;
      warning(message: string, options?: ToastOptions): Id;
      warn(message: string, options?: ToastOptions): Id;
      loading(message: string, options?: ToastOptions): Id;
      update(toastId: Id, options: ToastOptions): void;
      remove(toastId: Id): void;
      clearAll(): void;
      isActive(toastId: Id): boolean;
    };
  }
}

// Add the global toast instance
declare global {
  interface Window {
    toast: {
      success(message: string, options?: ToastOptions): Id;
      error(message: string, options?: ToastOptions): Id;
      info(message: string, options?: ToastOptions): Id;
      warning(message: string, options?: ToastOptions): Id;
      warn(message: string, options?: ToastOptions): Id;
      loading(message: string, options?: ToastOptions): Id;
      update(toastId: Id, options: ToastOptions): void;
      remove(toastId: Id): void;
      clearAll(): void;
      isActive(toastId: Id): boolean;
    };
  }
}

export {};
