import api from './request'

export interface ReimbursementItem {
  item_id: number
  reimbursement_id: number
  category: string
  description?: string
  amount: number
  receipt_no?: string
}

export interface ReimbursementItemCreate {
  category: string
  description?: string
  amount: number
  receipt_no?: string
}

export interface Reimbursement {
  reimbursement_id: number
  activity_id: number
  total_amount: number
  payee_name: string
  payee_bank?: string
  payee_account?: string
  current_status: string
  remarks?: string
  activity_title?: string
  items: ReimbursementItem[]
  created_at?: string
  updated_at?: string
}

export interface ReimbursementCreate {
  activity_id: number
  payee_name: string
  payee_bank?: string
  payee_account?: string
  remarks?: string
  items: ReimbursementItemCreate[]
}

export interface ReimbursementUpdate {
  payee_name?: string
  payee_bank?: string
  payee_account?: string
  remarks?: string
  current_status?: string
}

export const reimbursementApi = {
  getReimbursements: (params?: { activity_id?: number; status?: string; keyword?: string }) =>
    api.get<Reimbursement[]>('/api/reimbursements', { params }),

  getReimbursement: (id: number) =>
    api.get<Reimbursement>(`/api/reimbursements/${id}`),

  createReimbursement: (data: ReimbursementCreate) =>
    api.post<Reimbursement>('/api/reimbursements', data),

  updateReimbursement: (id: number, data: ReimbursementUpdate) =>
    api.put<Reimbursement>(`/api/reimbursements/${id}`, data),

  submitReimbursement: (id: number) =>
    api.post<Reimbursement>(`/api/reimbursements/${id}/submit`),

  deleteReimbursement: (id: number) =>
    api.delete(`/api/reimbursements/${id}`)
}
