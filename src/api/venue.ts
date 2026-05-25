import api from './request'

export interface OnsiteLeader {
  leader_id: number
  reservation_id: number
  leader_name: string
  leader_phone: string
}

export interface OnsiteLeaderCreate {
  leader_name: string
  leader_phone: string
}

export interface EquipmentNeed {
  equipment_id: number
  reservation_id: number
  equipment_name: string
  quantity: number
}

export interface EquipmentNeedCreate {
  equipment_name: string
  quantity: number
}

export interface VenueReservation {
  reservation_id: number
  activity_id?: number
  purpose: string
  location: string
  usage_date: string
  start_time: string
  end_time: string
  equipment_needs?: string
  current_status: string
  activity_title?: string
  onsite_leaders: OnsiteLeader[]
  equipment_items: EquipmentNeed[]
  created_at?: string
  updated_at?: string
}

export interface VenueReservationCreate {
  activity_id?: number
  purpose: string
  location: string
  usage_date: string
  start_time: string
  end_time: string
  equipment_needs?: string
  onsite_leaders: OnsiteLeaderCreate[]
  equipment_items: EquipmentNeedCreate[]
}

export interface VenueReservationUpdate {
  purpose?: string
  location?: string
  usage_date?: string
  start_time?: string
  end_time?: string
  equipment_needs?: string
  current_status?: string
}

export const venueApi = {
  getVenues: (params?: { status?: string; location?: string; keyword?: string }) =>
    api.get<VenueReservation[]>('/api/venues', { params }),

  getVenue: (id: number) =>
    api.get<VenueReservation>(`/api/venues/${id}`),

  createVenue: (data: VenueReservationCreate) =>
    api.post<VenueReservation>('/api/venues', data),

  updateVenue: (id: number, data: VenueReservationUpdate) =>
    api.put<VenueReservation>(`/api/venues/${id}`, data),

  submitVenue: (id: number) =>
    api.post<VenueReservation>(`/api/venues/${id}/submit`),

  deleteVenue: (id: number) =>
    api.delete(`/api/venues/${id}`)
}
