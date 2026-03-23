import http from '~/config/axios.config'
import type { CreateEmployeeReqType, EmployeeResType } from './employee.type'
import type { PaginationResponse, SuccessResponseAction } from '~/types/api-response.api'

export const employeeApi = {
    getAll: ({
        companyId,
        isActived,
        pageNumber,
        pageSize,
        departmentId,
        search,
        empRoleId,
        degreeId,
        traMajId,
        isDescending,
        sortBy
    }: {
        companyId: number
        isActived?: number
        pageNumber: number
        pageSize: number
        search?: string
        departmentId?: number
        empRoleId?: number
        degreeId?: number
        traMajId?: number
        isDescending?: boolean
        sortBy?: string
    }) =>
        http
            .get<PaginationResponse<EmployeeResType>>('/hrm/Employee', {
                params: {
                    companyId,
                    isActived,
                    pageNumber,
                    pageSize,
                    search,
                    empRoleId,
                    degreeId,
                    traMajId,
                    isDescending,
                    departmentId,
                    sortBy
                }
            })
            .then((res) => res.data),
    getAllDisable: ({
        companyId,
        isActived,
        pageNumber,
        pageSize,
        search,
        empRoleId,
        degreeId,
        traMajId,
        isDescending,
        isUser
    }: {
        companyId: number
        isActived?: number
        pageNumber: number
        pageSize: number
        search?: string
        empRoleId?: number
        degreeId?: number
        traMajId?: number
        isDescending?: boolean
        isUser?: number
    }) =>
        http
            .get<PaginationResponse<EmployeeResType>>('/hrm/Employee/Disabled', {
                params: {
                    companyId,
                    isActived,
                    pageNumber,
                    pageSize,
                    search,
                    empRoleId,
                    degreeId,
                    traMajId,
                    isDescending,
                    isUser
                }
            })
            .then((res) => res.data),
    getById: (id: number) => http.get<EmployeeResType>('/hrm/Employee/' + id).then((res) => res.data),
    create: (data: CreateEmployeeReqType) => http.post<SuccessResponseAction>('/hrm/Employee', data),
    update: (id: number, data: CreateEmployeeReqType) => http.put<SuccessResponseAction>('/hrm/Employee/' + id, data),
    delete: (id: number) => http.delete<SuccessResponseAction>(`/hrm/Employee/${id}`),
    disabled: (id: number) => http.delete<SuccessResponseAction>(`/hrm/Employee/Disabled/${id}`),
    toggleStatus: (id: number, data: { isActived: 1 | 2 }) => http.put<SuccessResponseAction>(`/hrm/Employee/${id}`, data),
    changePassword: (id: number, data: { oldPassword: string; newPassword: string; confirmNewPassword: string }) =>
        http.put<SuccessResponseAction>(`/hrm/Employee/ChangePassword/${id}`, data),
    resetPassword: (id: number) => http.put<SuccessResponseAction>(`/hrm/Employee/ResetPassword/${id}`),
    updateStatus: (id: number, data: { isActived: 0 | 1 | 2 }) => http.put<SuccessResponseAction>('/hrm/Employee/' + id, data)
}
