import http from '~/config/axios.config'
import type { DefineTestMethodReqType, DefineTestMethodResType, } from './df-test-method-catalog.type'

export const defineTestMethodApi = {
    getAll: ({
        isActived
    }: {
        isActived?: number
    }) => http.get<DefineTestMethodResType[]>('/define/TestMethodCatalog', {
        params: {
            isActived
        }
    }).then((res) => res.data),
    getById: (id: string) => http.get<DefineTestMethodResType>(`/define/TestMethodCatalog/${id}`).then((res) => res.data),
    create: (data: DefineTestMethodReqType) => http.post('/define/TestMethodCatalog', data).then((res) => res.data),
    update: (id: string, data: DefineTestMethodReqType) => http.put(`/define/TestMethodCatalog/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/define/TestMethodCatalog/${id}`).then((res) => res.data)
}
