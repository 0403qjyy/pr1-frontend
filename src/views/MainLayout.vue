<template>
  <el-container class="main-layout">
    <el-aside width="220px" class="sidebar">
      <div class="logo">
        <h3>社团管理系统</h3>
      </div>
      <el-menu
        :default-active="activeMenu"
        router
        class="sidebar-menu"
        background-color="#304156"
        text-color="#bfcbd9"
        active-text-color="#409eff"
      >
        <el-menu-item index="/dashboard">
          <el-icon><HomeFilled /></el-icon>
          <span>首页</span>
        </el-menu-item>

        <el-sub-menu v-if="canShowMenu(['admin'])" index="system">
          <template #title>
            <el-icon><Setting /></el-icon>
            <span>系统管理</span>
          </template>
          <el-menu-item index="/users">用户管理</el-menu-item>
        </el-sub-menu>

        <el-sub-menu v-if="canShowMenu(['admin', 'social_work_member'])" index="club">
          <template #title>
            <el-icon><User /></el-icon>
            <span>社团管理</span>
          </template>
          <el-menu-item index="/clubs">社团列表</el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="activity">
          <template #title>
            <el-icon><Calendar /></el-icon>
            <span>活动管理</span>
          </template>
          <el-menu-item index="/activities">活动查询</el-menu-item>
          <el-menu-item v-if="canShowMenu(['admin', 'club_leader'])" index="/activities/apply">
            活动申请
          </el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="venue">
          <template #title>
            <el-icon><Location /></el-icon>
            <span>场地管理</span>
          </template>
          <el-menu-item index="/venues">场地查询</el-menu-item>
          <el-menu-item v-if="canShowMenu(['admin', 'club_leader'])" index="/venues/apply">
            场地申请
          </el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="finance">
          <template #title>
            <el-icon><Money /></el-icon>
            <span>财务管理</span>
          </template>
          <el-menu-item index="/reimbursements">报销查询</el-menu-item>
          <el-menu-item v-if="canShowMenu(['admin', 'club_leader'])" index="/reimbursements/apply">
            报销申请
          </el-menu-item>
        </el-sub-menu>

        <el-sub-menu v-if="canShowMenu(['admin', 'social_work_member', 'teacher', 'social_work_teacher'])" index="approval">
          <template #title>
            <el-icon><Tickets /></el-icon>
            <span>审批管理</span>
          </template>
          <el-menu-item index="/approvals">审批工作台</el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="header">
        <div class="header-left">
          <span class="page-title">{{ currentTitle }}</span>
        </div>
        <div class="header-right">
          <el-dropdown @command="handleCommand">
            <span class="user-info">
              <el-avatar :size="32" style="background: #409eff">
                {{ userStore.userInfo?.name?.charAt(0) || 'U' }}
              </el-avatar>
              <span class="user-name">{{ userStore.userInfo?.name }}</span>
              <span class="user-role">{{ userStore.roleName }}</span>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="logout">退出登录</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <el-main class="main-content">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import {
  HomeFilled,
  Setting,
  User,
  Calendar,
  Location,
  Money,
  Tickets
} from '@element-plus/icons-vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const activeMenu = computed(() => route.path)

const currentTitle = computed(() => {
  return (route.meta.title as string) || '首页'
})

function canShowMenu(roles: string[]): boolean {
  return roles.includes(userStore.userInfo?.role || '')
}

function handleCommand(command: string) {
  if (command === 'logout') {
    userStore.logout()
    router.push('/login')
  }
}
</script>

<style scoped>
.main-layout {
  height: 100vh;
}

.sidebar {
  background-color: #304156;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #263445;
}

.logo h3 {
  color: #fff;
  font-size: 16px;
  font-weight: 600;
}

.sidebar-menu {
  border-right: none;
}

.header {
  background: white;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 24px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}

.user-name {
  font-size: 14px;
  color: #333;
}

.user-role {
  font-size: 12px;
  color: #999;
  background: #f0f0f0;
  padding: 2px 8px;
  border-radius: 4px;
}

.main-content {
  background: #f5f7fa;
  padding: 24px;
}
</style>
