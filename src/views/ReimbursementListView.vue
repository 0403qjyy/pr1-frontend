<template>
  <div class="reimbursement-list">
    <div class="page-header">
      <h2>报销管理</h2>
      <el-button v-if="userStore.isClubLeader || userStore.isAdmin" type="primary" @click="$router.push('/reimbursements/apply')">
        <el-icon><Plus /></el-icon>
        报销申请
      </el-button>
    </div>

    <el-card>
      <el-form inline @submit.prevent>
        <el-form-item label="状态">
          <el-select v-model="filters.status" placeholder="全部" clearable>
            <el-option label="草稿" value="draft" />
            <el-option label="待审批" value="pending" />
            <el-option label="已通过" value="approved" />
            <el-option label="已拒绝" value="rejected" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键字">
          <el-input v-model="filters.keyword" placeholder="收款人姓名" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadReimbursements">搜索</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="reimbursements" v-loading="loading" style="width: 100%">
        <el-table-column prop="reimbursement_id" label="ID" width="80" />
        <el-table-column prop="activity_title" label="关联活动" min-width="200" />
        <el-table-column prop="payee_name" label="收款人" width="120" />
        <el-table-column prop="payee_bank" label="开户行" width="150" />
        <el-table-column prop="total_amount" label="报销金额" width="120">
          <template #default="{ row }">
            <span style="color: #f56c6c; font-weight: 600">¥{{ row.total_amount }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="current_status" label="状态" width="100">
          <template #default="{ row }">
            <span :class="['status-tag', row.current_status]">
              {{ getStatusText(row.current_status) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" link @click="$router.push(`/reimbursements/${row.reimbursement_id}`)">查看详情</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { reimbursementApi, type Reimbursement } from '@/api/reimbursement'
import { useUserStore } from '@/stores/user'
import { Plus } from '@element-plus/icons-vue'

const userStore = useUserStore()
const loading = ref(false)
const reimbursements = ref<Reimbursement[]>([])

const filters = reactive({
  status: '',
  keyword: ''
})

function getStatusText(status: string): string {
  const map: Record<string, string> = {
    draft: '草稿',
    pending: '待审批',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return map[status] || status
}

async function loadReimbursements() {
  loading.value = true
  try {
    const res = await reimbursementApi.getReimbursements({
      status: filters.status || undefined,
      keyword: filters.keyword || undefined
    })
    reimbursements.value = res.data
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadReimbursements()
})
</script>

<style scoped>
.reimbursement-list {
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
