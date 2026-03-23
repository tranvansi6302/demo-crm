import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import DialogFooterForm from '~/components/dialog-footer'
import { CustomSwitch } from '~/components/customs/cus-switch'
import type { CusSourceFormReqType } from '../cr-define-source.type'
import { customerSourceApi } from '../cr-define-source.api'
import { cusSourceSchema } from '../cr-define-source.schema'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'

interface GroupFormProps {
    editId?: string
    onSuccess: (data: CusSourceFormReqType) => void
}

export default function CusSourceForm({ editId, onSuccess }: GroupFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<CusSourceFormReqType>({
        mode: 'onChange',
        resolver: zodResolver(cusSourceSchema()),
        defaultValues: {
            cusSourceName: '',
            isActived: true
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['source', editId],
        queryFn: () => customerSourceApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                cusSourceName: editData.cusSourceName,
                isActived: editData?.isActived
            })
        }
    }, [editData, formData])

    const onSubmit = (data: CusSourceFormReqType) => {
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
                        <LangText langKey='ERP_CR_SOURCE_NAME' />
                    </CustomLabel>
                    <CustomInput
                        name='cusSourceName'
                        placeholder={t('ERP_CR_SOURCE_NAME_INPUT')}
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
