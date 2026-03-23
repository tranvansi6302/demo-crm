import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import DialogFooterForm from '~/components/dialog-footer'
import type { CusScaleFormReqType } from '../cr-define-scale.type'
import { cusScaleSchema } from '../cr-define-scale.schema'
import { customerScaleApi } from '../cr-define-scale.api'
import { CustomSwitch } from '~/components/customs/cus-switch'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'

interface ScaleFormProps {
    editId?: string
    onSuccess: (data: CusScaleFormReqType) => void
}

export default function CusScaleForm({ editId, onSuccess }: ScaleFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<CusScaleFormReqType>({
        mode: 'onChange',
        resolver: zodResolver(cusScaleSchema()),
        defaultValues: {
            cusScaleName: '',
            isActived: true
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['scale', editId],
        queryFn: () => customerScaleApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                cusScaleName: editData.cusScaleName,
                isActived: editData?.isActived
            })
        }
    }, [editData, formData])

    const onSubmit = (data: CusScaleFormReqType) => {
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
                        <LangText langKey='ERP_CR_SCALE_NAME' />
                    </CustomLabel>
                    <CustomInput
                        name='cusScaleName'
                        placeholder={t('ERP_CR_SCALE_NAME_INPUT')}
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
