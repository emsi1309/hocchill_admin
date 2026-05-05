<template>
  <el-container class="admin-layout">
    <!-- Sidebar -->
    <el-aside :width="sidebarCollapsed ? '64px' : '240px'" class="sidebar">
      <div class="sidebar-header">
        <div class="logo" v-if="!sidebarCollapsed">
          <span class="logo-icon">🎓</span>
          <span class="logo-text">HocChill Admin</span>
        </div>
        <div class="logo logo-mini" v-else>
          <span class="logo-icon">🎓</span>
        </div>
      </div>

      <el-scrollbar class="sidebar-scroll">
        <el-menu
          :default-active="activeMenu"
          :collapse="sidebarCollapsed"
          :collapse-transition="false"
          class="sidebar-menu"
          background-color="#1a1d2e"
          text-color="#a0aec0"
          active-text-color="#ffffff"
          router
        >
          <el-menu-item index="/">
            <el-icon><Odometer /></el-icon>
            <template #title>Dashboard</template>
          </el-menu-item>

          <el-sub-menu index="users">
            <template #title>
              <el-icon><User /></el-icon>
              <span>Quản lý tài khoản</span>
            </template>
            <el-menu-item index="/users">
              <el-icon><UserFilled /></el-icon>
              <template #title>Tất cả tài khoản</template>
            </el-menu-item>
            <el-menu-item index="/users/teachers">
              <el-icon><Avatar /></el-icon>
              <template #title>Giáo viên</template>
            </el-menu-item>
            <el-menu-item index="/users/students">
              <el-icon><Reading /></el-icon>
              <template #title>Học sinh</template>
            </el-menu-item>
          </el-sub-menu>

          <el-menu-item index="/classrooms">
            <el-icon><School /></el-icon>
            <template #title>Lớp học</template>
          </el-menu-item>

          <el-menu-item index="/subjects">
            <el-icon><Collection /></el-icon>
            <template #title>Môn học</template>
          </el-menu-item>

          <el-menu-item index="/settings">
            <el-icon><Setting /></el-icon>
            <template #title>Cài đặt</template>
          </el-menu-item>

          <el-menu-item index="/profile">
            <el-icon><UserFilled /></el-icon>
            <template #title>Hồ sơ cá nhân</template>
          </el-menu-item>
        </el-menu>
      </el-scrollbar>

      <div class="sidebar-footer" v-if="!sidebarCollapsed">
        <div class="user-info">
          <el-avatar :size="32" class="user-avatar">
            {{ authStore.user?.fullName?.charAt(0) || 'A' }}
          </el-avatar>
          <div class="user-meta">
            <div class="user-name">{{ authStore.user?.fullName || 'Admin' }}</div>
            <div class="user-role">Quản trị viên</div>
          </div>
        </div>
      </div>
    </el-aside>

    <!-- Main content -->
    <el-container class="main-container">
      <!-- Header -->
      <el-header class="admin-header">
        <div class="header-left">
          <el-button
            text
            class="toggle-btn"
            @click="sidebarCollapsed = !sidebarCollapsed"
          >
            <el-icon size="20">
              <Fold v-if="!sidebarCollapsed" />
              <Expand v-else />
            </el-icon>
          </el-button>
          <el-breadcrumb separator="/" class="breadcrumb">
            <el-breadcrumb-item :to="{ path: '/' }">Trang chủ</el-breadcrumb-item>
            <el-breadcrumb-item v-for="crumb in breadcrumbs" :key="crumb.path" :to="crumb.to">
              {{ crumb.title }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <div class="header-right">
          <!-- Notification Bell -->
          <el-popover
            placement="bottom-end"
            :width="360"
            trigger="click"
            @show="handleOpenNotifications"
          >
            <template #reference>
              <el-badge :value="notificationStore.unreadCount || ''" :hidden="!notificationStore.unreadCount" class="notif-badge">
                <el-button text circle class="icon-btn">
                  <el-icon size="20"><Bell /></el-icon>
                </el-button>
              </el-badge>
            </template>
            <div class="notif-panel">
              <div class="notif-header">
                <span class="notif-title">Thông báo</span>
                <el-button text size="small" @click="notificationStore.markAllAsRead()">
                  Đánh dấu tất cả đã đọc
                </el-button>
              </div>
              <el-scrollbar height="320px">
                <div v-if="notificationStore.loading" class="notif-loading">
                  <el-skeleton :rows="3" animated />
                </div>
                <template v-else>
                  <div
                    v-for="n in notificationStore.notifications.slice(0, 10)"
                    :key="n.id"
                    class="notif-item"
                    :class="{ unread: !n.read }"
                    @click="notificationStore.markAsRead(n.id)"
                  >
                    <div class="notif-dot" v-if="!n.read"></div>
                    <div class="notif-content">
                      <div class="notif-msg">{{ n.message || n.content }}</div>
                      <div class="notif-time">{{ formatDate(n.createdAt) }}</div>
                    </div>
                  </div>
                  <el-empty v-if="!notificationStore.notifications.length" description="Không có thông báo" :image-size="60" />
                </template>
              </el-scrollbar>
            </div>
          </el-popover>

          <!-- User Dropdown -->
          <el-dropdown trigger="click" @command="handleUserCommand">
            <div class="user-dropdown-trigger">
              <el-avatar :size="34" class="header-avatar">
                {{ authStore.user?.fullName?.charAt(0) || 'A' }}
              </el-avatar>
              <span class="header-username">{{ authStore.user?.fullName || 'Admin' }}</span>
              <el-icon><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">
                  <el-icon><User /></el-icon> Hồ sơ cá nhân
                </el-dropdown-item>
                <el-dropdown-item command="changePassword">
                  <el-icon><Lock /></el-icon> Đổi mật khẩu
                </el-dropdown-item>
                <el-dropdown-item divided command="logout">
                  <el-icon><SwitchButton /></el-icon>
                  <span style="color: #f56c6c">Đăng xuất</span>
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- Content Area -->
      <el-main class="admin-main">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>

  <!-- Change Password Dialog -->
  <el-dialog v-model="showChangePwDialog" title="Đổi mật khẩu" width="440px" destroy-on-close>
    <el-form :model="changePwForm" :rules="changePwRules" ref="changePwFormRef" label-width="160px">
      <el-form-item label="Mật khẩu hiện tại" prop="oldPassword">
        <el-input v-model="changePwForm.oldPassword" type="password" show-password />
      </el-form-item>
      <el-form-item label="Mật khẩu mới" prop="newPassword">
        <el-input v-model="changePwForm.newPassword" type="password" show-password />
      </el-form-item>
      <el-form-item label="Xác nhận mật khẩu" prop="confirmPassword">
        <el-input v-model="changePwForm.confirmPassword" type="password" show-password />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="showChangePwDialog = false">Hủy</el-button>
      <el-button type="primary" @click="handleChangePassword" :loading="changePwLoading">
        Đổi mật khẩu
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notification'
import { authApi } from '@/api/auth'
import { formatDate } from '@/utils/formatters'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const notificationStore = useNotificationStore()

const sidebarCollapsed = ref(false)
const showChangePwDialog = ref(false)
const changePwLoading = ref(false)
const changePwFormRef = ref(null)

const changePwForm = ref({ oldPassword: '', newPassword: '', confirmPassword: '' })

const changePwRules = {
  oldPassword: [{ required: true, message: 'Nhập mật khẩu hiện tại', trigger: 'blur' }],
  newPassword: [
    { required: true, message: 'Nhập mật khẩu mới', trigger: 'blur' },
    { min: 6, message: 'Tối thiểu 6 ký tự', trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: 'Xác nhận mật khẩu mới', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== changePwForm.value.newPassword) {
          callback(new Error('Mật khẩu xác nhận không khớp'))
        } else {
          callback()
        }
      },
      trigger: 'blur',
    },
  ],
}

