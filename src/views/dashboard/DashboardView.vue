<template>
  <div class="dashboard-page">
    <div class="page-header">
      <h2 class="page-title">Dashboard</h2>
      <p class="page-subtitle">Tổng quan hệ thống quản lý học tập</p>
    </div>

    <!-- Stats Cards -->
    <div class="stats-grid" v-loading="loading">
      <div class="stat-card stat-teacher" @click="$router.push('/users/teachers')">
        <div class="stat-icon-wrap">
          <el-icon class="stat-icon"><Avatar /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-label">Giáo viên</div>
          <div class="stat-value">{{ stats.totalTeachers ?? '—' }}</div>
          <div class="stat-sub">{{ stats.activeTeachers ?? 0 }} đang hoạt động</div>
        </div>
      </div>

      <div class="stat-card stat-student" @click="$router.push('/users/students')">
        <div class="stat-icon-wrap">
          <el-icon class="stat-icon"><Reading /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-label">Học sinh</div>
          <div class="stat-value">{{ stats.totalStudents ?? '—' }}</div>
          <div class="stat-sub">{{ stats.activeStudents ?? 0 }} đang hoạt động</div>
        </div>
      </div>

      <div class="stat-card stat-classroom" @click="$router.push('/classrooms')">
        <div class="stat-icon-wrap">
          <el-icon class="stat-icon"><School /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-label">Lớp học</div>
          <div class="stat-value">{{ stats.totalClassrooms ?? '—' }}</div>
          <div class="stat-sub">{{ stats.activeClassrooms ?? 0 }} đang hoạt động</div>
        </div>
      </div>

      <div class="stat-card stat-subject" @click="$router.push('/subjects')">
        <div class="stat-icon-wrap">
          <el-icon class="stat-icon"><Collection /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-label">Môn học</div>
          <div class="stat-value">{{ stats.totalSubjects ?? '—' }}</div>
          <div class="stat-sub">Tất cả khối</div>
        </div>
      </div>
    </div>

    <!-- Warnings + Activity -->
    <div class="content-grid">
      <!-- Warnings -->
      <el-card class="warning-card" shadow="never">
        <template #header>
          <div class="card-header">
            <span class="card-title">
              <el-icon color="#e6a23c"><Warning /></el-icon>
              Cảnh báo hệ thống
            </span>
            <el-badge :value="warnings.length" type="warning" v-if="warnings.length" />
          </div>
        </template>

        <div v-if="loadingWarnings">
          <el-skeleton :rows="3" animated />
        </div>
        <template v-else>
          <el-empty v-if="!warnings.length" description="Không có cảnh báo" :image-size="60">
            <template #image>
              <el-icon size="60" color="#67c23a"><CircleCheck /></el-icon>
            </template>
          </el-empty>
          <div v-else class="warning-list">
            <div
              v-for="(w, idx) in warnings"
              :key="idx"
              class="warning-item"
              :class="w.type || 'warning'"
            >
              <el-icon>
                <Warning v-if="!w.type || w.type === 'warning'" />
                <InfoFilled v-else />
              </el-icon>
              <span>{{ w.message || w }}</span>
            </div>
          </div>
        </template>
      </el-card>

      <!-- Recent Activity -->
      <el-card class="activity-card" shadow="never">
        <template #header>
          <div class="card-header">
            <span class="card-title">
              <el-icon color="#409eff"><Clock /></el-icon>
              Hoạt động gần đây
            </span>
          </div>
        </template>

        <div v-if="loadingActivity">
          <el-skeleton :rows="4" animated />
        </div>
        <template v-else>
          <el-empty v-if="!recentActivity.length" description="Không có dữ liệu" :image-size="60" />
          <el-timeline v-else class="activity-timeline">
            <el-timeline-item
              v-for="(act, idx) in recentActivity"
              :key="idx"
              :timestamp="formatDate(act.createdAt)"
              placement="top"
              :type="act.type || 'primary'"
            >
              <div class="activity-item">
                <span class="activity-msg">{{ act.description || act.message }}</span>
                <span class="activity-user" v-if="act.performedBy">bởi {{ act.performedBy }}</span>
              </div>
            </el-timeline-item>
          </el-timeline>
        </template>
      </el-card>
    </div>

    <!-- Summary Table -->
    <el-card class="summary-card" shadow="never" style="margin-top: 20px">
      <template #header>
        <div class="card-header">
          <span class="card-title">
            <el-icon color="#409eff"><DataAnalysis /></el-icon>
            Thống kê nhanh
          </span>
        </div>
      </template>
      <div class="summary-grid">
        <div class="summary-item">
          <div class="summary-label">Lớp chưa có giáo viên</div>
          <div class="summary-val warning">{{ stats.classroomsWithoutTeacher ?? 0 }}</div>
        </div>
        <div class="summary-item">
          <div class="summary-label">Học sinh chưa có lớp</div>
          <div class="summary-val warning">{{ stats.studentsWithoutClass ?? 0 }}</div>
        </div>
        <div class="summary-item">
          <div class="summary-label">Tài khoản bị khóa</div>
          <div class="summary-val danger">{{ stats.lockedAccounts ?? 0 }}</div>
        </div>
        <div class="summary-item">
          <div class="summary-label">Tổng người dùng</div>
          <div class="summary-val primary">{{ stats.totalUsers ?? 0 }}</div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { dashboardApi } from '@/api/dashboard'
