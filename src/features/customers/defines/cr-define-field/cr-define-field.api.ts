import http from '~/config/axios.config'
import type { FieldFormResType, FieldResType } from './cr-define-field.type'

export const customerFieldApi = {
    getAll: (
        {
            isActived
        }: {
            isActived?: boolean
        }
    ) => http.get<FieldResType[]>('/crm/CustomerField', {
        params: {
            isActived
        }
    }).then((res) => res.data),
    getById: (id: string) => http.get<FieldResType>(`/crm/CustomerField/${id}`).then((res) => res.data),
    create: (data: FieldFormResType) => http.post('/crm/CustomerField', data).then((res) => res.data),
    update: (id: string, data: FieldFormResType) => http.put(`/crm/CustomerField/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/crm/CustomerField/${id}`).then((res) => res.data)
}
