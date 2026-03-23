import http from '~/config/axios.config'
import type { GetQuotationReportSummaryResType, GetServiceTypeReportResType, StatusReportItem } from './welcome.type'

export const welcomeApi = {
    getQuotationReportSummary: () =>
        http
            .get<GetQuotationReportSummaryResType>('/crm/ServiceQuotationReport/GetQuotationReportSummary')
            .then((res) => res.data),

    getByDay: (date: number) =>
        http
            .get<StatusReportItem[]>(`/crm/ServiceQuotationReport/GetServiceQuotationReportByDayStatus?day=${date}`)
            .then((res) => res.data),

    getByMonth: (month: number, year: number) =>
        http
            .get<StatusReportItem[]>(
                `/crm/ServiceQuotationReport/GetServiceQuotationReportByMonthStatus?month=${month}&year=${year}`
            )
            .then((res) => res.data),

    getByYear: (year: number) =>
        http
            .get<StatusReportItem[]>(`/crm/ServiceQuotationReport/GetServiceQuotationReportByYearStatus?year=${year}`)
            .then((res) => res.data),

    getByRange: (from: number, to: number) =>
        http
            .get<StatusReportItem[]>(
                `/crm/ServiceQuotationReport/GetServiceQuotationReportByDateRangeStatus?startDate=${from}&endDate=${to}`
            )
            .then((res) => res.data),

    getServiceTypeReport: (from: number, to: number) =>
        http
            .get<GetServiceTypeReportResType[]>(`/crm/ServicesType/GetServiceTypeReport?startDate=${from}&endDate=${to}`)
            .then((res) => res.data)
}
