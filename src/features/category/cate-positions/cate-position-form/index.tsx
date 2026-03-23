import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import { positionApi } from '../cate-position.api'
import { positionSchema } from '../cate-position.schema'
import type { PositionFormReqType } from '../cate-position.type'
import DialogFooterForm from '~/components/dialog-footer'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'

interface PositionFormProps {
    editId?: number
    onSuccess: (data: PositionFormReqType) => void
    isLoading?: boolean
}

export default function PositionForm({ editId, onSuccess, isLoading }: PositionFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<PositionFormReqType>({
        resolver: zodResolver(positionSchema()),
        mode: 'onChange',
        defaultValues: {
            positionCode: '',
            positionName: ''
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['position', editId],
        queryFn: () => positionApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                positionCode: editData.positionCode,
                positionName: editData.positionName
            })
        }
    }, [editData, formData])

    const onSubmit = (data: PositionFormReqType) => {
        onSuccess(data)
    }

    useEnterAsTab(formRef, {
        onSubmitShortcut: formData.handleSubmit(onSubmit)
    })

    return (
        <form onSubmit={formData.handleSubmit(onSubmit)} ref={formRef}>
            <div className='grid gap-3'>
                <div className='space-y-1'>
                    <CustomLabel required id='positionCode'>
                        <LangText langKey='ERP_POSITION_CODE_LABEL' />
                    </CustomLabel>
                    <CustomInput
                        name='positionCode'
                        placeholder={t('ERP_POSITION_CODE_PLACEHOLDER')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
                <div className='space-y-1'>
                    <CustomLabel required id='positionName'>
                        <LangText langKey='ERP_POSITION_NAME_LABEL' />
                    </CustomLabel>
                    <CustomInput
                        name='positionName'
                        placeholder={t('ERP_POSITION_NAME_PLACEHOLDER')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
            </div>
            <DialogFooterForm isLoading={isLoading} editId={editId} />
        </form>
    )
}
