import { ref, onMounted, onUnmounted } from 'vue'

export function useSessionTimeout(timeoutMinutes = 15) {
  const warningVisible = ref(false)
  const logoutFn = ref<() => void>(() => {})

  let timer: ReturnType<typeof setTimeout>

  const resetTimer = () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      warningVisible.value = true
    }, timeoutMinutes * 60 * 1000)
  }

  const init = (logoutCallback: () => void) => {
    logoutFn.value = logoutCallback
    window.addEventListener('mousemove', resetTimer)
    window.addEventListener('keydown', resetTimer)
    resetTimer()
  }

  const forceLogout = () => {
    logoutFn.value()
  }

  onUnmounted(() => {
    clearTimeout(timer)
    window.removeEventListener('mousemove', resetTimer)
    window.removeEventListener('keydown', resetTimer)
  })

  return { warningVisible, forceLogout, init }
}
