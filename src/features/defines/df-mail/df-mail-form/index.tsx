import { zodResolver } from '@hookform/resolvers/zod'
import { useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { CustomInput } from '~/components/customs/cus-input'
import { CustomLabel } from '~/components/customs/cus-label'
import DialogFooterForm from '~/components/dialog-footer'
import { CustomSwitch } from '~/components/customs/cus-switch'
import LangText from '~/components/lang-text'
import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import type { DefineMailFormType } from '../df-mail.type'
import { defineMailSchema } from '../df-mail.schema'
import { defineMailApi } from '../df-mail.api'
import { useAuthStore } from '~/stores/auth.store'

interface FieldFormProps {
    editId?: string
    onSuccess: (data: DefineMailFormType) => void
}

export default function DefineMailForm({ editId, onSuccess }: FieldFormProps) {
    const t = useTrans()
    const formRef = useRef<HTMLFormElement>(null)
    const { info } = useAuthStore()

    const formData = useForm<DefineMailFormType>({
        mode: 'onChange',
        resolver: zodResolver(defineMailSchema()),
        defaultValues: {
            companyId: Number(info?.companyId) || 0,
            employeeId: Number(info?.id) || 0,
            displayName: '',
            host: '',
            port: 587,
            userName: '',
            password: '',
            fromAddress: '',
            bcc: '',
            cc: '',
            maxEmailsPerDay: 100,
            isActived: true
        }
    })

    const { data: editData } = useQuery({
        queryKey: ['define-mail', editId],
        queryFn: () => defineMailApi.getById(String(editId)),
        enabled: !!editId
    })

    useEffect(() => {
        if (editData) {
            formData.reset({
                companyId: editData.companyId,
                employeeId: editData.employeeId,
                displayName: editData.displayName,
                host: editData.host,
                port: editData.port,
                userName: editData.userName,
                password: editData.password,
                fromAddress: editData.fromAddress,
                bcc: editData.bcc || '',
                cc: editData.cc || '',
                maxEmailsPerDay: editData.maxEmailsPerDay,
                isActived: editData.isActived === 1
            })
        }
    }, [editData, formData])

    useEffect(() => {
        if (!editId && info) {
            formData.setValue('companyId', Number(info.companyId) || 0)
            formData.setValue('employeeId', Number(info.id) || 0)
        }
    }, [info, editId, formData])

    const onSubmit = (data: DefineMailFormType) => {
        const submitData = {
            ...data,
            isActived: data.isActived ? 1 : 0
        }
        onSuccess(submitData as any)
    }
    useEnterAsTab(formRef, {
        onSubmitShortcut: formData.handleSubmit(onSubmit)
    })

    return (
        <form onSubmit={formData.handleSubmit(onSubmit)} ref={formRef}>
            <div className='grid gap-3'>
                <div className=''>
                    <CustomLabel className='text-sm mb-1' required>
                        <LangText langKey='Tên hiển thị' />
                    </CustomLabel>
                    <CustomInput
                        name='displayName'
                        placeholder={t('Nhập tên hiển thị')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
                <div className='grid grid-cols-2 gap-3'>
                    <div className=''>
                        <CustomLabel className='text-sm mb-1' required>
                            <LangText langKey='Máy chủ' />
                        </CustomLabel>
                        <CustomInput
                            name='host'
                            placeholder={t('Nhập địa chỉ máy chủ')}
                            register={formData.register}
                            errors={formData.formState.errors}
                        />
                    </div>
                    <div className=''>
                        <CustomLabel className='text-sm mb-1' required>
                            <LangText langKey='Cổng' />
                        </CustomLabel>
                        <CustomInput
                            name='port'
                            type='number'
                            placeholder={t('Nhập cổng')}
                            register={formData.register}
                            registerOptions={{ valueAsNumber: true }}
                            errors={formData.formState.errors}
                        />
                    </div>
                </div>
                <div className='grid grid-cols-2 gap-3'>
                    <div className=''>
                        <CustomLabel className='text-sm mb-1' required>
                            <LangText langKey='Tên người dùng' />
                        </CustomLabel>
                        <CustomInput
                            name='userName'
                            placeholder={t('Nhập tên người dùng')}
                            register={formData.register}
                            errors={formData.formState.errors}
                        />
                    </div>
                    <div className=''>
                        <CustomLabel className='text-sm mb-1' required>
                            <LangText langKey='Mật khẩu' />
                        </CustomLabel>
                        <CustomInput
                            name='password'
                            type='password'
                            placeholder={t('Nhập mật khẩu')}
                            register={formData.register}
                            errors={formData.formState.errors}
                        />
                    </div>
                </div>
                <div className=''>
                    <CustomLabel className='text-sm mb-1' required>
                        <LangText langKey='Địa chỉ gửi' />
                    </CustomLabel>
                    <CustomInput
                        name='fromAddress'
                        type='email'
                        placeholder={t('Nhập địa chỉ email gửi')}
                        register={formData.register}
                        errors={formData.formState.errors}
                    />
                </div>
                <div className='grid grid-cols-2 gap-3'>
                    <div className=''>
                        <CustomLabel className='text-sm mb-1'>
                            <LangText langKey='CC' />
                        </CustomLabel>
                        <CustomInput
                            name='cc'
                            type='email'
                            placeholder={t('Nhập địa chỉ CC (tùy chọn)')}
                            register={formData.register}
                            errors={formData.formState.errors}
                        />
                    </div>
                    <div className=''>
                        <CustomLabel className='text-sm mb-1'>
                            <LangText langKey='BCC' />
                        </CustomLabel>
                        <CustomInput
                            name='bcc'
                            type='email'
                            placeholder={t('Nhập địa chỉ BCC (tùy chọn)')}
                            register={formData.register}
                            errors={formData.formState.errors}
                        />
                    </div>
                </div>
                <div className=''>
                    <CustomLabel className='text-sm mb-1' required>
                        <LangText langKey='Giới hạn email/ngày' />
                    </CustomLabel>
                    <CustomInput
                        name='maxEmailsPerDay'
                        type='number'
                        placeholder={t('Nhập số lượng email tối đa mỗi ngày')}
                        register={formData.register}
                        registerOptions={{ valueAsNumber: true }}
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
