import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomTimePicker } from '~/components/customs/cus-time-picker'
import { hourPerDayApi } from '../hr-hour-per-day.api'
import { hourPerDaySchema } from '../hr-hour-per-day.schema'
import type { HourPerDayFormReqType } from '../hr-hour-per-day.type'
import DialogFooterForm from '~/components/dialog-footer'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'

interface HourPerDayFormProps {
    editId?: number
    onSuccess: (data: HourPerDayFormReqType) => void
}

export default function HourPerDayForm({ editId, onSuccess }: HourPerDayFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)

    const formData = useForm<HourPerDayFormReqType>({
        resolver: zodResolver(hourPerDaySchema()),
        mode: 'onChange',
        defaultValues: {
            day: '',
            timeFrom: '',
            timeTo: ''
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['hourPerDay', editId],
        queryFn: () => hourPerDayApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                day: editData.day,
                timeFrom: editData.timeFrom,
                timeTo: editData.timeTo
            })
        }
    }, [editData, formData])

    const onSubmit = (data: HourPerDayFormReqType) => {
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
                        <LangText langKey='ERP_HR_H_PER_DAY_SESSION' />
                    </p>
                    <CustomInput
                        name='day'
                        placeholder={t('ERP_HR_H_PER_DAY_SESSION_PLACEHOLDER')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
                <div className=''>
                    <p className='text-sm mb-1'>
                        <LangText langKey='ERP_HR_H_PER_DAY_START' />
                    </p>
                    <CustomTimePicker
                        control={formData.control}
                        name='timeFrom'
                        placeholder={t('ERP_HR_H_PER_DAY_START_PLACEHOLDER')}
                        errors={formData.formState.errors}
                    />
                </div>
                <div className=''>
                    <p className='text-sm mb-1'>
                        <LangText langKey='ERP_HR_H_PER_DAY_END' />
                    </p>
                    <CustomTimePicker
                        control={formData.control}
                        name='timeTo'
                        placeholder={t('ERP_HR_H_PER_DAY_END_PLACEHOLDER')}
                        errors={formData.formState.errors}
                    />
                </div>
            </div>
            <DialogFooterForm editId={editId} />
        </form>
    )
}
