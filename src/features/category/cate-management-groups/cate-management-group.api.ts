import http from '~/config/axios.config'
import type z from 'zod'
import type { managementGroupSchema } from './cate-management-group.schema'
import type { ManagementGroupResType } from './cate-management-group.type'

export const managementGroupApi = {
    getAll: (isActived?: boolean) => {
        const params = isActived !== undefined ? { isActived } : {}
        return http.get<ManagementGroupResType[]>('/define/ManagementGroup', { params }).then((res) => res.data)
    },
    getById: (id: string) => http.get<ManagementGroupResType>(`/define/ManagementGroup/${id}`).then((res) => res.data),
    create: (data: z.infer<ReturnType<typeof managementGroupSchema>>) =>
        http.post('/define/ManagementGroup', data).then((res) => res.data),
    update: (id: string, data: z.infer<ReturnType<typeof managementGroupSchema>>) =>
        http.put(`/define/ManagementGroup/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/define/ManagementGroup/${id}`).then((res) => res.data)
}
