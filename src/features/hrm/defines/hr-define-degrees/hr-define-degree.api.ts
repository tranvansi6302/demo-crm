import http from '~/config/axios.config'

import type { DegreeFormReqType, DegreeResType } from './hr-define-degree.type'

export const degreeApi = {
    getAll: () => http.get<DegreeResType[]>('/hrm/Degree').then((res) => res.data),
    getById: (id: string) => http.get<DegreeResType>(`/hrm/Degree/${id}`).then((res) => res.data),
    create: (data: DegreeFormReqType) => http.post('/hrm/Degree', data).then((res) => res.data),
    update: (id: string, data: DegreeFormReqType) => http.put(`/hrm/Degree/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/hrm/Degree/${id}`).then((res) => res.data)
}
