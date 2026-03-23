import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import DialogFooterForm from '~/components/dialog-footer'
import type { CusGroupFormReqType } from '../cr-define-group.type'
import { cusGroupSchema } from '../cr-define-group.schema'
import { customerGroupApi } from '../cr-define-group.api'
import { CustomSwitch } from '~/components/customs/cus-switch'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'

interface GroupFormProps {
    editId?: string
    onSuccess: (data: CusGroupFormReqType) => void
}

export default function GroupForm({ editId, onSuccess }: GroupFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<CusGroupFormReqType>({
        mode: 'onChange',
        resolver: zodResolver(cusGroupSchema()),
        defaultValues: {
            cusGroupName: '',
            isActived: true
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['group', editId],
        queryFn: () => customerGroupApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                cusGroupName: editData.cusGroupName,
                isActived: editData?.isActived
            })
        }
    }, [editData, formData])

    const onSubmit = (data: CusGroupFormReqType) => {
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
                        <LangText langKey='ERP_CR_GROUP_NAME' />
                    </CustomLabel>
                    <CustomInput
                        name='cusGroupName'
                        placeholder={t('ERP_CR_GROUP_NAME_INPUT')}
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
