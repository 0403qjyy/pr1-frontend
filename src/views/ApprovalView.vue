<template>
  <div class="approval-view">
    <div class="page-header">
      <h2>审批工作台</h2>
    </div>

    <el-card>
      <el-tabs v-model="activeTab">
        <el-tab-pane label="待审批" name="pending">
          <el-table :data="pendingApprovals" v-loading="loading" style="width: 100%">
            <el-table-column prop="application_type" label="类型" width="100">
              <template #default="{ row }">
                <el-tag>{{ getTypeName(row.application_type) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="application_title" label="申请标题" min-width="200" />
            <el-table-column prop="step_name" label="当前步骤" width="150" />
            <el-table-column prop="created_at" label="申请时间" width="180">
              <template #default="{ row }">
                {{ formatDate(row.created_at) }}
              </template>
            </el-table-column>
            <el-table-column label="操作" width="280" fixed="right">
              <template #default="{ row }">
                <el-button type="primary" size="small" @click="handleViewDetail(row)">查看详情</el-button>
                <el-button type="success" size="small" @click="handleApprove(row)">批准</el-button>
                <el-button type="danger" size="small" @click="handleReject(row)">拒绝</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="已处理" name="processed">
          <el-table :data="processedApprovals" v-loading="processingLoading" style="width: 100%">
            <el-table-column prop="application_type" label="类型" width="100">
              <template #default="{ row }">
                <el-tag>{{ getTypeName(row.application_type) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="application_title" label="申请标题" min-width="200" />
            <el-table-column prop="step_name" label="审批步骤" width="150" />
            <el-table-column prop="approval_result" label="结果" width="100">
              <template #default="{ row }">
                <el-tag :type="row.approval_result === 'approved' ? 'success' : 'danger'">
                  {{ row.approval_result === 'approved' ? '已批准' : '已拒绝' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="action_date" label="处理时间" width="180">
              <template #default="{ row }">
                {{ formatDate(row.action_date) }}
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-dialog v-model="dialogVisible" :title="dialogAction === 'approve' ? '批准申请' : '拒绝申请'" width="400px">
      <el-form ref="approvalFormRef" :model="approvalForm" :rules="approvalRules">
        <el-form-item label="审批意见" prop="comments">
          <el-input v-model="approvalForm.comments" type="textarea" :rows="3" placeholder="请输入审批意见" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button :type="dialogAction === 'approve' ? 'success' : 'danger'" @click="submitAction" :loading="submitting">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch } from 'vue'
import { ElMessage, FormInstance, FormRules } from 'element-plus'
import { approvalApi, type PendingApproval } from '@/api/approval'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()
const loading = ref(false)
const processingLoading = ref(false)
const activeTab = ref('pending')
const pendingApprovals = ref<PendingApproval[]>([])
const processedApprovals = ref<any[]>([])
const dialogVisible = ref(false)
const dialogAction = ref<'approve' | 'reject'>('approve')
const approvalFormRef = ref<FormInstance>()
const approvalForm = reactive({ comments: '' })
const approvalRules: FormRules = {}
const currentItem = ref<PendingApproval | null>(null)
const submitting = ref(false)

function getTypeName(type: string): string {
  const map: Record<string, string> = {
    activity: '活动申请',
    venue: '场地预约',
    reimbursement: '报销申请'
  }
  return map[type] || type
}

function formatDate(date: string | undefined): string {
  if (!date) return '-'
  return new Date(date).toLocaleString('zh-CN')
}

async function loadPendingApprovals() {
  loading.value = true
  try {
    const res = await approvalApi.getPendingApprovals()
    pendingApprovals.value = res.data
  } finally {
    loading.value = false
  }
}

async function loadProcessedApprovals() {
  processingLoading.value = true
  try {
    const res = await approvalApi.getProcessedApprovals()
    processedApprovals.value = res.data
  } finally {
    processingLoading.value = false
  }
}

// 切换标签页时加载数据
watch(activeTab, (newTab) => {
  if (newTab === 'processed') {
    loadProcessedApprovals()
  }
})

function handleApprove(item: PendingApproval) {
  dialogAction.value = 'approve'
  currentItem.value = item
  approvalForm.comments = ''
  dialogVisible.value = true
}

function handleReject(item: PendingApproval) {
  dialogAction.value = 'reject'
  currentItem.value = item
  approvalForm.comments = ''
  dialogVisible.value = true
}

function handleViewDetail(item: PendingApproval) {
  // 根据类型跳转到详情页
  if (item.application_type === 'activity') {
    window.location.href = `/activities/${item.application_id}`
  } else if (item.application_type === 'venue') {
    window.location.href = `/venues/${item.application_id}`
  } else if (item.application_type === 'reimbursement') {
    window.location.href = `/reimbursements/${item.application_id}`
  }
}

async function submitAction() {
  if (!currentItem.value || !approvalFormRef.value) return

  await approvalFormRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      if (dialogAction.value === 'approve') {
        await approvalApi.approve(currentItem.value.flow_id, approvalForm.comments)
        ElMessage.success('已批准')
      } else {
        await approvalApi.reject(currentItem.value.flow_id, approvalForm.comments)
        ElMessage.success('已拒绝')
      }
      dialogVisible.value = false
      loadPendingApprovals()
      if (activeTab.value === 'processed') {
        loadProcessedApprovals()
      }
    } finally {
      submitting.value = false
    }
  })
}

import { onMounted } from 'vue'
onMounted(() => {
  loadPendingApprovals()
})
</script>

<style scoped>
.approval-view {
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
