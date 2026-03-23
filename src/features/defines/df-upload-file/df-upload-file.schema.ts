import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const defineUploadFileSchema = () => {
    const t = useTrans()

    return z.object({
        fileCategoryId: z.preprocess((val) => {
            const num = Number(val)
            return isNaN(num) ? 0 : num
        }, z.number().min(1, t('Vui lòng chọn loại tài liệu'))),
        fileDescription: z
            .string()
            .trim()
            .max(128, t('Nội dung nhập vượt quá 128 ký tự')).optional(),
        fileBase64: z
            .string()
            .min(1, t('Vui lòng tải lên tài liệu đính kèm')).
            optional(),
        isActived: z.boolean(),
        fileImageBase64: z.string()?.optional()
    })
}

