import { defineStore } from 'pinia'
import { ref } from 'vue'

const STORAGE_KEY = 'michicards.auth'

export const useAuthStore = defineStore('auth', () => {
  const isAuthenticated = ref(localStorage.getItem(STORAGE_KEY) === '1')

  function login() {
    isAuthenticated.value = true
    localStorage.setItem(STORAGE_KEY, '1')
  }
  function logout() {
    isAuthenticated.value = false
    localStorage.removeItem(STORAGE_KEY)
  }

  return { isAuthenticated, login, logout }
})
