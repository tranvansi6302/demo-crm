import http from '~/config/axios.config'
import type { SupplierResType } from './supplier.type'

export const supplierApi = {
    getAll: ({ isActived }: { isActived?: number }) =>
        http
            .get<SupplierResType[]>('/product/SupplierCatalog', {
                params: {
                    isActived
                }
            })
            .then((res) => res.data),
    getById: (id: string) => http.get<SupplierResType>(`/product/SupplierCatalog/${id}`).then((res) => res.data),
    create: (data: any) => http.post('/product/SupplierCatalog', data).then((res) => res.data),
    update: (id: string, data: any) => http.put(`/product/SupplierCatalog/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/product/SupplierCatalog/${id}`).then((res) => res.data)
}
