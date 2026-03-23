import http from '~/config/axios.config'
import type { CusServiceGroupReqType, CusServiceGroupResType } from './cr-service-group.type'

export const customerServiceGroupApi = {
    getAll: (
        {
            isActived
        }: {
            isActived?: boolean
        }
    ) => http.get<CusServiceGroupResType[]>('/crm/ServicesGroup', {
        params: {
            isActived
        }
    }).then((res) => res.data),
    getById: (id: string) => http.get<CusServiceGroupResType>(`/crm/ServicesGroup/${id}`).then((res) => res.data),
    create: (data: CusServiceGroupReqType) => http.post('/crm/ServicesGroup', data).then((res) => res.data),
    update: (id: string, data: CusServiceGroupReqType) => http.put(`/crm/ServicesGroup/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/crm/ServicesGroup/${id}`).then((res) => res.data)
}
