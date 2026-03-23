import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import DialogFooterForm from '~/components/dialog-footer'
import { CustomSwitch } from '~/components/customs/cus-switch'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import type { DefinePricingCatalogFormType } from '../df-pricing-catalog.type'
import { definePricingCatalogSchema } from '../df-pricing-catalog.schema'
import { definePricingCatalogApi } from '../df-pricing-catalog.api'

interface GroupFormProps {
    editId?: string
    onSuccess: (data: DefinePricingCatalogFormType) => void
}

export default function DefinePricingCatalogForm({ editId, onSuccess }: GroupFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<DefinePricingCatalogFormType>({
        mode: 'onChange',
        resolver: zodResolver(definePricingCatalogSchema()),
        defaultValues: {
            pricCode: '',
            pricPricingVnd: '',
            isActived: true
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['define-pricing-catalog', editId],
        queryFn: () => definePricingCatalogApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                pricCode: editData.pricCode,
                pricPricingVnd: editData.pricPricingVnd ? String(editData.pricPricingVnd) : '',
                isActived: editData?.isActived === 1 ? true : false
            })
        }
    }, [editData, formData])

    const onSubmit = (data: DefinePricingCatalogFormType) => {
        onSuccess({
            ...data,
            pricPricingVnd: data.pricPricingVnd
        })
    }

    useEnterAsTab(formRef, {
        onSubmitShortcut: formData.handleSubmit(onSubmit)
    })

    return (
        <form onSubmit={formData.handleSubmit(onSubmit)} ref={formRef}>
            <div className='grid gap-3'>
                <div className=''>
                    <CustomLabel className='text-sm mb-1' required>
                        <LangText langKey='Mã bảng giá' />
                    </CustomLabel>
                    <CustomInput
                        name='pricCode'
                        placeholder={t('Nhập mã bảng giá')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
                <div className=''>
                    <CustomLabel className='text-sm mb-1' required>
                        <LangText langKey='Mức giá' />
                    </CustomLabel>
                    <CustomInput
                        name='pricPricingVnd'
                        placeholder={t('Nhập mức giá')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>

                <div className=''>
                    <CustomLabel className='text-sm mb-1'>
                        <LangText langKey='ERP_COMMON_STATUS' />
                    </CustomLabel>
                    <CustomSwitch name='isActived' control={formData.control} />
                </div>
            </div>
            <DialogFooterForm editId={editId} />
        </form>
    )
}
