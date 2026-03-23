import type z from 'zod'
import type { contractTypeSchema } from './hr-define-contract-type.schema'

export interface ContractTypeResType {
    id: number
    contractTypeCode: string
    contractTypeName: string
}

export interface ContractTypeFormReqType extends z.infer<ReturnType<typeof contractTypeSchema>> {}
