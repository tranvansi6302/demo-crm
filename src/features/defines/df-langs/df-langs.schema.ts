import { z } from 'zod'

export const defineLangsSchema = () => {
    return z.object({
        id: z.string().min(1, 'Mã ngôn ngữ không được để trống'),
        langDescription: z.string(),
        langVN: z.string().min(1, 'Tiếng Việt không được để trống'),
        langEN: z.string().min(1, 'Tiếng Anh không được để trống')
    })
}
