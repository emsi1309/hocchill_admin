<template>
  <div class="users-page">
    <div class="page-header">
      <div>
        <h2 class="page-title">Quản lý tài khoản</h2>
        <p class="page-subtitle">Quản lý tất cả tài khoản trong hệ thống</p>
      </div>
      <el-button type="primary" :icon="Plus" @click="openAddDialog">Thêm tài khoản</el-button>
    </div>

    <!-- Filter bar -->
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
        <el-select v-model="filters.role" placeholder="Vai trò" clearable style="width: 150px" @change="applyFilters">
          <el-option label="Quản trị viên" value="ADMIN" />
          <el-option label="Giáo viên" value="TEACHER" />
          <el-option label="Học sinh" value="STUDENT" />
        </el-select>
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
          :page-sizes="[10, 20, 50]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next"
          @change="applyFilters"
        />
      </div>
      <el-table
        :data="users"
        v-loading="loading"
        stripe
        class="users-table"
        empty-text="Không có dữ liệu"
      >
        <el-table-column type="index" label="STT" width="60" align="center" />
        <el-table-column label="Họ và tên" min-width="140">
          <template #default="{ row }">
            <div class="user-cell">
              <el-avatar :size="32" class="user-avatar">
                {{ row.fullName?.charAt(0) || row.username?.charAt(0) || '?' }}
              </el-avatar>
              <div>
                <div class="user-name">{{ row.fullName || '—' }}</div>
                <div class="user-username">@{{ row.username }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="email" label="Email" min-width="150" />
        <el-table-column label="Vai trò" width="140" align="center">
          <template #default="{ row }">
            <el-tag :type="roleTagType(row.roles?.[0] || row.role)" size="small">
              {{ formatRole(row.roles?.[0] || row.role) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="Trạng thái" width="120" align="center">
          <template #default="{ row }">
            <el-switch
              v-model="row.active"
              :loading="row._toggling"
              @change="handleToggleStatus(row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="Ngày tạo" width="150">
          <template #default="{ row }">{{ formatDateShort(row.createdAt) }}</template>
        </el-table-column>
        <el-table-column label="Thao tác" width="220" fixed="right" align="center">
          <template #default="{ row }">
            <div class="action-cell">
              <el-button text type="primary" size="small" :icon="Edit" @click="openEditDialog(row)">Sửa</el-button>
              <el-button text type="warning" size="small" :icon="Key" @click="handleResetPassword(row)">Đặt lại MK</el-button>
              <el-button text type="danger" size="small" :icon="Delete" @click="handleDelete(row)">Xóa</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

    </el-card>

    <!-- Add/Edit Dialog -->
    <el-dialog
      v-model="showDialog"
      :title="editingUser ? 'Chỉnh sửa tài khoản' : 'Thêm tài khoản mới'"
      width="520px"
      destroy-on-close
    >
      <el-form :model="form" :rules="formRules" ref="formRef" label-width="140px">
        <el-form-item label="Họ và tên" prop="fullName">
          <el-input v-model="form.fullName" placeholder="Nhập họ tên đầy đủ" />
        </el-form-item>
        <el-form-item label="Tên đăng nhập" prop="username">
          <el-input v-model="form.username" placeholder="Nhập username" :disabled="!!editingUser" />
        </el-form-item>
        <el-form-item label="Email" prop="email">
          <el-input v-model="form.email" placeholder="Nhập email" />
        </el-form-item>
        <el-form-item label="Mật khẩu" prop="password" v-if="!editingUser">
          <el-input v-model="form.password" type="password" show-password placeholder="Nhập mật khẩu" />
        </el-form-item>
        <el-form-item label="Vai trò" prop="role">
          <el-select v-model="form.role" placeholder="Chọn vai trò" style="width: 100%">
            <el-option label="Quản trị viên" value="ADMIN" />
            <el-option label="Giáo viên" value="TEACHER" />
            <el-option label="Học sinh" value="STUDENT" />
          </el-select>
        </el-form-item>
        <el-form-item label="Số điện thoại">
          <el-input v-model="form.phone" placeholder="Nhập số điện thoại" />
        </el-form-item>
        <el-form-item label="Trạng thái">
          <el-switch v-model="form.active" active-text="Hoạt động" inactive-text="Bị khóa" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showDialog = false">Hủy</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          {{ editingUser ? 'Lưu thay đổi' : 'Thêm tài khoản' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Refresh, Edit, Delete, Key } from '@element-plus/icons-vue'
import { usersApi } from '@/api/users'
import { formatRole, formatDateShort } from '@/utils/formatters'
import { useDebounceFn } from '@vueuse/core'

const users = ref([])
const allUsers = ref([])
const loading = ref(false)
const showDialog = ref(false)
const submitting = ref(false)
const editingUser = ref(null)
const formRef = ref(null)

const filters = reactive({ keyword: '', role: '', status: '' })
const pagination = reactive({ page: 1, size: 10, total: 0 })

const form = ref({
  fullName: '', username: '', email: '', password: '', role: '', phone: '', active: true,
})

const formRules = {
  fullName: [{ required: true, message: 'Vui lòng nhập họ tên', trigger: 'blur' }],
  username: [{ required: true, message: 'Vui lòng nhập username', trigger: 'blur' }],
  email: [
    { required: true, message: 'Vui lòng nhập email', trigger: 'blur' },
    { type: 'email', message: 'Email không hợp lệ', trigger: 'blur' },
  ],
  password: [
    { required: true, message: 'Vui lòng nhập mật khẩu', trigger: 'blur' },
    { min: 6, message: 'Tối thiểu 6 ký tự', trigger: 'blur' },
  ],
  role: [{ required: true, message: 'Vui lòng chọn vai trò', trigger: 'change' }],
}

function roleTagType(role) {
  const map = { ADMIN: 'danger', TEACHER: 'warning', STUDENT: 'success' }
  return map[role] || 'info'
}

const debouncedFetch = useDebounceFn(() => {
  pagination.page = 1
  applyFilters()
}, 400)

async function fetchUsers() {
  loading.value = true
  try {
    const params = {
      page: 0,
      size: 10000,
    }
    const data = await usersApi.getUsers(params)
    allUsers.value = Array.isArray(data) ? data : data.content || []
    applyFilters()
  } catch {
    ElMessage.error('Không thể tải danh sách tài khoản')
  } finally {
    loading.value = false
  }
}

function applyFilters() {
  const keyword = filters.keyword?.trim().toLowerCase()
  const statusFilter = filters.status
  const roleFilter = filters.role

  const filtered = allUsers.value.filter((u) => {
    const userRole = u.roles?.[0] || u.role
    const matchKeyword = !keyword || [u.fullName, u.username, u.email]
      .filter(Boolean)
      .some((v) => String(v).toLowerCase().includes(keyword))

    const matchStatus = statusFilter === '' || statusFilter === undefined || statusFilter === null
      ? true
      : !!u.active === !!statusFilter

    const matchRole = !roleFilter || userRole === roleFilter

    return matchKeyword && matchStatus && matchRole
  })

  pagination.total = filtered.length
  const start = (pagination.page - 1) * pagination.size
  users.value = filtered.slice(start, start + pagination.size)
}

function resetFilters() {
  filters.keyword = ''
  filters.role = ''
  filters.status = ''
  pagination.page = 1
  applyFilters()
}

function openAddDialog() {
  editingUser.value = null
  form.value = { fullName: '', username: '', email: '', password: '', role: '', phone: '', active: true }
  showDialog.value = true
}

function openEditDialog(user) {
  editingUser.value = user
  form.value = {
    fullName: user.fullName || '',
    username: user.username || '',
    email: user.email || '',
    password: '',
    role: user.roles?.[0] || user.role || '',
    phone: user.phone || '',
    active: user.active ?? true,
  }
  showDialog.value = true
}

async function handleSubmit() {
  try {
    await formRef.value.validate()
  } catch {
    return
  }
  submitting.value = true
  try {
    const payload = { ...form.value }
    if (!editingUser.value) {
      payload.roles = [payload.role]
    }
    if (editingUser.value) {
      await usersApi.updateUser(editingUser.value.id, payload)
      ElMessage.success('Cập nhật tài khoản thành công')
    } else {
      await usersApi.createUser(payload)
      ElMessage.success('Thêm tài khoản thành công')
    }
    showDialog.value = false
    fetchUsers()
  } catch (err) {
    ElMessage.error(err.response?.data?.message || 'Thao tác thất bại')
  } finally {
    submitting.value = false
  }
}

async function handleToggleStatus(user) {
  user._toggling = true
  try {
    await usersApi.toggleStatus(user.id)
    ElMessage.success(user.active ? 'Đã mở khóa tài khoản' : 'Đã khóa tài khoản')
    const idx = allUsers.value.findIndex((u) => u.id === user.id)
    if (idx >= 0) allUsers.value[idx].active = user.active
  } catch {
    user.active = !user.active
    ElMessage.error('Thao tác thất bại')
  } finally {
    user._toggling = false
  }
}

async function handleResetPassword(user) {
  try {
    await ElMessageBox.confirm(
      `Đặt lại mật khẩu cho tài khoản "${user.fullName || user.username}"?`,
      'Xác nhận',
      { confirmButtonText: 'Đặt lại', cancelButtonText: 'Hủy', type: 'warning' }
    )
    await usersApi.resetPassword(user.id)
    ElMessage.success('Đã đặt lại mật khẩu thành công')
  } catch {
    // user cancelled or error
  }
}

async function handleDelete(user) {
  try {
    await ElMessageBox.confirm(
      `Xóa tài khoản "${user.fullName || user.username}"? Hành động này không thể hoàn tác.`,
      'Xác nhận xóa',
      { confirmButtonText: 'Xóa', cancelButtonText: 'Hủy', type: 'danger' }
    )
    await usersApi.deleteUser(user.id)
    ElMessage.success('Đã xóa tài khoản')
    fetchUsers()
  } catch {
    // user cancelled or error
  }
}

onMounted(fetchUsers)
</script>

<style scoped>
.users-page { animation: fadeIn 0.3s ease; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; } }

.page-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 20px;
}

.page-title { font-size: 22px; font-weight: 700; color: #1a1d2e; margin-bottom: 4px; }
.page-subtitle { font-size: 13px; color: #909399; }

.filter-card { border-radius: 12px !important; margin-bottom: 16px; }
.filter-card :deep(.el-card__body) { padding: 16px; }
.filter-row { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; }

.table-card { border-radius: 12px !important; }
.table-card :deep(.el-card__body) { padding: 0; }

.users-table { width: 100%; }

.user-cell { display: flex; align-items: center; gap: 10px; }

.user-avatar { background: linear-gradient(135deg, #667eea, #764ba2); font-weight: 600; font-size: 14px; flex-shrink: 0; }

.user-name { font-size: 13px; font-weight: 500; color: #303133; }
.user-username { font-size: 12px; color: #909399; }
.action-cell { display: flex; align-items: center; justify-content: center; gap: 6px; flex-wrap: nowrap; white-space: nowrap; }
.action-cell :deep(.el-button) { margin-left: 0 !important; padding: 2px 4px; font-size: 12px; }

.pagination-wrap { padding: 16px; display: flex; justify-content: flex-end; }
.pagination-wrap--top { border-bottom: 1px solid #f0f2f5; }
</style>
