import api from './request'

export interface LoginData {
  username: string
  password: string
}

export interface UserInfo {
  user_id: number
  username: string
  name: string
  role: string
  phone?: string
  email?: string
}

export interface MyClubsResponse {
  led_clubs: Array<{
    club_id: number
    club_name: string
    club_type: string
  }>
  is_leader: boolean
}

export const authApi = {
  login: (data: LoginData) => api.post('/api/auth/login', null, {
    params: data
  }),

  loginJson: (data: LoginData) => api.post('/api/auth/login/json', data),

  getCurrentUser: () => api.get<UserInfo>('/api/auth/me'),

  getMyClubs: () => api.get<MyClubsResponse>('/api/auth/my-clubs'),

  logout: () => api.post('/api/auth/logout')
}
