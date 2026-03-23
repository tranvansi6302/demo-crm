import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomButton } from '~/components/customs/cus-button'
import { CustomDialogClose, CustomDialogFooter } from '~/components/customs/cus-dialog'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import { CustomSwitch } from '~/components/customs/cus-switch'
import { managementLevelApi } from '../cate-management-level.api'
import { managementLevelSchema } from '../cate-management-level.schema'
import type { ManagementLevelFormReqType } from '../cate-management-level.type'
import LangText from '~/components/lang-text'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'

interface ManagementLevelFormProps {
    editId?: number
    onSuccess: (data: ManagementLevelFormReqType) => void
    isLoading?: boolean
}

export default function ManagementLevelForm({ editId, onSuccess, isLoading }: ManagementLevelFormProps) {
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<ManagementLevelFormReqType>({
        resolver: zodResolver(managementLevelSchema()),
        mode: 'onChange',
        defaultValues: {
            manLevelCode: '',
            manLevelName: '',
            isActived: true
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['managementLevel', editId],
        queryFn: () => managementLevelApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                manLevelCode: editData.manLevelCode,
                manLevelName: editData.manLevelName,
                isActived: Boolean(editData.isActived)
            })
        }
    }, [editData, formData])

    const onSubmit = (data: ManagementLevelFormReqType) => {
        onSuccess({
            ...data,
            isActived: Boolean(data.isActived)
        })
    }

    useEnterAsTab(formRef, {
        onSubmitShortcut: formData.handleSubmit(onSubmit)
    })

    return (
        <form onSubmit={formData.handleSubmit(onSubmit)} ref={formRef}>
            <div className='grid gap-3'>
                <div className='space-y-1'>
                    <CustomLabel required id='manLevelCode'>
                        Mã cấp bậc
                    </CustomLabel>
                    <CustomInput
                        name='manLevelCode'
                        placeholder='Nhập mã cấp bậc'
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
                <div className='space-y-1'>
                    <CustomLabel required id='manLevelName'>
                        Tên cấp bậc
                    </CustomLabel>
                    <CustomInput
                        name='manLevelName'
                        placeholder='Nhập tên cấp bậc'
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
                <div className='space-y-1'>
                    <CustomLabel id='isActived'>Trạng thái</CustomLabel>
                    <CustomSwitch control={formData.control} name='isActived' defaultValue={true} />
                </div>
            </div>
            <CustomDialogFooter>
                <CustomDialogClose asChild>
                    <CustomButton type='button' size={'sm'} mode={'soft'} color={'error'}>
                        <LangText langKey='ERP_DIA_CANCEL_BTN' />
                    </CustomButton>
                </CustomDialogClose>

                <CustomButton size={'sm'} isLoading={isLoading} type='submit'>
                    {editId ? <LangText langKey='Lưu' /> : <LangText langKey='ERP_DIA_ADD_BTN' />}
                </CustomButton>
            </CustomDialogFooter>
        </form>
    )
}
