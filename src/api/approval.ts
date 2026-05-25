import api from './request'

export interface PendingApproval {
  flow_id: number
  application_id: number
  application_type: string
  step_order: number
  step_name: string
  application_title?: string
  created_at: string
  approver_id?: number
}

export interface ApprovalHistory {
  flow_id: number
  step_order: number
  step_name: string
  approval_result: string
  comments?: string
  action_date?: string
  approver_id?: number
}

export interface ApprovalAction {
  flow_id: number
  comments?: string
}

export const approvalApi = {
  getPendingApprovals: () =>
    api.get<PendingApproval[]>('/api/approvals/pending'),

  getProcessedApprovals: () =>
    api.get<any[]>('/api/approvals/processed'),

  getApprovalHistory: (appType: string, appId: number) =>
    api.get<ApprovalHistory[]>(`/api/approvals/history/${appType}/${appId}`),

  approve: (flowId: number, comments?: string) =>
    api.post(`/api/approvals/${flowId}/approve`, { comments }),

  reject: (flowId: number, comments?: string) =>
    api.post(`/api/approvals/${flowId}/reject`, { comments })
}
