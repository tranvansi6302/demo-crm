import type z from 'zod'
import type { defineMailSchema } from './df-mail.schema'

export interface DefineMailResType {
    emailConfigId: number
    totalSendToDay: number
    emailHistories: any[]
    companyId: number
    employeeId: number
    displayName: string
    host: string
    port: number
    userName: string
    password: string
    fromAddress: string
    bcc: string
    cc: string
    maxEmailsPerDay: number
    createdAt: number
    updatedAt: number | null
    isActived: number
    id: number
}

export type DefineMailFormType = z.infer<ReturnType<typeof defineMailSchema>>

export interface DefineMailReqType extends Omit<z.infer<ReturnType<typeof defineMailSchema>>, 'isActived'> {
    isActived: number
}
