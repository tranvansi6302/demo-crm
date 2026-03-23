import http from '~/config/axios.config'
import type { CusSourceFormReqType, CusSourceResType } from './cr-define-source.type'

export const customerSourceApi = {
    getAll: (
        {
            isActived
        }: {
            isActived?: boolean
        }
    ) => http.get<CusSourceResType[]>('/crm/CustomerSource', {
        params: {
            isActived
        }
    }).then((res) => res.data),
    getById: (id: string) => http.get<CusSourceResType>(`/crm/CustomerSource/${id}`).then((res) => res.data),
    create: (data: CusSourceFormReqType) => http.post('/crm/CustomerSource', data).then((res) => res.data),
    update: (id: string, data: CusSourceFormReqType) => http.put(`/crm/CustomerSource/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/crm/CustomerSource/${id}`).then((res) => res.data)
}
