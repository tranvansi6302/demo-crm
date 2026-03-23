import { z } from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const companySchema = () => {
    const t = useTrans()

    return z.object({
        companyPid: z.number().min(0, t('ERP_CPN_FORM_VAL_COMPANY_ID_MIN')),

        taxCode: z.string().max(64, t('ERP_CPN_FORM_VAL_TAX_CODE_MAX')).trim().min(1, t('ERP_CPN_FORM_VAL_TAX_CODE_REQUIRED')),

        password: z.string().trim().optional(),

        name: z
            .string()
            .max(128, t('ERP_CPN_FORM_VAL_COMPANY_NAME_MAX'))
            .trim()
            .min(1, t('ERP_CPN_FORM_VAL_COMPANY_NAME_REQUIRED')),

        ceo: z.string().max(128, t('ERP_CPN_FORM_VAL_CEO_NAME_MAX')).trim().min(1, t('ERP_CPN_FORM_VAL_CEO_NAME_REQUIRED')),

        // COUNTRY
        countryId: z.preprocess((v) => (v ? String(v).trim() : ''), z.string().min(1, t('ERP_CPN_FORM_VAL_COUNTRY_REQUIRED'))),

        // PROVINCE
        provinceId: z.preprocess((v) => (v ? Number(v) : 0), z.number().min(1, t('ERP_CPN_FORM_VAL_PROVINCE_REQUIRED'))),

        address: z.string().max(500, t('ERP_CPN_FORM_VAL_ADDRESS_MAX')).trim().min(1, t('ERP_CPN_FORM_VAL_ADDRESS_REQUIRED')),

        // WARD
        wardId: z.preprocess((v) => (v ? Number(v) : 0), z.number().min(1, t('ERP_CPN_FORM_VAL_WARD_REQUIRED'))),

        departmentIds: z.array(z.number()).min(1, t('ERP_CPN_FORM_VAL_DEPARTMENT_MIN')),

        // positionIds: z.array(z.number()).min(1, t('ERP_CPN_FORM_VAL_POSITION_MIN')),

        imageBase64: z.string().optional(),

        // OPTIONAL FIELDS
        tel: z
            .string()
            .trim()
            .refine((v) => v === '' || /^(0|\+84)\d{9}$/.test(v), t('ERP_CPN_FORM_VAL_PHONE_INVALID'))
            .max(64, t('ERP_CPN_FORM_VAL_PHONE_MAX'))
            .optional(),

        email: z
            .string()
            .max(64, t('ERP_CPN_FORM_VAL_EMAIL_MAX'))
            .trim()
            .refine((v) => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), t('ERP_CPN_FORM_VAL_EMAIL_INVALID'))
            .optional(),

        website: z
            .string()
            .trim()
            .refine(
                (v) => v === '' || /^(https?:\/\/|www\.)[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}(\/.*)?$/.test(v),
                t('ERP_CPN_FORM_VAL_WEBSITE_INVALID')
            )
            .max(64, t('ERP_CPN_FORM_VAL_WEBSITE_MAX'))
            .optional(),
        founder: z.string().max(128, t('ERP_CPN_FORM_VAL_FOUNDER_NAME_MAX')).trim().optional(),

        ceoImageBase64: z.string().optional(),

        ceoEmail: z
            .string()
            .max(64, t('ERP_CPN_FORM_VAL_CEO_EMAIL_MAX'))
            .trim()
            .refine((v) => v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), t('ERP_CPN_FORM_VAL_CEO_EMAIL_INVALID'))
            .optional(),

        ceoTel: z
            .string()
            .max(10, t('ERP_CPN_FORM_VAL_CEO_PHONE_MAX'))
            .trim()
            .refine((v) => v === '' || /^(0|\+84)\d{9}$/.test(v), t('ERP_CPN_FORM_VAL_CEO_PHONE_INVALID'))
            .optional(),

        license: z.string().max(64, t('ERP_CPN_FORM_VAL_LICENSE_MAX')).trim().optional(),

        isActived: z.boolean().optional()
    })
}

export type CompanyFormReqType = z.infer<ReturnType<typeof companySchema>>
