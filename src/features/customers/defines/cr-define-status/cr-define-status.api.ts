import http from '~/config/axios.config'
import type { CusStatusFormReqType, CusStatusResType } from './cr-define-status.type'

export const customerStatusApi = {
    getAll: (
        {
            isActived
        }: {
            isActived?: boolean
        }
    ) => http.get<CusStatusResType[]>('/crm/CustomerStatus', {
        params: {
            isActived

        }
    }).then((res) => res.data),
    getById: (id: string) => http.get<CusStatusResType>(`/crm/CustomerStatus/${id}`).then((res) => res.data),
    create: (data: CusStatusFormReqType) => http.post('/crm/CustomerStatus', data).then((res) => res.data),
    update: (id: string, data: CusStatusFormReqType) => http.put(`/crm/CustomerStatus/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/crm/CustomerStatus/${id}`).then((res) => res.data)
}
