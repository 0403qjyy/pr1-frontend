import api from './request'

export interface Club {
  club_id: number
  club_name: string
  club_type: string
  description?: string
  teacher_id?: number
  max_members: number
  status: string
  teacher_name?: string
  member_count?: number
  created_at?: string
  updated_at?: string
}

export interface ClubCreate {
  club_name: string
  club_type: string
  description?: string
  teacher_id?: number
  max_members?: number
}

export interface ClubUpdate {
  club_name?: string
  club_type?: string
  description?: string
  teacher_id?: number
  max_members?: number
  status?: string
}

export const clubApi = {
  getClubs: (params?: { club_type?: string; status?: string; keyword?: string }) =>
    api.get<Club[]>('/api/clubs', { params }),

  getClub: (id: number) =>
    api.get<Club>(`/api/clubs/${id}`),

  createClub: (data: ClubCreate) =>
    api.post<Club>('/api/clubs', data),

  updateClub: (id: number, data: ClubUpdate) =>
    api.put<Club>(`/api/clubs/${id}`, data),

  deleteClub: (id: number) =>
    api.delete(`/api/clubs/${id}`)
}
