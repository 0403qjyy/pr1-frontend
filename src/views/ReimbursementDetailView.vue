<template>
  <div class="reimbursement-detail">
    <div class="page-header">
      <h2>报销详情</h2>
      <el-button @click="$router.back()">返回</el-button>
    </div>

    <el-card v-loading="loading">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="收款人">{{ reimbursement.payee_name }}</el-descriptions-item>
        <el-descriptions-item label="关联活动">{{ reimbursement.activity_title || '-' }}</el-descriptions-item>
        <el-descriptions-item label="开户行">{{ reimbursement.payee_bank || '-' }}</el-descriptions-item>
        <el-descriptions-item label="银行账号">{{ reimbursement.payee_account || '-' }}</el-descriptions-item>
        <el-descriptions-item label="总金额">
          <span style="color: #f56c6c; font-weight: 600">¥{{ reimbursement.total_amount }}</span>
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <span :class="['status-tag', reimbursement.current_status]">
            {{ getStatusText(reimbursement.current_status) }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item v-if="reimbursement.current_status === 'rejected'" label="操作">
          <el-button type="warning" size="small" @click="handleResubmit">重新提交</el-button>
        </el-descriptions-item>
        <el-descriptions-item label="备注">{{ reimbursement.remarks || '-' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatDate(reimbursement.created_at) }}</el-descriptions-item>
      </el-descriptions>

      <el-divider>报销明细</el-divider>

      <el-table :data="reimbursement.items" style="width: 100%">
        <el-table-column prop="category" label="类别" width="150" />
        <el-table-column prop="description" label="说明" />
        <el-table-column prop="amount" label="金额" width="120">
          <template #default="{ row }">¥{{ row.amount }}</template>
        </el-table-column>
        <el-table-column prop="receipt_no" label="票据号" width="150" />
      </el-table>

      <el-divider>审批记录</el-divider>

      <el-table :data="approvalHistory" v-loading="approvalLoading">
        <el-table-column prop="step_name" label="审批步骤" width="150" />
        <el-table-column prop="approval_result" label="结果" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.approval_result === 'approved'" type="success">通过</el-tag>
            <el-tag v-else-if="row.approval_result === 'rejected'" type="danger">拒绝</el-tag>
            <el-tag v-else type="warning">待审批</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="comments" label="审批意见" />
        <el-table-column prop="action_date" label="审批时间" width="180">
          <template #default="{ row }">{{ formatDate(row.action_date) }}</template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { reimbursementApi } from '@/api/reimbursement'
import { approvalApi } from '@/api/approval'

const route = useRoute()
const loading = ref(false)
const approvalLoading = ref(false)
const reimbursement = ref<any>({
  payee_name: '',
  activity_title: '',
  payee_bank: '',
  payee_account: '',
  total_amount: 0,
  current_status: '',
  remarks: '',
  items: [],
  created_at: ''
})
const approvalHistory = ref<any[]>([])

function getStatusText(status: string): string {
  const map: Record<string, string> = {
    draft: '草稿',
    pending: '待审批',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return map[status] || status
}

function formatDate(date: string | undefined): string {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

async function loadReimbursement() {
  loading.value = true
  try {
    const res = await reimbursementApi.getReimbursement(Number(route.params.id))
    reimbursement.value = res.data
    await loadApprovalHistory()
  } finally {
    loading.value = false
  }
}

async function loadApprovalHistory() {
  approvalLoading.value = true
  try {
    const res = await approvalApi.getApprovalHistory('reimbursement', Number(route.params.id))
    approvalHistory.value = res.data
  } finally {
    approvalLoading.value = false
  }
}

async function handleResubmit() {
  try {
    await reimbursementApi.submitReimbursement(reimbursement.value.reimbursement_id)
    ElMessage.success('重新提交成功')
    loadReimbursement()
  } catch {
    ElMessage.error('提交失败')
  }
}

onMounted(() => {
  loadReimbursement()
})
</script>

<style scoped>
.reimbursement-detail {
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
