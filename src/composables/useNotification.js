import { ElMessage, ElNotification } from 'element-plus'

export function useNotification() {
  function success(message, title) {
    if (title) {
      ElNotification({ title, message, type: 'success', duration: 3000 })
    } else {
      ElMessage({ message, type: 'success', showClose: true })
    }
  }

  function error(message, title) {
    if (title) {
      ElNotification({ title, message, type: 'error', duration: 5000 })
    } else {
      ElMessage({ message: message || 'Đã xảy ra lỗi', type: 'error', showClose: true, duration: 5000 })
    }
  }

  function warning(message, title) {
    if (title) {
      ElNotification({ title, message, type: 'warning', duration: 4000 })
    } else {
      ElMessage({ message, type: 'warning', showClose: true })
    }
  }

  function info(message, title) {
    if (title) {
      ElNotification({ title, message, type: 'info', duration: 3000 })
    } else {
      ElMessage({ message, type: 'info', showClose: true })
    }
  }

  function apiError(err, fallback = 'Đã xảy ra lỗi') {
    const message = err?.response?.data?.message || err?.message || fallback
    error(message)
  }

  return { success, error, warning, info, apiError }
}
