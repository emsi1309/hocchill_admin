import api from './index'

export const authApi = {
  login(data) {
    return api.post('/auth/login', data)
  },
  refreshToken(refreshToken) {
    return api.post(`/auth/refresh?refreshToken=${encodeURIComponent(refreshToken)}`)
  },
  changePassword(data) {
    return api.post('/auth/change-password', data)
  },
  getMe() {
    return api.get('/auth/me')
  },
}
