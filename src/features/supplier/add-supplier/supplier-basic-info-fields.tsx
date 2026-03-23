// src/components/supplier/SupplierBasicInfoFields.tsx
import { useFormContext } from 'react-hook-form'
import { CustomLabel } from '~/components/customs/cus-label'
import { CustomSwitch } from '~/components/customs/cus-switch'
import { CustomInput } from '~/components/customs/cus-input'
import { useTrans } from '~/hooks/use-trans'

export default function SupplierBasicInfoFields() {
    const {
        register,
        formState: { errors },
        control
    } = useFormContext()
    const t = useTrans()

    return (
        <div className='space-y-2 bg-white'>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <div>
                    <CustomLabel required className='text-sm mb-1'>
                        {t('Tên nhà cung cấp')}
                    </CustomLabel>
                    <CustomInput name='name' placeholder={t('Nhập tên nhà cung cấp')} register={register} errors={errors} />
                </div>
                <div>
                    <CustomLabel className='text-sm mb-1'>{t('Ghi tắt')}</CustomLabel>
                    <CustomInput
                        name='supShortName'
                        placeholder={t('Tên viết tắt của nhà cung cấp')}
                        register={register}
                        errors={errors}
                    />
                </div>

                <div>
                    <CustomLabel required className='text-sm mb-1'>
                        {t('Số điện thoại')}
                    </CustomLabel>
                    <CustomInput name='tel' placeholder={t('Ví dụ: 0909123456')} register={register} errors={errors} />
                </div>

                <div>
                    <CustomLabel className='text-sm mb-1'>{t('Mã số thuế')}</CustomLabel>
                    <CustomInput name='tax' placeholder={t('Nhập mã số thuế')} register={register} errors={errors} />
                </div>

                <div>
                    <CustomLabel required className='text-sm mb-1'>
                        {t('Người đại diện')}
                    </CustomLabel>
                    <CustomInput
                        name='directorName'
                        placeholder={t('Nhập tên người đại diện')}
                        register={register}
                        errors={errors}
                    />
                </div>

                <div>
                    <CustomLabel className='text-sm mb-1'>{t('Mã NCC')}</CustomLabel>
                    <CustomInput
                        name='supplierCode'
                        placeholder={t('Nhập mã nhà cung cấp')}
                        register={register}
                        errors={errors}
                    />
                </div>

                <div>
                    <CustomLabel className='text-sm mb-1'>{t('Số tài khoản')}</CustomLabel>
                    <CustomInput
                        name='bankAccount'
                        placeholder={t('Nhập số tài khoản nhà cung cấp')}
                        register={register}
                        errors={errors}
                    />
                </div>
                <div className=''>
                    <CustomLabel className='text-sm mb-1'>{t('Ngân hàng (chi nhánh)')}</CustomLabel>
                    <CustomInput
                        name='bankName'
                        placeholder={t('Nhập tên ngân hàng (chi nhánh)')}
                        register={register}
                        errors={errors}
                    />
                </div>
            </div>

            <div className='flex items-center gap-3 pt-2'>
                <CustomLabel className='text-sm'>{t('Trạng thái hoạt động')}</CustomLabel>
                <CustomSwitch name='isActived' control={control} />
            </div>
        </div>
    )
}
