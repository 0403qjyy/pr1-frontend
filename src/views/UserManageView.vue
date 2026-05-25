<template>
  <div class="user-manage">
    <div class="page-header">
      <h2>用户管理</h2>
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>
        新增用户
      </el-button>
    </div>

    <el-card>
      <el-form inline @submit.prevent>
        <el-form-item label="角色筛选">
          <el-select v-model="filters.role" placeholder="全部" clearable>
            <el-option label="系统管理员" value="admin" />
            <el-option label="社工部成员" value="social_work_member" />
            <el-option label="社工部老师" value="social_work_teacher" />
            <el-option label="指导老师" value="teacher" />
            <el-option label="社团负责人" value="club_leader" />
            <el-option label="社团成员" value="club_member" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键字">
          <el-input v-model="filters.keyword" placeholder="姓名/用户名" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadUsers">搜索</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="users" v-loading="loading" style="width: 100%">
        <el-table-column prop="user_id" label="ID" width="80" />
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="name" label="姓名" width="120" />
        <el-table-column prop="role" label="角色" width="120">
          <template #default="{ row }">
            <el-tag :type="getRoleTagType(row.role)">
              {{ getRoleName(row.role) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="phone" label="电话" width="130" />
        <el-table-column prop="email" label="邮箱" width="180" />
        <el-table-column prop="created_at" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatDate(row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑用户' : '新增用户'" width="500px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" :disabled="isEdit" />
        </el-form-item>
        <el-form-item v-if="!isEdit" label="密码" prop="password">
          <el-input v-model="form.password" type="password" show-password />
        </el-form-item>
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="角色" prop="role">
          <el-select v-model="form.role" style="width: 100%">
            <el-option label="系统管理员" value="admin" />
            <el-option label="社工部成员" value="social_work_member" />
            <el-option label="社工部老师" value="social_work_teacher" />
            <el-option label="指导老师" value="teacher" />
            <el-option label="社团负责人" value="club_leader" />
            <el-option label="社团成员" value="club_member" />
          </el-select>
        </el-form-item>
        <el-form-item label="电话">
          <el-input v-model="form.phone" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" />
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
import { userApi, type User, type UserCreate, type UserUpdate } from '@/api/user'
import { Plus } from '@element-plus/icons-vue'

const loading = ref(false)
const users = ref<User[]>([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref<FormInstance>()

const filters = reactive({
  role: '',
  keyword: ''
})

const form = reactive<UserCreate & { password: string }>({
  username: '',
  password: '',
  name: '',
  role: '',
  phone: '',
  email: ''
})

const rules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }]
}

function getRoleName(role: string): string {
  const map: Record<string, string> = {
    admin: '系统管理员',
    social_work_member: '社工部成员',
    social_work_teacher: '社工部老师',
    teacher: '指导老师',
    club_leader: '社团负责人',
    club_member: '社团成员'
  }
  return map[role] || role
}

function getRoleTagType(role: string): string {
  const map: Record<string, string> = {
    admin: 'danger',
    social_work_member: 'warning',
    social_work_teacher: 'warning',
    teacher: 'success',
    club_leader: 'primary',
    club_member: 'info'
  }
  return map[role] || 'info'
}

function formatDate(date: string | undefined): string {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

async function loadUsers() {
  loading.value = true
  try {
    const res = await userApi.getUsers({
      role: filters.role || undefined,
      keyword: filters.keyword || undefined
    })
    users.value = res.data
  } finally {
    loading.value = false
  }
}

function resetForm() {
  Object.assign(form, {
    username: '',
    password: '',
    name: '',
    role: '',
    phone: '',
    email: ''
  })
}

function handleAdd() {
  isEdit.value = false
  resetForm()
  dialogVisible.value = true
}

function handleEdit(row: User) {
  isEdit.value = true
  Object.assign(form, {
    username: row.username,
    password: '',
    name: row.name,
    role: row.role,
    phone: row.phone || '',
    email: row.email || ''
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
        const currentUser = users.value.find(u => u.username === form.username)
        if (currentUser) {
          const updateData: UserUpdate = {
            name: form.name,
            role: form.role,
            phone: form.phone || undefined,
            email: form.email || undefined
          }
          await userApi.updateUser(currentUser.user_id, updateData)
          ElMessage.success('更新成功')
        }
      } else {
        await userApi.createUser(form)
        ElMessage.success('创建成功')
      }
      dialogVisible.value = false
      loadUsers()
    } finally {
      submitting.value = false
    }
  })
}

async function handleDelete(row: User) {
  try {
    await ElMessageBox.confirm('确定要删除该用户吗？', '提示', {
      type: 'warning'
    })
    await userApi.deleteUser(row.user_id)
    ElMessage.success('删除成功')
    loadUsers()
  } catch {
    // Cancelled
  }
}

onMounted(() => {
  loadUsers()
})
</script>

<style scoped>
.user-manage {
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
