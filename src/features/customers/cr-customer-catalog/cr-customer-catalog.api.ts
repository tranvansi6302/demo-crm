import http from '~/config/axios.config'
import type { PaginationResponse, SuccessResponseAction } from '~/types/api-response.api'
import type { CreateCustomerCatalogReqType, CustomerCatalogResType, CustomerMonthlyDataResType, CustomerStatisticsResType, CustomerTypeReportResType } from './cr-customer-catalog.type'

export const customerCatalogApi = {
    getAll: ({
        isActived,
        pageNumber,
        pageSize,
        search
    }: // isDescending
        {
            search?: string
            isActived?: number
            pageNumber: number
            pageSize: number
            isDescending?: boolean
        }) =>
        http
            .get<PaginationResponse<CustomerCatalogResType>>('/crm/CustomerCatalog', {
                params: {
                    isActived,
                    pageNumber,
                    pageSize,
                    search
                    // empRoleId,
                    // degreeId,
                    // traMajId,
                    // isDescending
                }
            })
            .then((res) => res.data),

    getAllActived: ({
        isActived,
        search
    }: // isDescending
        {
            search?: string
            isActived?: number
        }) =>
        http
            .get<CustomerCatalogResType[]>('/crm/CustomerCatalog', {
                params: {
                    isActived,
                    search
                }
            })
            .then((res) => res.data),

    getById: (id: number) => http.get<CustomerCatalogResType>('/crm/CustomerCatalog/' + id).then((res) => res.data),
    create: (data: CreateCustomerCatalogReqType) => http.post<SuccessResponseAction>('/crm/CustomerCatalog', data),
    update: (id: number, data: CreateCustomerCatalogReqType) =>
        http.put<SuccessResponseAction>('/crm/CustomerCatalog/' + id, data),
    delete: (id: number) => http.delete<SuccessResponseAction>(`/crm/CustomerCatalog/${id}`),
    toggleStatus: (id: number, data: { isActived: 1 | 2 }) => http.put<SuccessResponseAction>(`/crm/CustomerCatalog/${id}`, data),


    // ========================== Report Customer Catalog ==========================

    getReportCustomerMonthlySummary: ({ year }: { year: number }) =>
        http
            .get<CustomerMonthlyDataResType[]>('/crm/CustomerCatalog/GetReportCustomerMonthlySummary/' + year)
            .then((res) => res.data),

    getReportCustomerTypeTotal: () =>
        http
            .get<CustomerTypeReportResType[]>('/crm/CustomerCatalog/GetReportCustomerTypeTotal')
            .then((res) => res.data),

    getReportCustomerTotal: () =>
        http
            .get<CustomerStatisticsResType>('/crm/CustomerCatalog/GetReportCustomerTotal')
            .then((res) => res.data),
}
