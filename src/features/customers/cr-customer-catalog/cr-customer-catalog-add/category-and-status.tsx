import { BriefcaseIcon } from 'lucide-react'
import { useFormContext } from 'react-hook-form'
import { CustomDropdownInput } from '~/components/customs/cus-dropdown-menu'
import { CustomLabel } from '~/components/customs/cus-label'
import { cn } from '~/utils/cns'
import { customerTypeApi } from '../../defines/cr-define-type/cr-define-type.api'
import { useQuery } from '@tanstack/react-query'
import { customerScaleApi } from '../../defines/cr-define-scale/cr-define-scale.api'
import { customerSourceApi } from '../../defines/cr-define-source/cr-define-source.api'
import { customerFieldApi } from '../../defines/cr-define-field/cr-define-field.api'
import { customerGroupApi } from '../../defines/cr-define-group/cr-define-group.api'
import { customerStatusApi } from '../../defines/cr-define-status/cr-define-status.api'
import { bankApi } from '~/features/hrm/defines/hr-define-banks/hr-define-bank.api'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'

export default function CategoryAndStatusCustomerCatalog() {
    const t = useTrans()
    const {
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

    const { data: scaleDataOptions } = useQuery({
        queryKey: ['scale'],
        queryFn: () =>
            customerScaleApi.getAll({
                isActived: true
            }),
        select: (data) => [...data.map((item) => ({ value: item.id, label: item.cusScaleName }))]
    })

    const { data: bankDataOptions } = useQuery({
        queryKey: ['bank'],
        queryFn: () => bankApi.getAll(),
        select: (data) => [...data.map((item) => ({ value: item.id, label: item.bankName }))]
    })

    const { data: sourceDataOptions } = useQuery({
        queryKey: ['source'],
        queryFn: () =>
            customerSourceApi.getAll({
                isActived: true
            }),
        select: (data) => [...data.map((item) => ({ value: item.id, label: item.cusSourceName }))]
    })

    const { data: fieldDataOptions } = useQuery({
        queryKey: ['field'],
        queryFn: () =>
            customerFieldApi.getAll({
                isActived: true
            }),
        select: (data) => [...data.map((item) => ({ value: item.id, label: item.cusFieldName }))]
    })

    const { data: groupDataOptions } = useQuery({
        queryKey: ['group'],
        queryFn: () =>
            customerGroupApi.getAll({
                isActived: true
            }),
        select: (data) => [...data.map((item) => ({ value: item.id, label: item.cusGroupName }))]
    })

    const { data: stautsDataOptions } = useQuery({
        queryKey: ['status'],
        queryFn: () =>
            customerStatusApi.getAll({
                isActived: true
            }),
        select: (data) => [...data.map((item) => ({ value: item.id, label: item.cusStatusName }))]
    })

    return (
        <div>
            <div id='section-work' className={cn('w-full scroll-mt-20 bg-white rounded p-6 transition-all duration-500 pb-40')}>
                <h2 className='text-lg font-semibold text-gray-700 dark:text-gray-300 mb-6 flex items-center gap-2'>
                    <BriefcaseIcon className='w-5 h-5' /> <LangText langKey='ERP_CR_CUS_FORM_CATEGORY' />
                </h2>
                <div className='grid grid-cols-2 gap-y-4 gap-x-10'>
                    <div className='flex gap-3 items-start'>
                        <CustomLabel required className='whitespace-nowrap w-[130px]'>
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
                        <CustomLabel required className='whitespace-nowrap w-[130px]'>
                            <LangText langKey='ERP_CR_CUS_FORM_SCALE' />
                        </CustomLabel>
                        <CustomDropdownInput
                            control={control}
                            name='scaleId'
                            placeholder={t('ERP_CR_CUS_FORM_SCALE_SELECT')}
                            options={scaleDataOptions ?? []}
                            errors={errors}
                        />
                    </div>

                    <div className='flex gap-3 items-start'>
                        <CustomLabel required className='whitespace-nowrap w-[130px]'>
                            <LangText langKey='ERP_CR_CUS_FORM_BANK' />
                        </CustomLabel>
                        <CustomDropdownInput
                            control={control}
                            name='bankId'
                            placeholder={t('ERP_CR_CUS_FORM_BANK_SELECT')}
                            options={bankDataOptions ?? []}
                            errors={errors}
                        />
                    </div>

                    <div className='flex gap-3 items-start'>
                        <CustomLabel required className='whitespace-nowrap w-[130px]'>
                            <LangText langKey='ERP_CR_CUS_FORM_SOURCE' />
                        </CustomLabel>
                        <CustomDropdownInput
                            control={control}
                            name='sourceId'
                            placeholder={t('ERP_CR_CUS_FORM_SOURCE_SELECT')}
                            options={sourceDataOptions ?? []}
                            errors={errors}
                        />
                    </div>

                    <div className='flex gap-3 items-start'>
                        <CustomLabel required className='whitespace-nowrap w-[130px]'>
                            <LangText langKey='ERP_CR_CUS_FORM_FIELD' />
                        </CustomLabel>
                        <CustomDropdownInput
                            control={control}
                            name='fieldId'
                            placeholder={t('ERP_CR_CUS_FORM_FIELD_SELECT')}
                            options={fieldDataOptions ?? []}
                            errors={errors}
                        />
                    </div>

                    <div className='flex gap-3 items-start'>
                        <CustomLabel required className='whitespace-nowrap w-[130px]'>
                            <LangText langKey='ERP_CR_CUS_FORM_GROUP' />
                        </CustomLabel>
                        <CustomDropdownInput
                            control={control}
                            name='groupId'
                            placeholder={t('ERP_CR_CUS_FORM_GROUP_SELECT')}
                            options={groupDataOptions ?? []}
                            errors={errors}
                        />
                    </div>

                    <div className='flex gap-3 items-start'>
                        <CustomLabel required className='whitespace-nowrap w-[130px]'>
                            <LangText langKey='ERP_CR_CUS_FORM_STATUS' />
                        </CustomLabel>
                        <CustomDropdownInput
                            control={control}
                            name='statusId'
                            placeholder={t('ERP_CR_CUS_FORM_STATUS_SELECT')}
                            options={stautsDataOptions ?? []}
                            errors={errors}
                        />
                    </div>
                </div>
            </div>
        </div>
    )
}
