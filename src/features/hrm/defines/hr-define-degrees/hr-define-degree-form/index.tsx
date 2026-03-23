import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import DialogFooterForm from '~/components/dialog-footer'
import { degreeApi } from '../hr-define-degree.api'
import { degreeSchema } from '../hr-define-degree.schema'
import type { DegreeFormReqType } from '../hr-define-degree.type'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import { CustomLabel } from '~/components/customs/cus-label'

interface DegreeFormProps {
    editId?: number
    onSuccess: (data: DegreeFormReqType) => void
}

export default function DegreeForm({ editId, onSuccess }: DegreeFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)
    const formData = useForm<DegreeFormReqType>({
        resolver: zodResolver(degreeSchema()),
        mode: 'onChange',
        defaultValues: {
            degreeName: ''
        }
    })

    // Fetch data for edit mode
    const { data: editData } = useQuery({
        queryKey: ['degree', editId],
        queryFn: () => degreeApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                degreeName: editData.degreeName
            })
        }
    }, [editData, formData])

    const onSubmit = (data: DegreeFormReqType) => {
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
                        <LangText langKey='ERP_HR_DEGREE_NAME' />
                    </CustomLabel>
                    <CustomInput
                        name='degreeName'
                        placeholder={t('ERP_HR_DEGREE_NAME_PLACEHOLDER')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
            </div>
            <DialogFooterForm editId={editId} />
        </form>
    )
}
