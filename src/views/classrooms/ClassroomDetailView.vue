<template>
  <div class="classroom-detail-page" v-loading="pageLoading">
    <!-- Header -->
    <div class="detail-header" v-if="classroom">
      <el-button text :icon="ArrowLeft" @click="$router.push('/classrooms')" class="back-btn">
        Quay lại
      </el-button>
      <div class="header-info">
        <div class="class-icon">🏫</div>
        <div>
          <h2 class="class-name">{{ classroom.name }}</h2>
          <div class="class-meta">
            <el-tag size="small">Khối {{ classroom.grade }}</el-tag>
            <el-tag size="small" type="info">{{ classroom.academicYear }}</el-tag>
            <span class="meta-text"><el-icon><User /></el-icon> {{ classroom.studentCount ?? students.length }} học sinh</span>
          </div>
        </div>
        <el-button :icon="Edit" @click="openEditDialog" style="margin-left:auto">Chỉnh sửa</el-button>
      </div>
    </div>

    <!-- Tabs -->
    <el-tabs v-model="activeTab" class="detail-tabs">
      <!-- Tab Học sinh -->
      <el-tab-pane label="Học sinh" name="students">
        <div class="tab-header">
          <span class="tab-count">{{ students.length }} học sinh</span>
          <el-button type="primary" size="small" :icon="Plus" @click="showAddStudentDialog = true">
            Thêm học sinh vào lớp
          </el-button>
        </div>
        <div class="pagination-wrap pagination-wrap--top">
          <el-pagination
            v-model:current-page="studentsPagination.page"
            v-model:page-size="studentsPagination.size"
            :total="studentsPagination.total"
            layout="total, sizes, prev, pager, next"
            :page-sizes="[10, 20, 50]"
          />
        </div>
        <el-table :data="pagedStudents" v-loading="loadingStudents" stripe empty-text="Lớp chưa có học sinh">
          <el-table-column type="index" label="STT" width="60" align="center" />
          <el-table-column label="Học sinh" min-width="180">
            <template #default="{ row }">
              <div class="user-cell">
                <el-avatar :size="30" class="student-av">{{ row.fullName?.charAt(0) || '?' }}</el-avatar>
                <div>
                  <div class="u-name">{{ row.fullName }}</div>
                  <div class="u-sub">@{{ row.username }}</div>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="email" label="Email" min-width="180" />
          <el-table-column label="Trạng thái" width="120" align="center">
            <template #default="{ row }">
              <el-tag :type="row.active ? 'success' : 'danger'" size="small">
                {{ row.active ? 'Hoạt động' : 'Bị khóa' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="Thao tác" width="120" align="center">
            <template #default="{ row }">
              <el-button text type="danger" size="small" :icon="Remove" @click="handleRemoveStudent(row)">
                Xóa khỏi lớp
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>

      <!-- Tab Giáo viên -->
      <el-tab-pane label="Giáo viên / Môn học" name="teachers">
        <div class="tab-header">
          <span class="tab-count">{{ teachers.length }} giáo viên</span>
          <el-button type="primary" size="small" :icon="Plus" @click="showAssignTeacherDialog = true">
            Gán giáo viên
          </el-button>
        </div>
        <div class="pagination-wrap pagination-wrap--top">
          <el-pagination
            v-model:current-page="teachersPagination.page"
            v-model:page-size="teachersPagination.size"
            :total="teachersPagination.total"
            layout="total, sizes, prev, pager, next"
            :page-sizes="[10, 20, 50]"
          />
        </div>
        <el-table :data="pagedTeachers" v-loading="loadingTeachers" stripe empty-text="Chưa có giáo viên được gán">
          <el-table-column type="index" label="STT" width="60" align="center" />
          <el-table-column label="Giáo viên" min-width="180">
            <template #default="{ row }">
              <div class="user-cell">
                <el-avatar :size="30" class="teacher-av">{{ row.teacher?.fullName?.charAt(0) || row.fullName?.charAt(0) || '?' }}</el-avatar>
                <div>
                  <div class="u-name">{{ row.teacher?.fullName || row.fullName }}</div>
                  <div class="u-sub">@{{ row.teacher?.username || row.username }}</div>
                </div>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="Môn học" min-width="140">
            <template #default="{ row }">
              <el-tag type="success" size="small">{{ row.subject?.name || row.subjectName || '—' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="teacher.email" label="Email" min-width="160" />
          <el-table-column label="Thao tác" width="120" align="center">
            <template #default="{ row }">
              <el-button text type="danger" size="small" :icon="Remove" @click="handleRemoveTeacher(row)">
                Xóa
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>

    <!-- Add Student Dialog -->
    <el-dialog v-model="showAddStudentDialog" title="Thêm học sinh vào lớp" width="500px" destroy-on-close>
      <el-input
        v-model="studentSearch"
        placeholder="Tìm học sinh..."
        :prefix-icon="Search"
        style="margin-bottom:12px"
        @input="searchAvailableStudents"
      />
      <el-table
        :data="pagedAvailableStudents"
        v-loading="searchingStudents"
        height="300"
        @selection-change="selectedStudents = $event"
        empty-text="Không tìm thấy học sinh"
      >
        <el-table-column type="selection" width="50" />
        <el-table-column label="Học sinh" min-width="160">
          <template #default="{ row }">
            <div class="user-cell">
              <el-avatar :size="28">{{ row.fullName?.charAt(0) || '?' }}</el-avatar>
              <div>
                <div class="u-name">{{ row.fullName }}</div>
                <div class="u-sub">@{{ row.username }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="email" label="Email" min-width="150" />
      </el-table>
      <div class="pagination-wrap">
        <el-pagination
          v-model:current-page="availableStudentsPagination.page"
          v-model:page-size="availableStudentsPagination.size"
          :total="availableStudentsPagination.total"
          layout="total, prev, pager, next"
          :page-sizes="[10, 20, 50]"
        />
      </div>
      <template #footer>
        <el-button @click="showAddStudentDialog = false">Hủy</el-button>
        <el-button type="primary" :loading="addingStudents" :disabled="!selectedStudents.length" @click="handleAddStudents">
          Thêm {{ selectedStudents.length > 0 ? `(${selectedStudents.length})` : '' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- Assign Teacher Dialog -->
    <el-dialog v-model="showAssignTeacherDialog" title="Gán giáo viên phụ trách" width="500px" destroy-on-close>
      <el-form label-width="110px">
        <el-form-item label="Giáo viên">
          <el-select v-model="assignForm.teacherId" placeholder="Chọn giáo viên" filterable style="width:100%">
            <el-option v-for="t in allTeachers" :key="t.id" :label="`${t.fullName} (@${t.username})`" :value="t.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="Môn học">
          <el-select v-model="assignForm.subjectId" placeholder="Chọn môn học" filterable style="width:100%">
            <el-option v-for="s in allSubjects" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAssignTeacherDialog = false">Hủy</el-button>
        <el-button type="primary" :loading="assigning" @click="handleAssignTeacher">Gán giáo viên</el-button>
      </template>
    </el-dialog>

    <!-- Edit Classroom Dialog -->
    <el-dialog v-model="showEditDialog" title="Chỉnh sửa lớp học" width="440px" destroy-on-close>
      <el-form :model="editForm" ref="editFormRef" label-width="120px">
        <el-form-item label="Tên lớp" :rules="[{ required: true }]">
          <el-input v-model="editForm.name" />
        </el-form-item>
        <el-form-item label="Khối">
          <el-select v-model="editForm.grade" style="width:100%">
            <el-option v-for="g in [6,7,8,9,10,11,12]" :key="g" :label="`Khối ${g}`" :value="g" />
          </el-select>
        </el-form-item>
        <el-form-item label="Năm học">
          <el-select v-model="editForm.academicYear" style="width:100%">
            <el-option label="2024-2025" value="2024-2025" />
            <el-option label="2025-2026" value="2025-2026" />
            <el-option label="2026-2027" value="2026-2027" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showEditDialog = false">Hủy</el-button>
        <el-button type="primary" :loading="editSubmitting" @click="handleEditSubmit">Lưu thay đổi</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed, reactive, watch } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { ArrowLeft, Edit, Plus, Remove, Search } from '@element-plus/icons-vue'
import { classroomsApi } from '@/api/classrooms'
import { usersApi } from '@/api/users'
import { subjectsApi } from '@/api/subjects'
import { useDebounceFn } from '@vueuse/core'

const route = useRoute()
const classroomId = route.params.id

const classroom = ref(null)
const students = ref([])
const teachers = ref([])
const allTeachers = ref([])
const allSubjects = ref([])
const availableStudents = ref([])
const selectedStudents = ref([])

const pageLoading = ref(false)
const loadingStudents = ref(false)
const loadingTeachers = ref(false)
const searchingStudents = ref(false)
const addingStudents = ref(false)
const assigning = ref(false)
const editSubmitting = ref(false)

const activeTab = ref('students')
const showAddStudentDialog = ref(false)
const showAssignTeacherDialog = ref(false)
const showEditDialog = ref(false)
const studentSearch = ref('')
const editFormRef = ref(null)

const assignForm = ref({ teacherId: null, subjectId: null })
const editForm = ref({ name: '', grade: null, academicYear: '' })
const studentsPagination = reactive({ page: 1, size: 10, total: 0 })
const teachersPagination = reactive({ page: 1, size: 10, total: 0 })
const availableStudentsPagination = reactive({ page: 1, size: 10, total: 0 })

const pagedStudents = computed(() => {
  const start = (studentsPagination.page - 1) * studentsPagination.size
  return students.value.slice(start, start + studentsPagination.size)
})

const pagedTeachers = computed(() => {
  const start = (teachersPagination.page - 1) * teachersPagination.size
  return teachers.value.slice(start, start + teachersPagination.size)
})

const pagedAvailableStudents = computed(() => {
  const start = (availableStudentsPagination.page - 1) * availableStudentsPagination.size
  return availableStudents.value.slice(start, start + availableStudentsPagination.size)
})

async function fetchClassroom() {
  pageLoading.value = true
  try {
    classroom.value = await classroomsApi.getClassroomById(classroomId)
    editForm.value = { name: classroom.value.name, grade: classroom.value.grade, academicYear: classroom.value.academicYear }
  } catch {
    ElMessage.error('Không thể tải thông tin lớp học')
  } finally {
    pageLoading.value = false
  }
}

async function fetchStudents() {
  loadingStudents.value = true
  try {
    const data = await classroomsApi.getClassroomStudents(classroomId)
    students.value = Array.isArray(data) ? data : data.content || []
    studentsPagination.total = students.value.length
    if ((studentsPagination.page - 1) * studentsPagination.size >= studentsPagination.total) {
      studentsPagination.page = 1
    }
  } catch {
    students.value = []
  } finally {
    loadingStudents.value = false
  }
}

async function fetchTeachers() {
  loadingTeachers.value = true
  try {
    const data = await classroomsApi.getClassroomTeachers(classroomId)
    teachers.value = Array.isArray(data) ? data : data.content || []
    teachersPagination.total = teachers.value.length
    if ((teachersPagination.page - 1) * teachersPagination.size >= teachersPagination.total) {
      teachersPagination.page = 1
    }
  } catch {
    teachers.value = []
  } finally {
    loadingTeachers.value = false
  }
}

async function fetchAllTeachers() {
  try {
    const data = await usersApi.getTeachers({ size: 999 })
    allTeachers.value = Array.isArray(data) ? data : data.content || []
  } catch { allTeachers.value = [] }
}

async function fetchAllSubjects() {
  try {
    const data = await subjectsApi.getSubjects({ size: 999 })
    allSubjects.value = Array.isArray(data) ? data : data.content || []
  } catch { allSubjects.value = [] }
}

const searchAvailableStudents = useDebounceFn(async () => {
  searchingStudents.value = true
  try {
    const data = await usersApi.getStudents({ keyword: studentSearch.value, size: 50 })
    const all = Array.isArray(data) ? data : data.content || []
    const existingIds = new Set(students.value.map(s => s.id))
    availableStudents.value = all.filter(s => !existingIds.has(s.id))
    availableStudentsPagination.total = availableStudents.value.length
    availableStudentsPagination.page = 1
  } catch {
    availableStudents.value = []
    availableStudentsPagination.total = 0
  } finally {
    searchingStudents.value = false
  }
}, 400)

async function handleAddStudents() {
  if (!selectedStudents.value.length) return
  addingStudents.value = true
  try {
    for (const s of selectedStudents.value) {
      await classroomsApi.addStudent(classroomId, { studentId: s.id })
    }
    ElMessage.success(`Đã thêm ${selectedStudents.value.length} học sinh vào lớp`)
    showAddStudentDialog.value = false
    fetchStudents()
    fetchClassroom()
  } catch (err) {
    ElMessage.error(err.response?.data?.message || 'Thêm học sinh thất bại')
  } finally {
    addingStudents.value = false
  }
}

async function handleRemoveStudent(student) {
  try {
    await ElMessageBox.confirm(`Xóa học sinh "${student.fullName}" khỏi lớp?`, 'Xác nhận', { confirmButtonText: 'Xóa', cancelButtonText: 'Hủy', type: 'warning' })
    await classroomsApi.removeStudent(classroomId, student.id)
    ElMessage.success('Đã xóa học sinh khỏi lớp')
    fetchStudents()
    fetchClassroom()
  } catch { }
}

async function handleAssignTeacher() {
  if (!assignForm.value.teacherId) {
    ElMessage.warning('Vui lòng chọn giáo viên')
    return
  }
  assigning.value = true
  try {
    await classroomsApi.assignTeacher(classroomId, { teacherId: assignForm.value.teacherId, subjectId: assignForm.value.subjectId })
    ElMessage.success('Gán giáo viên thành công')
    showAssignTeacherDialog.value = false
    assignForm.value = { teacherId: null, subjectId: null }
    fetchTeachers()
    fetchClassroom()
  } catch (err) {
    ElMessage.error(err.response?.data?.message || 'Gán giáo viên thất bại')
  } finally {
    assigning.value = false
  }
}

async function handleRemoveTeacher(teacher) {
  const teacherId = teacher.teacher?.id || teacher.teacherId || teacher.id
  try {
    await ElMessageBox.confirm(`Xóa giáo viên "${teacher.teacher?.fullName || teacher.fullName}" khỏi lớp?`, 'Xác nhận', { confirmButtonText: 'Xóa', cancelButtonText: 'Hủy', type: 'warning' })
    await classroomsApi.removeTeacher(classroomId, teacherId)
    ElMessage.success('Đã xóa giáo viên khỏi lớp')
    fetchTeachers()
  } catch { }
}

function openEditDialog() {
  editForm.value = { name: classroom.value.name, grade: classroom.value.grade, academicYear: classroom.value.academicYear }
  showEditDialog.value = true
}

async function handleEditSubmit() {
  editSubmitting.value = true
  try {
    await classroomsApi.updateClassroom(classroomId, editForm.value)
    ElMessage.success('Cập nhật lớp học thành công')
    showEditDialog.value = false
    fetchClassroom()
  } catch (err) {
    ElMessage.error(err.response?.data?.message || 'Cập nhật thất bại')
  } finally {
    editSubmitting.value = false
  }
}

onMounted(() => {
  fetchClassroom()
  fetchStudents()
  fetchTeachers()
  fetchAllTeachers()
  fetchAllSubjects()
  searchAvailableStudents()
})

watch(showAddStudentDialog, (open) => {
  if (open) {
    availableStudentsPagination.page = 1
  }
})
</script>

<style scoped>
.classroom-detail-page { animation: fadeIn 0.3s ease; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; } }

.back-btn { margin-bottom: 16px; color: #909399; }

.detail-header {
  background: #fff;
  border-radius: 14px;
  padding: 20px 24px;
  margin-bottom: 20px;
  box-shadow: 0 2px 12px rgba(0,0,0,0.06);
}

.header-info {
  display: flex;
  align-items: center;
  gap: 16px;
}

.class-icon { font-size: 42px; }

.class-name { font-size: 24px; font-weight: 800; color: #1a1d2e; margin-bottom: 8px; }

.class-meta { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }

.meta-text {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: #606266;
}

.detail-tabs { background: #fff; border-radius: 14px; padding: 16px 20px; box-shadow: 0 2px 12px rgba(0,0,0,0.06); }

.tab-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 16px; }

.tab-count { font-size: 14px; color: #606266; font-weight: 500; }

.user-cell { display: flex; align-items: center; gap: 10px; }

.student-av { background: linear-gradient(135deg, #fa709a, #fee140); font-size: 13px; flex-shrink: 0; }
.teacher-av { background: linear-gradient(135deg, #667eea, #764ba2); font-size: 13px; flex-shrink: 0; }

.u-name { font-size: 13px; font-weight: 500; color: #303133; }
.u-sub { font-size: 12px; color: #909399; }
.pagination-wrap { padding: 12px 0 16px; display: flex; justify-content: flex-end; }
.pagination-wrap--top { padding-top: 0; }
</style>
