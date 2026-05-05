<template>
  <div class="teachers-page">
    <div class="page-header">
      <div>
        <h2 class="page-title">Giáo viên</h2>
        <p class="page-subtitle">Quản lý danh sách giáo viên</p>
      </div>
      <el-button type="primary" :icon="Plus" @click="openAddDialog">Thêm giáo viên</el-button>
    </div>

    <!-- Filter -->
    <el-card shadow="never" class="filter-card">
      <div class="filter-row">
        <el-input
          v-model="filters.keyword"
          placeholder="Tìm theo tên, username..."
          :prefix-icon="Search"
          clearable
          style="width: 280px"
          @input="debouncedFetch"
        />
        <el-select v-model="filters.status" placeholder="Trạng thái" clearable style="width: 150px" @change="applyFilters">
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
      <el-table :data="teachers" v-loading="loading" stripe empty-text="Không có giáo viên">
        <el-table-column type="index" label="STT" width="60" align="center" />
        <el-table-column label="Giáo viên" min-width="160">
          <template #default="{ row }">
            <div class="user-cell">
              <el-avatar :size="34" class="teacher-avatar">{{ row.fullName?.charAt(0) || '?' }}</el-avatar>
              <div>
                <div class="user-name">{{ row.fullName }}</div>
                <div class="user-sub">@{{ row.username }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="email" label="Email" min-width="150" />
        <el-table-column label="Lớp đang dạy" width="130" align="center">
          <template #default="{ row }">
            <el-tag type="info" @click="viewTeacherClasses(row)" style="cursor:pointer">
              {{ row.classroomCount ?? 0 }} lớp
            </el-tag>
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
        <el-table-column label="Thao tác" width="230" fixed="right" align="center">
          <template #default="{ row }">
            <div class="action-cell">
              <el-button text type="primary" size="small" :icon="Edit" @click="openEditDialog(row)">Sửa</el-button>
              <el-button text type="warning" size="small" :icon="Key" @click="handleResetPw(row)">Đặt lại MK</el-button>
              <el-button
                text
                :type="row.active ? 'danger' : 'success'"
                size="small"
                :icon="row.active ? Lock : Unlock"
                @click="handleToggle(row)"
              >
                {{ row.active ? 'Khóa' : 'Mở' }}
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

    </el-card>

    <!-- Classes detail drawer -->
    <el-drawer v-model="showClassDrawer" :title="`Lớp của ${selectedTeacher?.fullName}`" size="480px">
      <div v-if="loadingClasses">
        <el-skeleton :rows="4" animated />
      </div>
      <template v-else>
        <el-empty v-if="!teacherClasses.length" description="Giáo viên chưa được gán lớp" />
        <div v-else class="class-list">
          <div v-for="cls in teacherClasses" :key="cls.id" class="class-item" @click="$router.push(`/classrooms/${cls.id}`)">
            <div class="class-icon">🏫</div>
            <div class="class-info">
              <div class="class-name">{{ cls.name }}</div>
              <div class="class-meta">Khối {{ cls.grade }} • {{ cls.academicYear }} • {{ cls.studentCount ?? 0 }} học sinh</div>
            </div>
            <el-icon color="#c0c4cc"><ArrowRight /></el-icon>
          </div>
        </div>
      </template>
    </el-drawer>

    <!-- Add/Edit Dialog -->
    <el-dialog
      v-model="showDialog"
      :title="editingTeacher ? 'Chỉnh sửa giáo viên' : 'Thêm giáo viên mới'"
      width="500px"
      destroy-on-close
    >
      <el-form :model="form" :rules="formRules" ref="formRef" label-width="140px">
        <el-form-item label="Họ và tên" prop="fullName">
          <el-input v-model="form.fullName" placeholder="Nhập họ tên" />
        </el-form-item>
        <el-form-item label="Tên đăng nhập" prop="username">
          <el-input v-model="form.username" :disabled="!!editingTeacher" placeholder="Nhập username" />
        </el-form-item>
        <el-form-item label="Email" prop="email">
          <el-input v-model="form.email" placeholder="Nhập email" />
        </el-form-item>
        <el-form-item label="Mật khẩu" prop="password" v-if="!editingTeacher">
          <el-input v-model="form.password" type="password" show-password placeholder="Nhập mật khẩu" />
        </el-form-item>
        <el-form-item label="Số điện thoại">
          <el-input v-model="form.phone" placeholder="Nhập số điện thoại" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showDialog = false">Hủy</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          {{ editingTeacher ? 'Lưu thay đổi' : 'Thêm giáo viên' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Refresh, Edit, Key, Lock, Unlock, ArrowRight } from '@element-plus/icons-vue'
import { usersApi } from '@/api/users'
import { classroomsApi } from '@/api/classrooms'
import { formatDateShort } from '@/utils/formatters'
import { useDebounceFn } from '@vueuse/core'

const teachers = ref([])
const allTeachers = ref([])
const classrooms = ref([])
const teacherClassrooms = ref({})
const loading = ref(false)
const showDialog = ref(false)
const showClassDrawer = ref(false)
const submitting = ref(false)
const editingTeacher = ref(null)
const selectedTeacher = ref(null)
const teacherClasses = ref([])
const loadingClasses = ref(false)
const formRef = ref(null)

const filters = reactive({ keyword: '', status: '' })
const pagination = reactive({ page: 1, size: 10, total: 0 })

const form = ref({ fullName: '', username: '', email: '', password: '', phone: '' })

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

async function fetchTeachers() {
  loading.value = true
  try {
    const data = await usersApi.getTeachers()
    allTeachers.value = Array.isArray(data) ? data : []
    applyFilters()
  } catch {
    ElMessage.error('Không thể tải danh sách giáo viên')
  } finally {
    loading.value = false
  }
}

async function fetchClassrooms() {
  try {
    const data = await classroomsApi.getClassrooms()
    classrooms.value = Array.isArray(data) ? data : data.content || []
    buildTeacherMap()
  } catch {
    classrooms.value = []
    teacherClassrooms.value = {}
  }
}

function buildTeacherMap() {
  const map = {}
  classrooms.value.forEach((cls) => {
    const teachersList = Array.isArray(cls.teachers) ? cls.teachers : []
    teachersList.forEach((t) => {
      if (!map[t.id]) map[t.id] = []
      map[t.id].push(cls)
    })
  })
  teacherClassrooms.value = map
  applyFilters()
}

function applyFilters() {
  const keyword = filters.keyword?.trim().toLowerCase()
  const statusFilter = filters.status

  const enriched = allTeachers.value.map((t) => {
    const classes = teacherClassrooms.value[t.id] || []
    return { ...t, classroomCount: classes.length }
  })

  const filtered = enriched.filter((t) => {
    const matchKeyword = !keyword || [t.fullName, t.username, t.email]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(keyword))

    const matchStatus = statusFilter === '' || statusFilter === undefined || statusFilter === null
      ? true
      : !!t.active === !!statusFilter

    return matchKeyword && matchStatus
  })

  pagination.total = filtered.length
  const start = (pagination.page - 1) * pagination.size
  teachers.value = filtered.slice(start, start + pagination.size)
}

