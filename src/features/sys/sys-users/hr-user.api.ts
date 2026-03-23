import http from '~/config/axios.config'
import type { CreateEmployeeReqType, EmployeeResType } from './hr-user.type'
import type { PaginationResponse, SuccessResponseAction } from '~/types/api-response.api'

export const hrUserApi = {
    getAll: ({
        companyId,
        isActived,
        pageNumber,
        pageSize,
        empName,
        empCode,
        empRoleId,
        degreeId,
        traMajId,
        isDescending
    }: {
        companyId: number
        isActived?: number
        pageNumber: number
        pageSize: number
        empName?: string
        empCode?: string
        empRoleId?: number
        degreeId?: number
        traMajId?: number
        isDescending?: boolean
    }) =>
        http
            .get<PaginationResponse<EmployeeResType>>('/hrm/Employee', {
                params: {
                    companyId,
                    isActived,
                    pageNumber,
                    pageSize,
                    empName,
                    empCode,
                    empRoleId,
                    degreeId,
                    traMajId,
                    isDescending
                }
            })
            .then((res) => res.data),
    getAllWithEmployee: ({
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
            .get<PaginationResponse<EmployeeResType>>('/sys/User/FindUserEmployee', {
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
    getById: (id: number) => http.get<EmployeeResType>('/hrm/Employee/' + id).then((res) => res.data),
    create: (data: CreateEmployeeReqType) => http.post<SuccessResponseAction>('/hrm/Employee', data),
    update: (id: number, data: CreateEmployeeReqType) => http.put<SuccessResponseAction>('/hrm/Employee/' + id, data),
    delete: (id: number) => http.delete<SuccessResponseAction>(`/hrm/Employee/${id}`)
}
