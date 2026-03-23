import http from '~/config/axios.config'
import type { PaginationResponse } from '~/types/api-response.api'
import type { CompanyDepartmentResType } from './company-department.type'

export const companyDepartmentApi = {
    getAll: (companyId: number) =>
        http
            .get<CompanyDepartmentResType[]>('/define/CompanyDepartment', {
                params: {
                    companyId
                }
            })
            .then((res) => res.data)
}
