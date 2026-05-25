<template>
  <div class="reimbursement-apply">
    <div class="page-header">
      <h2>报销申请</h2>
      <el-button @click="$router.back()">返回</el-button>
    </div>

    <el-card>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="关联活动" prop="activity_id">
          <el-select v-model="form.activity_id" placeholder="请选择活动" style="width: 100%">
            <el-option v-for="act in activities" :key="act.activity_id" :label="act.activity_title" :value="act.activity_id" />
          </el-select>
        </el-form-item>
        <el-form-item label="收款人姓名" prop="payee_name">
          <el-input v-model="form.payee_name" placeholder="请输入收款人姓名" />
        </el-form-item>
        <el-form-item label="开户行">
          <el-input v-model="form.payee_bank" placeholder="请输入开户行" />
        </el-form-item>
        <el-form-item label="银行账号">
          <el-input v-model="form.payee_account" placeholder="请输入银行账号" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remarks" type="textarea" :rows="2" placeholder="备注信息" />
        </el-form-item>

        <el-divider>报销明细</el-divider>

        <el-table :data="form.items" style="width: 100%">
          <el-table-column label="费用类别" width="150">
            <template #default="{ row }">
              <el-select v-model="row.category" placeholder="类别">
                <el-option label="交通费" value="交通费" />
                <el-option label="餐饮费" value="餐饮费" />
                <el-option label="器材费" value="器材费" />
                <el-option label="场地费" value="场地费" />
                <el-option label="其他" value="其他" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="金额" width="150">
            <template #default="{ row }">
              <el-input-number v-model="row.amount" :min="0" :precision="2" />
            </template>
          </el-table-column>
          <el-table-column label="说明">
            <template #default="{ row }">
              <el-input v-model="row.description" placeholder="费用说明" />
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80">
            <template #default="{ $index }">
              <el-button type="danger" link size="small" @click="removeItem($index)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <el-button type="primary" link style="margin-top: 12px" @click="addItem">+ 添加报销项</el-button>

        <div class="total-amount">
          报销总额: <span>¥{{ totalAmount.toFixed(2) }}</span>
        </div>

        <el-form-item style="margin-top: 24px">
          <el-button type="primary" @click="handleSubmit" :loading="submitting">提交申请</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, FormInstance, FormRules } from 'element-plus'
import { reimbursementApi } from '@/api/reimbursement'
import { activityApi } from '@/api/activity'

const router = useRouter()
const formRef = ref<FormInstance>()
const submitting = ref(false)
const activities = ref<any[]>([])

const form = reactive({
  activity_id: null as number | null,
  payee_name: '',
  payee_bank: '',
  payee_account: '',
  remarks: '',
  items: [] as any[]
})

const rules: FormRules = {
  activity_id: [{ required: true, message: '请选择活动', trigger: 'change' }],
  payee_name: [{ required: true, message: '请输入收款人姓名', trigger: 'blur' }]
}

const totalAmount = computed(() => {
  return form.items.reduce((sum, item) => sum + (item.amount || 0), 0)
})

function addItem() {
  form.items.push({ category: '其他', amount: 0, description: '', receipt_no: '' })
}

function removeItem(index: number) {
  form.items.splice(index, 1)
}

async function handleSubmit() {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      const res = await reimbursementApi.createReimbursement(form)
      await reimbursementApi.submitReimbursement(res.data.reimbursement_id)
      ElMessage.success('提交成功')
      router.push('/reimbursements')
    } catch {
      ElMessage.error('提交失败')
    } finally {
      submitting.value = false
    }
  })
}

async function loadActivities() {
  try {
    // 只获取已通过的活动用于报销申请
    const res = await activityApi.getMyActivities('approved')
    activities.value = res.data
  } catch (error) {
    console.error('Failed to load activities:', error)
  }
}

onMounted(() => {
  loadActivities()
  addItem()
})
</script>

<style scoped>
.reimbursement-apply {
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

.total-amount {
  text-align: right;
  margin-top: 16px;
  font-size: 16px;
  color: #666;
}

.total-amount span {
  font-size: 20px;
  font-weight: 600;
  color: #f56c6c;
}
</style>
