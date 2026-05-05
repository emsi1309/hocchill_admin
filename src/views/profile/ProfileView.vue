<template>
  <div class="profile-page">
    <div class="page-header">
      <h2 class="page-title">Hồ sơ cá nhân</h2>
      <p class="page-subtitle">Xem và cập nhật thông tin cá nhân</p>
    </div>

    <div class="profile-grid">
      <!-- Profile Info -->
      <el-card shadow="never" class="profile-card">
        <template #header>
          <div class="card-title">
            <el-icon color="#409eff"><User /></el-icon>
            Thông tin cá nhân
          </div>
        </template>

        <div class="avatar-section">
          <el-avatar :size="80" class="profile-avatar">
            {{ authStore.user?.fullName?.charAt(0) || 'A' }}
          </el-avatar>
          <div class="avatar-info">
            <div class="profile-name">{{ authStore.user?.fullName || 'Admin' }}</div>
            <el-tag type="danger" size="small">Quản trị viên</el-tag>
          </div>
        </div>

        <el-divider />

        <el-form :model="profileForm" :rules="profileRules" ref="profileFormRef" label-width="140px" v-loading="loadingProfile">
          <el-form-item label="Họ và tên" prop="fullName">
            <el-input v-model="profileForm.fullName" placeholder="Nhập họ tên đầy đủ" />
          </el-form-item>
          <el-form-item label="Tên đăng nhập">
            <el-input v-model="profileForm.username" disabled />
          </el-form-item>
          <el-form-item label="Email" prop="email">
            <el-input v-model="profileForm.email" placeholder="Nhập email" />
          </el-form-item>
          <el-form-item label="Số điện thoại">
            <el-input v-model="profileForm.phone" placeholder="Nhập số điện thoại" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :loading="savingProfile" @click="handleSaveProfile">
              <el-icon><Check /></el-icon> Lưu thay đổi
            </el-button>
          </el-form-item>
        </el-form>
      </el-card>

      <!-- Change Password -->
      <el-card shadow="never" class="profile-card">
        <template #header>
          <div class="card-title">
            <el-icon color="#e6a23c"><Lock /></el-icon>
            Đổi mật khẩu
          </div>
        </template>

        <el-form :model="pwForm" :rules="pwRules" ref="pwFormRef" label-width="180px">
          <el-form-item label="Mật khẩu hiện tại" prop="oldPassword">
            <el-input v-model="pwForm.oldPassword" type="password" show-password placeholder="Nhập mật khẩu hiện tại" />
          </el-form-item>
          <el-form-item label="Mật khẩu mới" prop="newPassword">
            <el-input v-model="pwForm.newPassword" type="password" show-password placeholder="Nhập mật khẩu mới" />
            <div class="pw-hint">
              <el-progress
                :percentage="passwordStrength.percent"
                :status="passwordStrength.status"
                :stroke-width="6"
                style="margin-top:6px"
              />
              <span class="pw-strength-label">{{ passwordStrength.label }}</span>
            </div>
          </el-form-item>
          <el-form-item label="Xác nhận mật khẩu mới" prop="confirmPassword">
            <el-input v-model="pwForm.confirmPassword" type="password" show-password placeholder="Xác nhận mật khẩu mới" />
          </el-form-item>
          <el-form-item>
            <el-button type="warning" :loading="changingPw" @click="handleChangePw">
              <el-icon><Lock /></el-icon> Đổi mật khẩu
            </el-button>
            <el-button @click="resetPwForm">Đặt lại</el-button>
          </el-form-item>
        </el-form>

        <el-divider />
        <div class="security-tips">
          <div class="tips-title">
            <el-icon><InfoFilled /></el-icon>
            Lưu ý bảo mật
          </div>
          <ul class="tips-list">
            <li>Mật khẩu tối thiểu 8 ký tự</li>
            <li>Kết hợp chữ hoa, chữ thường, số và ký tự đặc biệt</li>
            <li>Không dùng thông tin cá nhân làm mật khẩu</li>
            <li>Thay đổi mật khẩu định kỳ mỗi 3 tháng</li>
          </ul>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'
import { authApi } from '@/api/auth'
import { usersApi } from '@/api/users'

const authStore = useAuthStore()

const profileFormRef = ref(null)
const pwFormRef = ref(null)
const loadingProfile = ref(false)
const savingProfile = ref(false)
const changingPw = ref(false)

const profileForm = reactive({
  fullName: '',
  username: '',
  email: '',
  phone: '',
})

const pwForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
})

