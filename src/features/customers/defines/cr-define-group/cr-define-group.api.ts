import http from '~/config/axios.config'
import type { CusGroupFormReqType, CusGroupResType } from './cr-define-group.type'

export const customerGroupApi = {
    getAll: ({
        isActived
    }: {
        isActived?: boolean
    }) => http.get<CusGroupResType[]>('/crm/CustomerGroup', {
        params: {
            isActived,
        }
    }).then((res) => res.data),
    getById: (id: string) => http.get<CusGroupResType>(`/crm/CustomerGroup/${id}`).then((res) => res.data),
    create: (data: CusGroupFormReqType) => http.post('/crm/CustomerGroup', data).then((res) => res.data),
    update: (id: string, data: CusGroupFormReqType) => http.put(`/crm/CustomerGroup/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/crm/CustomerGroup/${id}`).then((res) => res.data)
}
