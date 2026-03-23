import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const defineMailSchema = () => {
    const t = useTrans()

    return z.object({
        companyId: z.number(),
        employeeId: z.number(),
        displayName: z.string().trim().min(1, t('Vui lòng nhập tên hiển thị')).max(128, t('Nội dung nhập vượt quá 128 ký tự')),
        host: z.string().trim().min(1, t('Vui lòng nhập địa chỉ máy chủ')),
        port: z.number(),
        userName: z.string().trim().min(1, t('Vui lòng nhập tên người dùng')),
        password: z.string().trim().min(1, t('Vui lòng nhập mật khẩu')),
        fromAddress: z.string().trim().min(1, t('Vui lòng nhập địa chỉ gửi')),
        bcc: z.string().trim().optional(),
        cc: z.string().trim().optional(),
        maxEmailsPerDay: z.number(),
        isActived: z.boolean()
    })
}
