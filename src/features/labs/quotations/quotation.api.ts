import http from '~/config/axios.config'
import type {
    CreateQuotationReqType,
    GetAllSampleReciveDetailWithServiceParentResType,
    QuotationExecutionHistoryResType,
    QuotationResType,
    ReportQuotationResType
} from './quotation.type'

export const quotationApi = {
    getAll: (params?: { IsActived?: number; IsDescending?: boolean; TelPhone?: string; startDate?: number; endDate?: number }) =>
        http.get<QuotationResType[]>('/crm/ServiceQuotation', { params }).then((res) => res.data),

    getAllSampleWidthServiceParent: (id: number) =>
        http
            .get<
                GetAllSampleReciveDetailWithServiceParentResType[]
            >(`/crm/ServiceQuotationDetail/GetAllSampleReciveDetailWithServiceParent/${id}`)
            .then((res) => res.data),

    getById: (id: number) => http.get<QuotationResType>(`/crm/ServiceQuotation/GetDetailV2/${id}`).then((res) => res.data),

    getDetailV2: (id: number) => http.get<any>(`/crm/ServiceQuotation/GetDetailV2/${id}`).then((res) => res.data),

    create: (data: CreateQuotationReqType) => {
        return http.post('/crm/ServiceQuotation/CreateV2', data)
    },
    updateV2: (id: number, data: any) => {
        return http.put(`/crm/ServiceQuotation/UpdateV2/${id}`, data)
    },
    update: (id: number, data: CreateQuotationReqType) => {
        return http.put(`/crm/ServiceQuotation/${id}`, data)
    },
    // /crm/ServiceQuotation/ApprovedSampleQuotation?quotationId=5
    approvedSampleQuotation: (id: number) => {
        return http.put(`/crm/ServiceQuotation/ApprovedSampleQuotation?quotationId=${id}`)
    },
    delete: (id: number) => {
        return http.delete(`/crm/ServiceQuotation/${id}`)
    },
    updateActive: (id: number, isActived: number) => {
        return http.put(`/crm/ServiceQuotation/${id}`, { isActived })
    },
    downFile: (id: number, isdowload: boolean) => {
        return http.get(`/crm/ServiceQuotation/file`, {
            params: {
                isdowload,
                id
            },
            responseType: isdowload ? 'blob' : 'json'
        })
    },
    downFileExcel: (quotationId: number, isdowload: boolean) => {
        return http.get(`/crm/ServiceQuotation/fileExcel`, {
            params: {
                isdowload,
                quotationId
            },
            responseType: isdowload ? 'blob' : 'json'
        })
    },

    getReportQuotation: (startDate?: number, endDate?: number) =>
        http
            .get<ReportQuotationResType>('/crm/ServiceQuotationReport/GetServiceQuotationReportStatusSummary', {
                params: {
                    startDate,
                    endDate
                }
            })
            .then((res) => res.data),

    getQuotationExecutionHistory: (quotationId: number) =>
        http
            .get<QuotationExecutionHistoryResType[]>(`/crm/ServiceQuotation/GetQuotationExecutionHistory/${quotationId}`)
            .then((res) => res.data)
}
