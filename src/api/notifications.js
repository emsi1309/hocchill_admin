import api from './index'

export const notificationsApi = {
  createNotification(data) {
    return api.post('/notifications', data)
  },
  getMyNotifications(params) {
    return api.get('/notifications/my', { params })
  },
  markAsRead(id) {
    return api.put(`/notifications/${id}/read`)
  },
  markAllAsRead() {
    return api.put('/notifications/read-all')
  },
  getUnreadCount() {
    return api.get('/notifications/unread-count')
  },
}
