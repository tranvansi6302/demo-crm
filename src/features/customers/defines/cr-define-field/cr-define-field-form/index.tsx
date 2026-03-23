import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import { fieldSchema } from '../cr-define-field.schema'
import { customerFieldApi } from '../cr-define-field.api'
import { CustomLabel } from '~/components/customs/cus-label'
import DialogFooterForm from '~/components/dialog-footer'
import { CustomSwitch } from '~/components/customs/cus-switch'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import type { FieldFormResType } from '../cr-define-field.type'

interface FieldFormProps {
    editId?: string
    onSuccess: (data: FieldFormResType) => void
}

export default function FieldForm({ editId, onSuccess }: FieldFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<FieldFormResType>({
        mode: 'onChange',
        resolver: zodResolver(fieldSchema()),
        defaultValues: {
            cusFieldName: '',
            isActived: true
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['field', editId],
        queryFn: () => customerFieldApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                cusFieldName: editData.cusFieldName,
                isActived: editData?.isActived
            })
        }
    }, [editData, formData])

    const onSubmit = (data: FieldFormResType) => {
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
                        <LangText langKey='ERP_CR_FIELD_NAME' />
                    </CustomLabel>
                    <CustomInput
                        name='cusFieldName'
                        placeholder={t('ERP_CR_FIELD_NAME_INPUT')}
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
