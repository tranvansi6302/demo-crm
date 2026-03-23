import http from '~/config/axios.config'
import type {
    CustomerRevenueResType,
    QdContractorPriceCountResType,
    QuotationSummaryDataResType,
    ReportServiceGroupRevenueResType,
    SrMinistryMameResType,
    CustomerDetailResType,
    ReportContractorDetailResType
} from './home.type'

export const homeApi = {
    getReportContractorRevenue: (from: number, to: number) =>
        http
            .get<
                QdContractorPriceCountResType[]
            >(`/crm/ServiceQuotationReport/GetReportContractorRevenue?startDate=${from}&endDate=${to}`)
            .then((res) => res.data),

    getQuotationReportSummary: (from: number, to: number) =>
        http
            .get<QuotationSummaryDataResType>(
                `/crm/ServiceQuotationReport/GetQuotationReportSummary?startDate=${from}&endDate=${to}`
            )
            .then((res) => res.data),

    getCustomerRevenueByQuotation: (from: number, to: number) =>
        http
            .get<CustomerRevenueResType[]>(`/crm/CustomerCatalog/GetCustomerRevenueByQuotation?startDate=${from}&endDate=${to}`)
            .then((res) => res.data),

    getReportQuotationDetail: (from: number, to: number, pageNumber: number = 1, pageSize: number = 10) =>
        http
            .get<any>(
                `/crm/ServiceQuotationReport/GetReportQuotationDetail?startDate=${from}&endDate=${to}&pageNumber=${pageNumber}&pageSize=${pageSize}`
            )
            .then((res) => res.data),

    getSampleReceiptMinistryReport: () =>
        http.get<SrMinistryMameResType[]>(`/crm/SampleReceipt/GetSampleReceiptMinistryReport`).then((res) => res.data),

    getReportServiceGroupRevenue: () =>
        http.get<ReportServiceGroupRevenueResType[]>(`/crm/ServicesCatalog/GetReportServiceGroupRevenue`).then((res) => res.data),
    getReportCustomerDetail: (from: number, to: number) =>
        http
            .get<CustomerDetailResType[]>(`/crm/CustomerCatalog/GetReportCustomerDetail?startDate=${from}&endDate=${to}`)
            .then((res) => res.data),

    getReportContractorDetail: (from: number, to: number) =>
        http
            .get<
                ReportContractorDetailResType[]
            >(`/crm/ServiceQuotationReport/GetReportContractorDetail?startDate=${from}&endDate=${to}`)
            .then((res) => res.data)
}
