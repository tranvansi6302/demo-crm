import { UserIcon } from 'lucide-react'
import { useFormContext } from 'react-hook-form'
import { CustomDropdownInput } from '~/components/customs/cus-dropdown-menu'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import { CustomTextarea } from '~/components/customs/cus-textarea'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { cn } from '~/utils/cns'
import { customerTypeApi } from '../../defines/cr-define-type/cr-define-type.api'
import { useQuery } from '@tanstack/react-query'

export default function ContactAndAdressCustomerCatalog() {
    const t = useTrans()
    const {
        register,
        control,
        formState: { errors }
    } = useFormContext()

    const { data: typeDataOptions } = useQuery({
        queryKey: ['type'],
        queryFn: () =>
            customerTypeApi.getAll({
                isActived: true
            }),
        select: (data) => [...data.map((item) => ({ value: item.id, label: item.cusTypeName }))]
    })

    return (
        <div>
            <div id='section-general' className={cn('w-full scroll-mt-20')}>
                <h2 className='text-lg font-semibold text-gray-700 dark:text-gray-300 mb-6 flex items-center gap-2'>
                    <UserIcon className='w-5 h-5' /> <LangText langKey='ERP_CR_CUS_FORM_INFO' />
                </h2>
                <div className='flex flex-col gap-4'>
                    <div className='flex gap-3 items-start'>
                        <CustomLabel required className='whitespace-nowrap w-[130px]'>
                            <LangText langKey='ERP_CR_CUS_FORM_FULLNAME' />
                        </CustomLabel>
                        <CustomInput
                            placeholder={t('ERP_CR_CUS_FORM_FULLNAME_INPUT')}
                            name='fullName'
                            register={register}
                            errors={errors}
                        />
                    </div>
                    <div className='flex gap-3 items-start'>
                        <CustomLabel className='whitespace-nowrap w-[130px]' required>
                            Người liên hệ
                        </CustomLabel>
                        <CustomInput
                            placeholder='Nhập tên người liên hệ...'
                            name='contactPerson'
                            register={register}
                            errors={errors}
                        />
                    </div>

                    <div className='flex gap-3 items-start'>
                        <CustomLabel className='whitespace-nowrap w-[130px]' required>
                            <LangText langKey='ERP_CR_CUS_FORM_PHONE' />
                        </CustomLabel>
                        <CustomInput
                            placeholder={t('ERP_CR_CUS_FORM_PHONE_INPUT')}
                            name='telContact'
                            register={register}
                            errors={errors}
                        />
                    </div>

                    <div className='flex gap-3 items-start'>
                        <CustomLabel className='whitespace-nowrap w-[130px]'>
                            <LangText langKey='ERP_CR_CUS_FORM_TYPE' />
                        </CustomLabel>
                        <CustomDropdownInput
                            control={control}
                            name='typeId'
                            placeholder={t('ERP_CR_CUS_FORM_TYPE_SELECT')}
                            options={typeDataOptions ?? []}
                            errors={errors}
                        />
                    </div>

                    <div className='flex gap-3 items-start'>
                        <CustomLabel className='whitespace-nowrap w-[130px]'>
                            <LangText langKey='ERP_CR_CUS_FORM_ADDRESS' />
                        </CustomLabel>
                        <CustomTextarea
                            name='address'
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
                            name='taxCode'
                            register={register}
                            errors={errors}
                        />
                    </div>

                    <div className='flex gap-3 items-start'>
                        <CustomLabel className='whitespace-nowrap w-[130px]'>
                            <LangText langKey='ERP_CR_CUS_FORM_EMAIL' />
                        </CustomLabel>
                        <CustomInput
                            placeholder={t('ERP_CR_CUS_FORM_EMAIL_INPUT')}
                            name='email'
                            register={register}
                            errors={errors}
                        />
                    </div>

                    {/* <div className='flex gap-3 items-start'>
                        <CustomLabel required className='whitespace-nowrap w-[130px]'>
                            <LangText langKey='ERP_CR_CUS_FORM_GENDER' />
                        </CustomLabel>
                        <CustomDropdownInput
                            control={control}
                            name='gender'
                            placeholder={t('ERP_CR_CUS_FORM_GENDER_SELECT')}
                            options={[
                                { label: 'Nam', value: 0 },
                                { label: 'Nữ', value: 1 }
                            ]}
                            errors={errors}
                        />
                    </div>
                    <div className='flex gap-3 items-start'>
                        <CustomLabel required className='whitespace-nowrap w-[130px]'>
                            <LangText langKey='ERP_CR_CUS_FORM_BIRTHDAY' />
                        </CustomLabel>
                        <DatepickerInput
                            control={control}
                            name='birthday'
                            placeholder={t('ERP_CR_CUS_FORM_BIRTHDAY_SELECT')}
                            errors={errors}
                        />
                    </div>

                    <div className='flex gap-3 items-start'>
                        <CustomLabel required className='whitespace-nowrap w-[130px]'>
                            <LangText langKey='ERP_CR_CUS_FORM_PROVINCE' />
                        </CustomLabel>
                        <Controller
                            control={control}
                            name='cityId'
                            render={() => {
                                const { data: provincesData } = useQuery({
                                    queryKey: ['provinces', 0],
                                    queryFn: () => webLocationApi.getWards(0)
                                })
                                const provinceOptions = provincesData?.map((p) => ({ value: p.id, label: p.name })) || []
                                return (
                                    <CustomSearchableDropdown
                                        control={control}
                                        name='cityId'
                                        options={provinceOptions}
                                        placeholder={t('ERP_CR_CUS_FORM_PROVINCE_SELECT')}
                                        searchPlaceholder={t('ERP_CR_CUS_FORM_SEARCH_PROVINCE')}
                                        errors={errors}
                                    />
                                )
                            }}
                        />
                    </div>
                    <div className='flex gap-3 items-start'>
                        <CustomLabel required className='whitespace-nowrap w-[130px]'>
                            <LangText langKey='ERP_CR_CUS_FORM_WARD' />
                        </CustomLabel>
                        <Controller
                            control={control}
                            name='wardId'
                            render={() => {
                                const cityId = watch('cityId')
                                const { data: wardsData } = useQuery({
                                    queryKey: ['wards', cityId],
                                    queryFn: () => webLocationApi.getWards(cityId),
                                    enabled: !!cityId && cityId !== 0
                                })
                                const wardOptions = wardsData?.map((w) => ({ value: w.id, label: w.name })) || []
                                const isDisabled = !cityId || cityId === 0
                                return isDisabled ? (
                                    <button
                                        type='button'
                                        disabled
                                        className='flex h-9 w-full items-center justify-between rounded-md border border-input bg-muted px-3 py-1 text-sm text-muted-foreground cursor-not-allowed opacity-50'
                                    >
                                        <LangText langKey='ERP_CR_CUS_FORM_WARNING_PROVINCE' className='text-sm' />
                                    </button>
                                ) : (
                                    <CustomSearchableDropdown
                                        control={control}
                                        name='wardId'
                                        options={wardOptions}
                                        placeholder={t('ERP_CR_CUS_FORM_WARD_SELECT')}
                                        searchPlaceholder={t('ERP_CR_CUS_FORM_SEARCH_WARD')}
                                        errors={errors}
                                    />
                                )
                            }}
                        />
                    </div> */}
                </div>

                {/* <div className='flex gap-3 mt-4 items-start'>
                    <CustomLabel className='whitespace-nowrap w-[130px]'>
                        <LangText langKey='ERP_CR_CUS_FORM_ADDRESS' />
                    </CustomLabel>
                    <CustomTextarea
                        name='address'
                        register={register}
                        errors={errors}
                        placeholder={t('ERP_CR_CUS_FORM_ADDRESS_INPUT')}
                        className='h-[83px]'
                    />
                </div> */}
            </div>
        </div>
    )
}
