import type z from 'zod'
import type { defineUploadFileSchema } from './df-upload-file.schema'
import type { DefineFileCateResType } from '../df-file-cate/df-file-cate.type'

export interface DefineUploadFileResType {
    id: number
    fileCategoryId: number
    fileName: string
    filePath: string
    fileType: string | null
    fileSize: number | null
    fileUploadDate: number
    fileUploadedBy: number | null
    fileDescription: string | null
    isActived: number
    fileCategory: DefineFileCateResType
}

export type DefineUploadFileFormType = z.infer<ReturnType<typeof defineUploadFileSchema>>

export interface DefineUploadFileReqType
    extends Omit<
        z.infer<ReturnType<typeof defineUploadFileSchema>>,
        'isActived'
    > {
    isActived: number
    fileUploadedBy?: number
}
