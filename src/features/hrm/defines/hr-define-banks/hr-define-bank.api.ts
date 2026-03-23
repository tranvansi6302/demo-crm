import http from '~/config/axios.config'
import type { BankFormResType, BankResType } from './hr-define-bank.type'

export const bankApi = {
    getAll: () => http.get<BankResType[]>('/hrm/Bank').then((res) => res.data),
    getById: (id: string) => http.get<BankFormResType>(`/hrm/Bank/${id}`).then((res) => res.data),
    create: (data: BankFormResType) => http.post('/hrm/Bank', data).then((res) => res.data),
    update: (id: string, data: BankFormResType) => http.put(`/hrm/Bank/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/hrm/Bank/${id}`).then((res) => res.data)
}
