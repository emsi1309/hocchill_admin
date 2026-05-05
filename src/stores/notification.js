import { defineStore } from 'pinia'
import { ref } from 'vue'
import { notificationsApi } from '@/api/notifications'

export const useNotificationStore = defineStore('notification', () => {
  const notifications = ref([])
  const unreadCount = ref(0)
  const loading = ref(false)

  async function fetchNotifications() {
    loading.value = true
    try {
      const data = await notificationsApi.getMyNotifications()
      notifications.value = Array.isArray(data) ? data : data.content || []
    } catch {
      notifications.value = []
    } finally {
      loading.value = false
    }
  }

  async function fetchUnreadCount() {
    try {
      const data = await notificationsApi.getUnreadCount()
      unreadCount.value = typeof data === 'number' ? data : data.count || 0
    } catch {
      unreadCount.value = 0
    }
  }

  async function markAsRead(id) {
    try {
      await notificationsApi.markAsRead(id)
      const n = notifications.value.find((x) => x.id === id)
      if (n && !n.read) {
        n.read = true
        unreadCount.value = Math.max(0, unreadCount.value - 1)
      }
    } catch {
      // ignore
    }
  }

  async function markAllAsRead() {
    try {
      await notificationsApi.markAllAsRead()
      notifications.value.forEach((n) => (n.read = true))
      unreadCount.value = 0
    } catch {
      // ignore
    }
  }

  return {
    notifications,
    unreadCount,
    loading,
    fetchNotifications,
    fetchUnreadCount,
    markAsRead,
    markAllAsRead,
  }
})
