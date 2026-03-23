import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import { bankApi } from '../hr-define-bank.api'
import { bankSchema } from '../hr-define-bank.schema'
import type { BankFormResType } from '../hr-define-bank.type'
import DialogFooterForm from '~/components/dialog-footer'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import { CustomLabel } from '~/components/customs/cus-label'

interface BankFormProps {
    editId?: string
    onSuccess: (data: BankFormResType) => void
}

export default function BankForm({ editId, onSuccess }: BankFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<BankFormResType>({
        resolver: zodResolver(bankSchema()),
        mode: 'onChange',
        defaultValues: {
            bankName: ''
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['bank', editId],
        queryFn: () => bankApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                bankName: editData.bankName
            })
        }
    }, [editData, formData])

    const onSubmit = (data: BankFormResType) => {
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
                        <LangText langKey='ERP_HR_BANK_NAME' />
                    </CustomLabel>
                    <CustomInput
                        name='bankName'
                        placeholder={t('ERP_HR_BANK_NAME_PLACEHOLDER')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
            </div>

            <DialogFooterForm editId={editId} />
        </form>
    )
}
