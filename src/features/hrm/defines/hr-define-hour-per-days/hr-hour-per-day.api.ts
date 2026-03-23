import http from '~/config/axios.config'
import type { HourPerDayFormReqType, HourPerDayResType } from './hr-hour-per-day.type'

export const hourPerDayApi = {
    getAll: () => http.get<HourPerDayResType[]>('/hrm/HourPerDay').then((res) => res.data),
    getById: (id: string) => http.get<HourPerDayResType>(`/hrm/HourPerDay/${id}`).then((res) => res.data),
    create: (data: HourPerDayFormReqType) => http.post('/hrm/HourPerDay', data).then((res) => res.data),
    update: (id: string, data: HourPerDayFormReqType) => http.put(`/hrm/HourPerDay/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/hrm/HourPerDay/${id}`).then((res) => res.data)
}
