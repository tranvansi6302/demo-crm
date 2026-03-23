import http from '~/config/axios.config'
import type { DefineLangsReqType, DefineLangsResType, DefineLangsUpdateReqType } from './df-langs.type'

export const defineLangsApi = {
    getAll: () => http.get<DefineLangsResType[]>('/Define/Langs').then((res) => res.data),
    getById: (id: string) => http.get<DefineLangsResType>(`/Define/Langs/${id}`).then((res) => res.data),
    create: (data: DefineLangsReqType) => http.post('/Define/Langs', data).then((res) => res.data),
    update: (id: string, data: DefineLangsUpdateReqType) => http.put(`/Define/Langs/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/Define/Langs/${id}`).then((res) => res.data)
}
