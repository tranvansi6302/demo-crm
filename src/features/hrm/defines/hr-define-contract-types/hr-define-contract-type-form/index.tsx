import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { contractTypeApi } from '../hr-define-contract-type.api'

import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import type { ContractTypeFormReqType } from '../hr-define-contract-type.type'
import { contractTypeSchema } from '../hr-define-contract-type.schema'
import DialogFooterForm from '~/components/dialog-footer'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'

interface ContractTypeFormProps {
    editId?: number
    onSuccess: (data: ContractTypeFormReqType) => void
}

export default function ContractTypeForm({ editId, onSuccess }: ContractTypeFormProps) {
    const formRef = useRef<HTMLFormElement>(null)

    const t = useTrans()
    const formData = useForm<ContractTypeFormReqType>({
        resolver: zodResolver(contractTypeSchema()),
        mode: 'onChange',
        defaultValues: {
            contractTypeCode: '',
            contractTypeName: ''
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['contractType', editId],
        queryFn: () => contractTypeApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                contractTypeCode: editData.contractTypeCode,
                contractTypeName: editData.contractTypeName
            })
        }
    }, [editData, formData])

    const onSubmit = (data: ContractTypeFormReqType) => {
        onSuccess(data)
    }

    useEnterAsTab(formRef, {
        onSubmitShortcut: formData.handleSubmit(onSubmit)
    })

    return (
        <form onSubmit={formData.handleSubmit(onSubmit)} ref={formRef}>
            <div className='grid gap-3'>
                <div className='space-y-1'>
                    <CustomLabel required id='contractTypeCode'>
                        <LangText langKey='ERP_HR_CONTRACT_TYPE_CODE' />
                    </CustomLabel>
                    <CustomInput
                        name='contractTypeCode'
                        placeholder={t('ERP_HR_CONTRACT_TYPE_CODE_PLACEHOLDER')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
                <div className='space-y-1'>
                    <CustomLabel required id='contractTypeName'>
                        <LangText langKey='ERP_HR_CONTRACT_TYPE_NAME' />
                    </CustomLabel>
                    <CustomInput
                        name='contractTypeName'
                        placeholder={t('ERP_HR_CONTRACT_TYPE_NAME_PLACEHOLDER')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
            </div>
            <DialogFooterForm editId={editId} />
        </form>
    )
}
