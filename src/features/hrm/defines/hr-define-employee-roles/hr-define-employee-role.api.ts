import http from '~/config/axios.config'
import type { EmployeeRoleFormReqType, EmployeeRoleResType } from './hr-define-employee-role.type'
export const employeeRoleApi = {
    getAll: () => http.get<EmployeeRoleResType[]>('/hrm/EmployeeRole').then((res) => res.data),
    getById: (id: string) => http.get<EmployeeRoleResType>(`/hrm/EmployeeRole/${id}`).then((res) => res.data),
    create: (data: EmployeeRoleFormReqType) => http.post('/hrm/EmployeeRole', data).then((res) => res.data),
    update: (id: string, data: EmployeeRoleFormReqType) => http.put(`/hrm/EmployeeRole/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/hrm/EmployeeRole/${id}`).then((res) => res.data)
}
