<template>
  <div class="venue-list">
    <div class="page-header">
      <h2>场地预约</h2>
      <el-button v-if="userStore.isClubLeader || userStore.isAdmin" type="primary" @click="$router.push('/venues/apply')">
        <el-icon><Plus /></el-icon>
        场地申请
      </el-button>
    </div>

    <el-card>
      <el-form inline @submit.prevent>
        <el-form-item label="场地位置">
          <el-input v-model="filters.location" placeholder="场地位置" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filters.status" placeholder="全部" clearable>
            <el-option label="草稿" value="draft" />
            <el-option label="待审批" value="pending" />
            <el-option label="已通过" value="approved" />
            <el-option label="已拒绝" value="rejected" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadVenues">搜索</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="venues" v-loading="loading" style="width: 100%">
        <el-table-column prop="reservation_id" label="ID" width="80" />
        <el-table-column prop="purpose" label="用途" min-width="200" />
        <el-table-column prop="location" label="场地" width="150" />
        <el-table-column prop="usage_date" label="使用日期" width="120" />
        <el-table-column label="使用时间" width="120">
          <template #default="{ row }">{{ row.start_time }} - {{ row.end_time }}</template>
        </el-table-column>
        <el-table-column prop="activity_title" label="关联活动" width="150" />
        <el-table-column prop="current_status" label="状态" width="100">
          <template #default="{ row }">
            <span :class="['status-tag', row.current_status]">
              {{ getStatusText(row.current_status) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="$router.push(`/venues/${row.reservation_id}`)">
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { venueApi, type VenueReservation } from '@/api/venue'
import { useUserStore } from '@/stores/user'
import { Plus } from '@element-plus/icons-vue'

const userStore = useUserStore()
const loading = ref(false)
const venues = ref<VenueReservation[]>([])

const filters = reactive({
  location: '',
  status: ''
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

async function loadVenues() {
  loading.value = true
  try {
    const res = await venueApi.getVenues({
      location: filters.location || undefined,
      status: filters.status || undefined
    })
    venues.value = res.data
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadVenues()
})
</script>

<style scoped>
.venue-list {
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
