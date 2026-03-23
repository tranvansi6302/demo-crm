import http from '~/config/axios.config'
import type { TrainingMajorFormReqType, TrainingMajorResType } from './hr-define-training-major.type'

export const trainingMajorApi = {
    getAll: () => http.get<TrainingMajorResType[]>('/hrm/TrainingMajor').then((res) => res.data),
    getById: (id: string) => http.get<TrainingMajorResType>(`/hrm/TrainingMajor/${id}`).then((res) => res.data),
    create: (data: TrainingMajorFormReqType) => http.post('/hrm/TrainingMajor', data).then((res) => res.data),
    update: (id: string, data: TrainingMajorFormReqType) => http.put(`/hrm/TrainingMajor/${id}`, data).then((res) => res.data),
    delete: (id: string) => http.delete(`/hrm/TrainingMajor/${id}`).then((res) => res.data)
}
