import { z } from 'zod'
import { useTrans } from '~/hooks/use-trans'

export const employeeSchema = () => {
    const t = useTrans()

    return z.object({
        // ========== REQUIRED FIELDS ==========
        empCitizenIdentity: z
            .string()
            .trim()
            .min(9, t('ERP_HR_EMP_VAL_CITIZEN_ID_MIN'))
            .max(12, t('ERP_HR_EMP_VAL_CITIZEN_ID_MAX'))
            .regex(/^\d+$/, t('ERP_HR_EMP_VAL_CITIZEN_ID_NUMBER')),

        empCitizenIdentityPlace: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? '' : val),
            z.string().trim().min(1, t('ERP_HR_EMP_VAL_ISSUE_PLACE_REQUIRED')).max(128, t('ERP_HR_EMP_VAL_ISSUE_PLACE_MAX'))
        ),

        empCitizenIdentityDate: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? 0 : val),
            z.coerce.number().min(1, t('ERP_HR_EMP_VAL_ISSUE_DATE_REQUIRED'))
        ),

        empTaxCode: z
            .string()
            .optional()
            .refine(
                (val) => !val || (/^\d+$/.test(val) && (val.length === 10 || val.length === 13)),
                t('Mã số thuế phải gồm 10 hoặc 13 chữ số')
            ),

        empCode: z.string().trim().min(1, t('ERP_HR_EMP_VAL_EMP_CODE_REQUIRED')).max(24, t('ERP_HR_EMP_VAL_EMP_CODE_MAX')),

        empFirstName: z
            .string()
            .trim()
            .min(1, t('ERP_HR_EMP_VAL_FIRST_NAME_REQUIRED'))
            .max(24, t('ERP_HR_EMP_VAL_FIRST_NAME_MAX')),

        empLastName: z.string().trim().min(1, t('ERP_HR_EMP_VAL_LAST_NAME_REQUIRED')).max(24, t('ERP_HR_EMP_VAL_LAST_NAME_MAX')),

        empTel: z
            .string()
            .trim()
            .min(1, t('ERP_HR_EMP_VAL_PHONE_REQUIRED'))
            .regex(/^(0|\+84)[0-9]{9}$/, t('ERP_HR_EMP_VAL_PHONE_INVALID')),

        empEmail: z
            .string()
            .trim()
            .min(1, t('ERP_HR_EMP_VAL_EMAIL_REQUIRED'))
            .email(t('ERP_HR_EMP_VAL_EMAIL_INVALID'))
            .max(64, t('ERP_HR_EMP_VAL_EMAIL_MAX')),

        // ========== FIELDS WITH DEFAULTS ==========
        password: z.string().trim().optional().default('12345'),

        empGender: z.coerce.number().default(1),

        companyId: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? 0 : val),
            z.coerce.number().min(1, t('ERP_HR_EMP_VAL_COMPANY_REQUIRED'))
        ),

        // Phòng ban - REQUIRED
        cdId: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? 0 : val),
            z.coerce.number().min(1, t('ERP_HR_EMP_VAL_DEPARTMENT_REQUIRED'))
        ),

        empBirthday: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? 0 : val),
            z.coerce.number().optional().default(0)
        ),

        empJoinedDate: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? 0 : val),
            z.coerce.number().optional().default(0)
        ),

        // ========== OPTIONAL FIELDS ==========
        empImageBase64: z.string().optional().default(''),

        empHometown: z.string().trim().optional().default(''),

        empPlaceOfBirth: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? 0 : val),
            z.coerce.number().optional().default(0)
        ),

        empEducationLevel: z.string().trim().max(12, t('ERP_HR_EMP_VAL_EDUCATION_MAX')).optional(),

        empAccountNumber: z.string().trim().max(24, t('ERP_HR_EMP_VAL_BANK_ACCOUNT_MAX')).optional().default(''),

        empPlaceOfResidenceAddress: z.string().trim().max(256, t('ERP_HR_EMP_VAL_ADDRESS_MAX')).optional().default(''),

        isActived: z.coerce.number().optional().default(1),

        empFamilyRelationship: z.string().trim().optional().default(''),

        empCitizenIdentityExpiry: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? 0 : val),
            z.coerce.number().optional().default(0)
        ),

        // Passport fields
        empPassport: z.string().trim().optional().default(''),

        empPassportDate: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? 0 : val),
            z.coerce.number().optional().default(0)
        ),

        empPassportPlace: z.string().trim().optional().default(''),

        empPassportExpiry: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? 0 : val),
            z.coerce.number().optional().default(0)
        ),

        // Optional IDs - coerce to handle string inputs
        degreeId: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? undefined : val),
            z.coerce.number().optional()
        ),

        traMajId: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? undefined : val),
            z.coerce.number().optional()
        ),

        bankId: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? undefined : val),
            z.coerce.number().optional()
        ),

        nationId: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? undefined : val),
            z.coerce.number().optional()
        ),

        religionId: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? undefined : val),
            z.coerce.number().optional()
        ),

        maritalId: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? undefined : val),
            z.coerce.number().optional()
        ),

        empRoleId: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? undefined : val),
            z.coerce.number().optional()
        ),

        countryId: z.preprocess((v) => (v ? String(v).trim() : ''), z.string().optional().default('')),

        cityId: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? undefined : val),
            z.coerce.number().optional()
        ),

        empPlaceOfResidenceWardId: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? undefined : val),
            z.coerce.number().optional()
        )
    })
}

export type AddEmployeeSchemaFormType = z.infer<ReturnType<typeof employeeSchema>>

