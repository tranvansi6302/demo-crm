import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import { CustomSwitch } from '~/components/customs/cus-switch'
import { topicApi } from '../co-define-topic.api'
import { topicSchema } from '../co-define-topic.schema'
import type { TopicFormReqType } from '../co-define-topic.type'
import DialogFooterForm from '~/components/dialog-footer'

interface TopicFormProps {
    editId?: string
    onSuccess: (data: TopicFormReqType) => void
}

export default function TopicForm({ editId, onSuccess }: TopicFormProps) {
    const formData = useForm<TopicFormReqType>({
        resolver: zodResolver(topicSchema()),
        defaultValues: {
            tpName: '',
            isActived: true
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['topic', editId],
        queryFn: () => topicApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                tpName: editData.tpName,
                isActived: Boolean(editData.isActived)
            })
        }
    }, [editData, formData])

    const onSubmit = (data: TopicFormReqType) => {
        const submitData = {
            ...data,
            isActived: data.isActived ? 1 : 0 // Convert boolean to number (1 or 0)
        }

        // Add tpCreatedDate timestamp only when creating (not editing)
        if (!editId) {
            Object.assign(submitData, {
                tpCreatedDate: Math.floor(Date.now() / 1000)
            })
        }

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onSuccess(submitData as any)
    }

    return (
        <form onSubmit={formData.handleSubmit(onSubmit)}>
            <div className='grid gap-3'>
                <div className='space-y-1'>
                    <CustomLabel required id='tpName'>
                        Tên chủ đề
                    </CustomLabel>
                    <CustomInput
                        name='tpName'
                        placeholder='Nhập tên chủ đề'
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
                <div className='space-y-1'>
                    <CustomLabel id='isActived'>Trạng thái</CustomLabel>
                    <CustomSwitch control={formData.control} name='isActived' defaultValue={true} />
                </div>
            </div>

            <DialogFooterForm editId={editId} />
        </form>
    )
}
