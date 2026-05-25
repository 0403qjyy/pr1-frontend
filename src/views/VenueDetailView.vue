<template>
  <div class="venue-detail">
    <div class="page-header">
      <h2>场地详情</h2>
      <el-button @click="$router.back()">返回</el-button>
    </div>

    <el-card v-loading="loading">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="关联活动">{{ venue.activity_title }}</el-descriptions-item>
        <el-descriptions-item label="用途">{{ venue.purpose }}</el-descriptions-item>
        <el-descriptions-item label="场地位置">{{ venue.location }}</el-descriptions-item>
        <el-descriptions-item label="使用日期">{{ venue.usage_date }}</el-descriptions-item>
        <el-descriptions-item label="使用时间">{{ venue.start_time }} - {{ venue.end_time }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <span :class="['status-tag', venue.current_status]">
            {{ getStatusText(venue.current_status) }}
          </span>
        </el-descriptions-item>
        <el-descriptions-item v-if="venue.current_status === 'rejected'" label="操作">
          <el-button type="warning" size="small" @click="handleResubmit">重新提交</el-button>
        </el-descriptions-item>
      </el-descriptions>

      <el-divider>现场负责人</el-divider>
      <el-table :data="venue.onsite_leaders" style="width: 100%">
        <el-table-column prop="leader_name" label="姓名" />
        <el-table-column prop="leader_phone" label="电话" />
      </el-table>

      <el-divider>器材需求</el-divider>
      <el-table :data="venue.equipment_items" style="width: 100%">
        <el-table-column prop="equipment_name" label="器材名称" />
        <el-table-column prop="quantity" label="数量" />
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
import { venueApi } from '@/api/venue'
import { approvalApi } from '@/api/approval'

const route = useRoute()
const loading = ref(false)
const approvalLoading = ref(false)
const venue = ref<any>({
  purpose: '',
  location: '',
  usage_date: '',
  start_time: '',
  end_time: '',
  current_status: '',
  onsite_leaders: [],
  equipment_items: []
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

async function loadVenue() {
  loading.value = true
  try {
    const res = await venueApi.getVenue(Number(route.params.id))
    venue.value = res.data
    await loadApprovalHistory()
  } finally {
    loading.value = false
  }
}

async function loadApprovalHistory() {
  approvalLoading.value = true
  try {
    const res = await approvalApi.getApprovalHistory('venue', Number(route.params.id))
    approvalHistory.value = res.data
  } finally {
    approvalLoading.value = false
  }
}

async function handleResubmit() {
  try {
    await venueApi.submitVenue(venue.value.reservation_id)
    ElMessage.success('重新提交成功')
    loadVenue()
  } catch {
    ElMessage.error('提交失败')
  }
}

onMounted(() => {
  loadVenue()
})
</script>

<style scoped>
.venue-detail {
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