const profileRules = {
  fullName: [{ required: true, message: 'Vui lòng nhập họ tên', trigger: 'blur' }],
  email: [{ required: true, message: 'Vui lòng nhập email', trigger: 'blur' }, { type: 'email', message: 'Email không hợp lệ', trigger: 'blur' }],
}

const pwRules = {
  oldPassword: [{ required: true, message: 'Nhập mật khẩu hiện tại', trigger: 'blur' }],
  newPassword: [
    { required: true, message: 'Nhập mật khẩu mới', trigger: 'blur' },
    { min: 8, message: 'Tối thiểu 8 ký tự', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: 'Xác nhận mật khẩu mới', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== pwForm.newPassword) {
          callback(new Error('Mật khẩu xác nhận không khớp'))
        } else {
          callback()
        }
      },
      trigger: 'blur',
    },
  ],
}

const passwordStrength = computed(() => {
  const pw = pwForm.newPassword
  if (!pw) return { percent: 0, status: '', label: '' }
  let score = 0
  if (pw.length >= 8) score++
  if (/[A-Z]/.test(pw)) score++
  if (/[0-9]/.test(pw)) score++
  if (/[^A-Za-z0-9]/.test(pw)) score++
  const labels = ['', 'Yếu', 'Trung bình', 'Khá', 'Mạnh']
  const statuses = ['', 'exception', 'warning', '', 'success']
  return { percent: score * 25, status: statuses[score], label: labels[score] }
})

function loadProfile() {
  const user = authStore.user
  if (user) {
    profileForm.fullName = user.fullName || ''
    profileForm.username = user.username || ''
    profileForm.email = user.email || ''
    profileForm.phone = user.phone || ''
  }
}

async function handleSaveProfile() {
  try { await profileFormRef.value.validate() } catch { return }
  savingProfile.value = true
  try {
    const userId = authStore.user?.id
    await usersApi.updateUser(userId, { fullName: profileForm.fullName, email: profileForm.email, phone: profileForm.phone })
    authStore.user = { ...authStore.user, fullName: profileForm.fullName, email: profileForm.email, phone: profileForm.phone }
    ElMessage.success('Cập nhật thông tin thành công')
  } catch (err) {
    ElMessage.error(err.response?.data?.message || 'Cập nhật thất bại')
  } finally {
    savingProfile.value = false
  }
}

async function handleChangePw() {
  try { await pwFormRef.value.validate() } catch { return }
  changingPw.value = true
  try {
    await authApi.changePassword({ oldPassword: pwForm.oldPassword, newPassword: pwForm.newPassword })
    ElMessage.success('Đổi mật khẩu thành công')
    resetPwForm()
  } catch (err) {
    ElMessage.error(err.response?.data?.message || 'Đổi mật khẩu thất bại. Kiểm tra lại mật khẩu hiện tại.')
  } finally {
    changingPw.value = false
  }
}

function resetPwForm() {
  pwForm.oldPassword = ''
  pwForm.newPassword = ''
  pwForm.confirmPassword = ''
  pwFormRef.value?.resetFields()
}

onMounted(async () => {
  if (!authStore.user) {
    loadingProfile.value = true
    await authStore.fetchMe()
    loadingProfile.value = false
  }
  loadProfile()
})
</script>

<style scoped>
.profile-page { animation: fadeIn 0.3s ease; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; } }
.page-header { margin-bottom: 24px; }
.page-title { font-size: 22px; font-weight: 700; color: #1a1d2e; margin-bottom: 4px; }
.page-subtitle { font-size: 13px; color: #909399; }

.profile-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

@media (max-width: 900px) { .profile-grid { grid-template-columns: 1fr; } }

.profile-card { border-radius: 14px !important; }

.card-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  font-size: 15px;
  color: #303133;
}

.avatar-section {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 20px;
}

.profile-avatar {
  background: linear-gradient(135deg, #667eea, #764ba2);
  font-size: 32px;
  font-weight: 700;
  flex-shrink: 0;
}

.profile-name { font-size: 18px; font-weight: 700; color: #1a1d2e; margin-bottom: 6px; }

.pw-hint { margin-top: 2px; }
.pw-strength-label { font-size: 12px; color: #909399; margin-top: 2px; display: block; }

.security-tips {
  background: #f0f7ff;
  border-radius: 10px;
  padding: 14px;
}

.tips-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
  font-size: 13px;
  color: #409eff;
  margin-bottom: 10px;
}

.tips-list {
  padding-left: 20px;
  margin: 0;
}

.tips-list li {
  font-size: 13px;
  color: #606266;
  line-height: 1.8;
}
</style>
