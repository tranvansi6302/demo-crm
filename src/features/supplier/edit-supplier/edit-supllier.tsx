// components/supplier/SupplierForm.tsx
import { FormProvider, useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useRef } from 'react'

import { z } from 'zod'
import { supplierApi } from '../supplier.api'
import { useMutation, useQuery } from '@tanstack/react-query'
import SupplierBasicInfoFields from '../add-supplier/supplier-basic-info-fields'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import DialogFooterForm from '~/components/dialog-footer'
import { supplierSchema } from '../add-supplier/supplier.schema'
import { queryClient } from '~/config/query-client.config'

export type SupplierFormValues = z.infer<ReturnType<typeof supplierSchema>>

export default function SupplierEditForm({ id, onClose }: { id: number; onClose: () => void }) {
    const formRef = useRef<HTMLFormElement>(null)

    const form = useForm({
        resolver: zodResolver(supplierSchema()),
        mode: 'onChange',
        defaultValues: {
            tax: '',
            name: '',
            tel: '',
            isActived: true
        }
    })

    // Fetch data khi edit
    const { data: supplierData } = useQuery({
        queryKey: ['supplier-detail', id],
        queryFn: () => supplierApi.getById(String(id)), // thay bằng api thật của bạn
        enabled: !!id
    })

    console.log('supplierData', supplierData)

    useEffect(() => {
        if (supplierData) {
            form.reset({
                tax: supplierData.tax || '',
                supShortName: supplierData?.supShortName || '',
                bankAccount: supplierData?.bankAccount || '',
                directorName: supplierData?.directorName || '',
                bankName: supplierData?.bankName || '',
                supplierCode: supplierData?.supplierCode || '',
                name: supplierData.name || '',
                tel: supplierData.tel || '',
                isActived: supplierData.isActived === 1 ? true : false
            })
        }
    }, [supplierData, form])

    const updateMutation = useMutation({
        mutationFn: (payload: any) => supplierApi.update(String(id), payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['suplliers'] })
            toastSuccess({ keyLang: 'Cập nhật nhà cung cấp thành công' })
            onClose()
        },
        onError: () => toastError({ keyLang: 'Cập nhật thất bại' })
    })

    const onSubmit = (values: SupplierFormValues) => {
        updateMutation.mutate({
            ...values,
            isActived: values?.isActived ? 1 : 0
        })
    }

    console.log('edit', form.formState?.errors)
    console.log('va', form.getValues())

    useEnterAsTab(formRef, {
        onSubmitShortcut: form.handleSubmit(onSubmit)
    })

    return (
        <div className=''>
            <FormProvider {...form}>
                <form id='post-add' ref={formRef} onSubmit={form.handleSubmit(onSubmit)} className=''>
                    <SupplierBasicInfoFields />
                    <DialogFooterForm />
                </form>
            </FormProvider>
        </div>
    )
}
