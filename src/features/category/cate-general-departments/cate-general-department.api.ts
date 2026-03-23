import http from '~/config/axios.config'
import type z from 'zod'
import type { generalDepartmentSchema } from './cate-general-department.schema'
import type { GeneralDepartmentResType } from './cate-general-department.type'

export const generalDepartmentApi = {
    getAll: (isActived?: boolean) => {
        const params = isActived !== undefined ? { isActived } : {}
        return http.get<GeneralDepartmentResType[]>('/define/Department', { params }).then((res) => res.data)
    },
    getById: (id: string) => http.get<GeneralDepartmentResType>(`/define/Department/${id}`).then((res) => res.data),
    create: (data: z.infer<ReturnType<typeof generalDepartmentSchema>>) =>
        http.post('/define/Department', data).then((res) => res.data),
    update: (id: string, data: z.infer<ReturnType<typeof generalDepartmentSchema>>) =>
        http.put(`/define/Department/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/define/Department/${id}`).then((res) => res.data)
}
