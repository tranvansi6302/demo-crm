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
import type { DefineUnitFromType } from '../df-unit.type'
import { defineUnitSchema } from '../df-unit.schema'
import { defineUnitApi } from '../df-unit.api'

interface GroupFormProps {
    editId?: string
    onSuccess: (data: DefineUnitFromType) => void
    isLoading: boolean
}

export default function DefineUnitForm({ editId, onSuccess, isLoading }: GroupFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<DefineUnitFromType>({
        mode: 'onChange',
        resolver: zodResolver(defineUnitSchema()),
        defaultValues: {
            untName: '',
            isActived: true
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['define-unit', editId],
        queryFn: () => defineUnitApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                untName: editData.untName,
                isActived: editData?.isActived == 1 ? true : false
            })
        }
    }, [editData, formData])

    const onSubmit = (data: DefineUnitFromType) => {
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
                        <LangText langKey='ERP_UNIT_NAME_LABEL' />
                    </CustomLabel>
                    <CustomInput
                        name='untName'
                        placeholder={t('ERP_UNIT_NAME_PLACEHOLDER')}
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
