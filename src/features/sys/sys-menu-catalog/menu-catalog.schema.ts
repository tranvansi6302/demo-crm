import { z } from 'zod'

export const menuCatalogSchema = () => {
    return z.object({
        menuName: z.string().min(1, { message: 'Tên menu là bắt buộc' }),
        menuNameEn: z.string().optional(),
        menuOrder: z.coerce.number().optional(),
        menuLink: z.string().min(1, { message: 'Đường dẫn là bắt buộc' }),
        isActived: z.boolean().optional(),
        menuPid: z.number()
    })
}
