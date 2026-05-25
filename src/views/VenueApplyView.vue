<template>
  <div class="venue-apply">
    <div class="page-header">
      <h2>场地申请</h2>
      <el-button @click="$router.back()">返回</el-button>
    </div>

    <el-card>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="关联活动" prop="activity_id">
          <el-select v-model="form.activity_id" placeholder="请选择活动" style="width: 100%" clearable>
            <el-option v-for="act in activities" :key="act.activity_id" :label="act.activity_title" :value="act.activity_id" />
          </el-select>
        </el-form-item>
        <el-form-item label="使用用途" prop="purpose">
          <el-input v-model="form.purpose" placeholder="请输入使用用途" />
        </el-form-item>
        <el-form-item label="场地位置" prop="location">
          <el-input v-model="form.location" placeholder="请输入场地位置" />
        </el-form-item>
        <el-form-item label="使用日期" prop="usage_date">
          <el-date-picker v-model="form.usage_date" type="date" value-format="YYYY-MM-DD" style="width: 100%" />
        </el-form-item>
        <el-form-item label="开始时间" prop="start_time">
          <el-time-select v-model="form.start_time" start="08:00" step="00:30" end="22:00" style="width: 100%" />
        </el-form-item>
        <el-form-item label="结束时间" prop="end_time">
          <el-time-select v-model="form.end_time" start="08:00" step="00:30" end="22:00" style="width: 100%" />
        </el-form-item>

        <el-divider>现场负责人</el-divider>

        <el-table :data="form.onsite_leaders" style="width: 100%">
          <el-table-column label="姓名" width="200">
            <template #default="{ row }">
              <el-input v-model="row.leader_name" placeholder="负责人姓名" />
            </template>
          </el-table-column>
          <el-table-column label="电话" width="200">
            <template #default="{ row }">
              <el-input v-model="row.leader_phone" placeholder="联系电话" />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80">
            <template #default="{ $index }">
              <el-button type="danger" link size="small" @click="removeLeader($index)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-button type="primary" link style="margin-top: 12px" @click="addLeader">+ 添加负责人</el-button>

        <el-divider>器材需求</el-divider>

        <el-table :data="form.equipment_items" style="width: 100%">
          <el-table-column label="器材名称" width="200">
            <template #default="{ row }">
              <el-input v-model="row.equipment_name" placeholder="器材名称" />
            </template>
          </el-table-column>
          <el-table-column label="数量" width="150">
            <template #default="{ row }">
              <el-input-number v-model="row.quantity" :min="1" />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80">
            <template #default="{ $index }">
              <el-button type="danger" link size="small" @click="removeEquipment($index)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-button type="primary" link style="margin-top: 12px" @click="addEquipment">+ 添加器材</el-button>

        <el-form-item style="margin-top: 24px">
          <el-button type="primary" @click="handleSubmit" :loading="submitting">提交申请</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, FormInstance, FormRules } from 'element-plus'
import { venueApi } from '@/api/venue'
import { activityApi } from '@/api/activity'

const router = useRouter()
const formRef = ref<FormInstance>()
const submitting = ref(false)
const activities = ref<any[]>([])

const form = reactive({
  activity_id: null as number | null,
  purpose: '',
  location: '',
  usage_date: '',
  start_time: '',
  end_time: '',
  onsite_leaders: [] as any[],
  equipment_items: [] as any[]
})

const rules: FormRules = {
  purpose: [{ required: true, message: '请输入使用用途', trigger: 'blur' }],
  location: [{ required: true, message: '请输入场地位置', trigger: 'blur' }],
  usage_date: [{ required: true, message: '请选择使用日期', trigger: 'change' }],
  start_time: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  end_time: [{ required: true, message: '请选择结束时间', trigger: 'change' }]
}

function addLeader() {
  form.onsite_leaders.push({ leader_name: '', leader_phone: '' })
}

function removeLeader(index: number) {
  form.onsite_leaders.splice(index, 1)
}

function addEquipment() {
  form.equipment_items.push({ equipment_name: '', quantity: 1 })
}

function removeEquipment(index: number) {
  form.equipment_items.splice(index, 1)
}

async function handleSubmit() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      const res = await venueApi.createVenue(form)
      await venueApi.submitVenue(res.data.reservation_id)
      ElMessage.success('提交成功')
      router.push('/venues')
    } catch {
      ElMessage.error('提交失败')
    } finally {
      submitting.value = false
    }
  })
}

async function loadActivities() {
  try {
    // 只获取已通过的活动用于场地申请
    const res = await activityApi.getMyActivities('approved')
    activities.value = res.data
  } catch (error) {
    console.error('Failed to load activities:', error)
  }
}

onMounted(() => {
  loadActivities()
})
</script>

<style scoped>
.venue-apply {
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
