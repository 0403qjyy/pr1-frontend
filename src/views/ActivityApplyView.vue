<template>
  <div class="activity-apply">
    <div class="page-header">
      <h2>活动申请</h2>
      <el-button @click="$router.back()">返回</el-button>
    </div>

    <el-card>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="所属社团" prop="club_id">
          <!-- admin 和 social_work_member 可以选择社团 -->
          <el-select
            v-if="canSelectClub"
            v-model="form.club_id"
            placeholder="请选择社团"
            style="width: 100%"
          >
            <el-option v-for="club in clubs" :key="club.club_id" :label="club.club_name" :value="club.club_id" />
          </el-select>
          <!-- leader 角色自动显示所属社团 -->
          <div v-else-if="userStore.myClubs.length > 0" class="auto-club-display">
            <el-tag type="success">{{ userStore.myClubs[0].club_name }}</el-tag>
            <span class="club-hint">（您是此社团的负责人）</span>
          </div>
        </el-form-item>
        <el-form-item label="活动名称" prop="activity_title">
          <el-input v-model="form.activity_title" placeholder="请输入活动名称" />
        </el-form-item>
        <el-form-item label="活动日期" prop="activity_date">
          <el-date-picker v-model="form.activity_date" type="date" value-format="YYYY-MM-DD" :disabled-date="disabledDate" style="width: 100%" />
        </el-form-item>
        <el-form-item label="活动地点">
          <el-input v-model="form.location" placeholder="请输入活动地点" />
        </el-form-item>
        <el-form-item label="预计人数">
          <el-input-number v-model="form.expected_participants" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="活动内容">
          <el-input v-model="form.activity_content" type="textarea" :rows="4" placeholder="请输入活动内容描述" />
        </el-form-item>

        <el-divider>预算明细</el-divider>

        <div class="budget-items">
          <el-table :data="form.budget_items" style="width: 100%">
            <el-table-column label="项目名称" width="200">
              <template #default="{ row, $index }">
                <el-input v-model="row.item_name" placeholder="项目名称" />
              </template>
            </el-table-column>
            <el-table-column label="单价" width="150">
              <template #default="{ row }">
                <el-input-number v-model="row.unit_price" :min="0" :precision="2" />
              </template>
            </el-table-column>
            <el-table-column label="数量" width="120">
              <template #default="{ row }">
                <el-input-number v-model="row.quantity" :min="1" />
              </template>
            </el-table-column>
            <el-table-column label="金额" width="120">
              <template #default="{ row }">
                ¥{{ (row.unit_price * row.quantity).toFixed(2) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80">
              <template #default="{ $index }">
                <el-button type="danger" link size="small" @click="removeBudgetItem($index)">
                  删除
                </el-button>
              </template>
            </el-table-column>
          </el-table>
          <el-button type="primary" link style="margin-top: 12px" @click="addBudgetItem">
            + 添加预算项
          </el-button>
          <div class="total-budget">
            总预算: <span>¥{{ totalBudget.toFixed(2) }}</span>
          </div>
        </div>

        <el-form-item style="margin-top: 24px">
          <el-button type="primary" @click="handleSave" :loading="saving">保存草稿</el-button>
          <el-button type="success" @click="handleSubmit" :loading="submitting">提交审批</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, FormInstance, FormRules } from 'element-plus'
import { activityApi, type BudgetItemCreate } from '@/api/activity'
import { clubApi } from '@/api/club'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()
const formRef = ref<FormInstance>()
const saving = ref(false)
const submitting = ref(false)
const clubs = ref<any[]>([])

const form = reactive({
  club_id: null as number | null,
  activity_title: '',
  activity_date: '',
  location: '',
  expected_participants: 0,
  activity_content: '',
  budget_items: [] as BudgetItemCreate[]
})

const rules: FormRules = {
  club_id: [{ required: true, message: '请选择社团', trigger: 'change' }],
  activity_title: [{ required: true, message: '请输入活动名称', trigger: 'blur' }],
  activity_date: [{ required: true, message: '请选择活动日期', trigger: 'change' }]
}

// 判断是否可以选择社团（admin 和 social_work_member 可以选择）
const canSelectClub = computed(() => {
  return userStore.isAdmin || userStore.userInfo?.role === 'social_work_member'
})

function disabledDate(time: Date) {
  return time.getTime() < Date.now() - 8.64e7
}

const totalBudget = computed(() => {
  return form.budget_items.reduce((sum, item) => {
    return sum + item.unit_price * item.quantity
  }, 0)
})

function addBudgetItem() {
  form.budget_items.push({
    item_name: '',
    unit_price: 0,
    quantity: 1,
    description: ''
  })
}

function removeBudgetItem(index: number) {
  form.budget_items.splice(index, 1)
}

async function handleSave() {
  saving.value = true
  try {
    await activityApi.createActivity({
      ...form,
      total_budget: totalBudget.value
    })
    ElMessage.success('保存成功')
    router.push('/activities')
  } catch {
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}

async function handleSubmit() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      const res = await activityApi.createActivity({
        ...form,
        total_budget: totalBudget.value
      })
      await activityApi.submitActivity(res.data.activity_id)
      ElMessage.success('提交成功')
      router.push('/activities')
    } catch {
      ElMessage.error('提交失败')
    } finally {
      submitting.value = false
    }
  })
}

async function loadClubs() {
  try {
    const res = await clubApi.getClubs({ status: 'active' })
    clubs.value = res.data
  } catch (error) {
    console.error('Failed to load clubs:', error)
  }
}

// 监听 leader 的社团变化，自动填充
watch(() => userStore.myClubs, (newClubs) => {
  if (newClubs.length > 0 && !canSelectClub.value) {
    form.club_id = newClubs[0].club_id
  }
}, { immediate: true })

onMounted(async () => {
  await loadClubs()
  // 如果是 leader 且有社团，自动设置
  if (userStore.myClubs.length > 0 && !canSelectClub.value) {
    form.club_id = userStore.myClubs[0].club_id
  }
  addBudgetItem()
})
</script>

<style scoped>
.activity-apply {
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

.budget-items {
  padding: 0 20px;
}

.total-budget {
  text-align: right;
  margin-top: 16px;
  font-size: 16px;
  color: #666;
}

.total-budget span {
  font-size: 20px;
  font-weight: 600;
  color: #409eff;
}

.auto-club-display {
  display: flex;
  align-items: center;
  gap: 12px;
}

.club-hint {
  color: #909399;
  font-size: 14px;
}
</style>
