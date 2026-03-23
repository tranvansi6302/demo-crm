import { z } from 'zod'
import { defineLangsSchema } from './df-langs.schema'

export type DefineLangsFormType = z.infer<ReturnType<typeof defineLangsSchema>>

export interface DefineLangsResType {
    id: string
    langDescription: string
    langVN: string
    langEN: string
}

export interface DefineLangsReqType {
    id: string
    langDescription: string
    langVN: string
    langEN: string
}

export interface DefineLangsUpdateReqType {
    langDescription: string
    langVN: string
    langEN: string
}
