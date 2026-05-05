<template>
  <div class="students-page">
    <div class="page-header">
      <div>
        <h2 class="page-title">Học sinh</h2>
        <p class="page-subtitle">Quản lý danh sách học sinh</p>
      </div>
      <el-button type="primary" :icon="Plus" @click="openAddDialog">Thêm học sinh</el-button>
    </div>

    <!-- Filter -->
    <el-card shadow="never" class="filter-card">
      <div class="filter-row">
        <el-input
          v-model="filters.keyword"
          placeholder="Tìm theo tên, username, email..."
          :prefix-icon="Search"
          clearable
          style="width: 280px"
          @input="debouncedFetch"
        />
        <el-select v-model="filters.classroomId" placeholder="Lọc theo lớp" clearable style="width: 180px" @change="applyFilters">
          <el-option v-for="c in classrooms" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
        <el-select v-model="filters.status" placeholder="Trạng thái" clearable style="width: 140px" @change="applyFilters">
          <el-option label="Hoạt động" :value="true" />
          <el-option label="Bị khóa" :value="false" />
        </el-select>
        <el-button :icon="Refresh" @click="resetFilters">Đặt lại</el-button>
      </div>
    </el-card>

    <!-- Table -->
    <el-card shadow="never" class="table-card">
      <div class="pagination-wrap pagination-wrap--top">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :total="pagination.total"
          layout="total, prev, pager, next"
          @change="applyFilters"
        />
      </div>
      <el-table :data="students" v-loading="loading" stripe empty-text="Không có học sinh">
        <el-table-column type="index" label="STT" width="60" align="center" />
        <el-table-column label="Học sinh" min-width="160">
          <template #default="{ row }">
            <div class="user-cell">
              <el-avatar :size="34" class="student-avatar">{{ row.fullName?.charAt(0) || '?' }}</el-avatar>
              <div>
                <div class="user-name">{{ row.fullName }}</div>
                <div class="user-sub">@{{ row.username }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="email" label="Email" min-width="150" />
        <el-table-column label="Lớp học" min-width="120">
          <template #default="{ row }">
            <el-tag v-if="row.classroomName" type="primary" size="small">{{ row.classroomName }}</el-tag>
            <el-tag v-else type="warning" size="small">Chưa có lớp</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="Trạng thái" width="120" align="center">
          <template #default="{ row }">
            <el-tag :type="row.active ? 'success' : 'danger'" size="small">
              {{ row.active ? 'Hoạt động' : 'Bị khóa' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="Ngày tạo" width="130">
          <template #default="{ row }">{{ formatDateShort(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="Thao tác" width="260" fixed="right" align="center">
          <template #default="{ row }">
            <div class="action-cell">
              <el-button text type="primary" size="small" :icon="Edit" @click="openEditDialog(row)">Sửa</el-button>
              <el-button text type="info" size="small" :icon="Sort" @click="openTransferDialog(row)">Chuyển lớp</el-button>
              <el-button text type="warning" size="small" :icon="Key" @click="handleResetPw(row)">Đặt lại MK</el-button>
              <el-button text :type="row.active ? 'danger' : 'success'" size="small" @click="handleToggle(row)">
                {{ row.active ? 'Khóa' : 'Mở' }}
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

    </el-card>

    <!-- Add/Edit Dialog -->
    <el-dialog
      v-model="showDialog"
      :title="editingStudent ? 'Chỉnh sửa học sinh' : 'Thêm học sinh mới'"
      width="500px"
      destroy-on-close
    >
      <el-form :model="form" :rules="formRules" ref="formRef" label-width="140px">
        <el-form-item label="Họ và tên" prop="fullName">
          <el-input v-model="form.fullName" placeholder="Nhập họ tên" />
        </el-form-item>
        <el-form-item label="Tên đăng nhập" prop="username">
          <el-input v-model="form.username" :disabled="!!editingStudent" placeholder="Nhập username" />
        </el-form-item>
        <el-form-item label="Email" prop="email">
          <el-input v-model="form.email" placeholder="Nhập email" />
        </el-form-item>
        <el-form-item label="Mật khẩu" prop="password" v-if="!editingStudent">
          <el-input v-model="form.password" type="password" show-password placeholder="Nhập mật khẩu" />
        </el-form-item>
        <el-form-item label="Lớp học">
          <el-select v-model="form.classroomId" placeholder="Chọn lớp học" clearable style="width:100%">
            <el-option v-for="c in classrooms" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showDialog = false">Hủy</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          {{ editingStudent ? 'Lưu thay đổi' : 'Thêm học sinh' }}
        </el-button>
      </template>
    </el-dialog>

    <!-- Transfer Class Dialog -->
    <el-dialog v-model="showTransferDialog" title="Chuyển lớp học sinh" width="440px" destroy-on-close>
      <p style="margin-bottom:16px;color:#606266">
        Chuyển lớp cho học sinh: <strong>{{ transferStudent?.fullName }}</strong>
      </p>
      <p style="margin-bottom:12px;font-size:13px;color:#909399">
        Lớp hiện tại: {{ transferStudent?.classroomName || 'Chưa có lớp' }}
      </p>
      <el-select v-model="newClassroomId" placeholder="Chọn lớp mới" style="width:100%">
        <el-option v-for="c in classrooms" :key="c.id" :label="c.name" :value="c.id" />
      </el-select>
      <template #footer>
        <el-button @click="showTransferDialog = false">Hủy</el-button>
        <el-button type="primary" :loading="transferring" @click="handleTransfer">Chuyển lớp</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Refresh, Edit, Key, Sort } from '@element-plus/icons-vue'
import { usersApi } from '@/api/users'
import { classroomsApi } from '@/api/classrooms'
import { formatDateShort } from '@/utils/formatters'
import { useDebounceFn } from '@vueuse/core'

const students = ref([])
const allStudents = ref([])
const classrooms = ref([])
const classroomByStudentId = ref({})
const loading = ref(false)
const showDialog = ref(false)
const showTransferDialog = ref(false)
const submitting = ref(false)
const transferring = ref(false)
const editingStudent = ref(null)
const transferStudent = ref(null)
const newClassroomId = ref(null)
const formRef = ref(null)

const filters = reactive({ keyword: '', classroomId: '', status: '' })
const pagination = reactive({ page: 1, size: 10, total: 0 })

const form = ref({ fullName: '', username: '', email: '', password: '', classroomId: null })

const formRules = {
  fullName: [{ required: true, message: 'Vui lòng nhập họ tên', trigger: 'blur' }],
  username: [{ required: true, message: 'Vui lòng nhập username', trigger: 'blur' }],
  email: [{ required: true, message: 'Vui lòng nhập email', trigger: 'blur' }, { type: 'email', message: 'Email không hợp lệ', trigger: 'blur' }],
  password: [{ required: true, message: 'Vui lòng nhập mật khẩu', trigger: 'blur' }, { min: 6, message: 'Tối thiểu 6 ký tự', trigger: 'blur' }],
}

const debouncedFetch = useDebounceFn(() => {
  pagination.page = 1
  applyFilters()
}, 400)

async function fetchStudents() {
  loading.value = true
  try {
    const data = await usersApi.getStudents()
    allStudents.value = Array.isArray(data) ? data : []
    applyFilters()
  } catch {
    ElMessage.error('Không thể tải danh sách học sinh')
  } finally {
    loading.value = false
  }
}

async function fetchClassrooms() {
  try {
    const data = await classroomsApi.getClassrooms()
    classrooms.value = Array.isArray(data) ? data : data.content || []
  } catch {
    classrooms.value = []
  }
}

async function buildClassroomMap() {
  const map = {}
  const list = classrooms.value
  if (!list.length) {
    classroomByStudentId.value = map
    return
  }

  await Promise.all(list.map(async (c) => {
    try {
      const studentsInClass = await classroomsApi.getClassroomStudents(c.id)
      if (Array.isArray(studentsInClass)) {
        studentsInClass.forEach((s) => {
          map[s.id] = { id: c.id, name: c.name }
        })
      }
    } catch { }
  }))

  classroomByStudentId.value = map
  applyFilters()
}

function applyFilters() {
  const keyword = filters.keyword?.trim().toLowerCase()
  const statusFilter = filters.status
  const classroomFilter = filters.classroomId

  const enriched = allStudents.value.map((s) => {
    const cls = classroomByStudentId.value[s.id]
    return {
      ...s,
      classroomId: cls?.id || null,
      classroomName: cls?.name || null,
    }
  })

  const filtered = enriched.filter((s) => {
    const matchKeyword = !keyword || [s.fullName, s.username, s.email]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(keyword))

    const matchStatus = statusFilter === '' || statusFilter === undefined || statusFilter === null
      ? true
      : !!s.active === !!statusFilter

    const matchClassroom = !classroomFilter || String(s.classroomId || '') === String(classroomFilter)

    return matchKeyword && matchStatus && matchClassroom
  })

  pagination.total = filtered.length
  const start = (pagination.page - 1) * pagination.size
  students.value = filtered.slice(start, start + pagination.size)
}

function resetFilters() {
  filters.keyword = ''
  filters.classroomId = ''
  filters.status = ''
  pagination.page = 1
  applyFilters()
}

function openAddDialog() {
  editingStudent.value = null
  form.value = { fullName: '', username: '', email: '', password: '', classroomId: null }
  showDialog.value = true
}

function openEditDialog(s) {
  editingStudent.value = s
  form.value = {
    fullName: s.fullName || '',
    username: s.username || '',
    email: s.email || '',
    password: '',
    classroomId: s.classroomId || null,
  }
  showDialog.value = true
}

function openTransferDialog(student) {
  transferStudent.value = student
  newClassroomId.value = student.classroomId || null
  showTransferDialog.value = true
}

async function handleSubmit() {
  try { await formRef.value.validate() } catch { return }
  submitting.value = true
  try {
    const payload = { ...form.value, role: 'STUDENT', roles: ['STUDENT'] }
    if (editingStudent.value) {
      await usersApi.updateUser(editingStudent.value.id, payload)
      const oldClassId = editingStudent.value.classroomId
      const newClassId = form.value.classroomId
      if (oldClassId !== newClassId) {
        if (oldClassId) await classroomsApi.removeStudent(oldClassId, editingStudent.value.id)
        if (newClassId) await classroomsApi.addStudent(newClassId, { studentId: editingStudent.value.id })
      }
      ElMessage.success('Cập nhật học sinh thành công')
    } else {
      const created = await usersApi.createUser(payload)
      if (form.value.classroomId) {
        await classroomsApi.addStudent(form.value.classroomId, { studentId: created.id })
      }
      ElMessage.success('Thêm học sinh thành công')
    }
    showDialog.value = false
    await fetchStudents()
    await buildClassroomMap()
  } catch (err) {
    ElMessage.error(err.response?.data?.message || 'Thao tác thất bại')
  } finally {
    submitting.value = false
  }
}

async function handleTransfer() {
  if (!newClassroomId.value) {
    ElMessage.warning('Vui lòng chọn lớp mới')
    return
  }
  transferring.value = true
  try {
    const oldClassId = transferStudent.value.classroomId
    if (oldClassId && oldClassId !== newClassroomId.value) {
      await classroomsApi.removeStudent(oldClassId, transferStudent.value.id)
    }
    await classroomsApi.addStudent(newClassroomId.value, { studentId: transferStudent.value.id })
    ElMessage.success('Chuyển lớp thành công')
    showTransferDialog.value = false
    await fetchStudents()
    await buildClassroomMap()
  } catch (err) {
    ElMessage.error(err.response?.data?.message || 'Chuyển lớp thất bại')
  } finally {
    transferring.value = false
  }
}

async function handleToggle(student) {
  try {
    await usersApi.toggleStatus(student.id)
    student.active = !student.active
    const idx = allStudents.value.findIndex((s) => s.id === student.id)
    if (idx >= 0) allStudents.value[idx].active = student.active
    ElMessage.success(student.active ? 'Đã mở khóa tài khoản' : 'Đã khóa tài khoản')
  } catch {
    ElMessage.error('Thao tác thất bại')
  }
}

async function handleResetPw(student) {
  try {
    await ElMessageBox.confirm(`Đặt lại mật khẩu cho "${student.fullName}"?`, 'Xác nhận', { confirmButtonText: 'Đặt lại', cancelButtonText: 'Hủy', type: 'warning' })
    await usersApi.resetPassword(student.id)
    ElMessage.success('Đã đặt lại mật khẩu')
  } catch { }
}

onMounted(async () => {
  await fetchClassrooms()
  await buildClassroomMap()
  await fetchStudents()
})
</script>

<style scoped>
.students-page { animation: fadeIn 0.3s ease; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; } }
.page-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 20px; }
.page-title { font-size: 22px; font-weight: 700; color: #1a1d2e; margin-bottom: 4px; }
.page-subtitle { font-size: 13px; color: #909399; }
.filter-card { border-radius: 12px !important; margin-bottom: 16px; }
.filter-card :deep(.el-card__body) { padding: 16px; }
.filter-row { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; }
.table-card { border-radius: 12px !important; }
.table-card :deep(.el-card__body) { padding: 0; }
.user-cell { display: flex; align-items: center; gap: 10px; }
.student-avatar { background: linear-gradient(135deg, #fa709a, #fee140); font-weight: 600; flex-shrink: 0; }
.user-name { font-size: 13px; font-weight: 500; color: #303133; }
.user-sub { font-size: 12px; color: #909399; }
.action-cell { display: flex; align-items: center; justify-content: center; gap: 6px; flex-wrap: nowrap; white-space: nowrap; }
.action-cell :deep(.el-button) { margin-left: 0 !important; padding: 2px 4px; font-size: 12px; }
.pagination-wrap { padding: 16px; display: flex; justify-content: flex-end; }
.pagination-wrap--top { border-bottom: 1px solid #f0f2f5; }
</style>
