import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import DialogFooterForm from '~/components/dialog-footer'
import { CustomSwitch } from '~/components/customs/cus-switch'
import type { CusTypeFormReqType } from '../cr-define-type.type'
import { cusTypeSchema } from '../cr-define-type.schema'
import { customerTypeApi } from '../cr-define-type.api'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'

interface GroupFormProps {
    editId?: string
    onSuccess: (data: CusTypeFormReqType) => void
}

export default function CusTypeForm({ editId, onSuccess }: GroupFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<CusTypeFormReqType>({
        mode: 'onChange',
        resolver: zodResolver(cusTypeSchema()),
        defaultValues: {
            cusTypeName: '',
            isActived: true
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['type', editId],
        queryFn: () => customerTypeApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                cusTypeName: editData.cusTypeName,
                isActived: editData?.isActived
            })
        }
    }, [editData, formData])

    const onSubmit = (data: CusTypeFormReqType) => {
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
                        <LangText langKey='ERP_CR_TYPE_NAME' />
                    </CustomLabel>
                    <CustomInput
                        name='cusTypeName'
                        placeholder={t('ERP_CR_TYPE_NAME_INPUT')}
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
