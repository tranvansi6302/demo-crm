import type z from 'zod'
import type { materialSchema } from './material-catalog.schema'

export type MaterialReqFormType = z.infer<ReturnType<typeof materialSchema>>

export interface MaterialReqType extends Omit<z.infer<ReturnType<typeof materialSchema>>, 'isActived'> {
    isActived: number
    emplCreatedId?: number
    emplUpdatedId?: number
}

interface IEmployee {
    empCitizenIdentity: string
    empCitizenIdentityDate: number // Timestamp
    empCitizenIdentityPlace: string
    empTaxCode: string
    empCode: string
    empFirstName: string
    empLastName: string
    empGender: boolean
    empBirthday: number // Timestamp
    empPlaceOfBirth: number
    empImage: string | null
    empTel: string
    empEmail: string
    empEducationLevel: string
    empJoinedDate: number // Timestamp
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
    isActived: number
    workModeId: number | null
    id: number
}

export interface MaterialDetailResType {
    emplCreated: IEmployee
    emplUpdated: IEmployee | null
    materialsCode: string
    materialsName: string
    unitName: string | null
    materialsDescription: string | null
    isActived: number
    createdDate: number // Timestamp
    emplCreatedId: number
    updatedDate: number | null
    emplUpdatedId: number | null
    id: number
}

export interface MaterialStatisticsResType {
    materialsTotal: number
    inactiveMaterialssTotal: number
    activeMaterialssTotal: number
    deletesMaterialssTotal: number
}

export interface SupplierCostByMonthResType {
    rowNumber: number
    supplierName: string
    january: number
    february: number
    march: number
    april: number
    may: number
    june: number
    july: number
    august: number
    september: number
    october: number
    november: number
    december: number
}

export interface InvoiceBySupplierResType {
    supplierName: string
    invoiceCode: string
    invoiceDateRaw: number // Timestamp
    invoiceDate: string
    totalAmount: number
}

export interface SupplierCostSummaryResType {
    supplierName: string
    supplierShortName: string | null
    totalAmount: number
    percentOfAllSuppliers: number
}

export interface PurchaseDetailReqType {
    detailId?: number // ID của detail khi update (có thể là 0 nếu là sản phẩm mới)
    orderId: number
    productId: number
    odQuantity: number
    odImportPrice: number
    odDiscountPrice: number
    proCode: string
    proName: string
    typName: string
    untName: string
    odTotal: number
    taxValues: number
    taxAmount: number
    odTotalAmount: number
    isActived: number
}

export interface PurchaseDetailResType {
    id: number
    orderId: number
    productId: number
    odQuantity: number
    odImportPrice: number
    odDiscountPrice: number
    productInfo: any | null
    proCode: string
    proName: string
    typName: string
    untName: string
    odTotal: number
    taxValues: number
    taxAmount: number
    odTotalAmount: number
    isActived: number
}

export interface PurchaseOrderResType {
    purchaseDetails: PurchaseDetailResType[]
    taxInfo: any | null
    supplierId: number
    orderDate: number // Timestamp
    payMedId: number
    ordShippingCost: number
    ordDiscountPayment: number
    taxId: number
    ordTotalPayment: number
    ordPaySupplier: number
    ordInvoice: boolean
    ordContract: boolean
    ordCreatedDate: number // Timestamp
    employeeId: number
    ordNote: string
    isActived: number
    orderCode: string
    id: number
}

export interface CreatePurchaseOrderReqType {
    supplierId: number
    orderDate: number // Timestamp
    payMedId: number
    ordShippingCost: number
    ordDiscountPayment: number
    taxId: number
    ordTotalPayment: number
    ordPaySupplier: number
    ordInvoice: boolean
    ordContract: boolean
    employeeId: number
    ordNote: string
    isActived: number
    orderCode: string
    insertPurchaseDetails: PurchaseDetailReqType[]
}

export interface UpdatePurchaseOrderReqType {
    supplierId: number
    orderDate: number // Timestamp
    payMedId: number
    ordShippingCost: number
    ordDiscountPayment: number
    taxId: number
    ordTotalPayment: number
    ordPaySupplier: number
    ordInvoice: boolean
    ordContract: boolean
    employeeId: number
    ordNote: string
    isActived: number
    orderCode: string
    insertPurchaseDetails: PurchaseDetailReqType[] // API dùng insertPurchaseDetails cho cả update
}

export interface PurchaseDetailStatisticResType {
    monthValue: number
    invoiceCount: string
    invoiceDateRaw: number // Timestamp
    invoiceDateText: string
    supplierName: string
    productCode: string
    productName: string
    unitName: string
    importPrice: number
    quantity: number
    amountNoVat: number
    taxPercent: number
    taxAmount: number
    amountWithVat: number
    invoiceTotal: number
}

export interface WarehouseImportSummaryResType {
    rowNumber: number
    productCode: string
    categoryName: string
    productName: string
    importQuantity: number
    totalBuyPrice: number
    totalTaxAmount: number
    totalAmount: number
}
