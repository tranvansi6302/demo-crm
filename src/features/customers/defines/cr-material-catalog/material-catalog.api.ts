import http from '~/config/axios.config'
import type {
    MaterialDetailResType,
    MaterialReqType,
    MaterialStatisticsResType,
    SupplierCostByMonthResType,
    InvoiceBySupplierResType,
    SupplierCostSummaryResType,
    PurchaseOrderResType,
    CreatePurchaseOrderReqType,
    UpdatePurchaseOrderReqType,
    PurchaseDetailStatisticResType,
    WarehouseImportSummaryResType
} from './material-catalog.type'

export const materialApi = {
    getAll: ({
        MaterialsName,
        isActived,
        isDescending
    }: {
        isActived?: number
        isDescending?: boolean
        MaterialsName?: string
    }) =>
        http
            .get<{
                result: {
                    data: MaterialDetailResType[]
                }
            }>('/crm/MaterialsCatalog', {
                params: {
                    isActived,
                    MaterialsName,
                    isDescending
                }
            })
            .then((res) => res.data?.result?.data),
    getTotal: () => http.get<MaterialStatisticsResType>('/crm/MaterialsCatalog/GetTotal').then((res) => res.data),
    getReportSupplierCostByMonth: (year: number) =>
        http
            .get<SupplierCostByMonthResType[]>('/product/SupplierCatalog/GetReportSupplierCostByMonth', {
                params: { year }
            })
            .then((res) => res.data),
    getReportInvoiceBySupplier: (params?: { startDate?: number; endDate?: number; supplierId?: number }) =>
        http
            .get<InvoiceBySupplierResType[]>('/product/SupplierCatalog/GetReportInvoiceBySupplier', { params })
            .then((res) => res.data),
    getReportSupplierCostSummary: (params?: { year?: number; month?: number }) =>
        http
            .get<SupplierCostSummaryResType[]>('/product/SupplierCatalog/GetReportSupplierCostSummary', { params })
            .then((res) => res.data),
    getReportPurchaseDetailStatistic: (params?: { startDate?: number; endDate?: number; supplierId?: number }) =>
        http
            .get<PurchaseDetailStatisticResType[]>('/warehouse/PurchaseDetail/GetReportPurchaseDetailStatistic', { params })
            .then((res) => res.data),
    getReportWarehouseImportSummary: (params?: { startDate?: number; endDate?: number; supplierId?: number }) =>
        http
            .get<WarehouseImportSummaryResType[]>('/warehouse/WHCatalog/GetReportWarehouseImportSummary', { params })
            .then((res) => res.data),
    createPurchaseOrder: (data: CreatePurchaseOrderReqType) =>
        http.post('/warehouse/PurchaseOrder', data).then((res) => res.data),
    getAllPurchaseOrders: (params?: {
        isActived?: number
        isDescending?: boolean
        orderCode?: string
        startDate?: number // timestamp
        endDate?: number // timestamp
        supplierId?: number
    }) => http.get<PurchaseOrderResType[]>('/warehouse/PurchaseOrder', { params }).then((res) => res.data),
    getPurchaseOrderById: (id: number) =>
        http.get<PurchaseOrderResType>(`/warehouse/PurchaseOrder/${id}`).then((res) => res.data),
    updatePurchaseOrder: (id: number, data: UpdatePurchaseOrderReqType) =>
        http.put(`/warehouse/PurchaseOrder/${id}`, data).then((res) => res.data),
    getById: (id: string) => http.get<MaterialDetailResType>(`/crm/MaterialsCatalog/${id}`).then((res) => res.data),
    create: (data: MaterialReqType) => http.post('/crm/MaterialsCatalog', data).then((res) => res.data),
    update: (id: string, data: MaterialReqType) => http.put(`/crm/MaterialsCatalog/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/crm/MaterialsCatalog/${id}`).then((res) => res.data)
}
