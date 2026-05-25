<template>
  <div class="activity-detail">
    <div class="page-header">
      <h2>活动详情</h2>
      <el-button @click="$router.back()">返回</el-button>
    </div>

    <el-card v-loading="loading">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="活动名称">{{ activity.activity_title }}</el-descriptions-item>
        <el-descriptions-item label="所属社团">{{ activity.club_name }}</el-descriptions-item>
        <el-descriptions-item label="活动日期">{{ activity.activity_date }}</el-descriptions-item>
        <el-descriptions-item label="活动地点">{{ activity.location }}</el-descriptions-item>
        <el-descriptions-item label="预计人数">{{ activity.expected_participants }}</el-descriptions-item>
        <el-descriptions-item label="总预算">¥{{ activity.total_budget }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <span :class="['status-tag', activity.current_status]">
            {{ getStatusText(activity.current_status) }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item v-if="activity.current_status === 'rejected'" label="操作">
          <el-button type="warning" size="small" @click="handleResubmit">重新提交</el-button>
        </el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ formatDate(activity.created_at) }}</el-descriptions-item>
        <el-descriptions-item label="活动内容" :span="2">{{ activity.activity_content }}</el-descriptions-item>
      </el-descriptions>

      <el-divider>预算明细</el-divider>

      <el-table :data="activity.budget_items" style="width: 100%">
        <el-table-column prop="item_name" label="项目名称" />
        <el-table-column prop="unit_price" label="单价" width="120">
          <template #default="{ row }">¥{{ row.unit_price }}</template>
        </el-table-column>
        <el-table-column prop="quantity" label="数量" width="100" />
        <el-table-column prop="total_amount" label="金额" width="120">
          <template #default="{ row }">¥{{ row.total_amount }}</template>
        </el-table-column>
        <el-table-column prop="description" label="说明" />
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
import { activityApi } from '@/api/activity'
import { approvalApi } from '@/api/approval'

const route = useRoute()
const loading = ref(false)
const approvalLoading = ref(false)
const activity = ref<any>({
  activity_title: '',
  club_name: '',
  activity_date: '',
  location: '',
  expected_participants: 0,
  total_budget: 0,
  current_status: '',
  activity_content: '',
  budget_items: [],
  created_at: ''
})
const approvalHistory = ref<any[]>([])

function getStatusText(status: string): string {
  const map: Record<string, string> = {
    draft: '草稿',
    pending: '待审批',
    approved: '已通过',
    rejected: '已拒绝',
    completed: '已完成'
  }
  return map[status] || status
}

function formatDate(date: string | undefined): string {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

async function loadActivity() {
  loading.value = true
  try {
    const res = await activityApi.getActivity(Number(route.params.id))
    activity.value = res.data
    await loadApprovalHistory()
  } finally {
    loading.value = false
  }
}

async function loadApprovalHistory() {
  approvalLoading.value = true
  try {
    const res = await approvalApi.getApprovalHistory('activity', Number(route.params.id))
    approvalHistory.value = res.data
  } finally {
    approvalLoading.value = false
  }
}

async function handleResubmit() {
  try {
    await activityApi.submitActivity(activity.value.activity_id)
    ElMessage.success('重新提交成功')
    loadActivity()
  } catch {
    ElMessage.error('提交失败')
  }
}

onMounted(() => {
  loadActivity()
})
</script>

<style scoped>
.activity-detail {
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
