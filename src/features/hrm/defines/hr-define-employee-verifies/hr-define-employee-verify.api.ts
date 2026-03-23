import http from '~/config/axios.config'
import type { EmployeeVerifyFormReqType, EmployeeVerifyResType } from './hr-define-employee-verify.type'

export const employeeVerifyApi = {
    getAll: () => http.get<EmployeeVerifyResType[]>('/hrm/EmployeeVerify').then((res) => res.data),
    getById: (id: string) => http.get<EmployeeVerifyResType>(`/hrm/EmployeeVerify/${id}`).then((res) => res.data),
    create: (data: EmployeeVerifyFormReqType) => http.post('/hrm/EmployeeVerify', data).then((res) => res.data),
    update: (id: string, data: EmployeeVerifyFormReqType) => http.put(`/hrm/EmployeeVerify/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/hrm/EmployeeVerify/${id}`).then((res) => res.data)
}
