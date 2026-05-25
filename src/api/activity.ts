import api from './request'

export interface BudgetItem {
  budget_item_id: number
  activity_id: number
  item_name: string
  unit_price: number
  quantity: number
  total_amount: number
  description?: string
}

export interface BudgetItemCreate {
  item_name: string
  unit_price: number
  quantity: number
  description?: string
}

export interface Activity {
  activity_id: number
  club_id: number
  activity_title: string
  activity_content?: string
  activity_date?: string
  location?: string
  expected_participants: number
  total_budget: number
  current_status: string
  feedback?: string
  club_name?: string
  budget_items: BudgetItem[]
  created_at?: string
  updated_at?: string
}

export interface ActivityCreate {
  club_id: number
  activity_title: string
  activity_content?: string
  activity_date?: string
  location?: string
  expected_participants?: number
  total_budget?: number
  budget_items: BudgetItemCreate[]
}

export interface ActivityUpdate {
  activity_title?: string
  activity_content?: string
  activity_date?: string
  location?: string
  expected_participants?: number
  total_budget?: number
  current_status?: string
  feedback?: string
}

export interface MyActivity {
  activity_id: number
  activity_title: string
  club_id: number
  club_name: string | null
  current_status: string
}

export const activityApi = {
  getActivities: (params?: { club_id?: number; status?: string; keyword?: string }) =>
    api.get<Activity[]>('/api/activities', { params }),

  getActivity: (id: number) =>
    api.get<Activity>(`/api/activities/${id}`),

  createActivity: (data: ActivityCreate) =>
    api.post<Activity>('/api/activities', data),

  updateActivity: (id: number, data: ActivityUpdate) =>
    api.put<Activity>(`/api/activities/${id}`, data),

  submitActivity: (id: number) =>
    api.post<Activity>(`/api/activities/${id}/submit`),

  deleteActivity: (id: number) =>
    api.delete(`/api/activities/${id}`),

  getMyActivities: (status?: string) =>
    api.get<MyActivity[]>('/api/activities/my-activities', { params: { status } })
}
