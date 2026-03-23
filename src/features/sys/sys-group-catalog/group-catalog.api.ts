import http from '~/config/axios.config'
import type { GroupCatalogCreateReqType, GroupCatalogResType } from './group-catalog.type'

export const groupCatalogApi = {
    getAll: () => http.get<GroupCatalogResType[]>('/sys/GroupCatalog').then((res) => res.data),

    create: (data: GroupCatalogCreateReqType) =>
        http.post<GroupCatalogResType>('/sys/GroupCatalog', data).then((res) => res.data),

    update: (id: number, data: GroupCatalogCreateReqType) =>
        http.put<GroupCatalogResType>(`/sys/GroupCatalog/${id}`, data).then((res) => res.data),

    delete: (id: number) => http.delete(`/sys/GroupCatalog/${id}`).then((res) => res.data)
}
