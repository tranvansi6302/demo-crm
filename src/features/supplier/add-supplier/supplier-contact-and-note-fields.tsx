// src/components/supplier/SupplierContactAndNoteFields.tsx
import { useFormContext } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import { CustomTextarea } from '~/components/customs/cus-textarea'
import { useTrans } from '~/hooks/use-trans'

export default function SupplierContactAndNoteFields() {
    const {
        register,
        formState: { errors }
    } = useFormContext()
    const t = useTrans()

    return (
        <div className='space-y-5 bg-white pl-5 rounded'>
            <h3 className='text-lg font-semibold text-gray-700 dark:text-gray-300 mb-6 flex items-center gap-2'>
                {t('Người liên hệ')}
            </h3>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <div>
                    <CustomLabel className='text-sm mb-1'>{t('Giám đốc / Người đại diện')}</CustomLabel>
                    <CustomInput name='directorName' placeholder={t('Họ và tên')} register={register} errors={errors} />
                </div>
                <div>
                    <CustomLabel className='text-sm mb-1'>{t('SĐT người đại diện')}</CustomLabel>
                    <CustomInput
                        name='directorNameTel'
                        placeholder={t('Ví dụ: 0912345678')}
                        register={register}
                        errors={errors}
                    />
                </div>

                <div>
                    <CustomLabel className='text-sm mb-1'>{t('Kế toán trưởng')}</CustomLabel>
                    <CustomInput name='chiefAccountantName' placeholder={t('Họ và tên')} register={register} errors={errors} />
                </div>
                <div>
                    <CustomLabel className='text-sm mb-1'>{t('SĐT kế toán trưởng')}</CustomLabel>
                    <CustomInput
                        name='chiefAccountantTel'
                        placeholder={t('Ví dụ: 0987654321')}
                        register={register}
                        errors={errors}
                    />
                </div>
            </div>

            <div>
                <CustomLabel className='text-sm mb-1'>{t('Ghi chú')}</CustomLabel>
                <CustomTextarea
                    name='note'
                    placeholder={t('Thông tin bổ sung về nhà cung cấp...')}
                    register={register}
                    errors={errors}
                />
            </div>
        </div>
    )
}
