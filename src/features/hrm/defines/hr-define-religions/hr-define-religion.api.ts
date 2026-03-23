import http from '~/config/axios.config'
import type { ReligionFormReqType, ReligionResType } from './hr-define-religion.type'

export const religionApi = {
    getAll: () => http.get<ReligionResType[]>('/hrm/Religion').then((res) => res.data),
    getById: (id: string) => http.get<ReligionResType>(`/hrm/Religion/${id}`).then((res) => res.data),
    create: (data: ReligionFormReqType) => http.post('/hrm/Religion', data).then((res) => res.data),
    update: (id: string, data: ReligionFormReqType) => http.put(`/hrm/Religion/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/hrm/Religion/${id}`).then((res) => res.data)
}
