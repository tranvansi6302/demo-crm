import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { FormProvider, useForm, type SubmitHandler } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { Breadcrumb } from '~/components/bread-crumb'
import { AgeConfirmationDialog } from '~/components/dialogs/age-confirmation-dialog'
import { LangSwitch } from '~/components/lang-swich'
import { ProfileDropdown } from '~/components/profile-dropdown'
import { ConfigDrawer } from '~/layouts/config-drawer'
import { Header } from '~/layouts/header'
import { Main } from '~/layouts/main'
import { Search } from '~/layouts/search'
import { toastError, toastSuccess } from '~/libs/toast.lib'
import { useAuthStore } from '~/stores/auth.store'
import { cn } from '~/utils/cns'

import { customerCatalogApi } from '../cr-customer-catalog.api'
import { customerSchema, type CustomerCatalogFormType } from '../cr-customer-catalog.schema'
import ContactAndAdressCustomerCatalog from './contact-and-address'
import OverviewCustomerCatalog from './overview-customer-catalog'
// import CategoryAndStatusCustomerCatalog from './category-and-status'
import ButtonsActionForm from '~/components/customs/buttons-action-form/buttons-action-form'
import { useEnterAsTab } from '~/hooks/use-enter-as-tap'
import { useTrans } from '~/hooks/use-trans'

export default function CustomerCatalogAdd() {
    const t = useTrans()
    const form = useForm({
        resolver: zodResolver(customerSchema()),
        mode: 'onChange'
    })
    const navigate = useNavigate()
    const { info } = useAuthStore()

    // State for age confirmation dialog
    const [showAgeDialog, setShowAgeDialog] = useState(false)
    const [pendingBirthday, setPendingBirthday] = useState<number | null>(null)
    const [calculatedAge, setCalculatedAge] = useState<number>(0)
    const [previousBirthday, setPreviousBirthday] = useState<number | null>(null)
    const formRef = useRef<HTMLFormElement>(null)

    // Watch birthday field
    const csmBirthday = form.watch('birthday')

    // Calculate age from birthday timestamp (in seconds)
    const calculateAge = (birthdayTimestamp: number): number => {
        const today = new Date()
        // Convert timestamp from seconds to milliseconds
        const birthDate = new Date(birthdayTimestamp * 1000)

        console.log('Today:', today.toLocaleDateString())
        console.log('Birth date:', birthDate.toLocaleDateString())

        let age = today.getFullYear() - birthDate.getFullYear()
        const monthDiff = today.getMonth() - birthDate.getMonth()

        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--
        }

        return age
    }

    // Handle birthday change
    useEffect(() => {
        if (csmBirthday && csmBirthday !== previousBirthday) {
            const age = calculateAge(csmBirthday as number)

            // Check if age is less than 18 (including negative ages for future dates)
            if (age < 18) {
                setPendingBirthday(csmBirthday as number)
                setCalculatedAge(Math.max(0, age)) // Display 0 for negative ages
                setShowAgeDialog(true)
                // Reset to previous value temporarily
                if (previousBirthday !== null) {
                    form.setValue('birthday', previousBirthday)
                } else {
                    form.setValue('birthday', undefined)
                }
            } else {
                console.log('Age >= 18, accepting birthday')
                // Age is valid, update previous birthday
                setPreviousBirthday(csmBirthday as number)
            }
        }
    }, [csmBirthday, previousBirthday, form])

    // Handle age confirmation
    const handleAgeConfirm = () => {
        if (pendingBirthday) {
            form.setValue('birthday', pendingBirthday)
            setPreviousBirthday(pendingBirthday)
        }
        setShowAgeDialog(false)
        setPendingBirthday(null)
    }

    // Handle age cancellation
    const handleAgeCancel = () => {
        setShowAgeDialog(false)
        setPendingBirthday(null)
        // Keep the previous value (already set in useEffect)
    }

    // ====================== Xử lý api thêm mới khách hàng =================
    const createEmployeeMutation = useMutation({
        mutationFn: customerCatalogApi.create,
        onSuccess: () => {
            toastSuccess({
                keyLang: 'Thêm mới khách hàng thành công'
            })
            navigate('/crm/customer-catalog')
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

    const onSubmit: SubmitHandler<CustomerCatalogFormType> = (data) => {
        // Helper function to remove empty/default values

        const trimmed = data.fullName.trim().replace(/\s+/g, ' ')
        const parts = trimmed.split(' ')

        const payload = {
            ...data,
            companyImageBase64: data.companyImageBase64,
            firstName: parts[0],
            lastName: parts.slice(1).join(' ') ?? '',
            userId: info?.id,
            gender: data.gender === 1 ? true : false
        }

        console.log('payload', payload)

        createEmployeeMutation.mutate(payload)
    }

    useEnterAsTab(formRef, {
        onActionShortcut: () => navigate('/crm/customer-catalog'),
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
            {/* Breadcrumb and Action Bar - Fixed at top */}
            <div className={cn('z-40 h-12 pt-3 shrink-0 w-full bg-[#F9F9F9] dark:border-gray-800')}>
                <div className='flex h-full items-center gap-3 px-4 sm:gap-4'>
                    <div className='flex items-center justify-between w-full'>
                        <Breadcrumb paths={[t('ERP_CR_CUSTOMER_MANAGE'), t('ERP_CR_CUS_FORM_ADD')]} />

                        <ButtonsActionForm
                            onCancel={() => navigate('/crm/customer-catalog')}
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
                            <div className='w-full bg-white rounded p-6'>
                                <div className='grid grid-cols-2'>
                                    <div className='border-r border-gray-200 pr-6'>
                                        <ContactAndAdressCustomerCatalog />
                                    </div>
                                    <div className='pl-6'>
                                        <OverviewCustomerCatalog />
                                    </div>
                                </div>
                            </div>

                            {/* <CategoryAndStatusCustomerCatalog /> */}
                        </div>
                    </form>
                </FormProvider>
            </Main>

            {/* Age Confirmation Dialog */}
            <AgeConfirmationDialog
                open={showAgeDialog}
                onOpenChange={setShowAgeDialog}
                onConfirm={handleAgeConfirm}
                onCancel={handleAgeCancel}
                age={calculatedAge}
            />
        </div>
    )
}
