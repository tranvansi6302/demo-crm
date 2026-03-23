import http from '~/config/axios.config'
import type { SalaryStructureFormReqType, SalaryStructureResType } from './hr-define-salary-structure.type'

export const salaryStructureApi = {
    getAll: () => http.get<SalaryStructureResType[]>('/hrm/SalaryStructure').then((res) => res.data),
    getById: (id: string) => http.get<SalaryStructureResType>(`/hrm/SalaryStructure/${id}`).then((res) => res.data),
    create: (data: SalaryStructureFormReqType) => http.post('/hrm/SalaryStructure', data).then((res) => res.data),
    update: (id: string, data: SalaryStructureFormReqType) =>
        http.put(`/hrm/SalaryStructure/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/hrm/SalaryStructure/${id}`).then((res) => res.data)
}
