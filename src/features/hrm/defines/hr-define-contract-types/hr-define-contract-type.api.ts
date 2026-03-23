import http from '~/config/axios.config'
import type { ContractTypeFormReqType, ContractTypeResType } from './hr-define-contract-type.type'

export const contractTypeApi = {
    getAll: () => http.get<ContractTypeResType[]>('/hrm/ContractType').then((res) => res.data),
    getById: (id: string) => http.get<ContractTypeResType>(`/hrm/ContractType/${id}`).then((res) => res.data),
    create: (data: ContractTypeFormReqType) => http.post('/hrm/ContractType', data).then((res) => res.data),
    update: (id: string, data: ContractTypeFormReqType) => http.put(`/hrm/ContractType/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/hrm/ContractType/${id}`).then((res) => res.data)
}
