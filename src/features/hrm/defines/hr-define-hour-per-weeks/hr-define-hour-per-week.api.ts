import http from '~/config/axios.config'
import type { HourPerWeekFormReqType, HourPerWeekResType } from './hr-define-hour-per-week.type'

export const hourPerWeekApi = {
    getAll: () => http.get<HourPerWeekResType[]>('/hrm/HourPerWeek').then((res) => res.data),
    getById: (id: string) => http.get<HourPerWeekResType>(`/hrm/HourPerWeek/${id}`).then((res) => res.data),
    create: (data: HourPerWeekFormReqType) => http.post('/hrm/HourPerWeek', data).then((res) => res.data),
    update: (id: string, data: HourPerWeekFormReqType) => http.put(`/hrm/HourPerWeek/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/hrm/HourPerWeek/${id}`).then((res) => res.data)
}
