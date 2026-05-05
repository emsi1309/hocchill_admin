import api from './index'

export const classroomsApi = {
  getClassrooms(params) {
    return api.get('/classrooms', { params })
  },
  getClassroomById(id) {
    return api.get(`/classrooms/${id}`)
  },
  createClassroom(data) {
    return api.post('/classrooms', data)
  },
  updateClassroom(id, data) {
    return api.put(`/classrooms/${id}`, data)
  },
  deleteClassroom(id) {
    return api.delete(`/classrooms/${id}`)
  },
  assignTeacher(id, data) {
    return api.post(`/classrooms/${id}/teachers`, data)
  },
  removeTeacher(id, teacherId) {
    return api.delete(`/classrooms/${id}/teachers/${teacherId}`)
  },
  addStudent(id, data) {
    return api.post(`/classrooms/${id}/students`, data)
  },
  removeStudent(id, studentId) {
    return api.delete(`/classrooms/${id}/students/${studentId}`)
  },
  getClassroomStudents(id) {
    return api.get(`/classrooms/${id}/students`)
  },
  getClassroomTeachers(id) {
    return api.get(`/classrooms/${id}/teachers`)
  },
}
