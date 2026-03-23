import type z from 'zod'
import type { employeeSchema } from './employee.schema'

export interface CreateEmployeeReqType extends Omit<z.infer<typeof employeeSchema>, 'empGender'> {
    empFirstName: string
    empLastName: string
    empGender: boolean
}

// file: types/employee/employee.res.type.ts

interface ProvinceInfo {
    provinceName: string
    provinceNameEN: string
    provinceFullName: string
    provinceFullNameEN: string
    provinceLatitude: number
    provinceLongitude: number
    keyLocalization: string
    fullName: string
    id: number
}

interface LocalWardInfo {
    wardName: string
    wardNameEN: string
    wardFullName: string
    wardFullNameEN: string
    wardLatitude: number
    wardLongitude: number
    districtId: number
    id: number
}

interface LocalDistrictInfo {
    districtName: string
    districtNameEN: string
    districtFullName: string
    districtFullNameEN: string
    districtLatitude: number
    districtLongitude: number
    provinceId: number
    id: number
}

interface LocalProvinceInfo {
    provinceName: string
    provinceNameEN: string
    provinceFullName: string
    provinceFullNameEN: string
    provinceLatitude: number
    provinceLongitude: number
    keyLocalization: string
    id: number
}

interface WebLocalInfo {
    localization: string
    isActived: boolean
    id: string
}

interface WardDetail {
    localWardInfo: LocalWardInfo
    wardsInfoV2: {
        fullName: string
        id: number
    }
    provinceInfoV2: {
        fullName: string
        id: number
    }
    localDistrictInfo: LocalDistrictInfo
    localProvinceInfo: LocalProvinceInfo
    webLocalInfo: WebLocalInfo
}

export interface EmployeeResType {
    employeeId: number

    // Quan trọng: đây là object, không còn là string nữa
    empPlaceOfBirthName: ProvinceInfo | null
    isUserAccount: boolean
    isActived: 0 | 1 | 2
    bankName: string
    degreeName: string
    maritalStatusName: string | null
    nationName: string | null
    religionName: string | null
    empRoleName: string
    traMajName: string
    countryName: string

    employeeCompany: {
        taxCode: string
        name: string
        email: string
        website: string
        address: string
        wardInfo: WardDetail
    }

    ward: WardDetail

    employeeVerifies: any[]

    empCitizenIdentity: string
    empTaxCode: string
    empCode: string
    empFirstName: string
    empLastName: string
    empGender: boolean
    empBirthday: number
    empPlaceOfBirth: number | null // id tỉnh
    empImage: string | null
    empTel: string
    empEmail: string
    empEducationLevel: string
    empJoinedDate: number
    companyId: number
    degreeId: number
    traMajId: number
    empAccountNumber: string
    bankId: number
    nationId: number
    religionId: number
    maritalId: number
    empRoleId: number
    countryId: string
    empPlaceOfResidenceAddress: string
    empPlaceOfResidenceWardId: number
    empCitizenIdentityDate: number
    empCitizenIdentityPlace: string
    id: number
    employeeCompanyDepartment: {
        id: number
        employeeId: number
        cdId: number
        departmentId: number
        departmentCode: string
        departmentName: string
    }[]
}
