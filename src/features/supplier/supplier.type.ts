export interface SupplierResType {
    id: number
    tax: string
    name: string
    description: string | null
    logo: string | null
    tel: string | null
    email: string | null
    website: string | null
    address: string | null
    wardId: number | null
    supShortName: string
    supplierCode: string
    createdDate: number
    directorName: string | null
    directorNameTel: string | null
    bankAccount: string
    bankId: number
    chiefAccountantName: string | null
    chiefAccountantTel: string | null
    note: string | null
    isActived: number
    bankName: string

    ward: WardInfo | null
    supplierVerify: null
}

export interface WardInfo {
    wardsInfoV2: WardDetail | null
    provinceInfoV2: ProvinceDetail | null
    childWards: WardDetail[] | null
}

export interface WardDetail {
    id: number
    name: string
    code?: string
    fullName?: string
}

export interface ProvinceDetail {
    id: number
    name: string
    code?: string
}
