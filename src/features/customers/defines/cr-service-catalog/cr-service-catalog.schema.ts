import { z } from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const cusServiceCatalgAddAllSchema = () => {
    const t = useTrans()

    const numberPreprocessor = (val: unknown) => {
        if (typeof val === 'string') {
            const cleaned = val.replace(/\./g, '')
            const num = Number(cleaned)
            return isNaN(num) ? undefined : num
        }
        if (typeof val === 'number') return val
        return undefined
    }

    const baseSchema = z.object({
        isHasPageId: z.preprocess(numberPreprocessor, z.number().default(1)),

        servName: z.string().trim().min(1, t('Vui lòng nhập tên chỉ tiêu')).max(100, t('Nội dung nhập vượt quá 100 ký tự')),

        servGroupId: z.preprocess(numberPreprocessor, z.number().optional()),
        departmentId: z.preprocess(numberPreprocessor, z.number().optional()),
        servTypeId: z.preprocess(numberPreprocessor, z.number().optional()),
        servPId: z.preprocess(numberPreprocessor, z.number().optional()),
        servPrice: z.preprocess(numberPreprocessor, z.number().optional()),
        taxId: z.preprocess(numberPreprocessor, z.number().optional()), // thêm nếu cần bắt buộc
        srtdMethod: z.string().optional(),
        srtdUnit: z.string().optional(),
        srtdLodValue: z.string().optional(),
        servHplc: z.boolean().optional(),
        servGcFid: z.boolean().optional(),
        servGcMs: z.boolean().optional()
    })

    return baseSchema.superRefine((data, ctx) => {
        const mode = data.isHasPageId

        if (mode === 1) {
            if (!data.servTypeId || data.servTypeId < 1) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: t('Vui lòng chọn phân loại chỉ tiêu'),
                    path: ['servTypeId']
                })
            }
        }

        if (mode === 2) {
            if (!data.servTypeId || data.servTypeId < 1) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: t('Vui lòng chọn phân loại chỉ tiêu'),
                    path: ['servTypeId']
                })
            }
            if (!data.departmentId || data.departmentId < 1) {
                ctx.addIssue({ code: z.ZodIssueCode.custom, message: t('Vui lòng chọn phòng ban'), path: ['departmentId'] })
            }
            if (!data.servGroupId || data.servGroupId < 1) {
                ctx.addIssue({ code: z.ZodIssueCode.custom, message: t('Vui lòng chọn nhóm dịch vụ'), path: ['servGroupId'] })
            }
            if (!data.servPrice || data.servPrice <= 0) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: t('Vui lòng nhập giá chỉ tiêu hợp lệ'),
                    path: ['servPrice']
                })
            }
            // Nếu muốn bắt buộc servPId thì uncomment
            // if (!data.servPId || data.servPId < 1) { ... }
        }

        if (mode === 3) {
            if (!data.servTypeId || data.servTypeId < 1) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: t('Vui lòng chọn phân loại chỉ tiêu'),
                    path: ['servTypeId']
                })
            }
            if (!data.servPrice || data.servPrice <= 0) {
                ctx.addIssue({ code: z.ZodIssueCode.custom, message: t('Vui lòng nhập giá hợp lệ'), path: ['servPrice'] })
            }
        }

        // Nếu taxId bắt buộc ở mọi mode
        if (!data.taxId || data.taxId < 1) {
            ctx.addIssue({ code: z.ZodIssueCode.custom, message: t('Vui lòng chọn loại thuế'), path: ['taxId'] })
        }
    })
}

// export const cusServiceCatalgAddAllSchema = () => {
//     const t = useTrans()

//     // Hàm preprocess cho các trường ID
//     const numberPreprocessor = (val: unknown) => {
//         if (typeof val === 'string') {
//             const cleaned = val.replace(/\./g, '')
//             const num = Number(cleaned)
//             return isNaN(num) ? undefined : num
//         }

//         if (typeof val === 'number') return val
//         return undefined
//     }

//     // Định nghĩa các trường cơ bản
//     const baseSchema = z.object({
//         isHasPageId: z.number().default(1), // Mặc định là false

//         servName: z.string().trim().min(1, t('Vui lòng nhập tên chỉ tiêu')).max(100, t('Nội dung nhập vượt quá 100 ký tự')),

//         servGroupId: z.preprocess(numberPreprocessor, z.number().optional()), // Bỏ required và làm optional ban đầu
//         departmentId: z.preprocess(numberPreprocessor, z.number().optional()), // Bỏ required và làm optional ban đầu
//         servTypeId: z.preprocess(numberPreprocessor, z.number().optional()), // Bỏ required và làm optional ban đầu

