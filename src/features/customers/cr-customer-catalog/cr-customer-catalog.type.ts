import type z from 'zod'
import type { customerSchema } from './cr-customer-catalog.schema'

export type CreateCustomerCatalogReqType = z.infer<ReturnType<typeof customerSchema>>

export interface LocalInfo {
    localWardInfo: {
        id: number
        districtId: number
    }
    localDistrictInfo: any | null
    localProvinceInfo: {
        id: number
    }
    webLocalInfo: any | null
    wardsInfoV2: any | null
    provinceInfoV2: any | null
    childWards: any | null
}

export interface PartnerCatalog {
    partnerCode: string
    partnerName: string
    isActived: boolean
    id: number
}

export interface CustomerCatalogResType {
    countryName: string | null
    ward: LocalInfo
    bankName: string | null
    typeName: string | null
    statusName: string | null
    scaleName: string | null
    sourceName: string | null
    fieldName: string | null
    groupName: string | null
    partnerCatalog: PartnerCatalog | null
    companyAddress: string

    companyCode: string | null
    companyName: string | null
    companyTaxCode: string | null
    companyImage: string | null
    companyTel: string | null
    companyEmail: string | null
    companyWebsite: string | null

    firstName: string | null
    lastName: string | null
    gender: boolean | null
    birthday: number | null

    telContact: string | null
    createdDate: number | null

    companyAccountNumber: string | null
    address: string | null

    partnerId: number | null
    wardId: number | null
    bankId: number | null
    countryId: number | null
    typeId: number | null
    scaleId: number | null
    sourceId: number | null
    fieldId: number | null
    groupId: number | null
    statusId: number | null
    userId: number
    isActived: number
    id: number
    contactPerson: string
    taxCode: string
    email: string
    cusIntermediaryContactPerson?: string
    cusIntermediaryTelContact?: string
}

export interface CustomerCatalogStatisticResType {
    overview: {
        totalUsers: number
        activeUsers: number
    }
    timeStats: {
        usersByMonth: {
            month: string
            count: number
        }[]
    }
    typeStats: {
        typeId: number
        typeName: string
        count: number
    }[]
    contactStats: {
        hasPhone: number
        hasEmail: number
        missingContact: number
    }
    dataQualityStats: {
        missingFullName: number
        missingPhone: number
        missingEmail: number
    }
}



export interface CustomerStatisticsResType {
    totalCustomers: number;
    totalQuotationCustomers: number;
    activeCustomersTotal: number;
    inactiveCustomersTotal: number;
    deletedCustomersTotal: number;
}

export interface CustomerTypeReportResType {
    typeId: number;
    typeName: string;
    totalCustomer: number;
}

export interface CustomerMonthlyDataResType {
    year: number;          // Năm thống kê (VD: 2026)
    month: number;         // Tháng (1 - 12)
    totalCustomers: number; // Tổng số khách hàng
    totalCreated: number;   // Số lượng tạo mới trong tháng
    totalActive: number;    // Số lượng đang hoạt động
    totalDeleted: number;   // Số lượng đã xóa
}
