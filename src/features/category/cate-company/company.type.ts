export interface CompanyResType {
    id: number
    countryName: string
    ward: {
        localWardInfo: {
            wardName: string
            wardNameEN: string
            wardFullName: string
            wardFullNameEN: string
            wardLatitude: number
            wardLongitude: number
            districtId: number
            id: number
        }
        localDistrictInfo: {
            districtName: string
            districtNameEN: string
            districtFullName: string
            districtFullNameEN: string
            districtLatitude: number
            districtLongitude: number
            provinceId: number
            id: number
        }
        localProvinceInfo: {
            provinceName: string
            provinceNameEN: string
            provinceFullName: string
            provinceFullNameEN: string
            provinceLatitude: number
            provinceLongitude: number
            keyLocalization: string
            id: number
        }
        provinceInfoV2: {
            name: string
            nameEn: string
            fullName: string
            fullNameEn: string
            latitude: number
            longitude: number
            wardPid: number
            keyLocalization: string
            childWards: null
            parentWards: null
            id: number
        }
        wardsInfoV2: {
            name: string
            nameEn: string
            fullName: string
            fullNameEn: string
            latitude: number
            longitude: number
            wardPid: number
            keyLocalization: string
            childWards: null
            parentWards: null
            id: number
        }
        webLocalInfo: {
            localization: string
            isActived: boolean
            id: string
        }
    }
    departments: Array<{
        departmentCode: string
        departmentName: string
        isActived: boolean
        id: number
    }>
    positions: Array<{
        positionCode: string
        positionName: string
        id: number
    }>
    companyPid: number
    taxCode: string
    name: string
    image: string
    tel: string
    email: string
    website: string
    founder: string
    ceo: string
    ceoImage: string | null
    ceoEmail: string
    ceoTel: string
    license: string
    countryId: string
    wardId: number
    address: string
    isActived: boolean
}

// Re-export CompanyFormReqType from schema to maintain backward compatibility
export type { CompanyFormReqType } from './company.schema'

export interface CompanyUpdateReqType {
    companyPid: number
    taxCode: string
    password: string
    name: string
    imageBase64?: string
    tel: string
    email: string
    website: string
    founder: string
    ceo: string
    ceoImageBase64?: string
    ceoEmail: string
    ceoTel: string
    license: string
    countryId: string
    address: string
    wardId: number
    isActived: boolean
    departmentIds: number[]
    positionIds: number[]
}

