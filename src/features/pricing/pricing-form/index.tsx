import { useFormContext } from 'react-hook-form'
import { DatepickerInput } from '~/components/customs/cus-datepicker'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import { CustomSwitch } from '~/components/customs/cus-switch'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'

function CusServicePricingForm() {
    const t = useTrans()
    const {
        control,
        register,
        formState: { errors }
    } = useFormContext()

    return (
        <div className='bg-white p-3'>
            <p className='font-semibold text-[14px] text-gray-800 dark:text-gray-200 mb-4'>Thông tin bảng giá</p>

            <div className='flex justify-between gap-3 items-end'>
                <div className='flex items-center gap-3'>
                    <div className='flex items-center gap-2'>
                        <CustomLabel required className='whitespace-nowrap text-gray-700 dark:text-gray-300'>
                            Tên bảng giá
                        </CustomLabel>
                        <CustomInput
                            name='spName'
                            register={register}
                            errors={errors}
                            placeholder='Nhập tên bảng giá'
                            className='w-[220px]'
                        />
                    </div>

                    <div className='flex items-center gap-2'>
                        <CustomLabel required className='whitespace-nowrap text-gray-700 dark:text-gray-300'>
                            Ngày bắt đầu
                        </CustomLabel>
                        <DatepickerInput
                            control={control}
                            name='spApplyDate'
                            placeholder={t('Nhập ngày bắt đầu')}
                            errors={errors}
                        />
                    </div>

                    <div className='flex items-center gap-2'>
                        <CustomLabel className='text-sm'>
                            <LangText langKey='ERP_COMMON_STATUS' />
                        </CustomLabel>
                        <CustomSwitch name='isActived' control={control} />
                    </div>
                </div>
            </div>
        </div>
    )
}

export default CusServicePricingForm
