import http from '~/config/axios.config'
import type { CusScaleFormReqType, CusScaleResType } from './cr-define-scale.type'

export const customerScaleApi = {
    getAll: (
        {
            isActived
        }: {
            isActived?: boolean
        }
    ) => http.get<CusScaleResType[]>('/crm/CustomerScale', {
        params: {
            isActived
        }
    }).then((res) => res.data),
    getById: (id: string) => http.get<CusScaleResType>(`/crm/CustomerScale/${id}`).then((res) => res.data),
    create: (data: CusScaleFormReqType) => http.post('/crm/CustomerScale', data).then((res) => res.data),
    update: (id: string, data: CusScaleFormReqType) => http.put(`/crm/CustomerScale/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/crm/CustomerScale/${id}`).then((res) => res.data)
}
