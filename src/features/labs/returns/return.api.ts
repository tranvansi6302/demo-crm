import http from '~/config/axios.config'
import type {
    CreateSampleReturnReqType,
    GetAllQuotationDetailByReturnResType,
    GetReturnByQuotationIdResType,
    SampleReturnResType,
    ReportQuotationBySampleReturnResType
} from './return.type'

export const returnApi = {
    getAll: (
        isActived?: number,
        startDate?: number,
        endDate?: number,
        isDescending?: boolean,
        DepartmentId?: number,
        SrtdEmplPerformId?: number
    ) =>
        http
            .get<SampleReturnResType[]>('/crm/SampleReturn', {
                params: {
                    IsActived: isActived,
                    startDate,
                    endDate,
                    IsDescending: isDescending,
                    DepartmentId,
                    SrtdEmplPerformId
                }
            })
            .then((res) => res.data),
    getAllQuotationByReturn: (status?: number, startDate?: number, endDate?: number) =>
        http
            .get<GetAllQuotationDetailByReturnResType[]>('/crm/SampleReturn/GetAllQuotationBySampleReturn', {
                params: {
                    Status: status,
                    startDate,
                    endDate
                }
            })
            .then((res) => res.data),

    getById: (id: number) => http.get<SampleReturnResType>(`/crm/SampleReturn/${id}`).then((res) => res.data),

    getReturnByQuotationId: (quotationId: number, DepartmentId?: number, SrtdEmplPerformId?: number) =>
        http
            .get<GetReturnByQuotationIdResType>(`/crm/SampleReturn/ReturnByQuotationId/${quotationId}`, {
                params: {
                    DepartmentId,
                    SrtdEmplPerformId
                }
            })
            .then((res) => res.data),

    create: (data: CreateSampleReturnReqType) => {
        return http.post('/crm/SampleReturn', data)
    },
    update: (id: number, data: CreateSampleReturnReqType) => {
        return http.put(`/crm/SampleReturn/${id}`, data)
    },
    approvedSampleReturn: (id: number) => {
        return http.put(`/crm/SampleReturn/ApprovedSampleReturn?returnId=${id}`)
    },

    // Gửi lên trưởng phòng (isActived = 3)
    submitToManager: (id: number, data: any) => {
        return http.put(`/crm/SampleReturn/${id}`, { ...data, isActived: 3 })
    },

    // Từ chối (isActived = 4)
    rejectSampleReturn: (id: number, data: any) => {
        return http.put(`/crm/SampleReturn/${id}`, { ...data, isActived: 4 })
    },

    getReportQuotationBySampleReturn: (startDate?: number, endDate?: number) =>
        http
            .get<ReportQuotationBySampleReturnResType[]>('/crm/SampleReturn/ReportQuotationBySampleReturn', {
                params: {
                    startDate,
                    endDate
                }
            })
            .then((res) => res.data),

    downFile: (quotationId: number, uploadFileId?: number, isdowload: boolean = true) => {
        console.log('request downFile', {
            quotationId,
            uploadFileId,
            isdowload
        })
        return http.get(`/crm/SampleReturn/file`, {
            params: {
                isdowload,
                quotationId,
                uploadFileId: uploadFileId
            },
            responseType: isdowload ? 'blob' : 'json'
        })
    },

    downFileDetail: (quotationId: number, uploadFileId?: number, isdowload: boolean = true) => {
        console.log('request downFileDetail', {
            quotationId,
            uploadFileId,
            isdowload
        })
        return http.get(`/crm/SampleReturn/fileDetail`, {
            params: {
                isdowload,
                quotationId,
                uploadFileId: uploadFileId
            },
            responseType: isdowload ? 'blob' : 'json'
        })
    }
}
