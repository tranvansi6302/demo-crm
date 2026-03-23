import http from '~/config/axios.config'
import type { LoginRequest, LoginResponse } from '../auth.type'

export const authApi = {
    login: async (data: LoginRequest) => {
        const response = await http.post<LoginResponse>('/hrm/Employee/Login', data)
        return response
    }
}
