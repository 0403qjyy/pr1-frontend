<template>
  <div class="activity-list">
    <div class="page-header">
      <h2>活动查询</h2>
      <el-button v-if="userStore.isClubLeader || userStore.isAdmin" type="primary" @click="$router.push('/activities/apply')">
        <el-icon><Plus /></el-icon>
        申请活动
      </el-button>
    </div>

    <el-card>
      <el-form inline @submit.prevent>
        <el-form-item label="社团">
          <el-select v-model="filters.club_id" placeholder="全部" clearable style="width: 180px">
            <el-option v-for="club in clubs" :key="club.club_id" :label="club.club_name" :value="club.club_id" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filters.status" placeholder="全部" clearable>
            <el-option label="草稿" value="draft" />
            <el-option label="待审批" value="pending" />
            <el-option label="已通过" value="approved" />
            <el-option label="已拒绝" value="rejected" />
            <el-option label="已完成" value="completed" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键字">
          <el-input v-model="filters.keyword" placeholder="活动名称" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadActivities">搜索</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="activities" v-loading="loading" style="width: 100%">
        <el-table-column prop="activity_id" label="ID" width="80" />
        <el-table-column prop="activity_title" label="活动名称" min-width="200" />
        <el-table-column prop="club_name" label="所属社团" width="150" />
        <el-table-column prop="activity_date" label="活动日期" width="120" />
        <el-table-column prop="location" label="地点" width="150" />
        <el-table-column prop="total_budget" label="预算" width="100">
          <template #default="{ row }">
            ¥{{ row.total_budget }}
          </template>
        </el-table-column>
        <el-table-column prop="current_status" label="状态" width="100">
          <template #default="{ row }">
            <span :class="['status-tag', row.current_status]">
              {{ getStatusText(row.current_status) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="$router.push(`/activities/${row.activity_id}`)">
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
import { activityApi, type Activity } from '@/api/activity'
import { clubApi } from '@/api/club'
import { useUserStore } from '@/stores/user'
import { Plus } from '@element-plus/icons-vue'

const userStore = useUserStore()
const loading = ref(false)
const activities = ref<Activity[]>([])
const clubs = ref<any[]>([])

const filters = reactive({
  club_id: null as number | null,
  status: '',
  keyword: ''
})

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

async function loadActivities() {
  loading.value = true
  try {
    const res = await activityApi.getActivities({
      club_id: filters.club_id || undefined,
      status: filters.status || undefined,
      keyword: filters.keyword || undefined
    })
    activities.value = res.data
  } finally {
    loading.value = false
  }
}

async function loadClubs() {
  try {
    const res = await clubApi.getClubs()
    clubs.value = res.data
  } catch (error) {
    console.error('Failed to load clubs:', error)
  }
}

onMounted(() => {
  loadActivities()
  loadClubs()
})
</script>

<style scoped>
.activity-list {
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
