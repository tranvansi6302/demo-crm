import http from '~/config/axios.config'
import type { DefineUnitReqType, DefineUnitResType } from './df-unit.type'

export const defineUnitApi = {
    getAll: ({
        isActived
    }: {
        isActived?: number
    }) => http.get<DefineUnitResType[]>('/define/DefineUnit', {
        params: {
            isActived,
        }
    }).then((res) => res.data),
    getById: (id: string) => http.get<DefineUnitResType>(`/define/DefineUnit/${id}`).then((res) => res.data),
    create: (data: DefineUnitReqType) => http.post('/define/DefineUnit', data).then((res) => res.data),
    update: (id: string, data: DefineUnitReqType) => http.put(`/define/DefineUnit/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/define/DefineUnit/${id}`).then((res) => res.data)
}
