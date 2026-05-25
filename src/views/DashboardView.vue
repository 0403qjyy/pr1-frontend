<template>
  <div class="dashboard">
    <el-row :gutter="20">
      <el-col :span="6">
        <div class="stat-card blue">
          <div class="stat-icon">
            <el-icon><User /></el-icon>
          </div>
          <div class="stat-info">
            <p class="stat-label">用户总数</p>
            <p class="stat-value">{{ stats.users }}</p>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card green">
          <div class="stat-icon">
            <el-icon><UserFilled /></el-icon>
          </div>
          <div class="stat-info">
            <p class="stat-label">社团数量</p>
            <p class="stat-value">{{ stats.clubs }}</p>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card orange">
          <div class="stat-icon">
            <el-icon><Calendar /></el-icon>
          </div>
          <div class="stat-info">
            <p class="stat-label">活动数量</p>
            <p class="stat-value">{{ stats.activities }}</p>
          </div>
        </div>
      </el-col>
      <el-col :span="6">
        <div class="stat-card red">
          <div class="stat-icon">
            <el-icon><Tickets /></el-icon>
          </div>
          <div class="stat-info">
            <p class="stat-label">待审批</p>
            <p class="stat-value">{{ stats.pendingApprovals }}</p>
          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 24px">
      <el-col :span="16">
        <el-card class="recent-activities">
          <template #header>
            <div class="card-header">
              <span>最近活动</span>
              <el-button type="primary" link @click="$router.push('/activities')">
                查看更多
              </el-button>
            </div>
          </template>
          <el-table :data="recentActivities" style="width: 100%">
            <el-table-column prop="activity_title" label="活动名称" />
            <el-table-column prop="club_name" label="所属社团" width="150" />
            <el-table-column prop="activity_date" label="活动日期" width="120" />
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <span :class="['status-tag', row.current_status]">
                  {{ getStatusText(row.current_status) }}
                </span>
              </template>
            </el-table-column>
          </el-table>
        </el-card>
      </el-col>

      <el-col :span="8">
        <el-card class="quick-actions">
          <template #header>
            <span>快捷操作</span>
          </template>
          <div class="action-list">
            <el-button
              v-if="userStore.isClubLeader || userStore.isAdmin"
              type="primary"
              @click="$router.push('/activities/apply')"
            >
              申请活动
            </el-button>
            <el-button
              v-if="userStore.isClubLeader || userStore.isAdmin"
              type="success"
              @click="$router.push('/venues/apply')"
            >
              场地预约
            </el-button>
            <el-button
              v-if="userStore.isClubLeader || userStore.isAdmin"
              type="warning"
              @click="$router.push('/reimbursements/apply')"
            >
              报销申请
            </el-button>
            <el-button
              v-if="userStore.isSocialWorkMember || userStore.isTeacher || userStore.isAdmin"
              type="danger"
              @click="$router.push('/approvals')"
            >
              审批工作台
            </el-button>
          </div>
        </el-card>

        <el-card style="margin-top: 16px">
          <template #header>
            <span>用户信息</span>
          </template>
          <div class="user-detail">
            <p><strong>用户名：</strong>{{ userStore.userInfo?.username }}</p>
            <p><strong>姓名：</strong>{{ userStore.userInfo?.name }}</p>
            <p><strong>角色：</strong>{{ userStore.roleName }}</p>
            <p><strong>电话：</strong>{{ userStore.userInfo?.phone || '-' }}</p>
          </div>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { userApi, clubApi, activityApi, approvalApi } from '@/api'
import { useUserStore } from '@/stores/user'
import { User, UserFilled, Calendar, Tickets } from '@element-plus/icons-vue'

const userStore = useUserStore()

const stats = ref({
  users: '-',
  clubs: '-',
  activities: '-',
  pendingApprovals: '-'
})

const recentActivities = ref([])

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

onMounted(async () => {
  // 并行加载数据，但每个请求独立处理错误
  const promises = []

  // 用户总数 - 所有登录用户可访问
  promises.push(
    userApi.getUserCount().then(res => {
      stats.value.users = res.data.count
    }).catch(() => {
      stats.value.users = '0'
    })
  )

  // 社团数量 - 所有用户可访问
  promises.push(
    clubApi.getClubs().then(res => {
      stats.value.clubs = res.data.length
    }).catch(() => {
      stats.value.clubs = '0'
    })
  )

  // 活动数量 - 所有用户可访问
  promises.push(
    activityApi.getActivities().then(res => {
      stats.value.activities = res.data.length
      recentActivities.value = res.data.slice(0, 5)
    }).catch(() => {
      stats.value.activities = '0'
      recentActivities.value = []
    })
  )

  // 待审批数量 - 仅审批角色可访问
  if (userStore.isSocialWorkMember || userStore.isTeacher || userStore.isAdmin) {
    promises.push(
      approvalApi.getPendingApprovals().then(res => {
        stats.value.pendingApprovals = res.data.length
      }).catch(() => {
        stats.value.pendingApprovals = '0'
      })
    )
  } else {
    stats.value.pendingApprovals = '-'
  }

  await Promise.all(promises)
})
</script>

<style scoped>
.dashboard {
  padding: 0;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 20px;
  border-radius: 8px;
  color: white;
}

.stat-card.blue { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
.stat-card.green { background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); }
.stat-card.orange { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); }
.stat-card.red { background: linear-gradient(135deg, #fa709a 0%, #fee140 100%); }

.stat-icon {
  font-size: 48px;
  opacity: 0.8;
  margin-right: 16px;
}

.stat-info {
  flex: 1;
}

.stat-label {
  font-size: 14px;
  opacity: 0.9;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: 600;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.action-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.action-list .el-button {
  width: 100%;
}

.user-detail p {
  margin-bottom: 12px;
  font-size: 14px;
}

.user-detail p:last-child {
  margin-bottom: 0;
}
</style>
