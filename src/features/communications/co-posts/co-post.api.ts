import http from '~/config/axios.config'
import type { PostFormData } from './co-post.schema'
import type { PostCatalogResType } from './co-post.type'

export interface PostFilterParams {
    postTitle?: string
    topicId?: number
    isActived?: number
    pageNumber?: number
    pageSize?: number
}

export const postApi = {
    getAll: () => http.get<PostCatalogResType[]>('/hrm/PostCatalog').then((res) => res.data),
    getFiltered: (params: PostFilterParams) =>
        http
            .get<{
                items: PostCatalogResType[]
                totalItems: number
                pageNumber: number
                pageSize: number
                totalPages: number
            }>('/hrm/PostCatalog', { params })
            .then((res) => res.data),
    getById: (id: number) => http.get<PostCatalogResType>(`/hrm/PostCatalog/${id}`).then((res) => res.data),
    create: (data: PostFormData) => http.post('/hrm/PostCatalog', data),
    update: (id: number, data: PostFormData) => http.put(`/hrm/PostCatalog/${id}`, data),
    updateStatus: (id: number, isActived: number) => http.put(`/hrm/PostCatalog/${id}`, { isActived })
}

export interface PostFileCreateData {
    postId: number
    pfUrl: string
}

export const postFileApi = {
    create: (data: PostFileCreateData) => http.post('/hrm/PostFile', data).then((res) => res.data),
    delete: (id: number) => http.delete(`/hrm/PostFile/${id}`).then((res) => res.data)
}

export interface SendEmailPostData {
    sendEmployeeId: number | null
    toEmployeeIds: number[]
    replaceKeys?: { key: string; value: string }[] | null
    ipAddress?: string
    browser?: string
    isType?: boolean
    keyLangConfig?: string
    postId: number
}

export const sendEmailSocialPostApi = {
    send: (data: SendEmailPostData) => http.post('/define/EmailSend/SendEmailSocialPost', data).then((res) => res.data)
}