const activeMenu = computed(() => route.path)

const routeMetaMap = {
  '/': 'Dashboard',
  '/users': 'Tất cả tài khoản',
  '/users/teachers': 'Giáo viên',
  '/users/students': 'Học sinh',
  '/classrooms': 'Lớp học',
  '/subjects': 'Môn học',
  '/settings': 'Cài đặt',
  '/profile': 'Hồ sơ cá nhân',
}

const breadcrumbs = computed(() => {
  const path = route.path
  if (path === '/') return []
  const crumbs = []
  if (path.startsWith('/users/teachers')) {
    crumbs.push({ title: 'Quản lý tài khoản', to: { path: '/users' } })
    crumbs.push({ title: 'Giáo viên' })
  } else if (path.startsWith('/users/students')) {
    crumbs.push({ title: 'Quản lý tài khoản', to: { path: '/users' } })
    crumbs.push({ title: 'Học sinh' })
  } else if (path.startsWith('/classrooms/') && path.length > 12) {
    crumbs.push({ title: 'Lớp học', to: { path: '/classrooms' } })
    crumbs.push({ title: 'Chi tiết lớp học' })
  } else {
    const title = routeMetaMap[path]
    if (title) crumbs.push({ title })
  }
  return crumbs
})

async function handleOpenNotifications() {
  await notificationStore.fetchNotifications()
}

async function handleUserCommand(command) {
  if (command === 'profile') {
    router.push('/profile')
  } else if (command === 'changePassword') {
    changePwForm.value = { oldPassword: '', newPassword: '', confirmPassword: '' }
    showChangePwDialog.value = true
  } else if (command === 'logout') {
    try {
      await ElMessageBox.confirm('Bạn có chắc muốn đăng xuất?', 'Xác nhận', {
        confirmButtonText: 'Đăng xuất',
        cancelButtonText: 'Hủy',
        type: 'warning',
      })
      await authStore.logout()
    } catch {
      // user cancelled
    }
  }
}

