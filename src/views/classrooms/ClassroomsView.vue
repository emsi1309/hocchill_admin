<template>
  <div class="classrooms-page">
    <div class="page-header">
      <div>
        <h2 class="page-title">Lớp học</h2>
        <p class="page-subtitle">Quản lý toàn bộ lớp học trong hệ thống</p>
      </div>
      <el-button type="primary" :icon="Plus" @click="openAddDialog">Thêm lớp học</el-button>
    </div>

    <!-- Filter -->
    <el-card shadow="never" class="filter-card">
      <div class="filter-row">
        <el-input
          v-model="filters.keyword"
          placeholder="Tìm tên lớp..."
          :prefix-icon="Search"
          clearable
          style="width: 240px"
          @input="debouncedFetch"
        />
        <el-select v-model="filters.grade" placeholder="Khối" clearable style="width: 120px" @change="applyFilters">
          <el-option v-for="g in [6,7,8,9,10,11,12]" :key="g" :label="`Khối ${g}`" :value="g" />
        </el-select>
        <el-select v-model="filters.academicYear" placeholder="Năm học" clearable style="width: 150px" @change="applyFilters">
          <el-option label="2024-2025" value="2024-2025" />
          <el-option label="2025-2026" value="2025-2026" />
          <el-option label="2026-2027" value="2026-2027" />
        </el-select>
        <el-radio-group v-model="viewMode" class="view-toggle">
          <el-radio-button value="grid"><el-icon><Grid /></el-icon></el-radio-button>
          <el-radio-button value="table"><el-icon><List /></el-icon></el-radio-button>
        </el-radio-group>
        <el-button :icon="Refresh" @click="resetFilters">Đặt lại</el-button>
      </div>
    </el-card>

    <!-- Grid View -->
    <el-card v-if="viewMode === 'grid'" shadow="never" class="table-card">
      <div class="pagination-wrap pagination-wrap--top">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.size"
          :total="pagination.total"
          layout="total, prev, pager, next"
          @change="applyFilters"
        />
      </div>
      <div v-loading="loading" class="classrooms-grid classrooms-grid--inside-card">
        <el-empty v-if="!classrooms.length && !loading" description="Không có lớp học" :image-size="80" />
        <div
          v-for="cls in classrooms"
          :key="cls.id"
          class="classroom-card"
          @click="$router.push(`/classrooms/${cls.id}`)"
        >
          <div class="card-grade-badge">Khối {{ cls.grade }}</div>
          <div class="card-icon">🏫</div>
          <div class="card-name">{{ cls.name }}</div>
          <div class="card-year">{{ cls.academicYear }}</div>
          <div class="card-stats">
            <div class="card-stat">
              <el-icon><User /></el-icon>
              <span>{{ cls.studentCount ?? 0 }} HS</span>
            </div>
            <div class="card-stat">
              <el-icon><Avatar /></el-icon>
              <span>{{ cls.teacherCount ?? 0 }} GV</span>
            </div>
          </div>
          <div class="card-actions" @click.stop>
            <el-button text type="primary" size="small" :icon="Edit" @click.stop="openEditDialog(cls)">Sửa</el-button>
            <el-button text type="danger" size="small" :icon="Delete" @click.stop="handleDelete(cls)">Xóa</el-button>
          </div>
        </div>
      </div>
    </el-card>

    <!-- Table View -->
    <el-card v-else shadow="never" class="table-card">
      <div class="pagination-wrap pagination-wrap--top">
        <el-pagination v-model:current-page="pagination.page" v-model:page-size="pagination.size" :total="pagination.total" layout="total, prev, pager, next" @change="applyFilters" />
      </div>
      <el-table :data="classrooms" v-loading="loading" stripe empty-text="Không có lớp học">
        <el-table-column type="index" label="STT" width="60" align="center" />
        <el-table-column label="Tên lớp" min-width="140">
          <template #default="{ row }">
            <el-link type="primary" @click="$router.push(`/classrooms/${row.id}`)">{{ row.name }}</el-link>
          </template>
        </el-table-column>
        <el-table-column label="Khối" width="90" align="center">
          <template #default="{ row }"><el-tag size="small">Khối {{ row.grade }}</el-tag></template>
        </el-table-column>
        <el-table-column prop="academicYear" label="Năm học" width="130" />
        <el-table-column label="Sĩ số" width="100" align="center">
          <template #default="{ row }">{{ row.studentCount ?? 0 }} HS</template>
        </el-table-column>
        <el-table-column label="Giáo viên" width="100" align="center">
          <template #default="{ row }">{{ row.teacherCount ?? 0 }} GV</template>
        </el-table-column>
        <el-table-column label="Thao tác" width="180" fixed="right" align="center">
          <template #default="{ row }">
            <div class="action-cell">
              <el-button text type="primary" size="small" :icon="View" @click="$router.push(`/classrooms/${row.id}`)">Xem</el-button>
              <el-button text type="warning" size="small" :icon="Edit" @click="openEditDialog(row)">Sửa</el-button>
              <el-button text type="danger" size="small" :icon="Delete" @click="handleDelete(row)">Xóa</el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- Add/Edit Dialog -->
    <el-dialog
      v-model="showDialog"
      :title="editingClass ? 'Chỉnh sửa lớp học' : 'Thêm lớp học mới'"
      width="480px"
      destroy-on-close
    >
      <el-form :model="form" :rules="formRules" ref="formRef" label-width="120px">
        <el-form-item label="Tên lớp" prop="name">
          <el-input v-model="form.name" placeholder="VD: 10A1" />
        </el-form-item>
        <el-form-item label="Khối" prop="grade">
          <el-select v-model="form.grade" placeholder="Chọn khối" style="width:100%">
            <el-option v-for="g in [6,7,8,9,10,11,12]" :key="g" :label="`Khối ${g}`" :value="g" />
          </el-select>
        </el-form-item>
        <el-form-item label="Năm học" prop="academicYear">
          <el-select v-model="form.academicYear" placeholder="Chọn năm học" style="width:100%">
            <el-option label="2024-2025" value="2024-2025" />
            <el-option label="2025-2026" value="2025-2026" />
            <el-option label="2026-2027" value="2026-2027" />
          </el-select>
        </el-form-item>
        <el-form-item label="Mô tả">
          <el-input v-model="form.description" type="textarea" :rows="2" placeholder="Mô tả lớp học (không bắt buộc)" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showDialog = false">Hủy</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          {{ editingClass ? 'Lưu thay đổi' : 'Tạo lớp học' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Refresh, Edit, Delete, Grid, List, View } from '@element-plus/icons-vue'
