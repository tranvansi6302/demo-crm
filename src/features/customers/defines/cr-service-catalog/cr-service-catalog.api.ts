import http from '~/config/axios.config'
import type { SuccessResponseAction } from '~/types/api-response.api'
import type { CusServiceCatalogReqType, CusServiceCatalogResType, GroupResType, ServicePricingHistoryResType, TaxResType } from './cr-service-catalog.type'

export const customerServiceCatalogApi = {
    getAll: ({
        isActived,
        ServTypeId,
        Search,
        ServPid
    }: {
        isActived?: number
        ServTypeId?: number
        Search?: string,
        ServPid?: number
    }) =>
        http
            .get<CusServiceCatalogResType[]>('/crm/ServicesCatalog', {
                params: {
                    isActived,
                    ServTypeId,
                    Search,
                    ServPid
                }
            })
            .then((res) => res.data),


    getAllHistoryByServiceId: ({
        ServiceId,
    }: {
        ServiceId?: number
    }) =>
        http
            .get<ServicePricingHistoryResType[]>('/crm/ServicesPriceHistory', {
                params: {
                    ServiceId
                }
            })
            .then((res) => res.data),

    getById: (id: number) => http.get<CusServiceCatalogResType>('/crm/ServicesCatalog/' + id).then((res) => res.data),
    create: (data: CusServiceCatalogReqType) => http.post<SuccessResponseAction>('/crm/ServicesCatalog', data),
    update: (id: number, data: CusServiceCatalogReqType) =>
        http.put<SuccessResponseAction>('/crm/ServicesCatalog/' + id, data),
    delete: (id: number) => http.delete<SuccessResponseAction>(`/crm/ServicesCatalog/${id}`),
    toggleStatus: (id: number, data: { isActived: 1 | 2 }) => http.put<SuccessResponseAction>(`/crm/ServicesCatalog/${id}`, data),


    getAllTax: () =>
        http
            .get<TaxResType[]>('/define/Tax',)
            .then((res) => res.data),
            
    getAllServiceGroup: () =>
        http
            .get<GroupResType[]>('/crm/ServicesGroup',)
            .then((res) => res.data),
}
