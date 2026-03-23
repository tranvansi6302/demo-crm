import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import { CustomTextarea } from '~/components/customs/cus-textarea'
import DialogFooterForm from '~/components/dialog-footer'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import LangText from '~/components/lang-text'
import { defineLangsSchema } from '../df-langs.schema'
import type { DefineLangsFormType } from '../df-langs.type'
import { defineLangsApi } from '../df-langs.api'
import { useQuery } from '@tanstack/react-query'

interface FieldFormProps {
    editId?: string
    onSuccess: (data: DefineLangsFormType) => void
    isLoading: boolean
}

export default function DefineLangsForm({ editId, onSuccess, isLoading }: FieldFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<DefineLangsFormType>({
        mode: 'onChange',
        resolver: zodResolver(defineLangsSchema()),
        defaultValues: {
            id: '',
            langDescription: '',
            langVN: '',
            langEN: ''
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['define-langs', editId],
        queryFn: () => defineLangsApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                id: editData.id,
                langDescription: editData.langDescription,
                langVN: editData.langVN,
                langEN: editData.langEN
            })
        }
    }, [editData, formData])

    const onSubmit = (data: DefineLangsFormType) => {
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
                        <LangText langKey='Mã ngôn ngữ' />
                    </CustomLabel>
                    <CustomInput
                        name='id'
                        placeholder={t('Nhập mã ngôn ngữ')}
                        control={formData.control}
                        disabled={!!editId} // Read-only in edit mode
                    />
                </div>

                <div className=''>
                    <CustomLabel className='text-sm mb-1'>
                        <LangText langKey='Mô tả' />
                    </CustomLabel>
                    <CustomTextarea
                        name='langDescription'
                        placeholder={t('Nhập mô tả')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>

                <div className=''>
                    <CustomLabel className='text-sm mb-1' required>
                        <LangText langKey='Tiếng Việt' />
                    </CustomLabel>
                    <CustomInput name='langVN' placeholder={t('Nhập tiếng Việt')} control={formData.control} />
                </div>

                <div className=''>
                    <CustomLabel className='text-sm mb-1' required>
                        <LangText langKey='Tiếng Anh' />
                    </CustomLabel>
                    <CustomInput name='langEN' placeholder={t('Nhập tiếng Anh')} control={formData.control} />
                </div>
            </div>
            <DialogFooterForm editId={editId} isLoading={isLoading} />
        </form>
    )
}
