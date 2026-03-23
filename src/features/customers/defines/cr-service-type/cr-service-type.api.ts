import http from '~/config/axios.config'
import type { CusServiceTypeReqType, CusServiceTypeResType } from './cr-service-type.type'


export const customerServiceTypeApi = {
    getAll: ({
        isActived
    }: {
        isActived?: number
    }) => http.get<CusServiceTypeResType[]>('/crm/ServicesType', {
        params: {
            isActived
        }
    }).then((res) => res.data),
    getById: (id: string) => http.get<CusServiceTypeResType>(`/crm/ServicesType/${id}`).then((res) => res.data),
    create: (data: CusServiceTypeReqType) => http.post('/crm/ServicesType', data).then((res) => res.data),
    update: (id: string, data: CusServiceTypeReqType) => http.put(`/crm/ServicesType/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/crm/ServicesType/${id}`).then((res) => res.data)
}
