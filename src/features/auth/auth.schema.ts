import { z } from 'zod'
import { t } from '~/utils/i18n'

export const loginSchema = () =>
    z.object({
        empCode: z.string().trim().min(1, t('Tài khoản bắt buộc nhập')).max(10, t('ERP_LOG_EMCODE_RQ_VA')),
        password: z.string().trim().min(1, t('ERP_LOG_PASS_RQ_VA')).min(3, t('ERP_LOG_PASS_MIN_VA'))
    })

// Forgot password schema
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export const forgotPassSchema = () =>
    z.object({
        emEmail: z
            .string()
            .trim()
            .min(1, { message: t('Địa chỉ email bắt buộc nhập') })
            .refine((val) => emailRegex.test(val), {
                // INV => Invalid
                message: t('Địa chỉ email không đúng định dạng')
            })
    })
