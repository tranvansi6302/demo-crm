import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import DialogFooterForm from '~/components/dialog-footer'
import { hourPerWeekApi } from '../hr-define-hour-per-week.api'
import { hourPerWeekSchema } from '../hr-define-hour-per-week.schema'
import type { HourPerWeekFormReqType } from '../hr-define-hour-per-week.type'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'

interface HourPerWeekFormProps {
    editId?: number
    onSuccess: (data: HourPerWeekFormReqType) => void
}

export default function HourPerWeekForm({ editId, onSuccess }: HourPerWeekFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<HourPerWeekFormReqType>({
        resolver: zodResolver(hourPerWeekSchema()),
        mode: 'onChange',
        defaultValues: {
            day: ''
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['hourPerWeek', editId],
        queryFn: () => hourPerWeekApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                day: editData.day
            })
        }
    }, [editData, formData])

    const onSubmit = (data: HourPerWeekFormReqType) => {
        onSuccess(data)
    }
    useEnterAsTab(formRef, {
        onSubmitShortcut: formData.handleSubmit(onSubmit)
    })

    return (
        <form onSubmit={formData.handleSubmit(onSubmit)} ref={formRef}>
            <div className='grid gap-3'>
                <div className=''>
                    <p className='text-sm mb-1'>
                        <LangText langKey='ERP_HR_H_PER_WEEK_DAY' />
                    </p>
                    <CustomInput
                        name='day'
                        placeholder={t('ERP_HR_H_PER_WEEK_DAY_PLACEHOLDER')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
            </div>
            <DialogFooterForm editId={editId} />
        </form>
    )
}
