import http from '~/config/axios.config'
import type { MaritalFormReqType, MaritalResType } from './hr-define-marital.type'

export const maritalApi = {
    getAll: () => http.get<MaritalResType[]>('/hrm/Marital').then((res) => res.data),
    getById: (id: string) => http.get<MaritalResType>(`/hrm/Marital/${id}`).then((res) => res.data),
    create: (data: MaritalFormReqType) => http.post('/hrm/Marital', data).then((res) => res.data),
    update: (id: string, data: MaritalFormReqType) => http.put(`/hrm/Marital/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/hrm/Marital/${id}`).then((res) => res.data)
}
