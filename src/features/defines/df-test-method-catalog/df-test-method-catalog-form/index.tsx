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
import { defineTestMethodApi } from '../df-test-method-catalog.api'
import type { DefineTestMethodFormType } from '../df-test-method-catalog.type'
import { defineTestMethodSchema } from '../df-test-method-catalog.schema'
import { CustomTextarea } from '~/components/customs/cus-textarea'

interface GroupFormProps {
    editId?: string
    onSuccess: (data: DefineTestMethodFormType) => void
    isLoading: boolean
}

export default function DefineTestMethodForm({ editId, onSuccess, isLoading }: GroupFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<DefineTestMethodFormType>({
        mode: 'onChange',
        resolver: zodResolver(defineTestMethodSchema()),
        defaultValues: {
            tmCode: '',
            tmName: '',
            tmDescription: '',
            isActived: true
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['define-test-method', editId],
        queryFn: () => defineTestMethodApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                tmCode: editData.tmCode,
                tmName: editData.tmName,
                tmDescription: editData.tmDescription,
                isActived: editData?.isActived === 1 ? true : false
            })
        }
    }, [editData, formData])

    const onSubmit = (data: DefineTestMethodFormType) => {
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
                        <LangText langKey='ERP_ANALYSIS_METHOD_CODE_LABEL' />
                    </CustomLabel>
                    <CustomInput
                        name='tmCode'
                        placeholder={t('ERP_ANALYSIS_METHOD_CODE_PLACEHOLDER')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
                <div className=''>
                    <CustomLabel className='text-sm mb-1' required>
                        <LangText langKey='ERP_ANALYSIS_METHOD_NAME_LABEL' />
                    </CustomLabel>
                    <CustomInput
                        name='tmName'
                        placeholder={t('ERP_ANALYSIS_METHOD_NAME_PLACEHOLDER')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>

                <div className=''>
                    <CustomLabel className='text-sm mb-1'>
                        <LangText langKey='ERP_ANALYSIS_METHOD_DESC_LABEL' />
                    </CustomLabel>
                    <CustomTextarea
                        name='tmDescription'
                        placeholder={t('ERP_ANALYSIS_METHOD_DESC_PLACEHOLDER')}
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
