import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import DialogFooterForm from '~/components/dialog-footer'
import { religionApi } from '../hr-define-religion.api'
import { religionSchema } from '../hr-define-religion.schema'
import type { ReligionFormReqType } from '../hr-define-religion.type'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import { CustomLabel } from '~/components/customs/cus-label'

interface ReligionFormProps {
    editId?: number
    onSuccess: (data: ReligionFormReqType) => void
}

export default function ReligionForm({ editId, onSuccess }: ReligionFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<ReligionFormReqType>({
        resolver: zodResolver(religionSchema()),
        mode: 'onChange',
        defaultValues: {
            religionName: ''
        }
    })

    // Fetch data for edit mode
    const { data: editData } = useQuery({
        queryKey: ['religion', editId],
        queryFn: () => religionApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                religionName: editData.religionName
            })
        }
    }, [editData, formData])

    const onSubmit = (data: ReligionFormReqType) => {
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
                        <LangText langKey='ERP_HR_RELIGION_NAME' />
                    </CustomLabel>
                    <CustomInput
                        name='religionName'
                        placeholder={t('ERP_HR_RELIGION_NAME_PLACEHOLDER')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
            </div>
            <DialogFooterForm editId={editId} />
        </form>
    )
}
