import axios, { type AxiosInstance } from 'axios'
import { toast } from 'sonner'
import type { ErrorResponse } from '~/types/api-response.api'
import { getSessionAuth, setSessionAuth } from '~/utils/session'

import { codeError } from './code-error'
class Http {
    instance: AxiosInstance
    private token: string | null
    constructor() {
        this.token = getSessionAuth()?.token || null

        this.instance = axios.create({
            baseURL: import.meta.env.VITE_API_BASE_URL,

            timeout: 20000,

            headers: {
                'Content-Type': 'application/json'
            }
        })

        this.instance.interceptors.request.use((config) => {
            if (this.token) {
                config.headers.authorization = `Bearer ${this.token}`
                return config
            }
            return config
        })

        this.instance.interceptors.response.use(
            (response) => {
                const { url } = response.config
                if (url?.includes('/hrm/Employee/Login') || url?.includes('/sys/Account')) {
                    this.token = response.data.token || null
                    setSessionAuth(response.data)
                }

                return response.data
            },
            (error) => {
                const errorResponse: ErrorResponse = error?.response?.data

                if (errorResponse?.statusCode === 500) {
                    toast.warning('Đã xảy ra lỗi. Vui lòng thử lại sau hoặc liên hệ quản trị viên.', {
                        duration: 10000,
                        description: new Date().toLocaleString()
                    })
                    return Promise.reject(errorResponse)
                }

                if (errorResponse?.statusCode === 401) {
                    toast.warning('Tài khoản hoặc mật khẩu không đúng', {
                        duration: 10000,
                        description: new Date().toLocaleString()
                    })
                    return Promise.reject(errorResponse)
                }

                if (errorResponse?.statusCode !== 409 && errorResponse?.statusCode !== 401 && errorResponse?.statusCode !== 404) {
                    toast.warning(
                        errorResponse?.error?.details?.[0] || 'Đã xảy ra lỗi. Vui lòng thử lại sau hoặc liên hệ quản trị viên.',
                        {
                            duration: 10000,
                            description: new Date().toLocaleString()
                        }
                    )
                }
                console.log(errorResponse?.statusCode)
                if (errorResponse?.statusCode === 409 || errorResponse?.statusCode === 401 || errorResponse?.statusCode === 404) {
                    console.log('codeError', codeError)
                    console.log(codeError.find((item) => item.code == errorResponse?.messageCode)?.message)
                    toast.warning(
                        codeError.find((item) => item.code === errorResponse?.messageCode)?.message ||
                            'Đã xảy ra lỗi, vui lòng thử lại sau!',
                        {
                            description: new Date().toLocaleString()
                        }
                    )
                }

                return Promise.reject(errorResponse)
            }
        )
    }
}

const http = new Http().instance
export default http
