import http from '~/config/axios.config'
import type { ServicePricingDetailReq, ServicePricingResType } from './cr-service-pricing.type'
import type { CusServicePricingReq } from './cr-sercive-pricing-form.schema'
import type { SuccessResponseAction } from '~/types/api-response.api'
import type { CusServiceCatalogResType } from '../customers/defines/cr-service-catalog/cr-service-catalog.type'

export const customerServicesPricingApi = {
    getAll: ({ isActived }: { isActived?: number }) =>
        http
            .get<ServicePricingResType[]>('/crm/ServicesPricing', {
                params: {
                    isActived
                }
            })
            .then((res) => res.data),
    getAllApply: ({ ServTypeId, Search }: { ServTypeId?: number; Search?: string }) =>
        http
            .get<CusServiceCatalogResType[]>('/crm/ServicesPricing/Apply', {
                params: {
                    ServTypeId,
                    Search
                }
            })
            .then((res) => res.data),
    getById: (id: number) => http.get<ServicePricingResType>(`/crm/ServicesPricing/${id}`).then((res) => res.data),
    create: (data: CusServicePricingReq) => http.post('/crm/ServicesPricing', data).then((res) => res.data),
    update: (id: number, data: CusServicePricingReq) => http.put(`/crm/ServicesPricing/${id}`, data).then((res) => res.data),
    toggleStatus: (id: number, data: { isActived: 1 | 0 }) => http.put<SuccessResponseAction>(`/crm/ServicesPricing/${id}`, data),


    createPricingDetail: (data: ServicePricingDetailReq) => http.post('/crm/ServicesPricingDetail', data).then((res) => res.data),
}