//         // Nhóm dịch vụ (servPId) - Hiển thị khi switch = true
//         servPId: z.preprocess(numberPreprocessor, z.number().optional()), // Bỏ required và làm optional ban đầu

//         servPrice: z.preprocess(numberPreprocessor, z.number().optional())
//     })

//     // Áp dụng validation có điều kiện
//     return baseSchema.superRefine((data, ctx) => {
//         // Nếu switch (isHasPageId) là TRUE, BẮT BUỘC chọn Nhóm dịch vụ (servPId)
//         if (data.isHasPageId) {
//             if (!data.servPId || data.servPId < 1) {
//                 ctx.addIssue({
//                     code: z.ZodIssueCode.custom,
//                     message: t('Vui lòng chọn nhóm chỉ tiêu'),
//                     path: ['servPId']
//                 })
//             }
//             if (!data.servPrice || data.servPrice <= 0) {
//                 ctx.addIssue({
//                     code: z.ZodIssueCode.custom,
//                     message: t('Vui lòng nhập giá chỉ tiêu hợp lệ'),
//                     path: ['servPrice']
//                 })
//             }
//             if (!data.departmentId || data.departmentId <= 0) {
//                 ctx.addIssue({
//                     code: z.ZodIssueCode.custom,
//                     message: t('Vui lòng chọn phòng ban'),
//                     path: ['departmentId']
//                 })
//             }
//         }
//         // Nếu switch (isHasPageId) là FALSE, BẮT BUỘC chọn Phân nhóm (servTypeId)
//         else {
//             if (!data.servTypeId || data.servTypeId < 1) {
//                 ctx.addIssue({
//                     code: z.ZodIssueCode.custom,
//                     message: t('Vui lòng chọn phân loại chỉ tiêu'),
//                     path: ['servTypeId']
//                 })
//             }
//         }
//     })
// }

export const cusServiceCatalgAddSchema = (isMode: string) => {
    const t = useTrans()

    // Hàm preprocess cho các trường ID
    const numberPreprocessor = (val: unknown) => {
        if (typeof val === 'string') {
            const cleaned = val.replace(/\./g, '')
            const num = Number(cleaned)
            return isNaN(num) ? undefined : num
        }

        if (typeof val === 'number') return val
        return undefined
    }

    const baseSchema = z.object({
        servName: z.string().trim().min(1, t('Vui lòng nhập tên chỉ tiêu')).max(100, t('Nội dung nhập vượt quá 100 ký tự')),

        taxId: z.preprocess(numberPreprocessor, z.number().optional()),
        servTypeId: z.preprocess(numberPreprocessor, z.number().optional()),

        servPId: z.preprocess(numberPreprocessor, z.number().optional()),
        departmentId: z.preprocess(numberPreprocessor, z.number().optional()),

        servPrice: z.preprocess(numberPreprocessor, z.number().optional())
    })

    return baseSchema.superRefine((data, ctx) => {
        if (!data.taxId || data.taxId < 1) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: t('Vui lòng chọn loại thuế'),
                path: ['taxId']
            })
        }

        // chọn danh mục
        if (isMode === 'cate') {
            if (!data.servTypeId || data.servTypeId < 1) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: t('Vui lòng chọn phân loại chỉ tiêu'),
                    path: ['servTypeId']
                })
            }
        }

        // chọn nhóm chỉ tiêu (combo)
        if (isMode === 'group') {
            if (!data.servTypeId || data.servTypeId < 1) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: t('Vui lòng chọn phân loại chỉ tiêu'),
                    path: ['servTypeId']
                })
            }
            if (!data.servPrice || data.servPrice <= 0) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: t('Vui lòng nhập giá chỉ tiêu'),
                    path: ['servPrice']
                })
            }
        }

        if (isMode === 'child') {
            if (!data.servTypeId || data.servTypeId < 1) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: t('Vui lòng chọn phân loại chỉ tiêu'),
                    path: ['servTypeId']
                })
            }
            if (!data.departmentId || data.departmentId < 1) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: t('Vui lòng phòng ban'),
                    path: ['departmentId']
                })
            }

            // thiếu validate cha
            if (!data.servPrice || data.servPrice <= 0) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: t('Vui lòng nhập giá chỉ tiêu'),
                    path: ['servPrice']
                })
            }
        }
    })
}

