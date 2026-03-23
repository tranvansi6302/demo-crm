import { Breadcrumb } from '~/components/bread-crumb'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQuery } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { FormProvider, useForm, type SubmitHandler } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { cn } from '~/utils/cns'

import { useTrans } from '~/hooks/use-trans'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import ButtonsActionForm from '~/components/customs/buttons-action-form/buttons-action-form'
import { contractSchema, type CustomerContractFormType } from '../cr-customer-contract.schema'
import { customerContractApi } from '../cr-customer-contract.api'
import OverviewCustomerContract from '../add-customer-contract/overview-crm-contract'

export default function CustomerContractEdit() {
    const t = useTrans()
    const { id } = useParams()

    const form = useForm({
        resolver: zodResolver(contractSchema()),
        defaultValues: {
            attachmentUrlBase64: ''
        },
        mode: 'onChange'
    })
    const navigate = useNavigate()

    // State cho dialog xác nhận độ tuổi
    const formRef = useRef<HTMLFormElement>(null)

    // Theo dõi ngày sinh

    const { data: customerContract } = useQuery({
        queryKey: ['customer-contract', id],
        queryFn: () => customerContractApi.getById(Number(id)),
        enabled: !!id
    })

    useEffect(() => {
        if (customerContract) {
            const d = customerContract
            // form.setValue('contractsTypeId', d.contractsTypeId ?? '')
            form.setValue('contractNumber', d.contractNumber ?? '')
            // form.setValue('customerId', d.customerId ?? '')
            form.setValue('endDate', d.endDate ?? 0)
            form.setValue('startDate', d.startDate ?? 0)
            form.setValue('notes', d.notes ?? '')
            form.setValue('title', d.title ?? '')
            form.setValue('employeeId', d.employeeId ?? '')
            form.setValue('payMedId', d.payMedId ?? '')
            form.setValue('ctPaymentPhase', d.ctPaymentPhase ?? '')
            form.setValue('ctPaymentAmount', d.ctPaymentAmount ?? '')
            form.setValue('ctActualPaymentDate', d.ctActualPaymentDate ?? 0)
            form.setValue('ctInvoiceNumber', d.ctInvoiceNumber ?? '')
            form.setValue('ctInvoiceDate', d.ctInvoiceDate ?? 0)
            form.setValue('supplierId', d.supplierId ?? 0)
            form.setValue(
                'attachmentUrlBase64',
                d.attachmentUrl ? 'https://external.365sharing.org/api-erp-tkm-test/' + d.attachmentUrl : ''
            )
        }
    }, [customerContract, form])

    const updateContractMutation = useMutation({
        mutationFn: (data: { id: number; data: any }) => customerContractApi.update(data.id, data.data),
        onSuccess: () => {
            toastSuccess({
                keyLang: 'Cập nhật hợp đồng thành công'
            })
            navigate('/crm/contract')
        }
    })

    useEffect(() => {
        console.log(form.formState.errors)
        if (Object.keys(form.formState.errors).length > 0) {
            toastError({
                keyLang: 'Vui lòng kiểm tra lại dữ liệu'
            })
        }
    }, [form.formState.errors])

    const onSubmit: SubmitHandler<CustomerContractFormType> = (data) => {
        const payload: any = {
            ...data
        }

        if (data.attachmentUrlBase64 && String(data.attachmentUrlBase64).startsWith('https://')) {
            delete payload.attachmentUrlBase64
        }

        if (id) {
            updateContractMutation.mutate({
                id: Number(id),
                data: payload
            })
        }
    }

    useEnterAsTab(formRef, {
        onActionShortcut: () => navigate('/crm/contract'),
        onSubmitShortcut: form.handleSubmit(onSubmit)
    })

    return (
        <div className='flex flex-col h-screen overflow-hidden'>
            <Header fixed>
                <div className={`ms-auto flex items-center space-x-4 justify-between w-[calc(100%-55px)] md:w-full`}>
                    <Search className='w-full' placeholder={t('ERP_HEADER_SEARCH_PL')} />
                    <div className='flex items-center space-x-2'>
                        <LangSwitch />
                        <ConfigDrawer />
                        <ProfileDropdown />
                    </div>
                </div>
            </Header>
            {/* Thanh điều hướng và Thanh hành động - Cố định ở trên cùng */}
            <div className={cn('z-40 h-12 pt-3 shrink-0 w-full bg-[#F9F9F9] dark:border-gray-800')}>
                <div className='flex h-full items-center gap-3 px-4 sm:gap-4'>
                    <div className='flex items-center justify-between w-full'>
                        <Breadcrumb paths={[t('ERP_CR_CUSTOMER_MANAGE'), t('Cập nhật hợp đồng')]} />

                        <ButtonsActionForm
                            onCancel={() => navigate('/crm/contract')}
                            isSaving={updateContractMutation.isPending}
                            saveFormId='add-customer-form'
                        />
                    </div>
                </div>
            </div>
            <Main className='flex-1 overflow-y-auto bg-[#f9f9f9] dark:bg-[#1e1e1e]'>
                <FormProvider {...form}>
                    <form className='rounded h-full' id='add-customer-form' onSubmit={form.handleSubmit(onSubmit)} ref={formRef}>
                        <div className='content-scroll-container flex flex-col gap-3 overflow-y-auto min-h-full'>
                            <OverviewCustomerContract />
                        </div>
                    </form>
                </FormProvider>
            </Main>
        </div>
    )
}