import { classroomsApi } from '@/api/classrooms'
import { useDebounceFn } from '@vueuse/core'

const classrooms = ref([])
const allClassrooms = ref([])
const loading = ref(false)
const showDialog = ref(false)
const submitting = ref(false)
const editingClass = ref(null)
const viewMode = ref('grid')
const formRef = ref(null)

const filters = reactive({ keyword: '', grade: '', academicYear: '' })
const pagination = reactive({ page: 1, size: 20, total: 0 })

const form = ref({ name: '', grade: null, academicYear: '', description: '' })

const formRules = {
  name: [{ required: true, message: 'Vui lòng nhập tên lớp', trigger: 'blur' }],
  grade: [{ required: true, message: 'Vui lòng chọn khối', trigger: 'change' }],
  academicYear: [{ required: true, message: 'Vui lòng chọn năm học', trigger: 'change' }],
}

const debouncedFetch = useDebounceFn(() => {
  pagination.page = 1
  applyFilters()
}, 400)

async function fetchClassrooms() {
  loading.value = true
  try {
    const data = await classroomsApi.getClassrooms()
    allClassrooms.value = Array.isArray(data) ? data : data.content || []
    applyFilters()
  } catch {
    ElMessage.error('Không thể tải danh sách lớp học')
  } finally {
    loading.value = false
  }
}

function applyFilters() {
  const keyword = filters.keyword?.trim().toLowerCase()
  const gradeFilter = filters.grade
  const yearFilter = filters.academicYear

  const normalized = allClassrooms.value.map((cls) => {
    const gradeValue = cls.grade ?? cls.gradeLevel
    const teacherCount = Array.isArray(cls.teachers) ? cls.teachers.length : (cls.teacherCount ?? 0)
    return { ...cls, grade: gradeValue, teacherCount }
  })

  const filtered = normalized.filter((cls) => {
    const matchKeyword = !keyword || String(cls.name || '').toLowerCase().includes(keyword)
    const matchGrade = !gradeFilter || String(cls.grade || '') === String(gradeFilter)
    const matchYear = !yearFilter || cls.academicYear === yearFilter
    return matchKeyword && matchGrade && matchYear
  })

  pagination.total = filtered.length
  const start = (pagination.page - 1) * pagination.size
  classrooms.value = filtered.slice(start, start + pagination.size)
}

