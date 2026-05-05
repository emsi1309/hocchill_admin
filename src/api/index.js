import axios from 'axios'
import router from '@/router'

const api = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('hocchill_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

api.interceptors.response.use(
  (response) => {
    const body = response.data
    if (body && typeof body === 'object' && 'success' in body && 'data' in body) {
      return body.data
    }
    return body
  },
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('hocchill_token')
      router.push('/login')
    }
    return Promise.reject(error)
  }
)

export default api

export { authApi } from './auth'
export { usersApi } from './users'
export { classroomsApi } from './classrooms'
export { subjectsApi } from './subjects'
export { dashboardApi } from './dashboard'
export { notificationsApi } from './notifications'
