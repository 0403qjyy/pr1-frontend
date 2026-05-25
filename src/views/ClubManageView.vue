<template>
  <div class="club-manage">
    <div class="page-header">
      <h2>社团管理</h2>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>
        新增社团
      </el-button>
    </div>

    <el-card>
      <el-form inline @submit.prevent>
        <el-form-item label="社团类型">
          <el-select v-model="filters.club_type" placeholder="全部" clearable>
            <el-option label="正式社团" value="formal" />
            <el-option label="兴趣小组" value="interest_group" />
          </el-select>
        </el-form-item>
        <el-form-item label="社团状态">
          <el-select v-model="filters.status" placeholder="全部" clearable>
            <el-option label="正常" value="active" />
            <el-option label="已停用" value="inactive" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键字">
          <el-input v-model="filters.keyword" placeholder="社团名称" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadClubs">搜索</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="clubs" v-loading="loading" style="width: 100%">
        <el-table-column prop="club_id" label="ID" width="80" />
        <el-table-column prop="club_name" label="社团名称" width="180" />
        <el-table-column prop="club_type" label="类型" width="120">
          <template #default="{ row }">
            <span :class="['club-type-tag', row.club_type]">
              {{ getClubTypeName(row.club_type) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column prop="teacher_name" label="指导老师" width="100" />
        <el-table-column prop="member_count" label="成员数" width="80" />
        <el-table-column prop="max_members" label="上限" width="80" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 'active' ? 'success' : 'info'" size="small">
              {{ row.status === 'active' ? '正常' : '停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button v-if="userStore.isAdmin" type="danger" link size="small" @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑社团' : '新增社团'" width="500px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="社团名称" prop="club_name">
          <el-input v-model="form.club_name" />
        </el-form-item>
        <el-form-item label="社团类型" prop="club_type">
          <el-select v-model="form.club_type" style="width: 100%">
            <el-option label="正式社团" value="formal" />
            <el-option label="兴趣小组" value="interest_group" />
          </el-select>
        </el-form-item>
        <el-form-item label="社团描述">
          <el-input v-model="form.description" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="成员上限">
          <el-input-number v-model="form.max_members" :min="1" :max="1000" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="form.status" active-value="active" inactive-value="inactive" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox, FormInstance, FormRules } from 'element-plus'
import { clubApi, type Club, type ClubCreate, type ClubUpdate } from '@/api/club'
import { useUserStore } from '@/stores/user'
import { Plus } from '@element-plus/icons-vue'

const userStore = useUserStore()

const loading = ref(false)
const clubs = ref<Club[]>([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref<FormInstance>()

const filters = reactive({
  club_type: '',
  status: '',
  keyword: ''
})

const form = reactive<ClubCreate & { status: string }>({
  club_name: '',
  club_type: '',
  description: '',
  max_members: 100,
  status: 'active'
})

const rules: FormRules = {
  club_name: [{ required: true, message: '请输入社团名称', trigger: 'blur' }],
  club_type: [{ required: true, message: '请选择社团类型', trigger: 'change' }]
}

function getClubTypeName(type: string): string {
  return type === 'formal' ? '正式社团' : '兴趣小组'
}

async function loadClubs() {
  loading.value = true
  try {
    const res = await clubApi.getClubs({
      club_type: filters.club_type || undefined,
      status: filters.status || undefined,
      keyword: filters.keyword || undefined
    })
    clubs.value = res.data
  } finally {
    loading.value = false
  }
}

function resetForm() {
  Object.assign(form, {
    club_name: '',
    club_type: '',
    description: '',
    max_members: 100,
    status: 'active'
  })
}

function handleAdd() {
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
}

function handleEdit(row: Club) {
  isEdit.value = true
  Object.assign(form, {
    club_name: row.club_name,
    club_type: row.club_type,
    description: row.description || '',
    max_members: row.max_members,
    status: row.status
  })
  dialogVisible.value = true
}

async function handleSubmit() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      if (isEdit.value) {
        const updateData: ClubUpdate = {
          club_name: form.club_name,
          club_type: form.club_type,
          description: form.description || undefined,
          max_members: form.max_members,
          status: form.status
        }
        await clubApi.updateClub(clubs.value.find(c => c.club_name === form.club_name)?.club_id || 0, updateData)
        ElMessage.success('更新成功')
      } else {
        await clubApi.createClub(form)
        ElMessage.success('创建成功')
      }
      dialogVisible.value = false
      loadClubs()
    } finally {
      submitting.value = false
    }
  })
}

async function handleDelete(row: Club) {
  try {
    await ElMessageBox.confirm('确定要删除该社团吗？', '提示', { type: 'warning' })
    await clubApi.deleteClub(row.club_id)
    ElMessage.success('删除成功')
    loadClubs()
  } catch {
    // Cancelled
  }
}

onMounted(() => {
  loadClubs()
})
</script>

<style scoped>
.club-manage {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-header h2 {
  font-size: 18px;
  font-weight: 600;
}
</style>
