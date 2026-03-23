export interface CusServiceCatalogResType {
    id: number
    servIcon?: string
    servCode?: string
    servName: string
    servDescription?: string
    servOrder?: number
    servTypeId?: number
    servPid?: number
    servPrice: number
    isUpdatedPrice: boolean
    departmentId: number
    isActived?: number
    servGroupId: number
    servModeId: number
    taxId: number
    servTypeInfo: {
        id: number
        isActived: number
        stCode: string
        stDescription: string
        stName: string
        stOrder: string
    }
    servCatalogChildren: CusServiceCatalogResType[]
    // servPricing?: {
    //     pricingTotal: number
    //     unitId: number
    //     unitName: string
    // }

    srtdLodValue: string
    srtdMethod: string
    srtdUnit: string
    servHplc?: boolean
    servGcFid?: boolean
    servGcMs?: boolean

    qdContractorName?: string
    qdContractorPrice?: number
    quantity?: number
}

export interface PricingType extends CusServiceCatalogResType {
    pricingTotal?: number | null
    unitId?: number | null
    unitName?: string | null
}

export type KeyPricingPlanType = keyof PricingType

export interface CusServiceCatalogReqType {
    servIcon?: string
    servCode?: string
    servTypeId?: number
    servName?: string
    servDescription?: string
    servOrder?: number
    servPid?: number
    isActived?: number
    servPrice?: number
    taxId?: number
    servModeId?: number
    srtdMethod?: string
    srtdUnit?: string
    srtdLodValue?: string
    servHplc?: boolean
    servGcFid?: boolean
    servGcMs?: boolean
}

interface ServiceCatalog {
    id: number
    servIcon: string | null
    servName: string
    servPricing: number
}

interface Employee {
    id: number
    empFirstName: string
    empLastName: string
    empGender: boolean
    empEmail: string
    empImage: string
}

export interface ServicePricingHistoryResType {
    id: number
    servicesId: number
    spEmployeeId: number
    spDate: number
    spId: number
    spPricingOld: number
    spPricingNew: number
    servicesCatalog: ServiceCatalog
    employee: Employee
}

export interface TaxResType {
    taxName: string
    taxValue: number
    isActived: number
    id: number
}

export interface GroupResType {
    sgName: string
    isActived: number
    id: number
}
