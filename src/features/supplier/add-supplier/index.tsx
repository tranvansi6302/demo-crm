// components/supplier/SupplierForm.tsx
import { FormProvider, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useRef } from 'react'

import { z } from 'zod'
import SupplierBasicInfoFields from './supplier-basic-info-fields'
import DialogFooterForm from '~/components/dialog-footer'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import { supplierSchema } from './supplier.schema'
import { supplierApi } from '../supplier.api'
import { useMutation } from '@tanstack/react-query'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { queryClient } from '~/config/query-client.config'

export type SupplierFormValues = z.infer<ReturnType<typeof supplierSchema>>

export default function SupplierForm({ onClose }: { onClose?: () => void }) {
    const formRef = useRef<HTMLFormElement>(null)

    const form = useForm({
        resolver: zodResolver(supplierSchema()),
        mode: 'onChange',
        defaultValues: {
            tax: '',
            name: '',
            tel: '',
            supShortName: '',
            bankAccount: '',
            bankName: '',
            supplierCode: '',
            isActived: true
        }
    })

    const createMutation = useMutation({
        mutationFn: supplierApi.create,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['suplliers'] })
            toastSuccess({ keyLang: 'Thêm nhà cung cấp thành công' })
            onClose?.()
        },
        onError: () => toastError({ keyLang: 'Thêm thất bại' })
    })

    const onSubmit = (values: SupplierFormValues) => {
        console.log('values', values)
        createMutation.mutate({
            ...values,
            isActived: values?.isActived ? 1 : 0
        })
    }

    useEnterAsTab(formRef, {
        onSubmitShortcut: form.handleSubmit(onSubmit)
    })

    return (
        <div>
            <FormProvider {...form}>
                <form id='post-add' ref={formRef} onSubmit={form.handleSubmit(onSubmit)} className=''>
                    <SupplierBasicInfoFields />

                    <DialogFooterForm />
                </form>
            </FormProvider>
        </div>
    )
}
