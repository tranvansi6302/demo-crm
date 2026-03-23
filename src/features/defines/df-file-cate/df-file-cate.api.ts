import http from '~/config/axios.config'
import type { DefineFileCateReqType, DefineFileCateResType } from './df-file-cate.type'

export const defineFileCateApi = {
    getAll: (
        {
            isActived
        }: {
            isActived?: number
        }
    ) => http.get<DefineFileCateResType[]>('/Define/FileCategory', {
        params: {
            isActived
        }
    }).then((res) => res.data),
    getById: (id: string) => http.get<DefineFileCateResType>(`/Define/FileCategory/${id}`).then((res) => res.data),
    create: (data: DefineFileCateReqType) => http.post('/Define/FileCategory', data).then((res) => res.data),
    update: (id: string, data: DefineFileCateReqType) => http.put(`/Define/FileCategory/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/Define/FileCategory/${id}`).then((res) => res.data)
}
