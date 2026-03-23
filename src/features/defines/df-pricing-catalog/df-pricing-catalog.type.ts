import type z from 'zod'
import type { definePricingCatalogSchema, } from './df-pricing-catalog.schema'

export interface DefinePricingCatalogResType {
    id: string
    pricIcon: string
    pricCode: string
    pricPricingVnd: number
    isActived: number
}

export type DefinePricingCatalogFormType = z.infer<ReturnType<typeof definePricingCatalogSchema>>


export interface DefinePricingCatalogReqType
    extends Omit<
        z.infer<ReturnType<typeof definePricingCatalogSchema>>,
        'isActived' | 'pricPricingVnd'
    > {
    isActived: number
    pricPricingVnd: number
}