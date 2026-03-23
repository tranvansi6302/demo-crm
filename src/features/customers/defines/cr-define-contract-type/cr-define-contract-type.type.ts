import type z from 'zod'
import type { customerContractTypeSchema } from './cr-define-contract-type.schema'

export interface CustomerContractTypeResType {
    id: string
    name: string
    isActived: number
}
export type CustomerContractTypeFormType = z.infer<ReturnType<typeof customerContractTypeSchema>>

export interface CustomerContractTypeReqType
    extends Omit<z.infer<ReturnType<typeof customerContractTypeSchema>>,
        'isActived'
    > {
    isActived: number
}
