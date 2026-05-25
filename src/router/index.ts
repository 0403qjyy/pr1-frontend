import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/',
    component: () => import('@/views/MainLayout.vue'),
    meta: { requiresAuth: true },
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/DashboardView.vue'),
        meta: { title: '首页' }
      },
      {
        path: 'users',
        name: 'Users',
        component: () => import('@/views/UserManageView.vue'),
        meta: { title: '用户管理', roles: ['admin'] }
      },
      {
        path: 'clubs',
        name: 'Clubs',
        component: () => import('@/views/ClubManageView.vue'),
        meta: { title: '社团管理', roles: ['admin', 'social_work_member'] }
      },
      {
        path: 'activities',
        name: 'Activities',
        component: () => import('@/views/ActivityListView.vue'),
        meta: { title: '活动查询' }
      },
      {
        path: 'activities/apply',
        name: 'ActivityApply',
        component: () => import('@/views/ActivityApplyView.vue'),
        meta: { title: '活动申请', roles: ['admin', 'club_leader'] }
      },
      {
        path: 'activities/:id',
        name: 'ActivityDetail',
        component: () => import('@/views/ActivityDetailView.vue'),
        meta: { title: '活动详情' }
      },
      {
        path: 'venues',
        name: 'Venues',
        component: () => import('@/views/VenueListView.vue'),
        meta: { title: '场地预约' }
      },
      {
        path: 'venues/apply',
        name: 'VenueApply',
        component: () => import('@/views/VenueApplyView.vue'),
        meta: { title: '场地申请', roles: ['admin', 'club_leader'] }
      },
      {
        path: 'venues/:id',
        name: 'VenueDetail',
        component: () => import('@/views/VenueDetailView.vue'),
        meta: { title: '场地详情' }
      },
      {
        path: 'reimbursements',
        name: 'Reimbursements',
        component: () => import('@/views/ReimbursementListView.vue'),
        meta: { title: '报销管理' }
      },
      {
        path: 'reimbursements/apply',
        name: 'ReimbursementApply',
        component: () => import('@/views/ReimbursementApplyView.vue'),
        meta: { title: '报销申请', roles: ['admin', 'club_leader'] }
      },
      {
        path: 'reimbursements/:id',
        name: 'ReimbursementDetail',
        component: () => import('@/views/ReimbursementDetailView.vue'),
        meta: { title: '报销详情' }
      },
      {
        path: 'approvals',
        name: 'Approvals',
        component: () => import('@/views/ApprovalView.vue'),
        meta: { title: '审批工作台', roles: ['admin', 'social_work_member', 'teacher', 'social_work_teacher'] }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()

  if (to.meta.requiresAuth !== false && !userStore.isLoggedIn) {
    next({ name: 'Login' })
    return
  }

  if (to.name === 'Login' && userStore.isLoggedIn) {
    next({ name: 'Dashboard' })
    return
  }

  if (to.meta.roles && Array.isArray(to.meta.roles)) {
    const allowedRoles = to.meta.roles as string[]
    if (!allowedRoles.includes(userStore.userInfo?.role || '')) {
      next({ name: 'Dashboard' })
      return
    }
  }

  next()
})

export default router
