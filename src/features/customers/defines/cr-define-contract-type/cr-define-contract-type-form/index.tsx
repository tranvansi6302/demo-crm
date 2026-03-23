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
import { customerContractTypeSchema } from '../cr-define-contract-type.schema'
import { customerContractsTypeApi } from '../cr-define-contract-type.api'
import type { CustomerContractTypeFormType } from '../cr-define-contract-type.type'

interface FieldFormProps {
    editId?: string
    onSuccess: (data: CustomerContractTypeFormType) => void
    isLoading: boolean
}

export default function CusContractTypeForm({ editId, onSuccess, isLoading }: FieldFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm({
        mode: 'onChange',
        resolver: zodResolver(customerContractTypeSchema()),
        defaultValues: {
            name: '',
            isActived: true
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['contract-type', editId],
        queryFn: () => customerContractsTypeApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                name: editData.name ?? '',
                isActived: editData?.isActived === 1 ? true : false
            })
        }
    }, [editData, formData])

    const onSubmit = (data: CustomerContractTypeFormType) => {
        onSuccess(data)
    }
    useEnterAsTab(formRef, {
        onSubmitShortcut: formData.handleSubmit(onSubmit)
    })

    return (
        <form onSubmit={formData.handleSubmit(onSubmit)} ref={formRef}>
            <div className='grid gap-3'>
                <div className=''>
                    <CustomLabel className='text-sm mb-1' required>
                        <LangText langKey='Tên loại hợp đồng' />
                    </CustomLabel>
                    <CustomInput
                        name='name'
                        placeholder={t('Nhập tên loại hợp đồng')}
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
            <DialogFooterForm editId={editId} isLoading={isLoading} />
        </form>
    )
}
