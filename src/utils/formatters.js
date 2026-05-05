import dayjs from 'dayjs'
import 'dayjs/locale/vi'

dayjs.locale('vi')

/**
 * Format date to DD/MM/YYYY HH:mm
 */
export function formatDate(date) {
  if (!date) return '—'
  return dayjs(date).format('DD/MM/YYYY HH:mm')
}

/**
 * Format date to DD/MM/YYYY
 */
export function formatDateShort(date) {
  if (!date) return '—'
  return dayjs(date).format('DD/MM/YYYY')
}

/**
 * Format date to relative time (e.g. "3 phút trước")
 */
export function formatRelativeTime(date) {
  if (!date) return '—'
  const now = dayjs()
  const target = dayjs(date)
  const diff = now.diff(target, 'minute')
  if (diff < 1) return 'Vừa xong'
  if (diff < 60) return `${diff} phút trước`
  const hours = now.diff(target, 'hour')
  if (hours < 24) return `${hours} giờ trước`
  const days = now.diff(target, 'day')
  if (days < 7) return `${days} ngày trước`
  return formatDateShort(date)
}

/**
 * Format user role to Vietnamese
 */
export function formatRole(role) {
  const map = {
    ADMIN: 'Quản trị viên',
    TEACHER: 'Giáo viên',
    STUDENT: 'Học sinh',
  }
  return map[role] || role || '—'
}

/**
 * Format account status to Vietnamese
 */
export function formatStatus(active) {
  return active ? 'Hoạt động' : 'Bị khóa'
}

/**
 * Format submission/exam status
 */
export function formatSubmissionStatus(status) {
  const map = {
    PENDING: 'Chưa nộp',
    SUBMITTED: 'Đã nộp',
    GRADED: 'Đã chấm',
    LATE: 'Nộp muộn',
    MISSED: 'Bỏ lỡ',
  }
  return map[status] || status || '—'
}

/**
 * Format score with max, e.g. "8.5/10"
 */
export function formatScore(score, max = 10) {
  if (score === null || score === undefined) return '—'
  const formatted = Number.isInteger(score) ? score : parseFloat(score).toFixed(1)
  return `${formatted}/${max}`
}

/**
 * Format file size
 */
export function formatFileSize(bytes) {
  if (!bytes) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  let size = bytes
  let unitIndex = 0
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex++
  }
  return `${size.toFixed(1)} ${units[unitIndex]}`
}

/**
 * Format grade/class level
 */
export function formatGrade(grade) {
  if (!grade) return '—'
  return `Khối ${grade}`
}

/**
 * Truncate text with ellipsis
 */
export function truncate(text, maxLength = 50) {
  if (!text) return ''
  if (text.length <= maxLength) return text
  return text.substring(0, maxLength) + '...'
}
