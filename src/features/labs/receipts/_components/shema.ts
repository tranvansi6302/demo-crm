import { z } from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const customerSchemaTest = () => {
    const t = useTrans()
    return z
        .object({
            companyName: z.string().max(256, t('ERP_CR_CUS_VAL_COMPANY_NAME_MAX')).optional(),
            companyTaxCode: z
                .string()
                .optional()
                .refine(
                    (val) => !val || (/^\d+$/.test(val) && (val.length === 10 || val.length === 13)),
                    t('Mã số thuế phải gồm 10 hoặc 13 chữ số')
                ),
            companyEmail: z
                .string()
                .trim()
                .email(t('ERP_CR_CUS_VAL_EMAIL_INVALID'))
                .max(64, t('ERP_CR_CUS_VAL_EMAIL_MAX'))
                .or(z.literal(''))
                .optional(),
            companyAddress: z.string().trim().max(128, t('ERP_CR_CUS_VAL_ADDRESS_MAX')).optional(),
            //

            fullName: z.string().trim().optional(),
            contactPerson: z
                .string()
                .min(1, t('Vui lòng nhập tên người liên hệ'))
                .trim()
                .max(128, t('Tên người liên hệ vượt quá 128 ký tự')),
            telContact: z
                .string()
                .trim()
                .min(1, t('Vui lòng nhập số điện thoại'))
                .refine((val) => !val || /^0\d{9}$/.test(val), t('ERP_CR_CUS_VAL_PHONE_INVALID')),
            address: z.string().trim().max(128, t('ERP_CR_CUS_VAL_ADDRESS_MAX')).optional(),
            taxCode: z
                .string()
                .optional()
                .refine(
                    (val) => !val || (/^\d+$/.test(val) && (val.length === 10 || val.length === 13)),
                    t('Mã số thuế phải gồm 10 hoặc 13 chữ số')
                ),
            email: z
                .string()
                .trim()
                .email(t('ERP_CR_CUS_VAL_EMAIL_INVALID'))
                .max(64, t('ERP_CR_CUS_VAL_EMAIL_MAX'))
                .or(z.literal(''))
                .optional(),

            // hide on UI
            companyCode: z.string().max(24, t('ERP_CR_CUS_VAL_COMPANY_CODE_MAX')).optional(),
            companyImageBase64: z.string().optional(),
            companyTel: z
                .string()
                .optional()
                .refine((val) => !val || /^0\d{9}$/.test(val), t('ERP_CR_CUS_VAL_PHONE_INVALID')),
            companyWebsite: z
                .string()
                .trim()
                .refine(
                    (v) => v === '' || /^(https?:\/\/|www\.)[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/.test(v),
                    t('ERP_CR_CUS_VAL_WEBSITE_INVALID')
                )
                .max(64, t('ERP_CR_CUS_VAL_WEBSITE_MAX'))
                .optional(),

            companyAccountNumber: z.string().trim().max(24, t('ERP_CR_CUS_VAL_ACCOUNT_NUMBER_MAX')).optional(),

            gender: z.coerce.number().default(1).optional(),
            birthday: z.any().optional(),

            cityId: z.any().optional(),
            wardId: z.any().optional(),
            groupId: z.any().optional(),
            bankId: z.any().optional(),
            fieldId: z.any().optional(),
            statusId: z.any().optional(),
            scaleId: z.any().optional(),
            sourceId: z.any().optional(),
            typeId: z.any().optional(),

            isActived: z.preprocess((val) => (val === '' ? 1 : val), z.coerce.number().default(1)),

            srCode: z.string().min(1, t('Vui lòng nhập mã')), // bắt buộc
            receivedDate: z.coerce.number().refine((val) => val > 0, t('Vui lòng nhập ngày nhận')), // ép kiểu number và bắt buộc
            issueDate: z.coerce.number().refine((val) => val > 0, t('Vui lòng nhập ngày trả kết quả')), // ép kiểu number và bắt buộc
            srMinistryName: z.string().trim().max(256).optional()
        })
        .refine(
            (data) => {
                if (!data.receivedDate || !data.issueDate) return true
                return data.receivedDate < data.issueDate
            },
            {
                message: t('Ngày nhận phải nhỏ hơn ngày trả kết quả'),
                path: ['receivedDate']
            }
        )
}
