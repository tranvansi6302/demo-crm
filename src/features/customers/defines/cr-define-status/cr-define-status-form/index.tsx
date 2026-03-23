import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import DialogFooterForm from '~/components/dialog-footer'
import { CustomSwitch } from '~/components/customs/cus-switch'
import type { CusStatusFormReqType } from '../cr-define-status.type'
import { cusStautsSchema } from '../cr-define-status.schema'
import { customerStatusApi } from '../cr-define-status.api'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'

interface GroupFormProps {
    editId?: string
    onSuccess: (data: CusStatusFormReqType) => void
}

export default function CusStatusForm({ editId, onSuccess }: GroupFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<CusStatusFormReqType>({
        resolver: zodResolver(cusStautsSchema()),
        mode: 'onChange',
        defaultValues: {
            cusStatusName: '',
            isActived: true
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['status', editId],
        queryFn: () => customerStatusApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                cusStatusName: editData.cusStatusName,
                isActived: editData?.isActived
            })
        }
    }, [editData, formData])

    const onSubmit = (data: CusStatusFormReqType) => {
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
                        <LangText langKey='ERP_CR_STATUS_NAME' />
                    </CustomLabel>
                    <CustomInput
                        name='cusStatusName'
                        placeholder={t('ERP_CR_STATUS_NAME_INPUT')}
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
