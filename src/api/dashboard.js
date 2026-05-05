import api from './index'

export const dashboardApi = {
  getAdminStats() {
    return api.get('/dashboard/admin')
  },
}
