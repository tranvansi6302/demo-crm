import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const supplierSchema = () => {
    const t = useTrans()

    return z.object({
        // Tên nhà cung cấp - required
        name: z.string().trim().min(2, t('Vui lòng nhập tên nhà cung cấp')).max(150, t('Tên không được vượt quá 150 ký tự')),

        // Tên viết tắt (abbreviate) - optional
        supShortName: z.string().trim().max(50, t('Tên viết tắt không được vượt quá 50 ký tự')).optional(),
        directorName: z.string().min(1, t('Vui lòng nhập tên người đại diện')).max(50, t('Tên người đại diện không được vượt quá 50 ký tự')).optional(),

        tel: z
            .string()
            .trim()
            .min(1, t('Vui lòng nhập số điện thoại'))
            .regex(/^0\d{9}$/, t('Số điện thoại sai định dạng')),

        // Mã số thuế - optional, thường 10 hoặc 13 số
        tax: z.string().trim().min(10, t('Mã số thuế phải từ 10 số trở lên')).optional(),

        // Mã nhà cung cấp (code) - optional,
        supplierCode: z.string().trim().max(30, t('Mã nhà cung cấp không được vượt quá 30 ký tự')).optional(),

        // Số tài khoản ngân hàng - optional
        bankAccount: z
            .string()
            .trim()
            .refine((val) => val === '' || /^[0-9-]+$/.test(val), t('Số tài khoản chỉ được chứa số và dấu gạch ngang'))
            .max(50, t('Số tài khoản không được vượt quá 50 ký tự'))
            .optional(),

        // Tên ngân hàng (chi nhánh) - optional
        bankName: z.string().trim().max(100, t('Tên ngân hàng không được vượt quá 100 ký tự')).optional(),

        // Trạng thái
        isActived: z.boolean().default(true)
    })
}
