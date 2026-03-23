import { Building } from 'lucide-react'
import { useFormContext } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import LangText from '~/components/lang-text'
import { CustomTextarea } from '~/components/customs/cus-textarea'
import { useTrans } from '~/hooks/use-trans'
import { cn } from '~/utils/cns'

export default function OverviewCustomerCatalog() {
    const t = useTrans()
    const {
        register,
        formState: { errors }
    } = useFormContext()

    return (
        <div>
            <div id='section-contact' className={cn('w-full scroll-mt-20 bg-white rounded  transition-all duration-500')}>
                <h2 className='text-lg font-semibold text-gray-700 dark:text-gray-300 mb-6 flex items-center gap-2'>
                    <Building className='w-5 h-5' />
                    <LangText langKey='ERP_CR_CUS_FORM_COMPANY_INFO' />
                </h2>

                {/* <div className='flex mb-6 pb-6 border-b border-gray-200 dark:border-gray-700'>
                    <CustomUploadAvatar
                        control={control}
                        name='companyImageBase64'
                        className='flex-row gap-4'
                        size={80}
                        mode='employee'
                        avatarDefault='https://cdn-icons-png.flaticon.com/128/4091/4091542.png'
                    />
                </div> */}
                <div className='flex flex-col gap-4'>
                    <div className='flex gap-3 items-start'>
                        <CustomLabel className='whitespace-nowrap w-[130px]'>
                            <LangText langKey='ERP_CR_CUS_FORM_COMPANY_NAME' />
                        </CustomLabel>
                        <CustomInput
                            placeholder={t('ERP_CR_CUS_FORM_COMPANY_NAME_INPUT')}
                            name='companyName'
                            register={register}
                            errors={errors}
                        />
                    </div>

                    <div className='flex gap-3 items-start'>
                        <CustomLabel className='whitespace-nowrap w-[130px]'>
                            <LangText langKey='ERP_CR_CUS_FORM_ADDRESS' />
                        </CustomLabel>
                        <CustomTextarea
                            name='companyAddress'
                            register={register}
                            errors={errors}
                            placeholder={t('ERP_CR_CUS_FORM_ADDRESS_INPUT')}
                            className='h-[83px]'
                        />
                    </div>

                    <div className='flex gap-3 items-start'>
                        <CustomLabel className='whitespace-nowrap w-[130px]'>
                            <LangText langKey='ERP_CR_CUS_FORM_TAX_CODE' />
                        </CustomLabel>
                        <CustomInput
                            placeholder={t('ERP_CR_CUS_FORM_TAX_CODE_INPUT')}
                            name='companyTaxCode'
                            register={register}
                            errors={errors}
                        />
                    </div>

                    <div className='flex gap-3 items-start'>
                        <CustomLabel className='whitespace-nowrap w-[130px]'>
                            <LangText langKey='ERP_CR_CUS_FORM_EMAIL' />
                        </CustomLabel>
                        <CustomInput
                            placeholder={t('ERP_CR_CUS_FORM_EMAIL_CUSTOMER_INPUT')}
                            name='companyEmail'
                            register={register}
                            errors={errors}
                        />
                    </div>

                    {/* <div className='flex gap-3 items-start'>
                        <CustomLabel className='whitespace-nowrap w-[130px]'>
                            <LangText langKey='ERP_CR_CUS_FORM_COMPANY_CODE' />
                        </CustomLabel>
                        <CustomInput
                            name='companyCode'
                            register={register}
                            errors={errors}
                            placeholder={t('ERP_CR_CUS_FORM_COMPANY_CODE_INPUT')}
                        />
                    </div>
                    <div className='flex gap-3 items-start'>
                        <CustomLabel className='whitespace-nowrap w-[130px]'>
                            <LangText langKey='ERP_CR_CUS_FORM_COMPANY_PHONE' />
                        </CustomLabel>
                        <CustomInput
                            placeholder={t('ERP_CR_CUS_FORM_COMPANY_PHONE_INPUT')}
                            name='companyTel'
                            register={register}
                            errors={errors}
                        />
                    </div>
                    
                    <div className='flex gap-3 items-start'>
                        <CustomLabel className='whitespace-nowrap w-[130px]'>
                            <LangText langKey='ERP_CR_CUS_FORM_WEBSITE' />
                        </CustomLabel>
                        <CustomInput
                            placeholder={t('ERP_CR_CUS_FORM_WEBSITE_INPUT')}
                            name='companyWebsite'
                            register={register}
                            errors={errors}
                        />
                    </div>

                    <div className='flex gap-3 items-start'>
                        <CustomLabel className='whitespace-nowrap w-[130px]'>
                            <LangText langKey='ERP_CR_CUS_FORM_BANK_NUMBER' />
                        </CustomLabel>
                        <CustomInput
                            placeholder={t('ERP_CR_CUS_FORM_BANK_NUMBER_INPUT')}
                            name='companyAccountNumber'
                            register={register}
                            errors={errors}
                        />
                    </div> */}
                </div>
            </div>
        </div>
    )
}
