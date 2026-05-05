<template>
  <div class="settings-page">
    <div class="page-header">
      <h2 class="page-title">Cài đặt hệ thống</h2>
      <p class="page-subtitle">Cấu hình thông tin và tham số hệ thống</p>
    </div>

    <div class="settings-grid">
      <!-- School Info -->
      <el-card shadow="never" class="settings-card">
        <template #header>
          <div class="card-title">
            <el-icon color="#409eff"><School /></el-icon>
            Thông tin trường học
          </div>
        </template>
        <el-form :model="schoolForm" label-width="140px" v-loading="loading">
          <el-form-item label="Tên trường">
            <el-input v-model="schoolForm.schoolName" placeholder="Nhập tên trường" />
          </el-form-item>
          <el-form-item label="Email liên hệ">
            <el-input v-model="schoolForm.email" placeholder="Nhập email" />
          </el-form-item>
          <el-form-item label="Số điện thoại">
            <el-input v-model="schoolForm.phone" placeholder="Nhập số điện thoại" />
          </el-form-item>
          <el-form-item label="Địa chỉ">
            <el-input v-model="schoolForm.address" type="textarea" :rows="2" placeholder="Nhập địa chỉ trường" />
          </el-form-item>
          <el-form-item label="Website">
            <el-input v-model="schoolForm.website" placeholder="https://..." />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :loading="savingSchool" @click="saveSchoolInfo">
              <el-icon><Check /></el-icon> Lưu thông tin trường
            </el-button>
          </el-form-item>
        </el-form>
      </el-card>

      <!-- Grading Config -->
      <el-card shadow="never" class="settings-card">
        <template #header>
          <div class="card-title">
            <el-icon color="#67c23a"><DataAnalysis /></el-icon>
            Cấu hình điểm số
          </div>
        </template>
        <el-form :model="gradingForm" label-width="180px" v-loading="loading">
          <el-form-item label="Thang điểm">
            <el-radio-group v-model="gradingForm.maxScore">
              <el-radio :value="10">Thang điểm 10</el-radio>
              <el-radio :value="100">Thang điểm 100</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item label="Điểm đạt (passing score)">
            <el-input-number
              v-model="gradingForm.passingScore"
              :min="0"
              :max="gradingForm.maxScore"
              :step="0.5"
              style="width:180px"
            />
            <span style="margin-left:8px;color:#909399">/ {{ gradingForm.maxScore }}</span>
          </el-form-item>
          <el-form-item label="Làm tròn điểm">
            <el-select v-model="gradingForm.roundingMode" style="width:200px">
              <el-option label="Không làm tròn" value="NONE" />
              <el-option label="Làm tròn đến 0.5" value="HALF" />
              <el-option label="Làm tròn đến số nguyên" value="INTEGER" />
            </el-select>
          </el-form-item>
          <el-form-item label="Hiển thị điểm theo">
            <el-radio-group v-model="gradingForm.displayMode">
              <el-radio value="score">Điểm số</el-radio>
              <el-radio value="letter">Chữ (A/B/C/D)</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :loading="savingGrading" @click="saveGradingConfig">
              <el-icon><Check /></el-icon> Lưu cấu hình điểm
            </el-button>
          </el-form-item>
        </el-form>
      </el-card>

      <!-- Academic Year -->
      <el-card shadow="never" class="settings-card">
        <template #header>
          <div class="card-title">
            <el-icon color="#e6a23c"><Calendar /></el-icon>
            Năm học hiện tại
          </div>
        </template>
        <el-form label-width="180px">
          <el-form-item label="Năm học">
            <el-select v-model="academicForm.currentYear" style="width:200px">
              <el-option label="2024-2025" value="2024-2025" />
              <el-option label="2025-2026" value="2025-2026" />
              <el-option label="2026-2027" value="2026-2027" />
            </el-select>
          </el-form-item>
          <el-form-item label="Học kỳ hiện tại">
            <el-radio-group v-model="academicForm.currentSemester">
              <el-radio :value="1">Học kỳ 1</el-radio>
              <el-radio :value="2">Học kỳ 2</el-radio>
            </el-radio-group>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" :loading="savingAcademic" @click="saveAcademicConfig">
              <el-icon><Check /></el-icon> Lưu cấu hình năm học
            </el-button>
          </el-form-item>
        </el-form>
      </el-card>

      <!-- Notification Settings -->
      <el-card shadow="never" class="settings-card">
        <template #header>
          <div class="card-title">
            <el-icon color="#909399"><Bell /></el-icon>
            Cài đặt thông báo
          </div>
        </template>
        <el-form label-width="240px">
          <el-form-item label="Thông báo khi thêm tài khoản mới">
            <el-switch v-model="notifSettings.notifyNewUser" />
          </el-form-item>
          <el-form-item label="Thông báo khi gán giáo viên vào lớp">
            <el-switch v-model="notifSettings.notifyAssignTeacher" />
          </el-form-item>
          <el-form-item label="Thông báo khi có bài thi mới">
            <el-switch v-model="notifSettings.notifyNewExam" />
          </el-form-item>
          <el-form-item label="Gửi email thông báo">
            <el-switch v-model="notifSettings.sendEmail" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="saveNotifSettings">
              <el-icon><Check /></el-icon> Lưu cài đặt thông báo
            </el-button>
          </el-form-item>
        </el-form>
      </el-card>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'

const loading = ref(false)
const savingSchool = ref(false)
const savingGrading = ref(false)
const savingAcademic = ref(false)

const schoolForm = reactive({
  schoolName: 'Trường THPT HocChill',
  email: 'admin@hocchill.edu.vn',
  phone: '0123456789',
  address: '',
  website: '',
})

const gradingForm = reactive({
  maxScore: 10,
  passingScore: 5,
  roundingMode: 'HALF',
  displayMode: 'score',
})

const academicForm = reactive({
  currentYear: '2025-2026',
  currentSemester: 1,
})

const notifSettings = reactive({
  notifyNewUser: true,
  notifyAssignTeacher: true,
  notifyNewExam: true,
  sendEmail: false,
})

async function saveSchoolInfo() {
  savingSchool.value = true
  try {
    await new Promise(r => setTimeout(r, 600))
    ElMessage.success('Đã lưu thông tin trường học')
  } finally {
    savingSchool.value = false
  }
}

async function saveGradingConfig() {
  savingGrading.value = true
  try {
    await new Promise(r => setTimeout(r, 600))
    ElMessage.success('Đã lưu cấu hình điểm số')
  } finally {
    savingGrading.value = false
  }
}

async function saveAcademicConfig() {
  savingAcademic.value = true
  try {
    await new Promise(r => setTimeout(r, 600))
    ElMessage.success('Đã lưu cấu hình năm học')
  } finally {
    savingAcademic.value = false
  }
}

function saveNotifSettings() {
  ElMessage.success('Đã lưu cài đặt thông báo')
}
</script>

<style scoped>
.settings-page { animation: fadeIn 0.3s ease; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; } }
.page-header { margin-bottom: 24px; }
.page-title { font-size: 22px; font-weight: 700; color: #1a1d2e; margin-bottom: 4px; }
.page-subtitle { font-size: 13px; color: #909399; }

.settings-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

@media (max-width: 900px) {
  .settings-grid { grid-template-columns: 1fr; }
}

.settings-card { border-radius: 14px !important; }

.card-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  font-size: 15px;
  color: #303133;
}
</style>
