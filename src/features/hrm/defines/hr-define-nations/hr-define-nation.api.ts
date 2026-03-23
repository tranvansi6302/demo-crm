import http from '~/config/axios.config'
import type { NationFormReqType, NationResType } from './hr-define-nation.type'

export const nationApi = {
    getAll: () => http.get<NationResType[]>('/hrm/Nation').then((res) => res.data),
    getById: (id: string) => http.get<NationResType>(`/hrm/Nation/${id}`).then((res) => res.data),
    create: (data: NationFormReqType) => http.post('/hrm/Nation', data).then((res) => res.data),
    update: (id: string, data: NationFormReqType) => http.put(`/hrm/Nation/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/hrm/Nation/${id}`).then((res) => res.data)
}
