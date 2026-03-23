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
import type { CusServiceGroupFormReqType } from '../cr-service-group.type'
import { cusServiceGroupSchema } from '../cr-service-group.schema'
import { customerServiceGroupApi } from '../cr-service-group.api'

interface GroupFormProps {
    editId?: string
    onSuccess: (data: CusServiceGroupFormReqType) => void
}

export default function CusTypeForm({ editId, onSuccess }: GroupFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<CusServiceGroupFormReqType>({
        mode: 'onChange',
        resolver: zodResolver(cusServiceGroupSchema()),
        defaultValues: {
            sgName: '',
            isActived: true
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['type', editId],
        queryFn: () => customerServiceGroupApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                sgName: editData.sgName,
                isActived: editData?.isActived == 1 ? true : false
            })
        }
    }, [editData, formData])

    const onSubmit = (data: CusServiceGroupFormReqType) => {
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
                        <LangText langKey='Tên nhóm dịch vụ' />
                    </CustomLabel>
                    <CustomInput
                        name='sgName'
                        placeholder={t('Nhập tên nhóm dịch vụ')}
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