import { formatDate } from '@/utils/formatters'

const loading = ref(false)
const loadingWarnings = ref(false)
const loadingActivity = ref(false)
const stats = ref({})
const warnings = ref([])
const recentActivity = ref([])

async function fetchDashboard() {
  loading.value = true
  loadingWarnings.value = true
  loadingActivity.value = true
  try {
    const data = await dashboardApi.getAdminStats()
    stats.value = data.stats || data
    warnings.value = data.warnings || []
    recentActivity.value = data.recentActivity || data.activities || []
  } catch {
    // use empty state
  } finally {
    loading.value = false
    loadingWarnings.value = false
    loadingActivity.value = false
  }
}

onMounted(fetchDashboard)
</script>

<style scoped>
.dashboard-page {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

.page-header {
  margin-bottom: 24px;
}

.page-title {
  font-size: 24px;
  font-weight: 700;
  color: #1a1d2e;
  margin-bottom: 4px;
}

.page-subtitle {
  font-size: 14px;
  color: #909399;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 20px;
}

@media (max-width: 1024px) {
  .stats-grid { grid-template-columns: repeat(2, 1fr); }
}

.stat-card {
  background: #fff;
  border-radius: 14px;
  padding: 20px 24px;
  display: flex;
  align-items: center;
  gap: 18px;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
}

.stat-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
}

.stat-icon-wrap {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.stat-icon {
  font-size: 26px;
  color: #fff;
}

.stat-teacher .stat-icon-wrap { background: linear-gradient(135deg, #667eea, #764ba2); }
.stat-student .stat-icon-wrap { background: linear-gradient(135deg, #43e97b, #38f9d7); }
.stat-classroom .stat-icon-wrap { background: linear-gradient(135deg, #fa709a, #fee140); }
.stat-subject .stat-icon-wrap { background: linear-gradient(135deg, #4facfe, #00f2fe); }

.stat-info { flex: 1; min-width: 0; }

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 2px;
}

.stat-value {
  font-size: 32px;
  font-weight: 800;
  color: #1a1d2e;
  line-height: 1.2;
}

.stat-sub {
  font-size: 12px;
  color: #b0b8c9;
  margin-top: 2px;
}

.content-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

@media (max-width: 900px) {
  .content-grid { grid-template-columns: 1fr; }
}

.warning-card,
.activity-card {
  border-radius: 14px !important;
}

.warning-card :deep(.el-card__body),
.activity-card :deep(.el-card__body) {
  padding: 16px;
  min-height: 200px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.card-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 600;
  font-size: 15px;
  color: #303133;
}

.warning-list { display: flex; flex-direction: column; gap: 8px; }

.warning-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  border-radius: 8px;
  font-size: 13px;
  background: #fef9f0;
  color: #b86c00;
  border-left: 3px solid #e6a23c;
}

.activity-item { display: flex; flex-direction: column; gap: 2px; }

.activity-msg { font-size: 13px; color: #303133; }

.activity-user { font-size: 11px; color: #909399; }

.summary-card {
  border-radius: 14px !important;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

@media (max-width: 900px) {
  .summary-grid { grid-template-columns: repeat(2, 1fr); }
}

.summary-item {
  text-align: center;
  padding: 16px;
  background: #f8f9fc;
  border-radius: 10px;
}

.summary-label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
}

.summary-val {
  font-size: 28px;
  font-weight: 800;
}

.summary-val.primary { color: #409eff; }
.summary-val.warning { color: #e6a23c; }
.summary-val.danger { color: #f56c6c; }
</style>
