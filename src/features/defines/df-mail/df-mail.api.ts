import http from '~/config/axios.config'
import type { DefineMailReqType, DefineMailResType } from './df-mail.type'

export const defineMailApi = {
    getAll: ({ isActived }: { isActived?: number }) =>
        http
            .get<DefineMailResType[]>('/define/EmailConfig', {
                params: {
                    isActived
                }
            })
            .then((res) => res.data),
    getById: (id: string) => http.get<DefineMailResType>(`/define/EmailConfig/${id}`).then((res) => res.data),
    getByCompanyId: (companyId: string | number) =>
        http.get<DefineMailResType>(`/define/EmailConfig/${companyId}`).then((res) => res.data),
    create: (data: DefineMailReqType) => http.post('/define/EmailConfig', data).then((res) => res.data),
    update: (id: string, data: DefineMailReqType) => http.put(`/define/EmailConfig/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/define/EmailConfig/${id}`).then((res) => res.data)
}
