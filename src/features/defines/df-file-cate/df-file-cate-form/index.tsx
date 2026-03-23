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
import type { DefineFileCateFormType } from '../df-file-cate.type'
import { defineFileCateSchema } from '../df-file-cate.schema'
import { defineFileCateApi } from '../df-file-cate.api'
import { CustomTextarea } from '~/components/customs/cus-textarea'

interface FieldFormProps {
    editId?: string
    onSuccess: (data: DefineFileCateFormType) => void
}

export default function DefineFileForm({ editId, onSuccess }: FieldFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<DefineFileCateFormType>({
        mode: 'onChange',
        resolver: zodResolver(defineFileCateSchema()),
        defaultValues: {
            name: '',
            description: '',
            isActived: true
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['define-file-cate', editId],
        queryFn: () => defineFileCateApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                name: editData.name,
                description: editData.description,
                isActived: editData?.isActived === 1 ? true : false
            })
        }
    }, [editData, formData])

    const onSubmit = (data: DefineFileCateFormType) => {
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
                        <LangText langKey='Tên danh mục tài liệu' />
                    </CustomLabel>
                    <CustomInput
                        name='name'
                        placeholder={t('Nhập tên danh mục tài liệu')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
                <div className=''>
                    <CustomLabel className='text-sm mb-1'>
                        <LangText langKey='Mô tả' />
                    </CustomLabel>
                    <CustomTextarea
                        name='description'
                        placeholder={t('Nhập mô tả')}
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