export const cusServiceCatalgUpdateSchema = (isParent: boolean) => {
    const t = useTrans()

    return z
        .object({
            servName: z.string().trim().min(1, t('Vui lòng nhập tên chỉ tiêu')).max(100, t('Nội dung nhập vượt quá 100 ký tự')),

            servPid: !isParent ? z.number().min(1, t('Vui lòng chọn nhóm chỉ tiêu')) : z.number().optional().nullable(),

            servTypeId: isParent ? z.number().min(1, t('Vui lòng chọn phân loại chỉ tiêu')) : z.number().optional().nullable(),

            departmentId: !isParent ? z.number().min(1, t('Vui lòng chọn phòng ban')) : z.number().optional().nullable(),

            servPrice: z.string().optional().nullable(),
            srtdMethod: z.string().optional(),
            srtdUnit: z.string().optional(),
            srtdLodValue: z.string().optional(),
            servHplc: z.boolean().optional(),
            servGcFid: z.boolean().optional(),
            servGcMs: z.boolean().optional()
        })
        .superRefine((data, ctx) => {
            if (!isParent) {
                const rawPrice = data.servPrice?.trim()

                if (!rawPrice) {
                    ctx.addIssue({
                        path: ['servPrice'],
                        code: z.ZodIssueCode.custom,
                        message: t('Vui lòng nhập giá')
                    })
                    return
                }

                const priceNumber = Number(rawPrice)

                if (Number.isNaN(priceNumber) || priceNumber <= 0) {
                    ctx.addIssue({
                        path: ['servPrice'],
                        code: z.ZodIssueCode.custom,
                        message: t('Giá phải là số lớn hơn 0')
                    })
                }
            }
        })
}

export const addServiceChildFormSchema = (serviceParentModeId: number) => {
    const t = useTrans()

    // Hàm preprocess cho các trường ID
    const numberPreprocessor = (val: unknown) => {
        if (typeof val === 'string') {
            const cleaned = val.replace(/\./g, '')
            const num = Number(cleaned)
            return isNaN(num) ? undefined : num
        }

        if (typeof val === 'number') return val
        return undefined
    }

    console.log('ab------------', serviceParentModeId)

    const baseSchema = z.object({
        servName: z.string().trim().min(1, t('Vui lòng nhập tên chỉ tiêu')).max(100, t('Nội dung nhập vượt quá 100 ký tự')),

        // show when mode parent id !== 3
        taxId: z.preprocess(numberPreprocessor, z.number().optional()),
        servPrice: z.preprocess(numberPreprocessor, z.number().optional()),
        servModeId: z.preprocess(numberPreprocessor, z.number().optional()),
        departmentId: z.preprocess(numberPreprocessor, z.number().optional()),
        servGroupId: z.preprocess(numberPreprocessor, z.number().optional())
    })

    return baseSchema.superRefine((data, ctx) => {
        console.log('return------------', serviceParentModeId)

        if (!data.servModeId || data?.servModeId <= 0) {
            ctx.addIssue({
                code: z.ZodIssueCode.custom,
                message: t('Vui lòng chọn dạng chỉ tiêu'),
                path: ['servModeId']
            })
        }

        if (serviceParentModeId == 3) {
            if (!data.departmentId || (data.departmentId ?? 0) <= 0) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: t('Vui lòng chọn phòng ban'),
                    path: ['departmentId']
                })
            }
            if (!data.servGroupId || (data.servGroupId ?? 0) <= 0) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: t('Vui lòng chọn nhóm dịch vụ'),
                    path: ['servGroupId']
                })
            }
        }

        // chọn danh mục
        if (serviceParentModeId !== 3) {
            if (data.servModeId !== 1) {
                if (!data.servPrice || (data.servPrice ?? 0) <= 0) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        message: t('Vui lòng nhập giá chỉ tiêu'),
                        path: ['servPrice']
                    })
                }
            }

            if (data.servModeId == 2) {
                if (!data.departmentId || (data.departmentId ?? 0) <= 0) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        message: t('Vui lòng chọn phòng ban'),
                        path: ['departmentId']
                    })
                }
                if (!data.servGroupId || (data.servGroupId ?? 0) <= 0) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        message: t('Vui lòng chọn nhóm dịch vụ'),
                        path: ['servGroupId']
                    })
                }
            }

            if (!data.taxId || data.taxId < 1) {
                ctx.addIssue({
                    code: z.ZodIssueCode.custom,
                    message: t('Vui lòng chọn loại thuế'),
                    path: ['taxId']
                })
            }
        }
    })
}

export interface CusServiceCatalogUpdateReqType extends z.infer<ReturnType<typeof cusServiceCatalgUpdateSchema>> {}
