import http from '~/config/axios.config'
import type { SuccessResponseAction } from '~/types/api-response.api'
import type { SysUserResType } from './sys-user.type'

export const sysUserApi = {
    getAll: (search: string, isActived?: boolean, companyId?: number) =>
        http.get<SysUserResType[]>('/sys/User', { params: { search, isActived, companyId } }).then((res) => res.data),
    // Dùng để thêm nhân viên vào bảng user => thêm vào mới login được
    create: (data: { employeeId: number; groupIds: number[] }) => http.post<SuccessResponseAction>('/sys/User/ListGroup', data),
    delete: (id: number) => http.delete<SuccessResponseAction>(`/sys/User/${id}`),
    update: (id: number, data: { employeeId: number; groupIds: number[] }) =>
        http.put<SuccessResponseAction>(`/sys/User/${id}`, data)
}