async function handleChangePassword() {
  try {
    await changePwFormRef.value.validate()
    changePwLoading.value = true
    await authApi.changePassword({
      oldPassword: changePwForm.value.oldPassword,
      newPassword: changePwForm.value.newPassword,
    })
    ElMessage.success('Đổi mật khẩu thành công')
    showChangePwDialog.value = false
  } catch (error) {
    if (error !== false) {
      ElMessage.error(error.response?.data?.message || 'Đổi mật khẩu thất bại')
    }
  } finally {
    changePwLoading.value = false
  }
}

onMounted(async () => {
  if (!authStore.user) {
    await authStore.fetchMe()
  }
  await notificationStore.fetchUnreadCount()
})
</script>

<style scoped>
.admin-layout {
  height: 100vh;
  overflow: hidden;
}

.sidebar {
  background: #1a1d2e;
  transition: width 0.25s ease;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.sidebar-header {
  height: 60px;
  display: flex;
  align-items: center;
  padding: 0 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  flex-shrink: 0;
}

.logo {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
}

.logo-mini {
  justify-content: center;
  width: 100%;
}

.logo-icon {
  font-size: 22px;
}

.logo-text {
  font-size: 16px;
  font-weight: 700;
  color: #ffffff;
  white-space: nowrap;
}

.sidebar-scroll {
  flex: 1;
}

.sidebar-menu {
  border-right: none !important;
  background: #1a1d2e !important;
}

:deep(.el-menu-item),
:deep(.el-sub-menu__title) {
  height: 46px !important;
  line-height: 46px !important;
  border-radius: 8px !important;
  margin: 2px 8px !important;
  width: calc(100% - 16px) !important;
}

:deep(.el-menu-item.is-active) {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
  color: #ffffff !important;
}

:deep(.el-menu-item:hover),
:deep(.el-sub-menu__title:hover) {
  background: rgba(255, 255, 255, 0.08) !important;
}

:deep(.el-sub-menu .el-menu) {
  background: rgba(0, 0, 0, 0.15) !important;
}

:deep(.el-sub-menu .el-menu .el-menu-item) {
  padding-left: 40px !important;
}

.sidebar-footer {
  padding: 12px 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  flex-shrink: 0;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.user-avatar {
  background: linear-gradient(135deg, #667eea, #764ba2);
  font-weight: 600;
  flex-shrink: 0;
}

.user-meta {
  overflow: hidden;
}

.user-name {
  font-size: 13px;
  font-weight: 600;
  color: #e2e8f0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.user-role {
  font-size: 11px;
  color: #718096;
}

.main-container {
  flex: 1;
  overflow: hidden;
  flex-direction: column;
}

.admin-header {
  height: 60px !important;
  background: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  border-bottom: 1px solid #e8ecef;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 16px;
}

.toggle-btn {
  color: #606266;
}

.toggle-btn:hover {
  color: #409eff;
}

.breadcrumb {
  font-size: 13px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.notif-badge :deep(.el-badge__content) {
  top: 4px;
  right: 4px;
}

.icon-btn {
  color: #606266;
  width: 36px;
  height: 36px;
}

.icon-btn:hover {
  color: #409eff;
  background: #f0f7ff;
}

.user-dropdown-trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 8px;
  transition: background 0.2s;
}

.user-dropdown-trigger:hover {
  background: #f5f7fa;
}

.header-avatar {
  background: linear-gradient(135deg, #667eea, #764ba2);
  font-weight: 600;
}

.header-username {
  font-size: 13px;
  font-weight: 500;
  color: #303133;
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.admin-main {
  background: #f4f6fb;
  overflow-y: auto;
  padding: 24px;
}

/* Notification panel */
.notif-panel {
  margin: -12px;
}

.notif-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
}

.notif-title {
  font-weight: 600;
  font-size: 14px;
  color: #303133;
}

.notif-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 12px 16px;
  cursor: pointer;
  transition: background 0.15s;
  border-bottom: 1px solid #f9f9f9;
}

.notif-item:hover {
  background: #f5f7fa;
}

.notif-item.unread {
  background: #fafbff;
}

.notif-dot {
  width: 8px;
  height: 8px;
  background: #409eff;
  border-radius: 50%;
  margin-top: 5px;
  flex-shrink: 0;
}

.notif-content {
  flex: 1;
  min-width: 0;
}

.notif-msg {
  font-size: 13px;
  color: #303133;
  line-height: 1.5;
  margin-bottom: 4px;
}

.notif-time {
  font-size: 11px;
  color: #909399;
}

.notif-loading {
  padding: 16px;
}

/* Transition */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
