import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomLabel } from '~/components/customs/cus-label'
import DialogFooterForm from '~/components/dialog-footer'
import { CustomSwitch } from '~/components/customs/cus-switch'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import type { DefineUploadFileFormType } from '../df-upload-file.type'
import { defineUploadFileSchema } from '../df-upload-file.schema'
import { defineUploadFileApi } from '../df-upload-file.api'
import { FileToBase64Input } from '~/components/customs/cus-input-upload/cus-input-upload'
import { CustomTextarea } from '~/components/customs/cus-textarea'

interface FieldFormProps {
    editId?: string
    onSuccess: (data: DefineUploadFileFormType) => void
    isLoading: boolean
    defaultTypeId?: number
}

export default function DefineUploadFileForm({ editId, onSuccess, isLoading, defaultTypeId }: FieldFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm({
        mode: 'onChange',
        resolver: zodResolver(defineUploadFileSchema()),
        defaultValues: {
            fileDescription: '',
            fileBase64: '',
            isActived: true,
            fileCategoryId: defaultTypeId || 0 // Set default from prop
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['define-upload-file', editId],
        queryFn: () => defineUploadFileApi.getById(String(editId)),
        enabled: !!editId
    })

    // Removed fetching category options since we use fixed types passed via prop/context

    useEffect(() => {
        if (editData) {
            formData.setValue('fileCategoryId', editData.fileCategoryId)
            formData.setValue('fileDescription', editData.fileDescription ?? '')
            formData.setValue('isActived', editData.isActived === 1 ? true : false)
            formData.setValue('fileBase64', editData.filePath ? editData.filePath : '')
        } else if (defaultTypeId) {
            // Ensure default type is set when opening add form
            formData.setValue('fileCategoryId', defaultTypeId)
        }
    }, [editData, formData, defaultTypeId])

    const onSubmit = (data: DefineUploadFileFormType) => {
        const { fileBase64, ...payload } = data

        if (fileBase64 && String(fileBase64).startsWith('https://')) {
            onSuccess(payload)
            return
        }

        if (editId) {
            onSuccess({
                ...payload,
                fileImageBase64: fileBase64
            })
            return
        }

        onSuccess({
            ...payload,
            fileBase64
        })
    }
    useEnterAsTab(formRef, {
        onSubmitShortcut: formData.handleSubmit(onSubmit)
    })

    return (
        <form onSubmit={formData.handleSubmit(onSubmit)} ref={formRef}>
            <div className='grid gap-4 py-2'>
                <div className='bg-blue-50 dark:bg-blue-900/20 p-3 rounded-md border border-blue-100 dark:border-blue-800 text-sm text-blue-700 dark:text-blue-300 mb-2'>
                    <div className='font-semibold mb-1 flex items-center gap-2'>
                        <span className='bg-blue-600 text-white text-xs px-2 py-0.5 rounded'>LƯU Ý</span>
                        {defaultTypeId === 1 || defaultTypeId === 6 ? 'File Excel (.xls, .xlsx)' : 'File Word (.doc, .docx)'}
                    </div>
                    Chỉ hỗ trợ tải lên định dạng file văn bản theo quy định.
                </div>

                <div className='bg-white dark:bg-zinc-900 rounded-lg'>
                    <FileToBase64Input
                        name='fileBase64'
                        control={formData.control}
                        label='Tài liệu đính kèm'
                        accept={defaultTypeId === 1 || defaultTypeId === 6 ? '.xls,.xlsx' : '.doc,.docx'}
                        maxSizeMB={5}
                    />
                </div>

                {/* Removed Category Dropdown since it is now implicit */}

                <div className=''>
                    <CustomLabel className='text-sm mb-1'>
                        <LangText langKey='Mô tả' />
                    </CustomLabel>
                    <CustomTextarea
                        name='fileDescription'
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
            <DialogFooterForm editId={editId} isLoading={isLoading} />
        </form>
    )
}
