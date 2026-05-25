import api from './request'

export interface User {
  user_id: number
  username: string
  name: string
  role: string
  phone?: string
  email?: string
  created_at?: string
  updated_at?: string
}

export interface UserCreate {
  username: string
  password: string
  name: string
  role: string
  phone?: string
  email?: string
}

export interface UserUpdate {
  name?: string
  role?: string
  phone?: string
  email?: string
}

export const userApi = {
  getUsers: (params?: { role?: string; keyword?: string }) =>
    api.get<User[]>('/api/users', { params }),

  getUserCount: () =>
    api.get<{ count: number }>('/api/users/count'),

  getUser: (id: number) =>
    api.get<User>(`/api/users/${id}`),

  createUser: (data: UserCreate) =>
    api.post<User>('/api/users', data),

  updateUser: (id: number, data: UserUpdate) =>
    api.put<User>(`/api/users/${id}`, data),

  deleteUser: (id: number) =>
    api.delete(`/api/users/${id}`)
}
