import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { authApi, type UserInfo } from '@/api/auth'

export const useUserStore = defineStore('user', () => {
  const token = ref<string | null>(localStorage.getItem('token'))
  const userInfo = ref<UserInfo | null>(null)
  const myClubs = ref<Array<{ club_id: number; club_name: string; club_type: string }>>([])

  const isLoggedIn = computed(() => !!token.value)
  const isAdmin = computed(() => userInfo.value?.role === 'admin')
  const isSocialWorkMember = computed(() => ['admin', 'social_work_member', 'social_work_teacher'].includes(userInfo.value?.role || ''))
  const isTeacher = computed(() => ['admin', 'teacher', 'social_work_teacher'].includes(userInfo.value?.role || ''))
  const isClubLeader = computed(() => ['admin', 'club_leader', 'social_work_member'].includes(userInfo.value?.role || ''))
  const isClubMember = computed(() => ['admin', 'club_member', 'club_leader', 'social_work_member'].includes(userInfo.value?.role || ''))
  const isLeader = computed(() => myClubs.value.length > 0)

  const roleName = computed(() => {
    const roleMap: Record<string, string> = {
      admin: '系统管理员',
      social_work_member: '社工部成员',
      social_work_teacher: '社工部老师',
      teacher: '指导老师',
      club_leader: '社团负责人',
      club_member: '社团成员'
    }
    return roleMap[userInfo.value?.role || ''] || '未知角色'
  })

  async function login(username: string, password: string) {
    try {
      const response = await authApi.loginJson({ username, password })
      token.value = response.data.access_token
      localStorage.setItem('token', response.data.access_token)
      await fetchUserInfo()
      await fetchMyClubs()
      return true
    } catch (error) {
      return false
    }
  }

  async function fetchUserInfo() {
    try {
      const response = await authApi.getCurrentUser()
      userInfo.value = response.data
      localStorage.setItem('user', JSON.stringify(response.data))
    } catch (error: any) {
      if (error.response?.status === 401) {
        const router = useRouter()
        ElMessage.warning('登录已过期，请重新登录')
        logout()
        router.push('/login')
      } else {
        logout()
      }
    }
  }

  async function fetchMyClubs() {
    try {
      const response = await authApi.getMyClubs()
      myClubs.value = response.data.led_clubs
    } catch (error) {
      myClubs.value = []
    }
  }

  function logout() {
    token.value = null
    userInfo.value = null
    myClubs.value = []
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  }

  function initAuth() {
    const savedToken = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')
    if (savedToken) {
      token.value = savedToken
    }
    if (savedUser) {
      userInfo.value = JSON.parse(savedUser)
    }
  }

  return {
    token,
    userInfo,
    myClubs,
    isLoggedIn,
    isAdmin,
    isSocialWorkMember,
    isTeacher,
    isClubLeader,
    isClubMember,
    isLeader,
    roleName,
    login,
    logout,
    fetchUserInfo,
    fetchMyClubs,
    initAuth
  }
})
