import http from '~/config/axios.config'
import type { GetReportPendingWorkflowCountsResType, GetReportQuotationByCustomerResType, GetReportTopCustomerQuotationResType, GetTrackSampleReceiptResType, QuotationByEmployeeStatisticResType, QuotationMonthlyStatisticResType } from './process-statistic.type'

export const processStatisticApi = {

    GetReportPendingWorkflowCounts: ({ startDate, endDate }: { startDate: number; endDate: number }) =>
        http
            .get<GetReportPendingWorkflowCountsResType>('/crm/ServiceQuotationReport/GetReportPendingWorkflowCounts', {
                params: {
                    startDate,
                    endDate
                }
            })
            .then((res) => res.data),
    GetPendingTestItemsByPerformer: ({ employeeId, startDate, endDate }: { employeeId: number; startDate: number; endDate: number }) =>
        http
            .get<{ pendingTestItems: number }>('/crm/ServiceQuotationReport/GetPendingTestItemsByPerformer/', {
                params: {
                    employeeId,
                    startDate,
                    endDate
                }
            })
            .then((res) => res.data),

    GetReportQuotationMonthlySummary: ({ year }: { year: number }) =>
        http
            .get<QuotationMonthlyStatisticResType[]>('/crm/ServiceQuotationReport/GetReportQuotationMonthlySummary/' + year)
            .then((res) => res.data),

    getReportTopEmployeeQuotation: ({ top, from, to }: { top: number, from?: number, to?: number }) =>
        http
            .get<QuotationByEmployeeStatisticResType[]>('/crm/ServiceQuotationReport/GetReportTopEmployeeQuotation/' + top, {
                params: {
                    startDate: from,
                    endDate: to
                }
            })
            .then((res) => res.data),

    GetTrackSampleReceipt: ({ from, to }: { from?: number, to?: number }) =>
        http
            .get<GetTrackSampleReceiptResType[]>('/crm/SampleReceipt/GetTrackSampleReceipt', {
                params: {
                    startDate: from,
                    endDate: to
                }
            })
            .then((res) => res.data),

    getReportQuotationByCustomer: () =>
        http
            .get<GetReportQuotationByCustomerResType>('/crm/ServiceQuotationReport/GetReportQuotationByCustomer/')
            .then((res) => res.data),

    getReportTopCustomerQuotation: ({ top, from, to }: { top: number, from?: number, to?: number }) =>
        http
            .get<GetReportTopCustomerQuotationResType[]>('/crm/ServiceQuotationReport/GetReportTopCustomerQuotation/' + top, {
                params: {
                    startDate: from,
                    endDate: to
                }
            })
            .then((res) => res.data),

}
