import { z } from 'zod'

export const postSchema = z.object({
    postTitle: z.string().min(1, 'Vui lòng nhập tiêu đề bài viết').max(256, 'Tiêu đề bài viết tối đa 256 ký tự'),
    postContent: z.string().min(1, 'Vui lòng nhập nội dung bài viết'),
    employeeId: z.number().optional(),
    topicId: z.number().min(1, 'Vui lòng chọn chủ đề'),
    isActived: z.number().optional().default(1),
    postCatalogImageBase64: z.array(z.string()).optional().default([]),
    postEmployeeReceivers: z
        .array(
            z.object({
                postId: z.number().optional(),
                employeeId: z.number()
            })
        )
        .optional()
        .default([])
})

export type PostFormData = z.infer<typeof postSchema>
