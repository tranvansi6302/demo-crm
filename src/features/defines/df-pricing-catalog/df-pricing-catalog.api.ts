import http from '~/config/axios.config'
import type { DefinePricingCatalogReqType, DefinePricingCatalogResType } from './df-pricing-catalog.type'

export const definePricingCatalogApi = {
    getAll: ({
        isActived
    }: {
        isActived?: number
    }) => http.get<DefinePricingCatalogResType[]>('/define/PricingCatalog', {
        params: {
            isActived,
        }
    }).then((res) => res.data),
    getById: (id: string) => http.get<DefinePricingCatalogResType>(`/define/PricingCatalog/${id}`).then((res) => res.data),
    create: (data: DefinePricingCatalogReqType) => http.post('/define/PricingCatalog', data).then((res) => res.data),
    update: (id: string, data: DefinePricingCatalogReqType) => http.put(`/define/PricingCatalog/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/define/PricingCatalog/${id}`).then((res) => res.data)
}
