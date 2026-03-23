import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import DialogFooterForm from '~/components/dialog-footer'
import { trainingMajorApi } from '../hr-define-training-major.api'
import { trainingMajorSchema } from '../hr-define-training-major.schema'
import type { TrainingMajorFormReqType } from '../hr-define-training-major.type'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import { CustomLabel } from '~/components/customs/cus-label'

interface TrainingMajorFormProps {
    editId?: number
    onSuccess: (data: TrainingMajorFormReqType) => void
}

export default function TrainingMajorForm({ editId, onSuccess }: TrainingMajorFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<TrainingMajorFormReqType>({
        resolver: zodResolver(trainingMajorSchema()),
        mode: 'onChange',
        defaultValues: {
            trainingMajorName: ''
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['trainingMajor', editId],
        queryFn: () => trainingMajorApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                trainingMajorName: editData.trainingMajorName
            })
        }
    }, [editData, formData])

    const onSubmit = (data: TrainingMajorFormReqType) => {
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
                        <LangText langKey='ERP_HR_TRAIN_MAJOR_NAME' />
                    </CustomLabel>
                    <CustomInput
                        name='trainingMajorName'
                        placeholder={t('ERP_HR_TRAIN_MAJOR_NAME_PLACEHOLDER')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
            </div>
            <DialogFooterForm editId={editId} />
        </form>
    )
}
