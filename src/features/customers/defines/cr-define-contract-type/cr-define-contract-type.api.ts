import http from '~/config/axios.config'
import type { CustomerContractTypeReqType, CustomerContractTypeResType, } from './cr-define-contract-type.type'

export const customerContractsTypeApi = {
    getAll: (
        {
            isActived
        }: {
            isActived?: number
        }
    ) => http.get<CustomerContractTypeResType[]>('/crm/ContractsType', {
        params: {
            isActived
        }
    }).then((res) => res.data),
    getById: (id: string) => http.get<CustomerContractTypeResType>(`/crm/ContractsType/${id}`).then((res) => res.data),
    create: (data: CustomerContractTypeReqType) => http.post('/crm/ContractsType', data).then((res) => res.data),
    update: (id: string, data: CustomerContractTypeReqType) => http.put(`/crm/ContractsType/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/crm/ContractsType/${id}`).then((res) => res.data)
}
