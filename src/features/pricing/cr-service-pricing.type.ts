export interface ServPricing {
    id: number
    spdetailPid: number
    spdetailEmployeeId: number
    spdetailDate: number
    spId: number
    servicesId: number
    pricingTotal: number
    unitId: number
    unitName: string | null
    isActived: number
}

export interface ServTypeInfo {
    stCode: string
    stName: string
    stDescription: string
    stOrder: number
    isActived: number
    id: number
}

export interface CustomerServicePricingResType {
    servPricing: ServPricing | null
    servCatalogChildren: CustomerServicePricingResType[]
    servPid: number
    servTypeId: number | null
    servIcon: string | null
    servCode: string | null
    servName: string
    servDescription: string | null
    servOrder: number
    isActived: number
    servTypeInfo: ServTypeInfo | null
    id: number
}

export interface ServicePricingDetailReq {
    spdetailPid: number
    spdetailEmployeeId: number
    spId: number
    servicesId: number
    pricingTotal: number
    unitId: number
    isActived?: number
}


export interface ServicePricingResType {
    spName: string
    spApplyDate: number
    spCreatedDate: number
    companyId: number
    spEmployeeId: number
    isActived: number
    id: number
}
