import api from './index'

const BASE = '/admin/users'

function toUiUser(user) {
  if (!user || typeof user !== 'object') return user
  const roles = Array.isArray(user.roles) ? user.roles : user.role ? [user.role] : []
  const role = roles[0] || null
  const active = user.active ?? user.status ?? true

  return {
    ...user,
    roles,
    role,
    active,
    status: user.status ?? active,
  }
}

function normalizePayload(data = {}) {
  const payload = { ...data }

  if (payload.active !== undefined && payload.status === undefined) {
    payload.status = payload.active
  }

  if (!payload.role && Array.isArray(payload.roles) && payload.roles.length) {
    payload.role = payload.roles[0]
  }

  delete payload.active
  delete payload.roles
  return payload
}

function mapPageResult(data) {
  if (Array.isArray(data)) {
    return data.map(toUiUser)
  }

  return {
    ...data,
    content: Array.isArray(data?.content) ? data.content.map(toUiUser) : [],
  }
}

export const usersApi = {
  getUsers(params) {
    return api.get(BASE, { params }).then(mapPageResult)
  },

  getTeachers(params) {
    return api.get(`${BASE}/teachers`, { params }).then((list) => (Array.isArray(list) ? list.map(toUiUser) : []))
  },

  getStudents(params) {
    return api.get(`${BASE}/students`, { params }).then((list) => (Array.isArray(list) ? list.map(toUiUser) : []))
  },

  getUserById(id) {
    return api.get(`${BASE}/${id}`).then(toUiUser)
  },

  createUser(data) {
    return api.post(BASE, normalizePayload(data)).then(toUiUser)
  },

  updateUser(id, data) {
    return api.put(`${BASE}/${id}`, normalizePayload(data)).then(toUiUser)
  },

  deleteUser(id) {
    return api.delete(`${BASE}/${id}`)
  },

  toggleStatus(id) {
    return api.put(`${BASE}/${id}/toggle-status`).then(toUiUser)
  },

  resetPassword(id) {
    return api.post(`${BASE}/${id}/reset-password`)
  },
}
