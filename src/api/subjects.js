import api from './index'

export const subjectsApi = {
  getSubjects(params) {
    return api.get('/subjects', { params })
  },
  getSubjectById(id) {
    return api.get(`/subjects/${id}`)
  },
  createSubject(data) {
    return api.post('/subjects', data)
  },
  updateSubject(id, data) {
    return api.put(`/subjects/${id}`, data)
  },
  deleteSubject(id) {
    return api.delete(`/subjects/${id}`)
  },
}
