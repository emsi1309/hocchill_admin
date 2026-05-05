import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { authApi } from '@/api/auth'
import router from '@/router'

const TOKEN_KEY = 'hocchill_token'

function cleanStoredToken(value) {
  if (!value || value === 'undefined' || value === 'null') return null
  return value
}

function normalizeRole(role) {
  if (!role) return null
  return String(role).replace(/^ROLE_/, '').toUpperCase()
}

function normalizeUser(rawUser) {
  if (!rawUser || typeof rawUser !== 'object') return null

  const roleList = Array.isArray(rawUser.roles)
    ? rawUser.roles.map(normalizeRole).filter(Boolean)
    : rawUser.role
      ? [normalizeRole(rawUser.role)]
      : []

  return {
    ...rawUser,
    roles: roleList,
    role: roleList[0] || null,
  }
}

export const useAuthStore = defineStore('auth', () => {
  const user = ref(null)
  const token = ref(cleanStoredToken(localStorage.getItem(TOKEN_KEY)))
  const loading = ref(false)

  const isLoggedIn = computed(() => !!token.value)
  const roles = computed(() => user.value?.roles || [])
  const isAdmin = computed(() => roles.value.includes('ADMIN'))

  function setToken(newToken) {
    const sanitized = cleanStoredToken(newToken)
    token.value = sanitized
    if (sanitized) {
      localStorage.setItem(TOKEN_KEY, sanitized)
    } else {
      localStorage.removeItem(TOKEN_KEY)
    }
  }

  async function login(credentials) {
    loading.value = true
    try {
      const data = await authApi.login(credentials)
      const accessToken = data?.token || data?.accessToken

      if (!accessToken) {
        throw new Error('Access token missing in login response')
      }

      setToken(accessToken)
      user.value = normalizeUser(data?.user || data)
      return { success: true }
    } catch (error) {
      const message = error.response?.data?.message || 'Đăng nhập thất bại'
      return { success: false, message }
    } finally {
      loading.value = false
    }
  }

  async function logout() {
    setToken(null)
    user.value = null
    router.push('/login')
  }

  async function fetchMe() {
    if (!token.value) return
    try {
      const data = await authApi.getMe()
      user.value = normalizeUser(data)
    } catch {
      setToken(null)
      user.value = null
    }
  }

  function hasRole(role) {
    return roles.value.includes(normalizeRole(role))
  }

  return {
    user,
    token,
    loading,
    isLoggedIn,
    roles,
    isAdmin,
    login,
    logout,
    fetchMe,
    hasRole,
    setToken,
  }
})
