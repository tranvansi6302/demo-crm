import http from '~/config/axios.config'
import type { RoleResType } from './hr-define-role.type'

export const roleApi = {
    getAll: () => http.get<RoleResType[]>('/hrm/EmployeeRole').then((res) => res.data)
}
