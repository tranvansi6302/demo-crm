import { Breadcrumb } from '~/components/bread-crumb'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { FormProvider, useForm, type SubmitHandler } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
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
import OverviewCustomerContract from './overview-crm-contract'
import { contractSchema, type CustomerContractFormType } from '../cr-customer-contract.schema'
import { customerContractApi } from '../cr-customer-contract.api'

export default function CustomerContractAdd() {
    const t = useTrans()
    const form = useForm({
        resolver: zodResolver(contractSchema()),
        defaultValues: {
            attachmentUrlBase64: ''
        },
        mode: 'onChange'
    })
    const navigate = useNavigate()

    // Trạng thái cho hộp thoại xác nhận độ tuổi (nếu có dùng)
    const formRef = useRef<HTMLFormElement>(null)

    // Theo dõi trường ngày sinh (nếu có)

    // ====================== Xử lý api thêm mới hợp đồng =================
    const createEmployeeMutation = useMutation({
        mutationFn: customerContractApi.create,
        onSuccess: () => {
            toastSuccess({
                keyLang: 'Thêm mới hợp đồng thành công'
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
        const payload = {
            ...data
        }

        console.log('payload', payload)

        createEmployeeMutation.mutate(payload)
    }

    useEnterAsTab(formRef, {
        onActionShortcut: () => navigate('/crm/contracts'),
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
            {/* Breadcrumb và Thanh hành động - Cố định ở trên cùng */}
            <div className={cn('z-40 h-12 pt-3 shrink-0 w-full bg-[#F9F9F9] dark:border-gray-800')}>
                <div className='flex h-full items-center gap-3 px-4 sm:gap-4'>
                    <div className='flex items-center justify-between w-full'>
                        <Breadcrumb paths={[t('ERP_CR_CUSTOMER_MANAGE'), t('Thêm mới hợp đồng')]} />

                        <ButtonsActionForm
                            onCancel={() => navigate('/crm/contract')}
                            isSaving={createEmployeeMutation.isPending}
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
