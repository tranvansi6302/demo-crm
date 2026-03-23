import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import DialogFooterForm from '~/components/dialog-footer'
import { maritalApi } from '../hr-define-marital.api'
import { maritalSchema } from '../hr-define-marital.schema'
import type { MaritalFormReqType } from '../hr-define-marital.type'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import { CustomLabel } from '~/components/customs/cus-label'

interface MaritalFormProps {
    editId?: number
    onSuccess: (data: MaritalFormReqType) => void
}

export default function MaritalForm({ editId, onSuccess }: MaritalFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<MaritalFormReqType>({
        resolver: zodResolver(maritalSchema()),
        mode: 'onChange',
        defaultValues: {
            maritalName: ''
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['marital', editId],
        queryFn: () => maritalApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                maritalName: editData.maritalName
            })
        }
    }, [editData, formData])

    const onSubmit = (data: MaritalFormReqType) => {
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
                        <LangText langKey='ERP_HR_MARITAL_NAME' />
                    </CustomLabel>
                    <CustomInput
                        name='maritalName'
                        placeholder={t('ERP_HR_MARITAL_NAME_PLACEHOLDER')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
            </div>
            <DialogFooterForm editId={editId} />
        </form>
    )
}
