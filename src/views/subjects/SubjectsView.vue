<template>
  <div class="subjects-page">
    <div class="page-header">
      <div>
        <h2 class="page-title">Môn học</h2>
        <p class="page-subtitle">Quản lý danh sách môn học trong hệ thống</p>
      </div>
      <el-button type="primary" :icon="Plus" @click="openAddDialog">Thêm môn học</el-button>
    </div>

    <!-- Filter -->
    <el-card shadow="never" class="filter-card">
      <div class="filter-row">
        <el-input
          v-model="filters.keyword"
          placeholder="Tìm môn học..."
          :prefix-icon="Search"
          clearable
          style="width: 260px"
          @input="debouncedFetch"
        />
        <el-select v-model="filters.grade" placeholder="Khối" clearable style="width: 130px" @change="fetchSubjects">
          <el-option v-for="g in [6,7,8,9,10,11,12]" :key="g" :label="`Khối ${g}`" :value="g" />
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
          @change="fetchSubjects"
        />
      </div>
      <el-table :data="subjects" v-loading="loading" stripe empty-text="Không có môn học">
        <el-table-column type="index" label="STT" width="60" align="center" />
        <el-table-column label="Tên môn học" min-width="180">
          <template #default="{ row }">
            <div class="subject-cell">
              <div class="subject-icon">{{ subjectEmoji(row.name) }}</div>
              <div>
                <div class="subject-name">{{ row.name }}</div>
                <div class="subject-code" v-if="row.code">Mã: {{ row.code }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="code" label="Mã môn" width="120" />
        <el-table-column label="Khối áp dụng" width="150">
          <template #default="{ row }">
            <template v-if="row.grades && row.grades.length">
              <el-tag v-for="g in row.grades" :key="g" size="small" style="margin:2px">Khối {{ g }}</el-tag>
            </template>
            <template v-else-if="row.grade">
              <el-tag size="small">Khối {{ row.grade }}</el-tag>
            </template>
            <span v-else class="text-muted">Tất cả khối</span>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="Mô tả" min-width="200" show-overflow-tooltip />
        <el-table-column label="Trạng thái" width="110" align="center">
          <template #default="{ row }">
            <el-tag :type="row.active !== false ? 'success' : 'danger'" size="small">
              {{ row.active !== false ? 'Hoạt động' : 'Ngừng' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="Thao tác" width="140" fixed="right" align="center">
          <template #default="{ row }">
            <div class="action-cell">
              <el-button text type="primary" size="small" :icon="Edit" @click="openEditDialog(row)">Sửa</el-button>
              <el-button text type="danger" size="small" :icon="Delete" @click="handleDelete(row)">Xóa</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

    </el-card>

    <!-- Add/Edit Dialog -->
    <el-dialog
      v-model="showDialog"
      :title="editingSubject ? 'Chỉnh sửa môn học' : 'Thêm môn học mới'"
      width="480px"
      destroy-on-close
    >
      <el-form :model="form" :rules="formRules" ref="formRef" label-width="120px">
        <el-form-item label="Tên môn học" prop="name">
          <el-input v-model="form.name" placeholder="VD: Toán học, Vật lý..." />
        </el-form-item>
        <el-form-item label="Mã môn học">
          <el-input v-model="form.code" placeholder="VD: MATH, PHY..." />
        </el-form-item>
        <el-form-item label="Khối áp dụng">
          <el-select v-model="form.grades" multiple placeholder="Chọn khối" style="width:100%">
            <el-option v-for="g in [6,7,8,9,10,11,12]" :key="g" :label="`Khối ${g}`" :value="g" />
          </el-select>
        </el-form-item>
        <el-form-item label="Mô tả">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="Mô tả môn học" />
        </el-form-item>
        <el-form-item label="Trạng thái">
          <el-switch v-model="form.active" active-text="Hoạt động" inactive-text="Ngừng" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showDialog = false">Hủy</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          {{ editingSubject ? 'Lưu thay đổi' : 'Thêm môn học' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Refresh, Edit, Delete } from '@element-plus/icons-vue'
import { subjectsApi } from '@/api/subjects'
import { useDebounceFn } from '@vueuse/core'

const subjects = ref([])
const loading = ref(false)
const showDialog = ref(false)
const submitting = ref(false)
const editingSubject = ref(null)
const formRef = ref(null)

const filters = reactive({ keyword: '', grade: '' })
const pagination = reactive({ page: 1, size: 20, total: 0 })

const form = ref({ name: '', code: '', grades: [], description: '', active: true })

const formRules = {
  name: [{ required: true, message: 'Vui lòng nhập tên môn học', trigger: 'blur' }],
}

const subjectEmojiMap = {
  'toán': '📐', 'vật lý': '⚛️', 'hóa': '🧪', 'sinh': '🌿', 'văn': '📝',
  'anh': '🇬🇧', 'sử': '📜', 'địa': '🌍', 'gdcd': '⚖️', 'tin': '💻',
  'thể': '⚽', 'nhạc': '🎵', 'mỹ': '🎨',
}

function subjectEmoji(name) {
  if (!name) return '📚'
  const lower = name.toLowerCase()
  for (const [key, emoji] of Object.entries(subjectEmojiMap)) {
    if (lower.includes(key)) return emoji
  }
  return '📚'
}

const debouncedFetch = useDebounceFn(fetchSubjects, 400)

async function fetchSubjects() {
  loading.value = true
  try {
    const params = { page: pagination.page - 1, size: pagination.size, keyword: filters.keyword || undefined, grade: filters.grade || undefined }
    const data = await subjectsApi.getSubjects(params)
    subjects.value = Array.isArray(data) ? data : data.content || []
    pagination.total = data.totalElements ?? subjects.value.length
  } catch {
    ElMessage.error('Không thể tải danh sách môn học')
  } finally {
    loading.value = false
  }
}

function resetFilters() {
  filters.keyword = ''
  filters.grade = ''
  pagination.page = 1
  fetchSubjects()
}

function openAddDialog() {
  editingSubject.value = null
  form.value = { name: '', code: '', grades: [], description: '', active: true }
  showDialog.value = true
}

function openEditDialog(s) {
  editingSubject.value = s
  form.value = { name: s.name || '', code: s.code || '', grades: s.grades || (s.grade ? [s.grade] : []), description: s.description || '', active: s.active !== false }
  showDialog.value = true
}

async function handleSubmit() {
  try { await formRef.value.validate() } catch { return }
  submitting.value = true
  try {
    if (editingSubject.value) {
      await subjectsApi.updateSubject(editingSubject.value.id, form.value)
      ElMessage.success('Cập nhật môn học thành công')
    } else {
      await subjectsApi.createSubject(form.value)
      ElMessage.success('Thêm môn học thành công')
    }
    showDialog.value = false
    fetchSubjects()
  } catch (err) {
    ElMessage.error(err.response?.data?.message || 'Thao tác thất bại')
  } finally {
    submitting.value = false
  }
}

async function handleDelete(subject) {
  try {
    await ElMessageBox.confirm(`Xóa môn học "${subject.name}"?`, 'Xác nhận xóa', { confirmButtonText: 'Xóa', cancelButtonText: 'Hủy', type: 'danger' })
    await subjectsApi.deleteSubject(subject.id)
    ElMessage.success('Đã xóa môn học')
    fetchSubjects()
  } catch { }
}

onMounted(fetchSubjects)
</script>

<style scoped>
.subjects-page { animation: fadeIn 0.3s ease; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; } }
.page-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 20px; }
.page-title { font-size: 22px; font-weight: 700; color: #1a1d2e; margin-bottom: 4px; }
.page-subtitle { font-size: 13px; color: #909399; }
.filter-card { border-radius: 12px !important; margin-bottom: 16px; }
.filter-card :deep(.el-card__body) { padding: 16px; }
.filter-row { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; }
.table-card { border-radius: 12px !important; }
.table-card :deep(.el-card__body) { padding: 0; }
.subject-cell { display: flex; align-items: center; gap: 12px; }
.subject-icon { font-size: 24px; }
.subject-name { font-size: 14px; font-weight: 600; color: #303133; }
.subject-code { font-size: 12px; color: #909399; }
.text-muted { color: #c0c4cc; font-size: 13px; }
.action-cell { display: flex; align-items: center; justify-content: center; gap: 6px; flex-wrap: nowrap; white-space: nowrap; }
.action-cell :deep(.el-button) { margin-left: 0 !important; padding: 2px 4px; font-size: 12px; }
.pagination-wrap { padding: 16px; display: flex; justify-content: flex-end; }
.pagination-wrap--top { border-bottom: 1px solid #f0f2f5; }
</style>
