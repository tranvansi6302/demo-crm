import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomButton } from '~/components/customs/cus-button'
import { CustomDialogClose, CustomDialogFooter } from '~/components/customs/cus-dialog'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import { CustomSwitch } from '~/components/customs/cus-switch'
import { managementGroupApi } from '../cate-management-group.api'
import { managementGroupSchema } from '../cate-management-group.schema'
import type { ManagementGroupFormReqType } from '../cate-management-group.type'
import LangText from '~/components/lang-text'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'

interface ManagementGroupFormProps {
    editId?: number
    onSuccess: (data: ManagementGroupFormReqType) => void
    isLoading?: boolean
}

export default function ManagementGroupForm({ editId, onSuccess, isLoading }: ManagementGroupFormProps) {
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<ManagementGroupFormReqType>({
        resolver: zodResolver(managementGroupSchema()),
        mode: 'onChange',
        defaultValues: {
            manGroupCode: '',
            manGroupName: '',
            isActived: true
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['managementGroup', editId],
        queryFn: () => managementGroupApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                manGroupCode: editData.manGroupCode,
                manGroupName: editData.manGroupName,
                isActived: Boolean(editData.isActived)
            })
        }
    }, [editData, formData])

    const onSubmit = (data: ManagementGroupFormReqType) => {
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
                    <CustomLabel required id='manGroupCode'>
                        Mã nhóm quản lý
                    </CustomLabel>
                    <CustomInput
                        name='manGroupCode'
                        placeholder='Nhập mã nhóm quản lý'
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
                <div className='space-y-1'>
                    <CustomLabel required id='manGroupName'>
                        Tên nhóm quản lý
                    </CustomLabel>
                    <CustomInput
                        name='manGroupName'
                        placeholder='Nhập tên nhóm quản lý'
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
