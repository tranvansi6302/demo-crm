import type z from 'zod'
import type { salaryStructureSchema } from './hr-define-salary-structure.schema'

export interface SalaryStructureResType {
    id: number
    salaryStructCode: string
    salaryStructName: string
}

export interface SalaryStructureFormReqType extends z.infer<ReturnType<typeof salaryStructureSchema>> {}
