import type z from 'zod'
import type { bankSchema } from './hr-define-bank.schema'

export interface BankResType {
    id: string
    bankName: string
}

export interface BankFormResType extends z.infer<ReturnType<typeof bankSchema>> {}
