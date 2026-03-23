import http from '~/config/axios.config'
import type { DefineUploadFileReqType, DefineUploadFileResType } from './df-upload-file.type'

export const defineUploadFileApi = {
    getAll: ({
        isActived
    }: {
        isActived?: number
    }) => http.get<DefineUploadFileResType[]>('/Define/UploadedFile', {
        params: {
            isActived
        }
    }).then((res) => res.data),
    getById: (id: string) => http.get<DefineUploadFileResType>(`/Define/UploadedFile/${id}`).then((res) => res.data),
    create: (data: DefineUploadFileReqType) => http.post('/Define/UploadedFile', data).then((res) => res.data),
    update: (id: string, data: DefineUploadFileReqType) => http.put(`/Define/UploadedFile/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/Define/UploadedFile/${id}`).then((res) => res.data)
}
