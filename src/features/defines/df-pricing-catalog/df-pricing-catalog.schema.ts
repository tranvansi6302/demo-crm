import z from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const definePricingCatalogSchema = () => {
    const t = useTrans()

    return z.object({
        pricCode: z.string().trim().min(1, t('Vui lòng nhập mã bảng giá')).max(128, t('Vượt quá 128 ký tự')),
        pricPricingVnd: z.string().min(1, t('Vui lòng nhập mức giá')).max(65, t('Vượt quá 64 ký tự')).regex(/^\d+$/, t('Mức giá chỉ được nhập số')),
        isActived: z.boolean()
    })
}