function resetFilters() {
  filters.keyword = ''
  filters.status = ''
  pagination.page = 1
  applyFilters()
}

async function viewTeacherClasses(teacher) {
  selectedTeacher.value = teacher
  showClassDrawer.value = true
  loadingClasses.value = true
  try {
    teacherClasses.value = teacherClassrooms.value[teacher.id] || []
  } catch {
    teacherClasses.value = []
  } finally {
    loadingClasses.value = false
  }
}

function openAddDialog() {
  editingTeacher.value = null
  form.value = { fullName: '', username: '', email: '', password: '', phone: '' }
  showDialog.value = true
}

function openEditDialog(t) {
  editingTeacher.value = t
  form.value = { fullName: t.fullName || '', username: t.username || '', email: t.email || '', password: '', phone: t.phone || '' }
  showDialog.value = true
}

async function handleSubmit() {
  try { await formRef.value.validate() } catch { return }
  submitting.value = true
  try {
    const payload = { ...form.value, role: 'TEACHER', roles: ['TEACHER'] }
    if (editingTeacher.value) {
      await usersApi.updateUser(editingTeacher.value.id, payload)
      ElMessage.success('Cập nhật giáo viên thành công')
    } else {
      await usersApi.createUser(payload)
      ElMessage.success('Thêm giáo viên thành công')
    }
    showDialog.value = false
    fetchTeachers()
  } catch (err) {
    ElMessage.error(err.response?.data?.message || 'Thao tác thất bại')
  } finally {
    submitting.value = false
  }
}

async function handleToggle(teacher) {
  try {
    await usersApi.toggleStatus(teacher.id)
    teacher.active = !teacher.active
    const idx = allTeachers.value.findIndex((t) => t.id === teacher.id)
    if (idx >= 0) allTeachers.value[idx].active = teacher.active
    ElMessage.success(teacher.active ? 'Đã mở khóa tài khoản' : 'Đã khóa tài khoản')
  } catch {
    ElMessage.error('Thao tác thất bại')
  }
}

async function handleResetPw(teacher) {
  try {
    await ElMessageBox.confirm(`Đặt lại mật khẩu cho "${teacher.fullName}"?`, 'Xác nhận', { confirmButtonText: 'Đặt lại', cancelButtonText: 'Hủy', type: 'warning' })
    await usersApi.resetPassword(teacher.id)
    ElMessage.success('Đã đặt lại mật khẩu')
  } catch { }
}

onMounted(async () => {
  await fetchClassrooms()
  await fetchTeachers()
})
</script>

<style scoped>
.teachers-page { animation: fadeIn 0.3s ease; }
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
.teacher-avatar { background: linear-gradient(135deg, #43e97b, #38f9d7); font-weight: 600; flex-shrink: 0; }
.user-name { font-size: 13px; font-weight: 500; color: #303133; }
.user-sub { font-size: 12px; color: #909399; }
.action-cell { display: flex; align-items: center; justify-content: center; gap: 6px; flex-wrap: nowrap; white-space: nowrap; }
.action-cell :deep(.el-button) { margin-left: 0 !important; padding: 2px 4px; font-size: 12px; }
.pagination-wrap { padding: 16px; display: flex; justify-content: flex-end; }
.pagination-wrap--top { border-bottom: 1px solid #f0f2f5; }
.class-list { display: flex; flex-direction: column; gap: 10px; }
.class-item { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 10px; border: 1px solid #ebeef5; cursor: pointer; transition: all 0.2s; }
.class-item:hover { background: #f5f7fa; border-color: #409eff; }
.class-icon { font-size: 22px; }
.class-info { flex: 1; }
.class-name { font-size: 14px; font-weight: 600; color: #303133; }
.class-meta { font-size: 12px; color: #909399; margin-top: 2px; }
</style>
