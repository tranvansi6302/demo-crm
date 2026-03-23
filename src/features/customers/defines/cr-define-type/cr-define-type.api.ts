import http from '~/config/axios.config'
import type { CusTypeFormReqType, CusTypeResType } from './cr-define-type.type'

export const customerTypeApi = {
    getAll: (
        {
            isActived
        }: {
            isActived?: boolean
        }
    ) => http.get<CusTypeResType[]>('/crm/CustomerType', {
        params: {
            isActived
        }
    }).then((res) => res.data),
    getById: (id: string) => http.get<CusTypeResType>(`/crm/CustomerType/${id}`).then((res) => res.data),
    create: (data: CusTypeFormReqType) => http.post('/crm/CustomerType', data).then((res) => res.data),
    update: (id: string, data: CusTypeFormReqType) => http.put(`/crm/CustomerType/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/crm/CustomerType/${id}`).then((res) => res.data)
}
