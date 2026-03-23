import http from '~/config/axios.config'
import type { CompanyFormReqType } from './company.schema'
import type { CompanyResType } from './company.type'
import type { PaginationResponse, SuccessResponseAction } from '~/types/api-response.api'

export const companyApi = {
    getAll: ({
        pageNumber,
        pageSize,
        companyId,
        companyName,
        isActived,
        isDescending
    }: {
        pageNumber?: number
        pageSize?: number
        companyId?: number
        companyName?: string
        isActived?: boolean
        isDescending?: boolean
    }) =>
        http
            .get<PaginationResponse<CompanyResType>>('/define/Company', {
                params: {
                    pageNumber,
                    pageSize,
                    companyId,
                    companyName,
                    isActived,
                    isDescending
                }
            })
            .then((res) => res.data),

    getAllSimple: () =>
        http
            .get<PaginationResponse<CompanyResType>>('/define/Company', {
                params: {
                    pageNumber: 1,
                    pageSize: 1000,
                    isActived: true
                }
            })
            .then((res) => res.data.items),
    getById: (id: number) => http.get<CompanyResType>(`/define/Company/${id}`).then((res) => res.data),
    create: (data: CompanyFormReqType) => http.post<SuccessResponseAction>('/define/Company', data),
    update: (id: number, data: CompanyFormReqType) => http.put(`/define/Company/${id}`, data).then((res) => res.data),
    delete: (id: number) => http.delete<SuccessResponseAction>(`/define/Company/${id}`)
}
