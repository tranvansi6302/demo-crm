import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import DialogFooterForm from '~/components/dialog-footer'
import { cusServiceTypeSchema } from '../cr-service-type.schema'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import { customerServiceTypeApi } from '../cr-service-type.api'
import type { CusServiceTypeFormType } from '../cr-service-type.type'
import { CustomTextarea } from '~/components/customs/cus-textarea'
import { CustomLabel } from '~/components/customs/cus-label'
import { CustomSwitch } from '~/components/customs/cus-switch'

interface EmployeeRoleFormProps {
    editId?: number
    onSuccess: (data: CusServiceTypeFormType) => void
    isLoading: boolean
}

export default function CusServiceTypeForm({ editId, onSuccess, isLoading }: EmployeeRoleFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<CusServiceTypeFormType>({
        resolver: zodResolver(cusServiceTypeSchema()),
        mode: 'onChange',
        defaultValues: {
            stCode: '',
            stName: '',
            isActived: true
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['cus-service-type', editId],
        queryFn: () => customerServiceTypeApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                stCode: editData.stCode,
                stName: editData.stName,
                stDescription: editData.stDescription,
                isActived: editData?.isActived == 1 ? true : false
            })
        }
    }, [editData, formData])

    const onSubmit = (data: CusServiceTypeFormType) => {
        onSuccess({
            ...data
        })
    }

    useEnterAsTab(formRef, {
        onSubmitShortcut: formData.handleSubmit(onSubmit)
    })

    return (
        <form onSubmit={formData.handleSubmit(onSubmit)} ref={formRef}>
            <div className='grid gap-3'>
                <div className=''>
                    <CustomLabel className='text-sm mb-1' required>
                        <LangText langKey='Mã phân loại chỉ tiêu' />
                    </CustomLabel>
                    <CustomInput
                        name='stCode'
                        autoFocus
                        placeholder={t('Nhập mã phân loại chỉ tiêu')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
                <div className=''>
                    <CustomLabel className='text-sm mb-1' required>
                        <LangText langKey='Tên phân loại chỉ tiêu' />
                    </CustomLabel>
                    <CustomInput
                        name='stName'
                        placeholder={t('Nhập tên phân loại chỉ tiêu')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
                <div className=''>
                    <p className='text-sm mb-1'>
                        <LangText langKey='Mô tả chỉ tiêu' />
                    </p>
                    <CustomTextarea
                        name='stDescription'
                        placeholder={t('Nhập mô tả phân loại chỉ tiêu')}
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