export const employeeEditSchema = () => {
    const t = useTrans()

    return z.object({
        // ========== REQUIRED FIELDS ==========
        empCitizenIdentity: z
            .string()
            .trim()
            .min(9, t('ERP_HR_EMP_VAL_CITIZEN_ID_MIN'))
            .max(12, t('ERP_HR_EMP_VAL_CITIZEN_ID_MAX'))
            .regex(/^\d+$/, t('ERP_HR_EMP_VAL_CITIZEN_ID_NUMBER')),

        empCitizenIdentityPlace: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? '' : val),
            z.string().trim().min(1, t('ERP_HR_EMP_VAL_ISSUE_PLACE_REQUIRED')).max(128, t('ERP_HR_EMP_VAL_ISSUE_PLACE_MAX'))
        ),

        empCitizenIdentityDate: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? 0 : val),
            z.coerce.number().min(1, t('ERP_HR_EMP_VAL_ISSUE_DATE_REQUIRED'))
        ),

        empTaxCode: z
            .string()
            .trim()
            .max(24, t('ERP_HR_EMP_VAL_TAX_CODE_MAX'))
            .regex(/^\d*$/, t('ERP_HR_EMP_VAL_TAX_CODE_NUMBER_ONLY'))
            .optional()
            .default(''),

        empCode: z.string().trim().min(1, t('ERP_HR_EMP_VAL_EMP_CODE_REQUIRED')).max(24, t('ERP_HR_EMP_VAL_EMP_CODE_MAX')),

        empFirstName: z
            .string()
            .trim()
            .min(1, t('ERP_HR_EMP_VAL_FIRST_NAME_REQUIRED'))
            .max(24, t('ERP_HR_EMP_VAL_FIRST_NAME_MAX'))
            .optional(),

        empLastName: z
            .string()
            .trim()
            .min(1, t('ERP_HR_EMP_VAL_LAST_NAME_REQUIRED'))
            .max(24, t('ERP_HR_EMP_VAL_LAST_NAME_MAX'))
            .optional(),

        empTel: z
            .string()
            .trim()
            .min(1, t('ERP_HR_EMP_VAL_PHONE_REQUIRED'))
            .regex(/^(0|\+84)[0-9]{9}$/, t('ERP_HR_EMP_VAL_PHONE_INVALID')),

        empEmail: z
            .string()
            .trim()
            .min(1, t('ERP_HR_EMP_VAL_EMAIL_REQUIRED'))
            .email(t('ERP_HR_EMP_VAL_EMAIL_INVALID'))
            .max(64, t('ERP_HR_EMP_VAL_EMAIL_MAX')),

        // ========== FIELDS WITH DEFAULTS ==========
        empGender: z.coerce.number().default(1),

        companyId: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? undefined : val),
            z.coerce.number().min(1, t('ERP_HR_EMP_VAL_COMPANY_REQUIRED'))
        ),

        // Phòng ban - REQUIRED
        cdId: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? 0 : val),
            z.coerce.number().min(1, t('ERP_HR_EMP_VAL_DEPARTMENT_REQUIRED'))
        ),

        empBirthday: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? 0 : val),
            z.coerce.number().optional().default(0)
        ),

        empJoinedDate: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? 0 : val),
            z.coerce.number().optional().default(0)
        ),

        // ========== OPTIONAL FIELDS ==========
        empImageBase64: z.string().optional().default(''),

        empHometown: z.string().trim().optional().default(''),

        empPlaceOfBirth: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? 0 : val),
            z.coerce.number().optional().default(0)
        ),

        empEducationLevel: z.string().trim().max(12, t('ERP_HR_EMP_VAL_EDUCATION_MAX')).optional().default(''),

        empAccountNumber: z.string().trim().max(24, t('ERP_HR_EMP_VAL_BANK_ACCOUNT_MAX')).optional().default(''),

        empPlaceOfResidenceAddress: z.string().trim().max(256, t('ERP_HR_EMP_VAL_ADDRESS_MAX')).optional().default(''),

        isActived: z.coerce.number().optional().default(1),

        empFamilyRelationship: z.string().trim().optional().default(''),

        empCitizenIdentityExpiry: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? 0 : val),
            z.coerce.number().optional().default(0)
        ),

        empPassport: z.string().trim().optional().default(''),

        empPassportDate: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? 0 : val),
            z.coerce.number().optional().default(0)
        ),

        empPassportPlace: z.string().trim().optional().default(''),

        empPassportExpiry: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? 0 : val),
            z.coerce.number().optional().default(0)
        ),

        // ========== OPTIONAL IDs ==========
        degreeId: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? undefined : val),
            z.coerce.number().optional()
        ),

        traMajId: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? undefined : val),
            z.coerce.number().optional()
        ),

        bankId: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? undefined : val),
            z.coerce.number().optional()
        ),

        nationId: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? undefined : val),
            z.coerce.number().optional()
        ),

        religionId: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? undefined : val),
            z.coerce.number().optional()
        ),

        maritalId: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? undefined : val),
            z.coerce.number().optional()
        ),

        empRoleId: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? undefined : val),
            z.coerce.number().optional()
        ),

        countryId: z.preprocess((v) => (v ? String(v).trim() : ''), z.string().optional().default('')),

        cityId: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? undefined : val),
            z.coerce.number().optional()
        ),

        empPlaceOfResidenceWardId: z.preprocess(
            (val) => (val === '' || val === null || val === undefined ? undefined : val),
            z.coerce.number().optional()
        )
    })
}

export type EditEmployeeSchemaFormType = z.infer<ReturnType<typeof employeeEditSchema>>