function resetFilters() {
  filters.keyword = ''
  filters.grade = ''
  filters.academicYear = ''
  pagination.page = 1
  applyFilters()
}

function openAddDialog() {
  editingClass.value = null
  form.value = { name: '', grade: null, academicYear: '2025-2026', description: '' }
  showDialog.value = true
}

function openEditDialog(cls) {
  editingClass.value = cls
  form.value = { name: cls.name || '', grade: cls.grade ?? cls.gradeLevel ?? null, academicYear: cls.academicYear || '', description: cls.description || '' }
  showDialog.value = true
}

async function handleSubmit() {
  try { await formRef.value.validate() } catch { return }
  submitting.value = true
  try {
    const payload = { ...form.value, gradeLevel: form.value.grade }
    delete payload.grade
    if (editingClass.value) {
      await classroomsApi.updateClassroom(editingClass.value.id, payload)
      ElMessage.success('Cập nhật lớp học thành công')
    } else {
      await classroomsApi.createClassroom(payload)
      ElMessage.success('Tạo lớp học thành công')
    }
    showDialog.value = false
    fetchClassrooms()
  } catch (err) {
    ElMessage.error(err.response?.data?.message || 'Thao tác thất bại')
  } finally {
    submitting.value = false
  }
}

async function handleDelete(cls) {
  try {
    await ElMessageBox.confirm(`Xóa lớp "${cls.name}"? Hành động này không thể hoàn tác.`, 'Xác nhận xóa', { confirmButtonText: 'Xóa', cancelButtonText: 'Hủy', type: 'danger' })
    await classroomsApi.deleteClassroom(cls.id)
    ElMessage.success('Đã xóa lớp học')
    fetchClassrooms()
  } catch { }
}

onMounted(fetchClassrooms)
</script>

<style scoped>
.classrooms-page { animation: fadeIn 0.3s ease; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; } }
.page-header { display: flex; align-items: flex-start; justify-content: space-between; margin-bottom: 20px; }
.page-title { font-size: 22px; font-weight: 700; color: #1a1d2e; margin-bottom: 4px; }
.page-subtitle { font-size: 13px; color: #909399; }
.filter-card { border-radius: 12px !important; margin-bottom: 16px; }
.filter-card :deep(.el-card__body) { padding: 16px; }
.filter-row { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; }
.view-toggle { margin-left: auto; }

.classrooms-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}
.classrooms-grid--inside-card { padding: 16px; }

.classroom-card {
  background: #fff;
  border-radius: 14px;
  padding: 20px;
  cursor: pointer;
  transition: all 0.2s;
  box-shadow: 0 2px 12px rgba(0,0,0,0.06);
  position: relative;
  overflow: hidden;
  border: 2px solid transparent;
}

.classroom-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 8px 24px rgba(0,0,0,0.1);
  border-color: #409eff;
}

.card-grade-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background: #ecf5ff;
  color: #409eff;
  font-size: 11px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 20px;
}

.card-icon { font-size: 36px; margin-bottom: 10px; }
.card-name { font-size: 20px; font-weight: 800; color: #1a1d2e; margin-bottom: 4px; }
.card-year { font-size: 12px; color: #909399; margin-bottom: 14px; }

.card-stats {
  display: flex;
  gap: 16px;
  margin-bottom: 14px;
}

.card-stat {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  color: #606266;
}

.card-actions {
  display: flex;
  gap: 4px;
  border-top: 1px solid #f0f0f0;
  padding-top: 12px;
}
.action-cell { display: flex; align-items: center; justify-content: center; gap: 6px; flex-wrap: nowrap; white-space: nowrap; }
.action-cell :deep(.el-button) { margin-left: 0 !important; padding: 2px 4px; font-size: 12px; }

.table-card { border-radius: 12px !important; }
.table-card :deep(.el-card__body) { padding: 0; }
.pagination-wrap { padding: 16px; display: flex; justify-content: flex-end; }
.pagination-wrap--top { border-bottom: 1px solid #f0f2f5; }
</style>
